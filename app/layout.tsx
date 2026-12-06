import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import "./globals.css";
import HeaderUserBadge from "@/components/HeaderUserBadge";

export const metadata: Metadata = {
  title: "Chrome File Search Portfolio",
  description: "구글 크롬 스타일 파일 검색 및 포트폴리오 페이지",
};

function UserBadgeFallback() {
  return (
    <div className="flex items-center gap-2">
      <div className="h-4 w-12 animate-pulse rounded bg-[#f1f3f4]" />
      <div className="h-9 w-9 animate-pulse rounded-full bg-[#e8eaed]" />
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-white text-[#202124] antialiased selection:bg-[#d2e3fc] selection:text-[#174ea6]">
        <header className="flex h-16 w-full items-center justify-between px-4 sm:px-6 text-sm">
          <nav className="flex items-center gap-4 text-[#3c4043]">
            <Link href="/" className="hover:underline">
              홈
            </Link>
            <Link href="/about" className="hover:underline">
              사이트 질문
            </Link>
            <Link href="/admin/results" className="hover:underline">
              관리자
            </Link>
          </nav>

          <Suspense fallback={<UserBadgeFallback />}>
            <HeaderUserBadge />
          </Suspense>
        </header>

        <main className="flex min-h-[calc(100vh-4rem)] flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}