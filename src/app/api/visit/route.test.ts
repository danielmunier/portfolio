import { NextRequest } from "next/server"
import type * as NextServer from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { isValidKey } from "@/lib/visits-access"

import { POST } from "./route"

const { saveVisit } = vi.hoisted(() => ({ saveVisit: vi.fn() }))

vi.mock("@/lib/visits", () => ({ saveVisit }))
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof NextServer>()),
  after: (task: () => unknown) => task(),
}))

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"

function visit(headers: Record<string, string> = {}, source = "github.com") {
  return POST(
    new NextRequest("https://danielmunier.com.br/api/visit", {
      method: "POST",
      headers: {
        host: "danielmunier.com.br",
        origin: "https://danielmunier.com.br",
        "user-agent": CHROME,
        "x-vercel-ip-city": "Niter%C3%B3i",
        "x-vercel-ip-country-region": "RJ",
        "x-vercel-ip-country": "BR",
        ...headers,
      },
      body: JSON.stringify({ source }),
    })
  )
}

describe("POST /api/visit", () => {
  beforeEach(() => saveVisit.mockReset())

  it("saves place, source and device", async () => {
    expect((await visit()).status).toBe(204)
    expect(saveVisit).toHaveBeenCalledExactlyOnceWith({
      city: "Niterói",
      region: "RJ",
      country: "BR",
      source: "github.com",
      device: "Chrome, Windows",
    })
  })

  it("ignores bots and other origins", async () => {
    await visit({ "user-agent": "Googlebot/2.1" })
    await visit({ "user-agent": CHROME.replace("Chrome/", "HeadlessChrome/") })
    await visit({ origin: "https://example.com" })
    expect(saveVisit).not.toHaveBeenCalled()
  })

  it("survives a malformed city and cleans the source", async () => {
    await visit({ "x-vercel-ip-city": "%E0%A4%A" }, "<b>x</b>\n.com")
    expect(saveVisit).toHaveBeenCalledWith(
      expect.objectContaining({ city: "%E0%A4%A", source: "bxb.com" })
    )
  })
})

describe("isValidKey", () => {
  it("rejects missing and wrong keys", () => {
    expect(isValidKey(undefined)).toBe(false)
    expect(isValidKey("errada")).toBe(false)
  })
})
