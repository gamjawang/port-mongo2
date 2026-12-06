// src/app/api/about/route.ts
import { NextRequest, NextResponse } from "next/server";

const SITE_CONTEXT = `
당신은 "Gaamja" 포트폴리오 사이트의 안내 AI입니다.
사이트 특징:
1. 구글 크롬/구글 메인 스타일을 모티브로 만든 포트폴리오 검색 사이트입니다.
2. 기술 스택: Next.js (App Router), React 19, Tailwind v4, MongoDB (Mongoose), Auth.js.
3. 검색 결과(SearchItem) 구조: title(제목), url(링크), description(설명) 중심으로 구성되며, 관리자가 파일을 업로드(/api/upload)하거나 외부 링크를 등록하면 /search에서 일치하는 결과만 보여줍니다.
4. 주요 페이지 및 기능:
  - / : 브랜드 로고, 초성·추천 검색창, 쿠키 저장 원형 바로가기, 우측 상단 아바타 및 로그인/로그아웃.
  - /search : 검색어(q) 기반 일치 결과 필터링 및 링크/제목/설명 표시.
  - /about : AI 사이트 설명 및 채팅, 대화 내역은 DB가 아닌 브라우저 localStorage에만 저장.
  - /login & /signup : 이메일/비밀번호 로그인(세션 발급), 로그아웃, 회원가입 기능.
  - /admin/results : role === "admin" 전용 검색결과 등록·수정·삭제(CRUD), 파일 업로드(/api/upload) 및 revalidatePath('/search'), revalidatePath('/admin/results').
  - /unauthorized : 관리자 권한이 없을 때 안내 페이지.
대화 기록은 서버/DB에 저장하지 않으며, 한국어로 친절하고 명확하게 답변하세요.
`.trim();

function buildFallbackReply(question: string): string {
  const q = question.toLowerCase();

  if (q.includes("파일") || q.includes("링크") || q.includes("업로드")) {
    return [
      "관리자(`/admin/results`)에서 파일을 업로드(`/api/upload`)하거나 링크(`url`)를 직접 등록할 수 있습니다.",
      "- 검색 결과(`SearchItem`)는 **제목(`title`), 링크(`url`), 설명(`description`)**으로 구성됩니다.",
      "- `/search`에서 검색어(`q`)와 일치하는 항목만 찾아 링크·제목·설명 형태로 보여줍니다.",
    ].join("\n");
  }

  if (
    q.includes("관리자") ||
    q.includes("admin") ||
    q.includes("권한") ||
    q.includes("검색") ||
    q.includes("로그인") ||
    q.includes("회원가입")
  ) {
    return [
      "**주요 인증·검색·관리자 흐름**은 다음과 같습니다.",
      "- **인증(`/login`, `/signup`):** 회원가입으로 계정을 만들고 로그인 세션을 발급하며, 로그아웃으로 세션을 종료할 수 있습니다.",
      "- **검색(`/`, `/search`):** 메인에서 검색 후 `/search?q=...`에서 MongoDB의 일치 항목만 필터링합니다.",
      "- **관리자(`/admin/results`):** `role === \"admin\"`인 계정만 등록·수정·삭제와 파일 업로드가 가능하며, 일반 사용자나 비로그인 상태는 `/unauthorized`로 안내됩니다.",
    ].join("\n");
  }

  return "현재 Gemini 응답을 불러오지 못했습니다. GEMINI_API_KEY 설정과 네트워크 상태를 확인한 뒤 다시 시도해 주세요.";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt) {
      return NextResponse.json(
        { error: "질문 내용을 입력해 주세요." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({
        reply: buildFallbackReply(prompt),
        source: "fallback",
        reason: "MISSING_API_KEY",
      });
    }

    const model = "gemini-3.8-flash";
const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SITE_CONTEXT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error("[/api/about] Gemini API error:", response.status, errText);
      return NextResponse.json({
        reply: buildFallbackReply(prompt),
        source: "fallback",
        reason: `HTTP_${response.status}`,
      });
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    const text = Array.isArray(parts)
      ? parts
          .map((part: { text?: string }) => part?.text ?? "")
          .join("")
          .trim()
      : "";

    if (!text) {
      return NextResponse.json({
        reply: buildFallbackReply(prompt),
        source: "fallback",
        reason: "EMPTY_RESPONSE",
      });
    }

    // 대화 내역은 서버/DB에 저장하지 않고 응답만 반환
    return NextResponse.json({
      reply: text,
      source: "gemini",
    });
  } catch (error) {
    console.error("[/api/about] Unexpected error:", error);
    return NextResponse.json(
      { error: "AI 답변을 생성하는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}