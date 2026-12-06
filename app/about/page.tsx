"use client";

import React, { useEffect, useState } from "react";
import {
  AboutChatMessage,
  clearAboutMessages,
  loadAboutMessages,
  saveAboutMessages,
} from "@/lib/aboutStorage";

const QUICK_QUESTIONS = [
  {
    id: "q1",
    label: "이 사이트의 목적과 기능이 뭐예요?",
    prompt: "이 사이트의 목적과 이 사이트의 기능에 대해 쉽게 설명해 주세요.",
  },
  {
    id: "q2",
    label: "검색 기능과 관리자 권한·수정 흐름을 알려주세요.",
    prompt: "검색 기능과 관리자 권한 확인 및 검색결과 수정 흐름을 알려주세요.",
  },
];

export default function AboutPage() {
  const [messages, setMessages] = useState<AboutChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 마운트 시 localStorage에서 대화 내역 복원
  useEffect(() => {
    const saved = loadAboutMessages();
    setMessages(saved);
  }, []);

  const sendQuestion = async (questionText: string) => {
  const trimmed = questionText.trim();
  if (!trimmed || isLoading) return;

  setErrorMsg("");
  setIsLoading(true);

  const userMessage: AboutChatMessage = {
    id: `user-${Date.now()}`,
    role: "user",
    content: trimmed,
    createdAt: new Date().toISOString(),
  };

  const updatedWithUser = [...messages, userMessage];
  setMessages(updatedWithUser);
  saveAboutMessages(updatedWithUser);

  const historyPayload = messages.slice(-6).map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    text: m.content,
  }));

  try {
    const res = await fetch("/api/about", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: trimmed,
        history: historyPayload,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || "답변을 가져오지 못했습니다.");
    }

    const aiMessage: AboutChatMessage = {
      id: `ai-${Date.now() + 1}`,
      role: "assistant",
      content: String(data?.reply ?? ""),
      createdAt: new Date().toISOString(),
    };

    const finalMessages = [...updatedWithUser, aiMessage];
    setMessages(finalMessages);
    saveAboutMessages(finalMessages);
  } catch (err) {
    setErrorMsg(
      err instanceof Error ? err.message : "AI 요청 중 오류가 발생했습니다."
    );
  } finally {
    setIsLoading(false);
  }
};

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = input;
    setInput("");
    await sendQuestion(current);
  };

  const handleClearChat = () => {
    clearAboutMessages();
    setMessages([]);
    setErrorMsg("");
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6">
      {/* 상단 헤더 */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dadce0] pb-5">
        <div>
          
          <h1 className="mt-2 text-2xl font-bold text-[#202124]">
            사이트 설명
          </h1>
        </div>

        <button
          type="button"
          onClick={handleClearChat}
          className="rounded-full border border-[#dadce0] px-4 py-2 text-xs font-medium text-[#3c4043] hover:bg-[#f8f9fa]"
        >
          대화 지우기
        </button>
      </div>

      {/* 추천 질문 버튼 2개 */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q.id}
            type="button"
            disabled={isLoading}
            onClick={() => sendQuestion(q.prompt)}
            className="rounded-2xl border border-[#dadce0] bg-[#f8f9fa] p-4 text-left text-sm font-medium text-[#202124] transition-colors hover:border-[#1a73e8] hover:bg-[#e8f0fe]/40 disabled:opacity-50"
          >
            <span className="block text-[11px] font-semibold text-[#1a73e8]">
              추천 질문
            </span>
            <span className="mt-1 block">{q.label}</span>
          </button>
        ))}
      </div>

      {/* 대화 내역 영역 */}
      <section
        aria-label="AI 사이트 설명 대화"
        className="mt-6 flex-1 space-y-4 rounded-2xl border border-[#dadce0] bg-white p-4 sm:p-5"
      >
        {messages.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5f6368]">
            위의 질문 버튼 2개 중 하나를 누르거나 아래 입력창에 궁금한 점을 입력해 보세요.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#1a73e8] text-white"
                    : "bg-[#f1f3f4] text-[#202124]"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-[#f1f3f4] px-4 py-3 text-xs text-[#5f6368]">
              AI가 사이트 설명을 정리하는 중입니다...
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="text-xs font-medium text-[#d93025]">{errorMsg}</p>
        )}
      </section>

      {/* 채팅 입력창 */}
      <form
        onSubmit={handleFormSubmit}
        className="mt-4 flex items-center gap-2 rounded-full border border-[#dfe1e5] bg-white px-4 py-2 shadow-2xs focus-within:border-[#1a73e8] focus-within:ring-1 focus-within:ring-[#1a73e8]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="사이트에 대해 궁금한 점을 입력하세요..."
          aria-label="사이트 설명 질문 입력"
          className="flex-1 bg-transparent text-sm text-[#202124] placeholder-[#5f6368] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="rounded-full bg-[#1a73e8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1557b0] disabled:bg-[#dadce0]"
        >
          전송
        </button>
      </form>
    </div>
  );
}