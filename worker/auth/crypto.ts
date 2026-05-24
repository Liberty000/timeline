const textEncoder = new TextEncoder()

export const base64UrlEncode = (input: ArrayBuffer | Uint8Array) => {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  let binary = ""
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")
}

export const randomToken = (byteLength = 32) => {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return base64UrlEncode(bytes)
}

export const sha256Base64Url = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", textEncoder.encode(value))
  return base64UrlEncode(digest)
}

export const hmacSha256Base64Url = async (value: string, secret: string) => {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(value))
  return base64UrlEncode(signature)
}
