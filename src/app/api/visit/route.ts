import { after, userAgent, type NextRequest } from "next/server"

import { formatVisitMessage } from "@/lib/visit-message"

// The endpoint is public: without a cap, a script could flood the phone. The
// count is per server instance, which is enough at this site's traffic.
const MAX_PER_HOUR = 30
const HOUR_MS = 60 * 60 * 1000
let recentVisits: number[] = []

function isSameOrigin(request: NextRequest) {
  try {
    const origin = request.headers.get("origin")
    return !!origin && new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

async function notify(token: string, chatId: string, text: string) {
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_notification: true,
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(5000),
      }
    )
    if (!response.ok) console.error("visit: Telegram", response.status)
  } catch (error) {
    // Only the name: the full error could carry the URL, which has the token.
    console.error("visit: Telegram", error instanceof Error ? error.name : "")
  }
}

export async function POST(request: NextRequest) {
  const done = new Response(null, { status: 204 })
  const token = process.env.VISIT_TELEGRAM_BOT_TOKEN
  const chatId = process.env.VISIT_TELEGRAM_CHAT_ID
  const { isBot, browser, os } = userAgent(request)

  if (!token || !chatId || isBot || !isSameOrigin(request)) return done

  const now = Date.now()
  recentVisits = recentVisits.filter((time) => now - time < HOUR_MS)
  if (recentVisits.length >= MAX_PER_HOUR) return done
  recentVisits.push(now)

  const body: unknown = await request.json().catch(() => null)
  const source =
    body && typeof body === "object" && "source" in body
      ? String(body.source ?? "")
      : ""

  const { headers } = request
  const text = formatVisitMessage({
    city: headers.get("x-vercel-ip-city"),
    region: headers.get("x-vercel-ip-country-region"),
    country: headers.get("x-vercel-ip-country"),
    source,
    device: [browser.name, os.name].filter(Boolean).join(", "),
  })
  after(() => notify(token, chatId, text))

  return done
}
