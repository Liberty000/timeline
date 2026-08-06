import type { AuthUser } from "./types"

const LOCAL_APP_URLS = ["http://localhost:", "http://127.0.0.1:", "http://192.168"]
const MOCK_GOOGLE_SUB = "local-dev-mock-user"

export const mockUser: AuthUser = {
  id: "local-dev-user",
  email: "dev@timeline.local",
  name: "Mock User",
}

export function isLocalDevelopmentRequest(requestUrl: string) {
  return LOCAL_APP_URLS.some((url) => requestUrl.startsWith(url))
}

export async function ensureMockUser(env: Env) {
  await env.DB.prepare(
    `INSERT INTO users (id, google_sub, email, name, avatar_url, updated_at)
     VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(google_sub) DO UPDATE SET
       email = excluded.email,
       name = excluded.name,
       avatar_url = excluded.avatar_url,
       updated_at = CURRENT_TIMESTAMP`
  )
    .bind(mockUser.id, MOCK_GOOGLE_SUB, mockUser.email, mockUser.name ?? null, mockUser.avatar_url ?? null)
    .run()

  return mockUser
}
