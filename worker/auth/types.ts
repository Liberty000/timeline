export interface AuthUser {
  id: string
  email: string
  name?: string
  avatar_url?: string
}

export type AppEnv = {
  Bindings: Env
  Variables: {
    user: AuthUser
  }
}
