"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { matchSuggestions, SuggestedKeyword } from "@/lib/chosung";

export interface ShortcutItem {
  id: string;
  label: string;
  href: string;
  isCustom?: boolean;
}

const SHORTCUT_COOKIE_NAME = "chrome_custom_shortcuts";
const MAX_CUSTOM_SHORTCUTS = 6; // 추가 바로가기 최대 6개
const MAX_TOTAL_SHORTCUTS = 8; // 기본 + 추가 포함 총 최대 8개

const BASE_SHORTCUTS: ShortcutItem[] = [
  { id: "about", label: "사이트 설명", href: "/about" },
  { id: "login", label: "로그인", href: "/login" },
];

const SPECIAL_KEYWORD_ROUTES: Record<string, string> = {
  "사이트 설명": "/about",
  "사이트설명": "/about",
  "로그인": "/login",
};

function readShortcutsFromCookie(): ShortcutItem[] {
  if (typeof document === "undefined") return [];
  const cookies = document.cookie.split("; ");
  const target = cookies.find((row) => row.startsWith(`${SHORTCUT_COOKIE_NAME}=`));
  if (!target) return [];

  try {
    const rawValue = decodeURIComponent(target.split("=").slice(1).join("="));
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ShortcutItem =>
          item &&
          typeof item.id === "string" &&
          typeof item.label === "string" &&
          typeof item.href === "string"
      )
      .slice(0, MAX_CUSTOM_SHORTCUTS)
      .map((item) => ({ ...item, isCustom: true }));
  } catch {
    return [];
  }
}

function writeShortcutsToCookie(customItems: ShortcutItem[]) {
  if (typeof document === "undefined") return;
  const trimmed = customItems.slice(0, MAX_CUSTOM_SHORTCUTS);
  const encoded = encodeURIComponent(JSON.stringify(trimmed));
  // 30일 유지
  document.cookie = `${SHORTCUT_COOKIE_NAME}=${encoded}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}

function normalizeHref(inputUrl: string): string {
  const trimmed = inputUrl.trim();
  if (!trimmed) return "/";
  if (trimmed.startsWith("/") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export default function HomeWorkspace() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // 검색 입력 및 디바운스 상태
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  // 바로가기 상태 (기본 2개 + 쿠키 저장 커스텀 최대 6개)
  const [customShortcuts, setCustomShortcuts] = useState<ShortcutItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [formError, setFormError] = useState("");

  // 마운트 시 쿠키에서 커스텀 바로가기 복원
  useEffect(() => {
    setCustomShortcuts(readShortcutsFromCookie());
  }, []);

  // 입력값 변경 시 180ms 디바운스 적용
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  // 추천 검색어 후보 (초성/키워드 매칭 대상)
  const suggestions = useMemo<SuggestedKeyword[]>(() => {
    return matchSuggestions(debouncedQuery);
  }, [debouncedQuery]);

  // 표시할 바로가기 목록 (총 최대 8개)
  const visibleShortcuts = useMemo(() => {
    return [...BASE_SHORTCUTS, ...customShortcuts].slice(0, MAX_TOTAL_SHORTCUTS);
  }, [customShortcuts]);

  const canAddMore = customShortcuts.length < MAX_CUSTOM_SHORTCUTS;

  const navigateByQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    const specialRoute = SPECIAL_KEYWORD_ROUTES[trimmed];
    if (specialRoute) {
      router.push(specialRoute);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsFocused(false);
    navigateByQuery(query);
  };

  const handleAddShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!canAddMore) {
      setFormError(`바로가기는 최대 ${MAX_CUSTOM_SHORTCUTS}개까지만 추가할 수 있습니다.`);
      return;
    }

    const cleanLabel = newLabel.trim();
    const cleanUrl = normalizeHref(newUrl);

    if (!cleanLabel || !newUrl.trim()) {
      setFormError("이름과 URL을 모두 입력해 주세요.");
      return;
    }

    const nextCustom: ShortcutItem[] = [
      ...customShortcuts,
      {
        id: `custom-${Date.now()}`,
        label: cleanLabel,
        href: cleanUrl,
        isCustom: true,
      },
    ].slice(0, MAX_CUSTOM_SHORTCUTS);

    setCustomShortcuts(nextCustom);
    writeShortcutsToCookie(nextCustom);
    setNewLabel("");
    setNewUrl("");
    setIsModalOpen(false);
  };

  const handleRemoveCustomShortcut = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextCustom = customShortcuts.filter((item) => item.id !== id);
    setCustomShortcuts(nextCustom);
    writeShortcutsToCookie(nextCustom);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pb-20">
      {/* 구글 스타일 브랜드 로고 */}
      <div className="mb-8 select-none text-center" aria-label="Google File Search">
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">a</span>
          <span className="text-[#FBBC05]">a</span>
          <span className="text-[#4285F4]">m</span>
          <span className="text-[#34A853]">j</span>
          <span className="text-[#EA4335]">a</span>
        </h1>
      </div>

      {/* 검색창 + 초성/추천 드롭다운 */}
      <div className="relative w-full max-w-xl">
        <form onSubmit={handleSearchSubmit} className="w-full">
          <div
            className={`flex h-12 w-full items-center gap-3 rounded-full border bg-white px-4 transition-shadow ${
              isFocused
                ? "border-transparent shadow-md ring-1 ring-black/10"
                : "border-[#dfe1e5] hover:shadow-md"
            }`}
          >
            {/* 돋보기 아이콘 */}
            <span className="text-[#9aa0a6] select-none" aria-hidden="true">
              🔍
            </span>

            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 150)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="검색어 또는 초성 입력 (예: ㅅㅇㅌ ㅅㅁ, ㄹㄱㅇ)"
              aria-label="검색어 또는 초성 입력"
              className="h-full flex-1 bg-transparent text-sm sm:text-base text-[#202124] placeholder-[#5f6368] focus:outline-none"
            />

            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDebouncedQuery("");
                  inputRef.current?.focus();
                }}
                className="text-sm text-[#70757a] hover:text-[#202124]"
                aria-label="검색어 지우기"
              >
                ✕
              </button>
            )}
          </div>
        </form>

        {/* 디바운스 반영 초성/추천 검색어 팝업 */}
        {isFocused && (
          <div className="absolute left-0 right-0 top-13 z-20 rounded-2xl border border-[#dfe1e5] bg-white py-2 shadow-lg">
            <div className="px-4 py-1 text-[11px] font-medium text-[#5f6368]">
              {debouncedQuery.trim()
                ? `"${debouncedQuery.trim()}" 초성·키워드 추천`
                : "추천 검색어 (초성으로도 검색 가능)"}
            </div>

            {suggestions.length > 0 ? (
              <ul>
                {suggestions.map((item) => (
                  <li key={`${item.keyword}-${item.href}`}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setQuery(item.keyword);
                        navigateByQuery(item.keyword);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-[#202124] hover:bg-[#f1f3f4]"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="text-[#9aa0a6]">🕒</span>
                        <span>{item.keyword}</span>
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-[#e8f0fe] px-2 py-0.5 text-[11px] font-medium text-[#1967d2]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-3 text-sm text-[#5f6368]">
                일치하는 추천어가 없습니다. Enter를 눌러 <strong>&ldquo;{debouncedQuery}&rdquo;</strong>로 검색해 보세요.
              </div>
            )}
          </div>
        )}
      </div>

      {/* 검색창 아래 원형 바로가기 그리드 (4열 2행, 최대 8개 + 추가 버튼) */}
      <section aria-label="바로가기" className="mt-8 w-full max-w-md">
        <div className="grid grid-cols-4 gap-x-3 gap-y-5">
          {visibleShortcuts.map((shortcut) => {
            const isExternal = shortcut.href.startsWith("http");
            const cardContent = (
              <div className="group relative flex flex-col items-center gap-2">
                {shortcut.isCustom && (
                  <button
                    type="button"
                    onClick={(e) => handleRemoveCustomShortcut(shortcut.id, e)}
                    title="바로가기 삭제"
                    aria-label={`${shortcut.label} 바로가기 삭제`}
                    className="absolute -right-1 -top-1 z-10 hidden h-5 w-5 items-center justify-center rounded-full bg-[#5f6368] text-[11px] text-white group-hover:flex hover:bg-[#202124]"
                  >
                    ×
                  </button>
                )}
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f3f4] text-base font-semibold text-[#202124] transition-colors group-hover:bg-[#e8eaed]">
                  {Array.from(shortcut.label)[0] || "★"}
                </div>
                <span className="w-full truncate text-center text-xs text-[#202124]">
                  {shortcut.label}
                </span>
              </div>
            );

            if (isExternal) {
              return (
                <a
                  key={shortcut.id}
                  href={shortcut.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg p-1 hover:bg-[#f8f9fa]"
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <button
                key={shortcut.id}
                type="button"
                onClick={() => router.push(shortcut.href)}
                className="block rounded-lg p-1 text-left hover:bg-[#f8f9fa]"
              >
                {cardContent}
              </button>
            );
          })}

          {/* 바로가기 추가 버튼 (커스텀 6개 미만일 때 표시) */}
          {canAddMore && (
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setIsModalOpen(true);
              }}
              className="group flex flex-col items-center gap-2 rounded-lg p-1 hover:bg-[#f8f9fa]"
              aria-label="바로가기 추가"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f3f4] text-xl font-medium text-[#202124] transition-colors group-hover:bg-[#e8eaed]">
                +
              </div>
              <span className="w-full truncate text-center text-xs text-[#202124]">
                바로가기 추가
              </span>
            </button>
          )}
        </div>

        
      </section>

      {/* 바로가기 추가 모달 */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-shortcut-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="add-shortcut-title" className="text-base font-semibold text-[#202124]">
              바로가기 추가
            </h2>

            <form onSubmit={handleAddShortcut} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  이름
                </label>
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="예: GitHub"
                  className="w-full rounded-lg border border-[#dadce0] px-3 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  URL 또는 경로
                </label>
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="예: https://github.com 또는 /about"
                  className="w-full rounded-lg border border-[#dadce0] px-3 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#d93025]">{formError}</p>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full px-4 py-2 text-xs font-medium text-[#5f6368] hover:bg-[#f1f3f4]"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#1a73e8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1557b0]"
                >
                  추가
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}