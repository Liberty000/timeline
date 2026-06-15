import type { Context, MiddlewareHandler } from "hono"
import { deleteCookie, getCookie, setCookie } from "hono/cookie"
import { hmacSha256Base64Url, randomToken } from "./crypto"
import { getRequiredSecret } from "./env"
import { ensureMockUser, isLocalDevelopmentRequest } from "./mockUser"
import type { AppEnv, AuthUser } from "./types"

const SESSION_COOKIE = "timeline_session"
const SESSION_PREFIX = "session:"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30
/** Renew the session when less than this fraction of the TTL remains. */
const SESSION_RENEW_THRESHOLD = 0.5

interface SessionRecord {
  userId: string
  expiresAt: string
}

const isSecureRequest = (c: Context<AppEnv>) => new URL(c.req.url).protocol === "https:"

const sessionCookieOptions = (c: Context<AppEnv>) => ({
  httpOnly: true,
  sameSite: "Lax" as const,
  secure: isSecureRequest(c),
  path: "/",
})

const sessionKey = async (token: string, secret: string) => `${SESSION_PREFIX}${await hmacSha256Base64Url(token, secret)}`

export const createSession = async (c: Context<AppEnv>, userId: string) => {
  const token = randomToken()
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString()
  const key = await sessionKey(token, getRequiredSecret(c.env, "SESSION_SECRET"))

  await c.env.AUTH_KV.put(key, JSON.stringify({ userId, expiresAt } satisfies SessionRecord), {
    expirationTtl: SESSION_TTL_SECONDS,
  })

  setCookie(c, SESSION_COOKIE, token, {
    ...sessionCookieOptions(c),
    maxAge: SESSION_TTL_SECONDS,
  })
}

export const clearSession = async (c: Context<AppEnv>) => {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) {
    await c.env.AUTH_KV.delete(await sessionKey(token, getRequiredSecret(c.env, "SESSION_SECRET")))
  }
  deleteCookie(c, SESSION_COOKIE, sessionCookieOptions(c))
}

export const getSessionUser = async (c: Context<AppEnv>): Promise<AuthUser | null> => {
  if (isLocalDevelopmentRequest(c.req.url)) {
    return ensureMockUser(c.env)
  }

  const token = getCookie(c, SESSION_COOKIE)
  if (!token) {
    return null
  }

  const secret = getRequiredSecret(c.env, "SESSION_SECRET")
  const key = await sessionKey(token, secret)
  const session = await c.env.AUTH_KV.get<SessionRecord>(key, "json")
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    await clearSession(c)
    return null
  }

  // Sliding expiration: renew the session if less than 50% of the TTL is left.
  const remainingMs = new Date(session.expiresAt).getTime() - Date.now()
  if (remainingMs < SESSION_TTL_SECONDS * 1000 * SESSION_RENEW_THRESHOLD) {
    const newExpiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString()
    await c.env.AUTH_KV.put(key, JSON.stringify({ userId: session.userId, expiresAt: newExpiresAt } satisfies SessionRecord), {
      expirationTtl: SESSION_TTL_SECONDS,
    })
    setCookie(c, SESSION_COOKIE, token, {
      ...sessionCookieOptions(c),
      maxAge: SESSION_TTL_SECONDS,
    })
  }

  const user = await c.env.DB.prepare("SELECT id, email, name, avatar_url FROM users WHERE id = ?").bind(session.userId).first<AuthUser>()

  return user ?? null
}

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (isLocalDevelopmentRequest(c.req.url)) {
    c.set("user", await ensureMockUser(c.env))
    await next()
    return
  }

  const user = await getSessionUser(c)
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401)
  }

  c.set("user", user)
  await next()
}
