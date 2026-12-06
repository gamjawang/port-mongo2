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

interface FormValues {
  title: string;
  url: string;
  description: string;
}

const EMPTY_FORM: FormValues = {
  title: "",
  url: "",
  description: "",
};

export default function AdminResultsManager({
  initialItems,
}: AdminResultsManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  const [createForm, setCreateForm] = useState<FormValues>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormValues>(EMPTY_FORM);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "파일 업로드에 실패했습니다.",
        });
        return;
      }

      setCreateForm((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : file.name,
        url: data.url,
      }));
      setFeedback({
        type: "success",
        message: `파일이 업로드되었습니다 (${data.url}). 설명을 확인하고 등록하세요.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "파일 업로드 요청 중 오류가 발생했습니다.",
      });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await createSearchItem(createForm);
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
        message: "검색결과 항목이 등록되었습니다.",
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
    });
  };

  const handleUpdateSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await updateSearchItem(id, editForm);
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

      {/* 등록 & 파일 업로드 폼 */}
      <section className="rounded-2xl border border-[#dadce0] bg-white p-6 shadow-2xs">
        <h2 className="text-base font-semibold text-[#202124]">
          새 검색결과 추가 (파일 업로드 또는 링크 입력)
        </h2>

        <div className="mt-4 rounded-xl border border-dashed border-[#dadce0] bg-[#f8f9fa] p-4">
          <label className="block text-xs font-medium text-[#3c4043]">
            파일 업로드 (선택 시 링크 자동 입력)
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            disabled={isUploading || isPending}
            className="mt-2 block w-full text-xs text-[#5f6368] file:mr-3 file:rounded-full file:border-0 file:bg-[#e8f0fe] file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-[#1967d2] hover:file:bg-[#d2e3fc]"
          />
          {isUploading && (
            <p className="mt-1.5 text-xs text-[#1a73e8]">파일 업로드 중...</p>
          )}
        </div>

        <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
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
              placeholder="예: 2026 포트폴리오.pdf 또는 프로젝트 소개"
              className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2 text-sm focus:border-[#1a73e8] focus:outline-none"
            />
          </div>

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
              placeholder="예: /uploads/1700000000_portfolio.pdf 또는 https://..."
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

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending || isUploading}
              className="rounded-full bg-[#1a73e8] px-5 py-2 text-xs font-medium text-white hover:bg-[#1557b0] disabled:bg-[#dadce0]"
            >
              {isPending ? "저장 중..." : "등록하기"}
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
                      <p className="truncate text-xs text-[#006621]">
                        {item.url}
                      </p>
                      <h3 className="mt-0.5 text-base font-medium text-[#1a0dab]">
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