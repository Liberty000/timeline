import { createRemoteJWKSet, jwtVerify } from "jose"
import type { Context, Handler } from "hono"
import { clearSession, createSession, getSessionUser } from "../auth/session"
import { randomToken, sha256Base64Url } from "../auth/crypto"
import { getRequiredSecret } from "../auth/env"
import { ensureMockUser, isLocalDevelopmentRequest } from "../auth/mockUser"
import type { AppEnv, AuthUser } from "../auth/types"

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"]
// jose delays the actual JWKS fetch until the first jwtVerify() call, so this module-level
// initialization is safe in Cloudflare Workers (no I/O happens at startup).
const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"))
const OAUTH_STATE_PREFIX = "oauth_state:"
const OAUTH_STATE_TTL_SECONDS = 10 * 60

type AuthHandler = Handler<AppEnv>


interface OAuthStateRecord {
  verifier: string
}

interface GoogleTokenResponse {
  id_token?: string
}

interface GoogleIdTokenClaims {
  sub?: string
  email?: string
  email_verified?: boolean
  name?: string
  picture?: string
}

const getAppUrl = (env: Env) => env.APP_URL.replace(/\/$/, "")

const getRedirectUri = (env: Env) => `${getAppUrl(env)}/api/auth/google/callback`


const createGoogleAuthUrl = async (env: Env, state: string, verifier: string) => {
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: getRedirectUri(env),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: await sha256Base64Url(verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  })

  return `${GOOGLE_AUTH_URL}?${params.toString()}`
}

const exchangeCodeForIdToken = async (env: Env, code: string, verifier: string) => {
  const body = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: getRequiredSecret(env, "GOOGLE_CLIENT_SECRET"),
    code,
    code_verifier: verifier,
    grant_type: "authorization_code",
    redirect_uri: getRedirectUri(env),
  })

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })

  if (!response.ok) {
    throw new Error(`Google token exchange failed with status ${response.status}`)
  }

  const tokenResponse = (await response.json()) as GoogleTokenResponse
  if (!tokenResponse.id_token) {
    throw new Error("Google token response did not include an id_token")
  }

  return tokenResponse.id_token
}

const verifyGoogleIdToken = async (env: Env, idToken: string) => {
  const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
    issuer: GOOGLE_ISSUERS,
    audience: env.GOOGLE_CLIENT_ID,
  })
  const claims = payload as GoogleIdTokenClaims

  if (!claims.sub || !claims.email || claims.email_verified !== true) {
    throw new Error("Google id_token is missing required verified identity claims")
  }


  return claims
}

const upsertUser = async (env: Env, claims: GoogleIdTokenClaims): Promise<AuthUser> => {
  // The UUID is only used when inserting a new user row. For existing users the ON CONFLICT
  // branch runs and the generated id is discarded — the original id is preserved.
  const id = crypto.randomUUID()
  await env.DB.prepare(
    `INSERT INTO users (id, google_sub, email, name, avatar_url, updated_at)
     VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(google_sub) DO UPDATE SET
       email = excluded.email,
       name = excluded.name,
       avatar_url = excluded.avatar_url,
       updated_at = CURRENT_TIMESTAMP`
  )
    .bind(id, claims.sub, claims.email, claims.name ?? null, claims.picture ?? null)
    .run()

  const user = await env.DB.prepare("SELECT id, email, name, avatar_url FROM users WHERE google_sub = ?").bind(claims.sub).first<AuthUser>()

  if (!user) {
    throw new Error("Failed to load authenticated user")
  }

  return user
}

export const startGoogleAuth: AuthHandler = async (c) => {
  if (isLocalDevelopmentRequest(c.req.url)) {
    await ensureMockUser(c.env)
    return c.redirect(new URL(c.req.url).origin)
  }

  const state = randomToken()
  const verifier = randomToken(64)

  await c.env.AUTH_KV.put(`${OAUTH_STATE_PREFIX}${state}`, JSON.stringify({ verifier } satisfies OAuthStateRecord), {
    expirationTtl: OAUTH_STATE_TTL_SECONDS,
  })

  return c.redirect(await createGoogleAuthUrl(c.env, state, verifier))
}

export const handleGoogleCallback: AuthHandler = async (c) => {
  const code = c.req.query("code")
  const state = c.req.query("state")
  if (!code || !state) {
    return c.text("Missing OAuth callback parameters", 400)
  }

  const stateKey = `${OAUTH_STATE_PREFIX}${state}`
  const stateRecord = await c.env.AUTH_KV.get<OAuthStateRecord>(stateKey, "json")
  await c.env.AUTH_KV.delete(stateKey)

  if (!stateRecord) {
    return c.text("OAuth state is invalid or expired", 400)
  }

  try {
    const idToken = await exchangeCodeForIdToken(c.env, code, stateRecord.verifier)
    const claims = await verifyGoogleIdToken(c.env, idToken)
    const user = await upsertUser(c.env, claims)
    await createSession(c, user.id)
    return c.redirect(getAppUrl(c.env))
  } catch (error) {
    console.error(`[Worker API] Google OAuth callback failed:`, error)
    const redirectUrl = new URL(getAppUrl(c.env))
    redirectUrl.searchParams.set("login_error", "server_error")
    return c.redirect(redirectUrl.toString())
  }
}

export const getCurrentUser: AuthHandler = async (c) => {
  if (isLocalDevelopmentRequest(c.req.url)) {
    return c.json({ user: await ensureMockUser(c.env) })
  }

  const user = await getSessionUser(c)
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401)
  }

  return c.json({ user })
}

export const logout: AuthHandler = async (c) => {
  if (isLocalDevelopmentRequest(c.req.url)) {
    return c.json({ success: true })
  }

  await clearSession(c)
  return c.json({ success: true })
}

export async function getAuthConfig(c: Context<AppEnv>): Promise<Response> {
  return c.json({
    googleClientId: c.env.GOOGLE_CLIENT_ID,
  })
}

export async function handleGSILogin(c: Context<AppEnv>): Promise<Response> {
  try {
    const { credential } = await c.req.json<{ credential?: string }>()
    if (!credential) {
      return c.json({ error: "Missing credential" }, 400)
    }

    const claims = await verifyGoogleIdToken(c.env, credential)
    const user = await upsertUser(c.env, claims)
    await createSession(c, user.id)
    return c.json({ success: true, user })
  } catch (error) {
    console.error("[Worker API] GSI login failed:", error)
    return c.json({ error: "Authentication failed" }, 401)
  }
}
