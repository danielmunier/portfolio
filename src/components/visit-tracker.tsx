"use client"

import { useEffect } from "react"
import { Analytics } from "@vercel/analytics/next"

import { IGNORE_VISITS_KEY } from "@/config/visits"

const SENT_KEY = "visit-sent"

function getSource() {
  const utmSource = new URLSearchParams(location.search).get("utm_source")
  if (utmSource) return utmSource
  if (!document.referrer) return ""
  const { hostname } = new URL(document.referrer)
  return hostname === location.hostname ? "" : hostname
}

/** Opening the site once with ?eu=1 stops counting this browser (?eu=0 undoes). */
function isIgnored() {
  if (location.pathname.startsWith("/visitas")) return true
  const own = new URLSearchParams(location.search).get("eu")
  if (own === "1") localStorage.setItem(IGNORE_VISITS_KEY, "1")
  if (own === "0") localStorage.removeItem(IGNORE_VISITS_KEY)
  return localStorage.getItem(IGNORE_VISITS_KEY) === "1"
}

export function VisitTracker() {
  useEffect(() => {
    try {
      if (isIgnored() || sessionStorage.getItem(SENT_KEY)) return
      sessionStorage.setItem(SENT_KEY, "1")
      void fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: getSource() }),
        keepalive: true,
      }).catch(() => {})
    } catch {
      // Storage can be blocked; a missed visit is fine.
    }
  }, [])

  return (
    <Analytics
      beforeSend={(event) => {
        try {
          return isIgnored() ? null : event
        } catch {
          return event
        }
      }}
    />
  )
}
