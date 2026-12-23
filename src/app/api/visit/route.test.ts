import type * as NextServer from "next/server"
import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof NextServer>()),
  after: (task: () => unknown) => task(),
}))

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"

const fetchMock = vi.fn(async () => new Response("{}"))

async function visit(headers: Record<string, string> = {}) {
  const { POST } = await import("./route")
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
      body: JSON.stringify({ source: "github.com" }),
    })
  )
}

describe("POST /api/visit", () => {
  beforeEach(() => {
    vi.resetModules()
    fetchMock.mockClear()
    vi.stubGlobal("fetch", fetchMock)
    vi.stubEnv("VISIT_TELEGRAM_BOT_TOKEN", "test-token")
    vi.stubEnv("VISIT_TELEGRAM_CHAT_ID", "1")
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it("sends place, source and device", async () => {
    expect((await visit()).status).toBe(204)
    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const { text } = JSON.parse(String(init.body)) as { text: string }
    expect(text).toBe(
      "Visita no danielmunier.com.br\nLocal: Niterói, RJ, Brasil\nVeio de: github.com\nAparelho: Chrome, Windows"
    )
  })

  it("ignores bots, other origins and a missing token", async () => {
    await visit({ "user-agent": "Googlebot/2.1" })
    await visit({ origin: "https://example.com" })
    vi.stubEnv("VISIT_TELEGRAM_BOT_TOKEN", "")
    await visit()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("stops at 30 messages per hour", async () => {
    for (let i = 0; i < 35; i++) await visit()
    expect(fetchMock).toHaveBeenCalledTimes(30)
  })
})
