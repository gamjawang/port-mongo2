const CHOSUNG_LIST = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ",
  "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const CHOSUNG_PERIOD = 588; // 21(중성) * 28(종성)

export interface SuggestedKeyword {
  keyword: string;
  href: string;
  badge?: string;
}

export const DEFAULT_SUGGESTIONS: SuggestedKeyword[] = [
  { keyword: "사이트 설명", href: "/about", badge: "AI" },
  { keyword: "로그인", href: "/login", badge: "Auth" },
  { keyword: "포트폴리오", href: "/search?q=포트폴리오", badge: "검색" },
];

/**
 * 문자열에서 한글 음절의 초성만 추출합니다.
 * 예: "사이트 설명" -> "ㅅㅇㅌ ㅅㅁ"
 */
export function extractChosung(text: string): string {
  let result = "";
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (code >= HANGUL_START && code <= HANGUL_END) {
      const chosungIndex = Math.floor((code - HANGUL_START) / CHOSUNG_PERIOD);
      result += CHOSUNG_LIST[chosungIndex];
    } else {
      result += char;
    }
  }
  return result;
}

/**
 * 검색어가 초성(자음/공백) 위주로 입력되었는지 확인합니다.
 */
export function isChosungQuery(query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;
  return /^[ㄱ-ㅎ\s]+$/.test(trimmed);
}

/**
 * 입력값(일반 텍스트 또는 초성)에 맞는 추천 검색어를 반환합니다.
 */
export function matchSuggestions(
  rawQuery: string,
  candidates: SuggestedKeyword[] = DEFAULT_SUGGESTIONS
): SuggestedKeyword[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return candidates;

  const chosungMode = isChosungQuery(q);
  const compactQ = q.replace(/\s+/g, "");

  return candidates.filter((item) => {
    const target = item.keyword.toLowerCase();
    const compactTarget = target.replace(/\s+/g, "");

    if (!chosungMode) {
      return target.includes(q) || compactTarget.includes(compactQ);
    }

    const itemChosung = extractChosung(item.keyword).toLowerCase();
    const compactItemChosung = itemChosung.replace(/\s+/g, "");

    return (
      itemChosung.includes(q) ||
      compactItemChosung.includes(compactQ) ||
      target.includes(q)
    );
  });
}