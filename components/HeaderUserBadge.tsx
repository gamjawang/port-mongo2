import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { logoutAction } from "@/lib/action/auth";

const AVATAR_COLORS = [
  "#1a73e8", // Google Blue
  "#d93025", // Google Red
  "#1e8e3e", // Google Green
  "#f9ab00", // Google Yellow
  "#9334e6", // Purple
  "#00897b", // Teal
  "#e8710a", // Orange
  "#5f6368", // Slate
];

function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitial(name?: string | null, email?: string | null): string {
  const source = (name?.trim() || email?.trim() || "G").toUpperCase();
  return Array.from(source)[0] || "G";
}

export default async function HeaderUserBadge() {
  await connection();

  let session: {
    user?: { name?: string | null; email?: string | null; role?: string };
  } | null = null;

  try {
    session = await auth();
  } catch {
    session = null;
  }

  const isLoggedIn = Boolean(session?.user);
  const userName = session?.user?.name || session?.user?.email || "게스트";
  const initial = getInitial(session?.user?.name, session?.user?.email);
  const avatarBg = getAvatarColor(userName);

  return (
    <div className="flex items-center gap-3">
      {isLoggedIn ? (
        <>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-full border border-[#dadce0] px-3 py-1 text-xs font-medium text-[#3c4043] transition-colors hover:bg-[#f1f3f4]"
            >
              로그아웃
            </button>
          </form>

          <Link
            href="/login"
            title={`${userName} (${session?.user?.role ?? "user"})`}
            style={{ backgroundColor: avatarBg }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white shadow-xs transition-transform hover:scale-105"
            aria-label={`현재 사용자: ${userName}`}
          >
            {initial}
          </Link>
        </>
      ) : (
        <>
          <Link
            href="/login"
            title="로그인하기"
            style={{ backgroundColor: avatarBg }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white shadow-xs transition-transform hover:scale-105"
            aria-label="게스트 아바타 (로그인하기)"
          >
            {initial}
          </Link>
        </>
      )}
    </div>
  );
}