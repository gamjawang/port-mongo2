"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { signupWithCredentials, SignupActionState } from "@/lib/action/signup";

const initialState: SignupActionState = {};

export default function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signupWithCredentials,
    initialState
  );

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="w-full rounded-3xl border border-[#dadce0] bg-white p-8 shadow-2xs">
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
            회원가입
          </h1>
          <p className="mt-1 text-xs text-[#5f6368]">
            계정을 만들고 파일 검색 포털을 이용해 보세요.
          </p>
        </div>

        {state.success ? (
          <div className="mt-6 rounded-2xl border border-[#ceead6] bg-[#e6f4ea] p-4 text-center">
            <p className="text-sm font-semibold text-[#137333]">
              회원가입이 완료되었습니다!
            </p>
            <p className="mt-1 text-xs text-[#137333]">
              등록된 이메일: <strong>{state.email}</strong>
            </p>
            <div className="mt-4 flex items-center justify-center gap-2.5">
              <Link
                href="/login"
                className="rounded-full bg-[#1a73e8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1557b0]"
              >
                로그인하러 가기
              </Link>
              <Link
                href="/"
                className="rounded-full border border-[#dadce0] bg-white px-4 py-2 text-xs font-medium text-[#202124] hover:bg-[#f8f9fa]"
              >
                메인 홈
              </Link>
            </div>
          </div>
        ) : (
          <form action={formAction} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-xs font-medium text-[#3c4043]"
              >
                이름
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="홍길동"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#202124] placeholder-[#80868b] focus:border-[#1a73e8] focus:outline-none focus:ring-1 focus:ring-[#1a73e8]"
              />
            </div>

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
                비밀번호 (6자 이상)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="비밀번호 입력"
                className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#202124] placeholder-[#80868b] focus:border-[#1a73e8] focus:outline-none focus:ring-1 focus:ring-[#1a73e8]"
              />
            </div>

            <div>
              <label
                htmlFor="passwordConfirm"
                className="mb-1 block text-xs font-medium text-[#3c4043]"
              >
                비밀번호 확인
              </label>
              <input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="비밀번호 재입력"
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
              {isPending ? "가입 처리 중..." : "회원가입"}
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-[#f1f3f4] pt-4 text-xs text-[#5f6368]">
          <Link href="/" className="hover:text-[#1a73e8] hover:underline">
            ← 메인 홈으로
          </Link>
          <Link href="/login" className="hover:text-[#1a73e8] hover:underline">
            이미 계정이 있나요? 로그인
          </Link>
        </div>
      </div>
    </div>
  );
}