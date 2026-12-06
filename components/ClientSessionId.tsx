"use client";

import { useEffect, useState } from "react";

export function ClientSessionId() {
  const [clientId, setClientId] = useState<string>("");

  useEffect(() => {
    // 브라우저 마운트 이후에만 클라이언트 ID 생성
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().slice(0, 8)
        : String(Date.now()).slice(-8);
    setClientId(id);
  }, []);

  if (!clientId) {
    return <span className="text-[11px] text-[#80868b]">ID 준비 중...</span>;
  }

  return (
    <span className="text-[11px] text-[#5f6368]">Client ID: {clientId}</span>
  );
}