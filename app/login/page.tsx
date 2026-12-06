import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import LoginForm from "@/components/LoginForm";
import { logoutAction } from "@/lib/action/auth";

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  await connection();

  const resolved = await searchParams;
  const rawCallback = resolved.callbackUrl;
  const callbackUrl =
    rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";

  const session = await auth();

  if (session?.user) {
    return (
      <div className="w-full max-w-md rounded-3xl border border-[#dadce0] bg-white p-8 text-center shadow-2xs">
        <p className="text-xs font-semibold text-[#1e8e3e]">세션 활성</p>
        <h1 className="mt-2 text-lg font-semibold text-[#202124]">
          이미 로그인되어 있습니다
        </h1>
        <p className="mt-1 text-xs text-[#5f6368]">
          계정:{" "}
          <strong className="text-[#202124]">
            {session.user.name || session.user.email}
          </strong>{" "}
          ({session.user.role})
        </p>
<form action={logoutAction}>
  <button
    type="submit"
    className="rounded-full border border-[#f6aea9] px-4 py-2 text-xs font-medium text-[#c5221f] hover:bg-[#fce8e6]"
  >
    로그아웃
  </button>
</form>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          
          {session.user.role === "admin" && (
            <Link
              href="/admin/results"
              className="rounded-full border border-[#dadce0] px-4 py-2 text-xs font-medium text-[#202124] hover:bg-[#f8f9fa]"
            >
              관리자 페이지
            </Link>
          )}
          <Link
            href="/"
            className="rounded-full border border-[#dadce0] px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-[#f8f9fa]"
          >
            메인 홈
          </Link>
          
        </div>
      </div>
    );
  }

  return <LoginForm callbackUrl={callbackUrl} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-12">
      <Suspense
        fallback={
          <div className="text-xs text-[#5f6368]">로그인 화면 준비 중...</div>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}