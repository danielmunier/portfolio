import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import type { TechStack } from "@/features/portfolio/types/tech-stack"

import { Section } from "./section"

/** Two belts running in opposite directions; they stop under the pointer. */
export function Stack() {
  const half = Math.ceil(TECH_STACK.length / 2)
  return (
    <div className="overflow-hidden">
      <Section id="stack" title="Stack" className="pb-0 sm:pb-0">
        <p className="max-w-xl text-lg text-muted-foreground">
          O que eu uso no dia a dia, do banco de dados à tela.
        </p>
      </Section>
      <div className="mt-12 space-y-4 pb-20 sm:pb-28">
        <Belt items={TECH_STACK.slice(0, half)} />
        <Belt items={TECH_STACK.slice(half)} reverse />
      </div>
    </div>
  )
}

function Belt({ items, reverse }: { items: TechStack[]; reverse?: boolean }) {
  return (
    <div className="belt flex" data-reverse={reverse || undefined}>
      {/* Copies only fill the loop; readers and the keyboard get the first. */}
      {[0, 1, 2].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy > 0 || undefined}
          className="belt-track flex shrink-0 gap-4 pr-4"
        >
          {items.map((item) => (
            <li
              key={item.key}
              style={
                {
                  "--brand": item.color ?? "var(--foreground)",
                } as React.CSSProperties
              }
            >
              <a
                href={item.href}
                target="_blank"
                rel="noopener"
                tabIndex={copy > 0 ? -1 : undefined}
                className="flex items-center gap-4 border border-frame bg-card px-6 py-5 font-pixel text-xl whitespace-nowrap transition-colors hover:border-(--brand) [&_svg]:size-8 [&_svg]:transition-colors hover:[&_svg]:text-(--brand)"
              >
                {item.icon}
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}
