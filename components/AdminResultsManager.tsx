// src/components/AdminResultsManager.tsx
"use client";

import React, { useState, useTransition } from "react";
import {
  createSearchItem,
  deleteSearchItem,
  SearchItemDTO,
  updateSearchItem,
} from "@/lib/action/search";

interface AdminResultsManagerProps {
  initialItems: SearchItemDTO[];
}

type CreateMode = "page" | "link";

interface FormValues {
  title: string;
  url: string;
  description: string;
  slug: string;
  content: string;
}

const EMPTY_FORM: FormValues = {
  title: "",
  url: "",
  description: "",
  slug: "",
  content: "",
};

function toSlugPreview(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export default function AdminResultsManager({
  initialItems,
}: AdminResultsManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<CreateMode>("page");
  const [createForm, setCreateForm] = useState<FormValues>(EMPTY_FORM);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormValues>(EMPTY_FORM);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleModeChange = (nextMode: CreateMode) => {
    setMode(nextMode);
    setFeedback(null);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const payload =
      mode === "page"
        ? {
            title: createForm.title,
            description: createForm.description,
            slug: createForm.slug,
            content: createForm.content,
          }
        : {
            title: createForm.title,
            url: createForm.url,
            description: createForm.description,
          };

    startTransition(async () => {
      const res = await createSearchItem(payload);
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: res.error || "등록에 실패했습니다.",
        });
        return;
      }

      setCreateForm(EMPTY_FORM);
      setFeedback({
        type: "success",
        message:
          mode === "page"
            ? "새 페이지가 생성되고 검색결과에 등록되었습니다."
            : "외부 링크 검색결과가 등록되었습니다.",
      });
    });
  };

  const startEditing = (item: SearchItemDTO) => {
    setFeedback(null);
    setEditingId(item.id);
    setEditForm({
      title: item.title,
      url: item.url,
      description: item.description,
      slug: item.slug ?? "",
      content: item.content ?? "",
    });
  };

  const handleUpdateSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    setFeedback(null);

    const isPageItem = Boolean(editForm.slug.trim() || editForm.content.trim());
    const payload = isPageItem
      ? {
          title: editForm.title,
          description: editForm.description,
          slug: editForm.slug,
          content: editForm.content,
        }
      : {
          title: editForm.title,
          url: editForm.url,
          description: editForm.description,
        };

    startTransition(async () => {
      const res = await updateSearchItem(id, payload);
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: res.error || "수정에 실패했습니다.",
        });
        return;
      }

      setEditingId(null);
      setFeedback({
        type: "success",
        message: "검색결과 항목이 수정되었습니다.",
      });
    });
  };

  const handleDelete = (id: string, title: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteSearchItem(id);
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: res.error || `"${title}" 삭제에 실패했습니다.`,
        });
        return;
      }

      if (editingId === id) {
        setEditingId(null);
      }
      setFeedback({
        type: "success",
        message: `"${title}" 항목이 삭제되었습니다.`,
      });
    });
  };

  const previewSlug = toSlugPreview(createForm.slug);

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "success"
              ? "border-[#ceead6] bg-[#e6f4ea] text-[#137333]"
              : "border-[#f6aea9] bg-[#fce8e6] text-[#c5221f]"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* 등록 폼: 새 페이지 작성 / 외부 링크 등록 탭 */}
      <section className="rounded-2xl border border-[#dadce0] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#202124]">
            새 검색결과 추가
          </h2>

          <div className="flex gap-2" role="tablist" aria-label="등록 방식 선택">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "page"}
              onClick={() => handleModeChange("page")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                mode === "page"
                  ? "bg-[#1a73e8] text-white"
                  : "border border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f8f9fa]"
              }`}
            >
              새 페이지 작성
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "link"}
              onClick={() => handleModeChange("link")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                mode === "link"
                  ? "bg-[#1a73e8] text-white"
                  : "border border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f8f9fa]"
              }`}
            >
              외부 링크 등록
            </button>
          </div>
        </div>

        <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#3c4043]">
              제목 (title) *
            </label>
            <input
              type="text"
              required
              value={createForm.title}
              onChange={(e) =>
                setCreateForm({ ...createForm, title: e.target.value })
              }
              placeholder={
                mode === "page"
                  ? "예: 프로젝트 회고 및 아키텍처 정리"
                  : "예: GitHub 저장소"
              }
              className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
            />
          </div>

          {mode === "page" ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  페이지 주소 슬러그 (slug)
                </label>
                <input
                  type="text"
                  value={createForm.slug}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, slug: e.target.value })
                  }
                  placeholder="예: project-retrospective (비워두면 자동 생성)"
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#5f6368]">
                  생성될 링크:{" "}
                  <span className="font-medium text-[#006621]">
                    /p/{previewSlug || "page-자동생성"}
                  </span>
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  검색결과 요약 설명 (description) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, description: e.target.value })
                  }
                  placeholder="검색 결과 목록에 노출될 한두 문장 요약을 입력하세요."
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  페이지 본문 (content) *
                </label>
                <textarea
                  required
                  rows={8}
                  value={createForm.content}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, content: e.target.value })
                  }
                  placeholder="작성한 본문이 /p/[slug] 페이지에 표시됩니다."
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#1a73e8] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  링크 (url) *
                </label>
                <input
                  type="text"
                  required
                  value={createForm.url}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, url: e.target.value })
                  }
                  placeholder="예: https://github.com/username/project"
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#3c4043]">
                  설명 (description) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, description: e.target.value })
                  }
                  placeholder="검색 결과 제목과 링크 아래에 표시될 설명을 입력하세요."
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-[#1a73e8] px-5 py-2 text-xs font-medium text-white hover:bg-[#1557b0] disabled:bg-[#dadce0]"
            >
              {isPending
                ? "저장 중..."
                : mode === "page"
                ? "페이지 발행 및 등록"
                : "링크 등록하기"}
            </button>
          </div>
        </form>
      </section>

      {/* 등록된 목록 */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#202124]">
          등록된 항목 ({initialItems.length}건)
        </h2>

        {initialItems.length === 0 ? (
          <div className="rounded-2xl border border-[#dadce0] bg-[#f8f9fa] p-8 text-center text-sm text-[#5f6368]">
            등록된 검색결과가 없습니다.
          </div>
        ) : (
          initialItems.map((item) => {
            const isEditing = editingId === item.id;
            const isPage = Boolean(item.slug || item.content);

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#dadce0] bg-white p-5"
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleUpdateSubmit(e, item.id)}
                    className="space-y-3"
                  >
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#3c4043]">
                        제목
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm({ ...editForm, title: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#dadce0] px-3 py-1.5 text-sm"
                      />
                    </div>

                    {editForm.slug || editForm.content ? (
                      <>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#3c4043]">
                            슬러그 (slug)
                          </label>
                          <input
                            type="text"
                            value={editForm.slug}
                            onChange={(e) =>
                              setEditForm({ ...editForm, slug: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#dadce0] px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#3c4043]">
                            설명
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={editForm.description}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                description: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[#dadce0] px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#3c4043]">
                            본문 (content)
                          </label>
                          <textarea
                            rows={6}
                            value={editForm.content}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                content: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[#dadce0] px-3 py-1.5 text-sm leading-relaxed"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#3c4043]">
                            링크 (URL)
                          </label>
                          <input
                            type="text"
                            required
                            value={editForm.url}
                            onChange={(e) =>
                              setEditForm({ ...editForm, url: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#dadce0] px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#3c4043]">
                            설명
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={editForm.description}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                description: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[#dadce0] px-3 py-1.5 text-sm"
                          />
                        </div>
                      </>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-[#dadce0] px-4 py-1.5 text-xs font-medium text-[#3c4043] hover:bg-[#f8f9fa]"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="rounded-full bg-[#1a73e8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1557b0]"
                      >
                        저장
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#f1f3f4] px-2 py-0.5 text-[10px] font-medium text-[#3c4043]">
                          {isPage ? "페이지" : "외부 링크"}
                        </span>
                        <p className="truncate text-xs text-[#006621]">
                          {item.url}
                        </p>
                      </div>
                      <h3 className="mt-1 text-base font-medium text-[#1a0dab]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#4d5156]">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => startEditing(item)}
                        className="rounded-full border border-[#dadce0] px-3.5 py-1.5 text-xs font-medium text-[#202124] hover:bg-[#f8f9fa]"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(item.id, item.title)}
                        className="rounded-full border border-[#f6aea9] px-3.5 py-1.5 text-xs font-medium text-[#c5221f] hover:bg-[#fce8e6]"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}