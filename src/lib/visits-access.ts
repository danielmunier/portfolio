import { createHash, timingSafeEqual } from "node:crypto"

export const ACCESS_COOKIE = "visits-key"

// SHA-256 of a random 192-bit key. The repository is public, so only the hash
// lives here; it cannot be turned back into the key.
const KEY_HASH =
  "6e3124cb6b6db0b18c1d7dea46b1ab04998f8d92618b7c66d5213c6bb5c002cf"

export function isValidKey(key: string | undefined) {
  if (!key) return false
  const hash = createHash("sha256").update(key).digest()
  return timingSafeEqual(hash, Buffer.from(KEY_HASH, "hex"))
}
