import { after, userAgent, type NextRequest } from "next/server"

import { saveVisit } from "@/lib/visits"

function isSameOrigin(request: NextRequest) {
  try {
    const origin = request.headers.get("origin")
    return !!origin && new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

/** Vercel URL-encodes the city header ("S%C3%A3o%20Paulo"). */
function decode(value: string | null) {
  if (!value) return null
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** The source comes from the browser, so it can be anything. */
async function readSource(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null)
  if (!body || typeof body !== "object" || !("source" in body)) return null
  if (typeof body.source !== "string") return null
  return body.source.replace(/[^\w.-]/g, "").slice(0, 60) || null
}

export async function POST(request: NextRequest) {
  const done = new Response(null, { status: 204 })
  const { isBot, browser, os } = userAgent(request)
  // Vercel screenshots each deployment with a headless Chrome.
  const isHeadless = browser.name?.includes("Headless")
  if (isBot || isHeadless || !isSameOrigin(request)) return done

  const { headers } = request
  const visit = {
    city: decode(headers.get("x-vercel-ip-city")),
    region: headers.get("x-vercel-ip-country-region"),
    country: headers.get("x-vercel-ip-country"),
    source: await readSource(request),
    device: [browser.name, os.name].filter(Boolean).join(", ") || null,
  }

  after(async () => {
    try {
      await saveVisit(visit)
    } catch (error) {
      console.error("visit: save failed", error)
    }
  })

  return done
}
