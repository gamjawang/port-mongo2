"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { loginWithCredentials, LoginActionState } from "@/lib/action/auth";

interface LoginFormProps {
  callbackUrl: string;
}

const initialState: LoginActionState = {};

export default function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginWithCredentials,
    initialState
  );

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="w-full rounded-3xl border border-[#dadce0] bg-white p-8 shadow-2xs">
        {/* 브랜드 로고 & 타이틀 */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-block select-none text-2xl font-bold tracking-tight"
          >
            <span className="text-[#4285F4]">G</span>
            <span className="text-[#EA4335]">o</span>
            <span className="text-[#FBBC05]">o</span>
            <span className="text-[#4285F4]">g</span>
            <span className="text-[#34A853]">l</span>
            <span className="text-[#EA4335]">e</span>
            <span className="ml-1.5 text-base font-medium text-[#5f6368]">
              Files
            </span>
          </Link>

          <h1 className="mt-4 text-xl font-semibold text-[#202124]">
            로그인
          </h1>
          <p className="mt-1 text-xs text-[#5f6368]">
            계정으로 로그인하여 세션을 발급받고 관리자 기능을 이용하세요.
          </p>
        </div>

        {/* 로그인 폼 */}
        <form action={formAction} className="mt-6 space-y-4">
          <input type="hidden" name="callbackUrl" value={callbackUrl} />

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-xs font-medium text-[#3c4043]"
            >
              이메일
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#202124] placeholder-[#80868b] focus:border-[#1a73e8] focus:outline-none focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-xs font-medium text-[#3c4043]"
            >
              비밀번호
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="비밀번호 입력"
              className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#202124] placeholder-[#80868b] focus:border-[#1a73e8] focus:outline-none focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          {state.error && (
            <div
              role="alert"
              className="rounded-xl border border-[#f6aea9] bg-[#fce8e6] px-3.5 py-2.5 text-xs font-medium text-[#c5221f]"
            >
              {state.error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 w-full rounded-full bg-[#1a73e8] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1557b0] disabled:bg-[#dadce0]"
          >
            {isPending ? "로그인 중..." : "로그인"}
          </button>
        </form>

        {/* 하단 안내 및 이동 링크 */}
        <div className="mt-6 flex items-center justify-between border-t border-[#f1f3f4] pt-4 text-xs text-[#5f6368]">
          <Link href="/" className="hover:text-[#1a73e8] hover:underline">
            ← 메인 홈으로
          </Link>
          <Link href="/signup" className="hover:text-[#1a73e8] hover:underline">
  회원가입
</Link>
        </div>
      </div>
    </div>
  );
}