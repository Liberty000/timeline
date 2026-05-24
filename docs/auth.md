# 认证系统文档

## 概览

本项目使用 **Google OAuth 2.0 Authorization Code + PKCE** 流程实现用户认证。整体架构如下：

- **前端**：React SPA，通过 `AuthContext` 管理认证状态
- **后端**：Cloudflare Worker（Hono 框架），处理 OAuth 回调与 Session
- **Session 存储**：Cloudflare KV（`AUTH_KV`）
- **数据库**：Cloudflare D1（SQLite），存储用户信息
- **JWT 验证**：[jose](https://github.com/panva/jose) 库，通过 Google JWKS 端点验证 ID Token

---

## 登录流程

### 时序图

```
用户浏览器                  前端 (React)               Worker (/api/auth/*)           Google
    │                           │                           │                           │
    │  打开应用                  │                           │                           │
    │─────────────────────────▶│                           │                           │
    │                           │  GET /api/auth/me         │                           │
    │                           │──────────────────────────▶│                           │
    │                           │  401 Unauthorized         │                           │
    │                           │◀──────────────────────────│                           │
    │                           │                           │                           │
    │  点击"使用 Google 登录"    │                           │                           │
    │─────────────────────────▶│                           │                           │
    │                           │  window.location = /api/auth/google/start             │
    │──────────────────────────────────────────────────────▶│                           │
    │                           │                           │ 生成 state + verifier      │
    │                           │                           │ 存入 KV（10 分钟 TTL）     │
    │                           │                           │                           │
    │◀──────────────────────────────────────────────────────│ 302 → Google OAuth URL    │
    │                           │                           │                           │
    │  重定向至 Google 登录页面  │                           │                           │
    │──────────────────────────────────────────────────────────────────────────────────▶│
    │                           │                           │                           │
    │  用户授权完成              │                           │                           │
    │◀──────────────────────────────────────────────────────────────────────────────────│
    │  302 → /api/auth/google/callback?code=...&state=...                               │
    │──────────────────────────────────────────────────────▶│                           │
    │                           │                           │ 校验 state                │
    │                           │                           │ 用 code + verifier 换 token│
    │                           │                           │──────────────────────────▶│
    │                           │                           │◀──────────────────────────│
    │                           │                           │ 验证 ID Token（JWKS）      │
    │                           │                           │ upsert 用户到 D1           │
    │                           │                           │ 创建 Session → 写入 KV    │
    │◀──────────────────────────────────────────────────────│ Set-Cookie + 302 → APP_URL│
    │                           │                           │                           │
    │  回到应用首页              │                           │                           │
    │─────────────────────────▶│                           │                           │
    │                           │  GET /api/auth/me         │                           │
    │                           │──────────────────────────▶│                           │
    │                           │◀──────────────────────────│ 200 { user }              │
    │                           │  setUser(user)            │                           │
    │                           │  渲染应用内容             │                           │
```

---

## 详细步骤说明

### 1. 应用加载 — 检查登录状态

**文件**：[`src/auth/AuthContext.tsx`](../src/auth/AuthContext.tsx)

应用启动时，`AuthProvider` 自动调用 `GET /api/auth/me`：

- 有效 Session → 返回 `{ user }`，进入应用
- 无 Session / Session 过期 → 返回 `401`，展示登录页

```tsx
// AuthContext.tsx
const refreshUser = React.useCallback(async () => {
  const res = await fetch("/api/auth/me")
  if (res.status === 401) { setUser(null); return }
  const data = await res.json()
  setUser(data.user)
}, [])
```

---

### 2. 发起 OAuth 登录

**文件**：[`worker/api/auth.ts`](../worker/api/auth.ts) — `startGoogleAuth`

用户点击登录按钮后，浏览器跳转至 `/api/auth/google/start`，Worker 执行：

1. 生成随机 `state`（32 字节 base64url）和 PKCE `verifier`（64 字节 base64url）
2. 将 `{ verifier }` 以 `oauth_state:{state}` 为 key 写入 KV，TTL 10 分钟
3. 构造 Google OAuth URL，重定向用户

```
https://accounts.google.com/o/oauth2/v2/auth
  ?client_id=<GOOGLE_CLIENT_ID>
  &redirect_uri=<APP_URL>/api/auth/google/callback
  &response_type=code
  &scope=openid email profile
  &state=<随机state>
  &code_challenge=SHA256(verifier)  ← PKCE
  &code_challenge_method=S256
  &prompt=select_account
```

---

### 3. Google 回调处理

**文件**：[`worker/api/auth.ts`](../worker/api/auth.ts) — `handleGoogleCallback`

Google 将用户重定向回 `/api/auth/google/callback?code=...&state=...`，Worker 依次执行：

#### 3.1 校验 state（防 CSRF）

从 KV 取出并**立即删除** `oauth_state:{state}`（一次性使用）。若不存在或已过期，返回 400。

#### 3.2 用 code 换 ID Token

向 `https://oauth2.googleapis.com/token` 发 POST 请求：

```
client_id     = GOOGLE_CLIENT_ID
client_secret = GOOGLE_CLIENT_SECRET
code          = <来自 Google 的 code>
code_verifier = <之前存在 KV 中的 verifier>
grant_type    = authorization_code
redirect_uri  = <APP_URL>/api/auth/google/callback
```

#### 3.3 验证 ID Token

使用 `jose.jwtVerify` 通过 Google 的 JWKS 端点验证签名，并校验：

| 字段 | 要求 |
|------|------|
| `iss`（issuer） | `accounts.google.com` 或 `https://accounts.google.com` |
| `aud`（audience） | 必须等于 `GOOGLE_CLIENT_ID` |
| `email_verified` | 必须为 `true` |
| `sub`、`email` | 必须存在 |

#### 3.4 写入用户数据

在 D1 `users` 表执行 UPSERT：新用户创建记录，已存在用户更新 `email / name / avatar_url`（`id` 由首次创建时生成的 UUID 保持不变）。

#### 3.5 创建 Session

详见 [Session 管理](#session-管理) 章节。成功后重定向至 `APP_URL`。

---

### 4. 退出登录

**文件**：[`worker/api/auth.ts`](../worker/api/auth.ts) — `logout`  
**文件**：[`src/auth/AuthContext.tsx`](../src/auth/AuthContext.tsx)

前端向 `POST /api/auth/logout` 发请求：

1. Worker 从 cookie 取出 session token，删除 KV 中对应的 Session
2. 清除 `timeline_session` cookie
3. 无论请求是否成功，前端都会清除本地 `user` 状态（不会因为网络错误卡在登录态）

---

## Session 管理

**文件**：[`worker/auth/session.ts`](../worker/auth/session.ts)

### Session 创建

1. 生成随机 token（32 字节 base64url）作为 cookie 值
2. 计算 KV key：`session:HMAC-SHA256(token, SESSION_SECRET)`  
   → cookie 值本身无法推导 KV key，防止离线枚举攻击
3. 将 `{ userId, expiresAt }` 写入 KV，TTL 30 天
4. 设置 `timeline_session` cookie

### Cookie 配置

| 属性 | 值 | 说明 |
|------|----|------|
| `httpOnly` | `true` | 禁止 JS 读取，防 XSS 窃取 |
| `sameSite` | `Lax` | 防 CSRF 跨站提交 |
| `secure` | HTTPS 时自动开启 | 生产环境强制加密传输 |
| `path` | `/` | 全站可用 |
| `maxAge` | 30 天 | 与 KV TTL 保持一致 |

### Session 读取与续期（Sliding Expiration）

每次请求经过 `getSessionUser` 时：

1. 读取 cookie → 计算 HMAC → 查询 KV
2. 若 Session 不存在或已过期，清除 cookie 并返回 `null`
3. **若剩余 TTL < 50%（即 < 15 天）**，自动续期：
   - 更新 KV 条目的 `expiresAt` 和 TTL 为新的 30 天
   - 重置 cookie 的 `maxAge`
4. 查询 D1 返回用户信息

> 活跃用户无需重新登录，Session 会随使用自动滚动续期。

---

## 路由与权限

**文件**：[`worker/index.ts`](../worker/index.ts)

| 方法 | 路径 | 处理函数 | 需要登录 |
|------|------|---------|----------|
| GET | `/api/auth/google/start` | `startGoogleAuth` | 否 |
| GET | `/api/auth/google/callback` | `handleGoogleCallback` | 否 |
| GET | `/api/auth/me` | `getCurrentUser` | 否（未登录返回 401） |
| POST | `/api/auth/logout` | `logout` | 否（有 Session 则清除） |
| GET | `/api/events` | `getEvents` | **是** |
| POST | `/api/events` | `createEvent` | **是** |
| PUT | `/api/events/reorder` | `reorderEvents` | **是** |
| PUT | `/api/events/:id` | `updateEvent` | **是** |
| DELETE | `/api/events/:id` | `deleteEvent` | **是** |

受保护路由通过 `requireAuth` 中间件鉴权。所有事件查询均以 Session 中的 `userId` 为过滤条件，不接受客户端传入的用户 ID。

---

## 错误处理

OAuth 回调过程中出现错误时，Worker 将错误重定向回前端：

| 错误码 | 原因 | 前端展示文案 |
|--------|------|------------|
| `server_error` | Token 换取失败、签名验证失败等 | "登录过程中发生错误，请稍后重试。" |

重定向 URL 格式：`APP_URL?login_error=<code>`

前端（`AuthGate.tsx`）读取该参数后立即通过 `history.replaceState` 清除，避免刷新后错误信息重复显示。

---

## 安全设计要点

| 机制 | 实现位置 | 防御目标 |
|------|---------|---------|
| PKCE (S256) | `worker/api/auth.ts` | 防止 Authorization Code 拦截攻击 |
| State 一次性令牌 | `worker/api/auth.ts` + KV | 防止 OAuth CSRF 攻击 |
| JWKS 签名验证 | `worker/api/auth.ts` — `jose.jwtVerify` | 防止伪造 ID Token |
| issuer / audience 校验 | `worker/api/auth.ts` | 防止 Token 复用攻击 |
| `email_verified` 校验 | `worker/api/auth.ts` | 防止未验证邮箱登录 |
| HMAC-keyed Session Key | `worker/auth/session.ts` | 防止离线枚举 KV Session |
| httpOnly + SameSite=Lax | `worker/auth/session.ts` | 防 XSS / CSRF |
| userId 来自 Session | `worker/api/events.ts` | 防止越权访问他人数据 |

---

## 环境配置

### 环境变量（`wrangler.jsonc`）

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `GOOGLE_CLIENT_ID` | Google OAuth 客户端 ID | `xxxx.apps.googleusercontent.com` |
| `APP_URL` | 应用根 URL（无末尾斜线） | `https://your-app.workers.dev` |

### Secrets（通过 `wrangler secret put` 设置）

| Secret 名 | 说明 |
|-----------|------|
| `GOOGLE_CLIENT_SECRET` | Google OAuth 客户端密钥 |
| `SESSION_SECRET` | HMAC 签名 Session Token 的密钥，建议 32+ 字节随机值 |

### 本地开发

在项目根目录创建 `.dev.vars`（已在 `.gitignore` 中排除）：

```ini
GOOGLE_CLIENT_SECRET=your_client_secret
SESSION_SECRET=your_random_secret
```

### Cloudflare 绑定（`wrangler.jsonc`）

| 绑定名 | 类型 | 用途 |
|--------|------|------|
| `AUTH_KV` | KV Namespace | 存储 OAuth state 和 Session |
| `DB` | D1 Database | 存储用户信息 |

---

## 数据库结构

**文件**：[`database/schema.sql`](../database/schema.sql)

```sql
CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,              -- UUID，首次创建时生成，后续不变
  google_sub TEXT NOT NULL UNIQUE,          -- Google 用户唯一标识（sub claim）
  email      TEXT NOT NULL UNIQUE,
  name       TEXT,
  avatar_url TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

每次登录时通过 `ON CONFLICT(google_sub) DO UPDATE` 更新 `email / name / avatar_url`，`id` 保持不变。
