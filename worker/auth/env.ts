type SecretName = "GOOGLE_CLIENT_SECRET" | "SESSION_SECRET"

export const getRequiredSecret = (env: Env, name: SecretName) => {
  const value = (env as Env & Partial<Record<SecretName, string>>)[name]
  if (!value) {
    throw new Error(`Missing required secret: ${name}`)
  }
  return value
}
