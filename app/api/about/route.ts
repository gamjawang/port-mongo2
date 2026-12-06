// src/app/api/about/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  checkAboutRateLimit,
  MAX_ABOUT_INPUT_CHARS,
  MAX_ABOUT_OUTPUT_TOKENS,
} from "@/lib/rateLimit";

const MAX_HISTORY_ITEMS = 6;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkAboutRateLimit(ip);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `요청이 너무 많습니다. ${rate.retryAfterSeconds}초 후에 다시 시도해 주세요.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: { message?: unknown; history?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식입니다." }, { status: 400 });
  }

  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
  if (!rawMessage) {
    return NextResponse.json({ error: "질문을 입력해 주세요." }, { status: 400 });
  }
  if (rawMessage.length > MAX_ABOUT_INPUT_CHARS) {
    return NextResponse.json(
      { error: `질문은 ${MAX_ABOUT_INPUT_CHARS}자 이내로 입력해 주세요.` },
      { status: 400 }
    );
  }

  const safeHistory = Array.isArray(body.history)
    ? body.history
        .slice(-MAX_HISTORY_ITEMS)
        .filter(
          (item): item is { role: "user" | "model"; text: string } =>
            Boolean(item) &&
            (item.role === "user" || item.role === "model") &&
            typeof item.text === "string"
        )
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.slice(0, MAX_ABOUT_INPUT_CHARS) }],
        }))
    : [];

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI 안내 설정이 완료되지 않았습니다." },
      { status: 503 }
    );
  }

  const systemInstruction = [
    "당신은 포트폴리오 검색 플랫폼 'Gaamja'의 사이트 안내 도우미입니다.",
    "Gaamja의 기능(검색, 'all' 전체 조회, 관리자 페이지 작성 /p/[slug], 외부 링크 등록, 회원 인증)에 대해서만 간결하게 3~5문장 이내로 답변하세요.",
    "/ : 초성·추천 검색창, 쿠키 저장 원형 바로가기, 우측 상단 아바타 및 로그인/로그아웃./search : 검색어(q) 기반 일치 결과 필터링 및 링크/제목/설명 표시./about : AI 사이트 설명 및 채팅, 대화 내역은 DB가 아닌 브라우저 localStorage에만 저장./login & /signup : 이메일/비밀번호 로그인(세션 발급), 로그아웃, 회원가입 기능./admin/results : role === admin 전용 검색결과 등록·수정·삭제(CRUD)/unauthorized : 관리자 권한이 없을 때 안내 페이지.",
    "사이트와 무관한 일반 코딩/창작/장문 생성 요청은 정중히 거절하세요.",
  ].join(" ");

  const model = "gemini-3.5-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          ...safeHistory,
          { role: "user", parts: [{ text: rawMessage }] },
        ],
        generationConfig: {
          maxOutputTokens: MAX_ABOUT_OUTPUT_TOKENS,
          temperature: 0.4,
        },
      }),
    }
  );

  if (!res.ok) {
    return NextResponse.json(
      { error: "AI 응답을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 502 }
    );
  }

  const data = await res.json();
  const reply =
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    "답변을 생성하지 못했습니다.";

  return NextResponse.json({ reply });
}