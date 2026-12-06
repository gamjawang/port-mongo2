export type AboutChatRole = "user" | "assistant";

export interface AboutChatMessage {
  id: string;
  role: AboutChatRole;
  content: string;
  createdAt: string;
}

const ABOUT_STORAGE_KEY = "my_google_file_search_about_chat_v1";

export function loadAboutMessages(): AboutChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ABOUT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (msg): msg is AboutChatMessage =>
        msg &&
        typeof msg.id === "string" &&
        (msg.role === "user" || msg.role === "assistant") &&
        typeof msg.content === "string" &&
        typeof msg.createdAt === "string"
    );
  } catch {
    return [];
  }
}

export function saveAboutMessages(messages: AboutChatMessage[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ABOUT_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // 저장 공간 부족 또는 프라이빗 모드 제한 무시
  }
}

export function clearAboutMessages(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ABOUT_STORAGE_KEY);
  } catch {
    // 무시
  }
}