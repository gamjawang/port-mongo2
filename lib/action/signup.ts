"use server";

import { createUser } from "@/lib/user";

export interface SignupActionState {
  error?: string;
  success?: boolean;
  email?: string;
}

export async function signupWithCredentials(
  _prevState: SignupActionState,
  formData: FormData
): Promise<SignupActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  if (!name || !email || !password || !passwordConfirm) {
    return { error: "이름, 이메일, 비밀번호, 비밀번호 확인을 모두 입력해 주세요." };
  }

  if (password.length < 6) {
    return { error: "비밀번호는 6자 이상으로 입력해 주세요." };
  }

  if (password !== passwordConfirm) {
    return { error: "비밀번호와 비밀번호 확인이 일치하지 않습니다." };
  }

  try {
    const created = await createUser({
      name,
      email,
      password,
      role: "user",
    });

    return {
      success: true,
      email: created.email,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "회원가입 처리 중 오류가 발생했습니다.",
    };
  }
}