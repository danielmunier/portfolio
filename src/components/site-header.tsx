import Link from "next/link"

import { MAIN_NAV } from "@/config/site"

export function SiteHeader() {
  return (
    <header className="pointer-events-none sticky top-0 z-50 h-(--header-height) px-4 pt-4">
      <div className="pointer-events-auto mx-auto flex h-full max-w-6xl items-center justify-between gap-5 border border-frame bg-background/70 pl-5 font-pixel text-sm backdrop-blur-md">
        <Link href="/" className="hover:text-game">
          danielmunier
        </Link>

        <nav aria-label="Seções" className="flex h-full items-center gap-6">
          {MAIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-game max-md:hidden"
            >
              {item.title}
            </Link>
          ))}
          <Link
            href="/#contato"
            className="flex h-full items-center border-l border-frame px-5 transition-colors hover:bg-game hover:text-background"
          >
            Contato
          </Link>
        </nav>
      </div>
    </header>
  )
}
