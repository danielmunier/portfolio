"use server"

import { cookies } from "next/headers"

import { ACCESS_COOKIE, isValidKey } from "@/lib/visits-access"

export async function unlock(key: string) {
  if (typeof key !== "string" || !isValidKey(key)) return false
  const store = await cookies()
  store.set(ACCESS_COOKIE, key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/visitas",
    maxAge: 60 * 60 * 24 * 365,
  })
  return true
}
