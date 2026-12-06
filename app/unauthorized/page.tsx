// src/app/unauthorized/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";

async function UnauthorizedContent() {
  await connection();

  let session:
    | { user?: { name?: string | null; email?: string | null; role?: string } }
    | null = null;

  try {
    session = await auth();
  } catch {
    session = null;
  }

  const isLoggedIn = Boolean(session?.user);
  const currentRole = session?.user?.role ?? "guest";
  const displayUser =
    session?.user?.name || session?.user?.email || "비로그인 사용자";

  return (
    <div className="w-full rounded-3xl border border-[#dadce0] bg-white p-8 text-center shadow-2xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fce8e6] text-lg font-bold text-[#c5221f]">
        !
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#d93025]">
        403 · Forbidden
      </p>

      <h1 className="mt-1 text-xl font-bold text-[#202124]">
        관리자 권한이 필요한 페이지입니다
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-[#4d5156]">
        {isLoggedIn ? (
          <>
            현재{" "}
            <strong className="text-[#202124]">{displayUser}</strong> (
            <code className="rounded bg-[#f1f3f4] px-1.5 py-0.5 text-xs text-[#3c4043]">
              role: {currentRole}
            </code>
            ) 계정으로 접속 중입니다. 검색결과 등록·수정·삭제 기능은{" "}
            <strong className="text-[#202124]">admin</strong> 권한이 있는 계정만
            이용할 수 있습니다.
          </>
        ) : (
          <>
            현재 로그인되지 않은 상태입니다. 관리자 계정으로 로그인하거나 메인
            홈으로 돌아가 검색 및 사이트 안내 기능을 이용해 주세요.
          </>
        )}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#1a73e8] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1557b0]"
        >
          메인 홈으로 이동
        </Link>

        <Link
          href="/login?callbackUrl=/admin/results"
          className="rounded-full border border-[#dadce0] px-5 py-2.5 text-xs font-medium text-[#202124] transition-colors hover:bg-[#f8f9fa]"
        >
          로그인 페이지로 이동
        </Link>
      </div>

      <div className="mt-6 border-t border-[#f1f3f4] pt-4 text-xs text-[#5f6368]">
        <Link href="/search" className="hover:text-[#1a73e8] hover:underline">
          파일 검색 페이지로 이동
        </Link>
      </div>
    </div>
  );
}

function UnauthorizedFallback() {
  return (
    <div className="w-full rounded-3xl border border-[#dadce0] bg-white p-8 text-center shadow-2xs">
      <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-[#f1f3f4]" />
      <div className="mx-auto mt-4 h-5 w-48 animate-pulse rounded bg-[#e8eaed]" />
      <div className="mx-auto mt-3 h-4 w-64 animate-pulse rounded bg-[#f1f3f4]" />
    </div>
  );
}

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-12">
      <Suspense fallback={<UnauthorizedFallback />}>
        <UnauthorizedContent />
      </Suspense>
    </div>
  );
}