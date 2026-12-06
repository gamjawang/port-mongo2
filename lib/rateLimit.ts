type FixedBucket = { count: number; windowStart: number }

const ABOUT_WINDOW_MS = 60_000 // 1분
const ABOUT_MAX_REQUESTS = 10 // 1분에 10번까지만 허용
export const MAX_ABOUT_INPUT_CHARS = 500
export const MAX_ABOUT_OUTPUT_TOKENS = 1024

const aboutBuckets = new Map<string, FixedBucket>()

export type FixedRateLimitResult = {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

export function checkAboutRateLimit(identifier: string): FixedRateLimitResult {
  const key = identifier.trim().toLowerCase() || 'unknown'
  const now = Date.now()
  const bucket = aboutBuckets.get(key)

  if (!bucket || now - bucket.windowStart >= ABOUT_WINDOW_MS) {
    aboutBuckets.set(key, { count: 1, windowStart: now })
    return {
      allowed: true,
      remaining: ABOUT_MAX_REQUESTS - 1,
      retryAfterSeconds: 0,
    }
  }

  if (bucket.count >= ABOUT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.windowStart + ABOUT_WINDOW_MS - now) / 1000),
    )
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  bucket.count += 1
  return {
    allowed: true,
    remaining: ABOUT_MAX_REQUESTS - bucket.count,
    retryAfterSeconds: 0,
  }
}

// 회원가입(signup) 속도 제한 방어.

const SIGNUP_WINDOW_MS = 10 * 60_000 // 10분
const SIGNUP_MAX_ATTEMPTS = 5 // 10분에 5번까지만 허용

const signupBuckets = new Map<string, FixedBucket>()

export function checkSignupRateLimit(identifier: string): FixedRateLimitResult {
  const key = identifier.trim().toLowerCase() || 'unknown'
  const now = Date.now()
  const bucket = signupBuckets.get(key)

  if (!bucket || now - bucket.windowStart >= SIGNUP_WINDOW_MS) {
    signupBuckets.set(key, { count: 1, windowStart: now })
    return {
      allowed: true,
      remaining: SIGNUP_MAX_ATTEMPTS - 1,
      retryAfterSeconds: 0,
    }
  }

  if (bucket.count >= SIGNUP_MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.windowStart + SIGNUP_WINDOW_MS - now) / 1000),
    )
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  bucket.count += 1
  return {
    allowed: true,
    remaining: SIGNUP_MAX_ATTEMPTS - bucket.count,
    retryAfterSeconds: 0,
  }
}