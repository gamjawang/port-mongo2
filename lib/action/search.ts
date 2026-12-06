// src/lib/action/search.ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import SearchItem from "@/models/SearchItem";
import { extractChosung, isChosungQuery } from "@/lib/chosung";
import { connection } from "next/server";

export interface SearchItemDTO {
  id: string;
  title: string;
  url: string;
  description: string;
  slug?: string;
  content?: string;
  createdAt: string;
}

export interface SearchItemInput {
  title: string;
  url?: string;
  description: string;
  slug?: string;
  content?: string;
}

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function resolveItemUrl(input: SearchItemInput): {
  url: string;
  slug?: string;
  content: string;
} {
  const content = (input.content ?? "").trim();
  const normalizedSlug = normalizeSlug(input.slug ?? "");

  if (content || normalizedSlug) {
    const finalSlug = normalizedSlug || `page-${Date.now()}`;
    return {
      url: `/p/${finalSlug}`,
      slug: finalSlug,
      content,
    };
  }

  return {
    url: (input.url ?? "").trim(),
    slug: undefined,
    content: "",
  };
}

export interface AdminActionResult {
  ok: boolean;
  error?: string;
}

async function assertAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    redirect("/unauthorized");
  }
  return session;
}

function revalidateSearchRoutes() {
  revalidatePath("/search");
  revalidatePath("/admin/results");
}

function matchesQuery(item: SearchItemDTO, rawQ: string): boolean {
  const q = rawQ.trim().toLowerCase();
  if (!q) return false;

  const compactQ = q.replace(/\s+/g, "");
  const chosungMode = isChosungQuery(q);
  const haystacks = [item.title, item.description, item.url];

  return haystacks.some((field) => {
    const lower = field.toLowerCase();
    const compact = lower.replace(/\s+/g, "");

    if (lower.includes(q) || compact.includes(compactQ)) {
      return true;
    }

    if (chosungMode) {
      const chosung = extractChosung(field).toLowerCase();
      const compactChosung = chosung.replace(/\s+/g, "");
      return chosung.includes(q) || compactChosung.includes(compactQ);
    }

    return false;
  });
}

export async function searchFileItems(
  q?: string | null
): Promise<SearchItemDTO[]> {
  const trimmedQ = (q ?? "").trim();
  if (!trimmedQ) return [];

  await connectDB();

  const docs = await SearchItem.find({}).sort({ createdAt: -1 }).lean();

  const serialized: SearchItemDTO[] = docs.map((doc) => ({
    id: doc._id.toString(),
    title: doc.title,
    url: doc.url,
    description: doc.description,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  }));

  if (trimmedQ.toLowerCase() === "all") {
    return serialized;
  }

  return serialized.filter((item) => matchesQuery(item, trimmedQ));
}

export async function getAllSearchItemsForAdmin(): Promise<SearchItemDTO[]> {
  await assertAdmin();
  await connectDB();

  const docs = await SearchItem.find({}).sort({ createdAt: -1 }).lean();
  return docs.map((doc) => ({
    id: doc._id.toString(),
    title: doc.title,
    url: doc.url,
    description: doc.description,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  }));
}

export async function createSearchItem(
  input: SearchItemInput
): Promise<AdminActionResult> {
  await assertAdmin();

  const title = input.title.trim();
  const description = input.description.trim();
  const resolved = resolveItemUrl(input);

  if (!title || !resolved.url || !description) {
    return {
      ok: false,
      error: "제목, 설명, 그리고 링크(URL) 또는 페이지 내용을 입력해 주세요.",
    };
  }

  await connectDB();
  await SearchItem.create({
    title,
    url: resolved.url,
    description,
    slug: resolved.slug,
    content: resolved.content,
  });

  revalidateSearchRoutes();
  if (resolved.slug) {
    revalidatePath(`/p/${resolved.slug}`);
  }
  return { ok: true };
}

export async function updateSearchItem(
  id: string,
  input: SearchItemInput
): Promise<AdminActionResult> {
  await assertAdmin();

  const cleanId = id.trim();
  const title = input.title.trim();
  const description = input.description.trim();
  const resolved = resolveItemUrl(input);

  if (!cleanId) {
    return { ok: false, error: "수정할 항목 ID가 없습니다." };
  }
  if (!title || !resolved.url || !description) {
    return {
      ok: false,
      error: "제목, 설명, 그리고 링크(URL) 또는 페이지 내용을 입력해 주세요.",
    };
  }

  await connectDB();
  const updated = await SearchItem.findByIdAndUpdate(
    cleanId,
    {
      title,
      url: resolved.url,
      description,
      slug: resolved.slug,
      content: resolved.content,
    },
    { new: true }
  );

  if (!updated) {
    return { ok: false, error: "해당 항목을 찾을 수 없습니다." };
  }

  revalidateSearchRoutes();
  if (resolved.slug) {
    revalidatePath(`/p/${resolved.slug}`);
  }
  return { ok: true };
}

export async function getSearchItemBySlug(
  slug: string
): Promise<SearchItemDTO | null> {
  await connection();
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return null;

  await connectDB();
  const doc = await SearchItem.findOne({ slug: cleanSlug }).lean();
  if (!doc) return null;

  return {
    id: doc._id.toString(),
    title: doc.title,
    url: doc.url,
    description: doc.description,
    slug: doc.slug,
    content: doc.content ?? "",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  };
}

export async function deleteSearchItem(id: string): Promise<AdminActionResult> {
  await assertAdmin();

  const cleanId = id.trim();
  if (!cleanId) {
    return { ok: false, error: "삭제할 항목 ID가 없습니다." };
  }

  await connectDB();
  const deleted = await SearchItem.findByIdAndDelete(cleanId);

  if (!deleted) {
    return { ok: false, error: "삭제할 항목을 찾을 수 없습니다." };
  }

  revalidateSearchRoutes();
  return { ok: true };
}