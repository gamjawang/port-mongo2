// src/lib/action/search.ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import SearchItem from "@/models/SearchItem";
import { extractChosung, isChosungQuery } from "@/lib/chosung";

export interface SearchItemDTO {
  id: string;
  title: string;
  url: string;
  description: string;
  createdAt: string;
}

export interface SearchItemInput {
  title: string;
  url: string;
  description: string;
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
  const url = input.url.trim();
  const description = input.description.trim();

  if (!title || !url || !description) {
    return { ok: false, error: "제목, 링크(URL), 설명을 모두 입력해 주세요." };
  }

  await connectDB();
  await SearchItem.create({ title, url, description });

  revalidateSearchRoutes();
  return { ok: true };
}

export async function updateSearchItem(
  id: string,
  input: SearchItemInput
): Promise<AdminActionResult> {
  await assertAdmin();

  const cleanId = id.trim();
  const title = input.title.trim();
  const url = input.url.trim();
  const description = input.description.trim();

  if (!cleanId) {
    return { ok: false, error: "수정할 항목 ID가 없습니다." };
  }
  if (!title || !url || !description) {
    return { ok: false, error: "제목, 링크(URL), 설명을 모두 입력해 주세요." };
  }

  await connectDB();
  const updated = await SearchItem.findByIdAndUpdate(
    cleanId,
    { title, url, description },
    { new: true }
  );

  if (!updated) {
    return { ok: false, error: "해당 항목을 찾을 수 없습니다." };
  }

  revalidateSearchRoutes();
  return { ok: true };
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