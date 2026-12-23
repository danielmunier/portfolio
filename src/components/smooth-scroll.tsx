"use client"

import { useEffect } from "react"
import Lenis from "lenis"

import "lenis/dist/lenis.css"

/**
 * Makes the mouse wheel glide instead of jumping. Touch keeps the phone's own
 * scrolling, and people who ask for less motion get the browser's default.
 */
export function SmoothScroll() {
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let lenis: Lenis | undefined

    const update = () => {
      lenis?.destroy()
      lenis = still.matches
        ? undefined
        : new Lenis({ autoRaf: true, anchors: true })
    }

    update()
    still.addEventListener("change", update)

    return () => {
      still.removeEventListener("change", update)
      lenis?.destroy()
    }
  }, [])

  return null
}
