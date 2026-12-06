
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { searchFileItems } from "@/lib/action/search";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

async function SearchResultsSection({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await connection();

  const resolvedParams = await searchParams;
  const q = (resolvedParams.q ?? "").trim();
  const results = q ? await searchFileItems(q) : [];

  if (!q) {
    return (
      <div className="max-w-2xl py-8 text-sm text-[#5f6368]">
        검색어를 입력해 결과를 찾아보세요. (제목, 링크, 설명 또는 초성 검색 지원)
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="max-w-2xl py-8">
        <p className="text-sm text-[#202124]">
          &ldquo;{q}&rdquo;와 일치하는 검색결과가 없습니다.
        </p>
        <p className="mt-1 text-xs text-[#5f6368]">
          다른 검색어를 입력해 보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <p className="mb-5 text-xs text-[#70757a]">
        검색결과 약 <strong className="font-medium text-[#202124]">{results.length}</strong>건
      </p>

      <ul className="space-y-6">
        {results.map((item) => (
          <li key={item.id}>
            <p
              className=" text-xs text-[#006621]"
            >
              {item.url}
            </p>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 block text-xl font-normal text-[#1a0dab] hover:underline"
            >
              {item.title}
            </a>
            <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">
              {item.description}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function SearchHeaderBar({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const q = (resolvedParams.q ?? "").trim();

  return (
    <form
      action="/search"
      method="GET"
      className="flex flex-col gap-3 border-b border-[#dadce0] pb-5 sm:flex-row sm:items-center"
    >
      <Link
        href="/"
        className="select-none text-xl font-bold tracking-tight"
        title="메인 홈으로 이동"
      >
        <span className="text-[#4285F4]">G</span>
        <span className="text-[#EA4335]">a</span>
        <span className="text-[#FBBC05]">a</span>
        <span className="text-[#4285F4]">m</span>
        <span className="text-[#34A853]">j</span>
        <span className="text-[#EA4335]">a</span>
      </Link>

      <div className="flex flex-1 items-center gap-2 rounded-full border border-[#dfe1e5] bg-white px-4 py-2 shadow-2xs focus-within:border-[#1a73e8] focus-within:ring-1 focus-within:ring-[#1a73e8]">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="검색어를 입력하세요 (예: 포트폴리오, ㄱㅁㅈ, https://...)"
          aria-label="검색어 입력"
          className="w-full bg-transparent text-sm text-[#202124] placeholder-[#5f6368] focus:outline-none"
        />
        <button
          type="submit"
          className="whitespace-nowrap rounded-full bg-[#1a73e8] px-4 py-1 text-xs font-medium text-white hover:bg-[#1557b0]"
        >
          검색
        </button>
      </div>
    </form>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
      <Suspense
        fallback={
          <div className="h-16 w-full animate-pulse rounded-2xl bg-[#f1f3f4]" />
        }
      >
        <SearchHeaderBar searchParams={searchParams} />
      </Suspense>

      <div className="mt-6">
        <Suspense
          fallback={
            <div className="max-w-2xl space-y-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="space-y-2">
                  <div className="h-3 w-48 animate-pulse rounded bg-[#f1f3f4]" />
                  <div className="h-5 w-72 animate-pulse rounded bg-[#e8eaed]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[#f1f3f4]" />
                </div>
              ))}
            </div>
          }
        >
          <SearchResultsSection searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}