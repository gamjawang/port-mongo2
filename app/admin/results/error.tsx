"use client";

import Link from "next/link";

interface AdminResultsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminResultsError({
  error,
  reset,
}: AdminResultsErrorProps) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="rounded-2xl border border-[#dadce0] bg-white p-8 shadow-2xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#d93025]">
          Admin Results Error
        </p>
        <h2 className="mt-2 text-lg font-semibold text-[#202124]">
          관리자 검색결과 화면 처리 중 오류가 발생했습니다.
        </h2>
        <p className="mt-2 text-xs text-[#5f6368]">
          {error.message || "데이터베이스 작업 또는 권한 확인 중 문제가 발생했습니다."}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#1a73e8] px-5 py-2 text-xs font-medium text-white hover:bg-[#1557b0]"
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="rounded-full border border-[#dadce0] px-5 py-2 text-xs font-medium text-[#3c4043] hover:bg-[#f8f9fa]"
          >
            홈으로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}