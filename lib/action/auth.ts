"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { headers } from "next/headers";
import { checkSignupRateLimit } from "@/lib/rateLimit"; // 필요한 함수로 import

async function getActionClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return h.get("x-real-ip") ?? "unknown";
}

export interface LoginActionState {
  error?: string;
}

function getSafeRedirectUrl(rawUrl?: string | null): string {
  if (!rawUrl) return "/";
  if (rawUrl.startsWith("/") && !rawUrl.startsWith("//")) {
    return rawUrl;
  }
  return "/";
}

export async function loginWithCredentials(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = getSafeRedirectUrl(
    String(formData.get("callbackUrl") ?? "/")
  );

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 모두 입력해 주세요." };
  }

  const ip = await getActionClientIp();
  const rate = checkSignupRateLimit(`${ip}:${email.toLowerCase()}`);
  if (!rate.allowed) {
    return {
      error: `시도가 너무 많습니다. ${rate.retryAfterSeconds}초 후에 다시 시도해 주세요.`,
    };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
      }
      return { error: "로그인 처리 중 인증 오류가 발생했습니다." };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}