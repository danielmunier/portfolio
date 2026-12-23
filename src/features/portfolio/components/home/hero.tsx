"use client"

import { useEffect, useRef } from "react"
import { ArrowDownIcon } from "lucide-react"

import { createBlackHole } from "./black-hole-renderer"

type Orbiter = { id: string; label: string; icon: React.ReactNode }

// Turns each card makes on its way in, and how long the trip takes.
const TURNS = 1.35
const TRIP_SECONDS = 70

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/**
 * Opening scene. The page sticks while scrolling pulls the visitor into the
 * hole: the cards fall first, then the name parts, then everything goes dark.
 */
export function Hero({
  firstName,
  lastName,
  intro,
  closing,
  orbiters,
}: {
  firstName: string
  lastName: string
  intro: string
  closing: string
  orbiters: Orbiter[]
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbitRef = useRef<HTMLUListElement>(null)
  const leftRef = useRef<HTMLSpanElement>(null)
  const rightRef = useRef<HTMLSpanElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const closingRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const orbit = orbitRef.current
    if (!section || !canvas || !orbit) return

    const styles = getComputedStyle(document.documentElement)
    const token = (name: string) => {
      const hex = styles.getPropertyValue(name).trim()
      return [1, 3, 5].map(
        (at) => parseInt(hex.slice(at, at + 2), 16) / 255
      ) as [number, number, number]
    }
    const hole = createBlackHole(canvas, {
      background: token("--background"),
      color: token("--game"),
      hot: [0.93, 1, 0.9],
    })

    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const cards = Array.from(orbit.children) as HTMLElement[]
    const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 }
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let clock = 20
    let eased = 0

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      hole?.resize(width, height, Math.min(devicePixelRatio || 1, 2))
    }

    const place = (progress: number) => {
      const reach = Math.hypot(width, height) * 0.56
      const rim = Math.min(width, height) * 0.2
      cards.forEach((card, index) => {
        const start = index / cards.length
        const trip = (start + clock / TRIP_SECONDS) % 1
        // Scrolling drags every card the rest of the way in.
        const fall = trip + (1.05 - trip) * smooth(0.02, 0.5, progress)
        const radius = rim + (reach - rim) * Math.pow(1 - clamp(fall), 0.8)
        const angle = index * 2.4 + fall * TURNS * Math.PI * 2
        const size = 0.3 + 0.8 * clamp((radius - rim) / (reach - rim))
        const opacity = smooth(0, 0.07, trip) * smooth(1, 0.86, fall)
        const x = width / 2 + Math.cos(angle) * radius
        const y = height / 2 + Math.sin(angle) * radius * 0.86
        card.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) perspective(500px) rotate(${Math.sin(angle * 0.5) * 0.45}rad) rotateY(${Math.sin(angle) * 38}deg) scale(${size})`
        card.style.opacity = String(opacity)
      })
    }

    const move = (
      element: HTMLElement | null,
      transform: string,
      opacity: number
    ) => {
      if (!element) return
      element.style.transform = transform
      element.style.opacity = String(opacity)
      element.style.visibility = opacity < 0.01 ? "hidden" : "visible"
    }

    const render = () => {
      const room = section.offsetHeight - height
      const target =
        room > 0 ? clamp(-section.getBoundingClientRect().top / room) : 0
      eased = still.matches ? target : eased + (target - eased) * 0.14
      pointer.easedX += (pointer.x - pointer.easedX) * 0.05
      pointer.easedY += (pointer.y - pointer.easedY) * 0.05

      const dive = smooth(0.05, 0.82, eased)
      const base = width < height ? 17 : 11.5
      hole?.draw({
        time: clock,
        distance: base + (2.1 - base) * dive,
        tilt: 0.17 + pointer.easedY * 0.07 + dive * 0.25,
        roll: -0.12 + pointer.easedX * 0.06 - dive * 0.7,
        fade: 1 - smooth(0.6, 0.84, eased),
      })
      place(eased)

      const part = smooth(0, 0.34, eased)
      move(leftRef.current, `translateX(${-part * 45}vw)`, 1 - part)
      move(rightRef.current, `translateX(${part * 45}vw)`, 1 - part)
      move(
        introRef.current,
        `translateY(${part * 60}px)`,
        1 - smooth(0, 0.2, eased)
      )
      const said = smooth(0.7, 0.86, eased)
      move(closingRef.current, `scale(${0.86 + said * 0.14})`, said)
    }

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      clock += last ? Math.min((time - last) / 1000, 0.1) : 0
      last = time
      render()
    }

    let visible = true
    const update = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (still.matches) render()
      else if (visible && !document.hidden) frame = requestAnimationFrame(loop)
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      pointer.x = (event.clientX / width) * 2 - 1
      pointer.y = (event.clientY / height) * 2 - 1
    }
    const onScroll = () => {
      if (still.matches) render()
    }

    const sizes = new ResizeObserver(() => {
      resize()
      render()
    })
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })

    resize()
    sizes.observe(canvas)
    visibility.observe(section)
    addEventListener("pointermove", onPointer)
    addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", update)
    still.addEventListener("change", update)

    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
      removeEventListener("pointermove", onPointer)
      removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", update)
      still.removeEventListener("change", update)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative -mt-(--header-height) h-[260svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-background">
        <canvas
          ref={canvasRef}
          aria-hidden
          className="absolute inset-0 size-full"
        />

        <ul ref={orbitRef} aria-hidden className="pointer-events-none">
          {orbiters.map((orbiter) => (
            <li
              key={orbiter.id}
              className="absolute top-0 left-0 flex w-24 flex-col items-center gap-2 border border-frame bg-card/85 p-3 opacity-0 will-change-transform sm:w-32 sm:p-4 [&_img]:size-10 [&_img]:object-contain sm:[&_img]:size-14 [&_svg]:size-10 sm:[&_svg]:size-14"
            >
              {orbiter.icon}
              <span className="text-center font-pixel text-[0.6875rem] leading-tight">
                {orbiter.label}
              </span>
            </li>
          ))}
        </ul>

        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-4 pt-[calc(var(--header-height)+1.5rem)] pb-6 sm:pb-8">
          <h1 className="flex flex-col justify-between font-pixel text-[clamp(3.25rem,10.5vw,8.25rem)] leading-[0.86] tracking-[-0.06em] sm:flex-row">
            <span ref={leftRef}>{firstName}</span>{" "}
            <span ref={rightRef} className="self-end sm:mt-[0.86em]">
              {lastName}
            </span>
          </h1>

          <div
            ref={introRef}
            className="flex items-end justify-between gap-6 max-sm:flex-col max-sm:items-start"
          >
            <p className="max-w-md border border-frame bg-background/75 p-5 text-lg/snug text-balance backdrop-blur-md">
              {intro}
            </p>
            <a
              href="#commits"
              className="flex items-center gap-2 border border-frame bg-background/75 px-4 py-3 font-pixel text-sm backdrop-blur-md hover:border-game hover:text-game"
            >
              Role para entrar
              <ArrowDownIcon aria-hidden className="size-4" />
            </a>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 grid place-items-center px-6">
          <p
            ref={closingRef}
            className="max-w-3xl text-center text-3xl/tight font-medium text-balance opacity-0 sm:text-5xl/tight"
          >
            {closing}
          </p>
        </div>
      </div>
    </section>
  )
}
