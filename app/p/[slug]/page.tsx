import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { connection } from "next/server";
import { getSearchItemBySlug } from "@/lib/action/search";

interface GeneratedPageProps {
  params: Promise<{ slug: string }>;
}

async function PageContent({ params }: GeneratedPageProps) {
  await connection();
  const { slug } = await params;
  const item = await getSearchItemBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Link
          href="/search"
          className="text-xs font-medium text-[#1a73e8] hover:underline"
        >
          ← 검색으로 돌아가기
        </Link>
      </div>

      <header className="border-b border-[#dadce0] pb-6">
        <h1 className="text-2xl font-semibold text-[#202124] sm:text-3xl">
          {item.title}
        </h1>
        <p className="mt-2 text-sm text-[#5f6368]">{item.description}</p>
      </header>

      <div className="mt-8 whitespace-pre-wrap text-sm leading-7 text-[#202124] sm:text-base">
        {item.content || "작성된 본문 내용이 없습니다."}
      </div>
    </article>
  );
}

export default function GeneratedPage({ params }: GeneratedPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-4 py-10 text-sm text-[#5f6368] sm:px-6">
          페이지를 불러오는 중...
        </div>
      }
    >
      <PageContent params={params} />
    </Suspense>
  );
}