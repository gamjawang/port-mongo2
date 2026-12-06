import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAllSearchItemsForAdmin } from "@/lib/action/search";
import AdminResultsManager from "@/components/AdminResultsManager";

async function AdminResultsContent() {
  await connection();
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    redirect("/unauthorized");
  }

  const items = await getAllSearchItemsForAdmin();

  return (
    <>
      <div className="mb-6 border-b border-[#dadce0] pb-4">
        <span className="inline-block rounded-full bg-[#e8f0fe] px-3 py-0.5 text-xs font-medium text-[#1967d2]">
          Admin Only · role: {session.user.role}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#202124]">
          검색결과 관리 (등록 · 수정 · 삭제)
        </h1>
        <p className="mt-1 text-xs text-[#5f6368]">
          파일 링크 검색 결과 항목을 추가, 수정, 삭제할 수 있습니다.
        </p>
      </div>

      <AdminResultsManager initialItems={items} />
    </>
  );
}

export default function AdminResultsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Suspense
        fallback={
          <div className="py-12 text-center text-xs text-[#5f6368]">
            관리자 권한 및 목록을 불러오는 중...
          </div>
        }
      >
        <AdminResultsContent />
      </Suspense>
    </div>
  );
}