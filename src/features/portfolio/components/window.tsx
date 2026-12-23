import { cn } from "@/lib/utils"

/** Framed block with a pixel title bar. */
export function Window({
  id,
  title,
  className,
  children,
}: {
  id: string
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-[calc(var(--header-height)+1.5rem)] border border-frame bg-card/80 backdrop-blur-sm",
        className
      )}
    >
      <header className="flex items-center justify-between gap-4 border-b border-frame px-5 py-3 font-pixel text-lg">
        <h2>
          <a href={`#${id}`} className="hover:text-game">
            {title}
          </a>
        </h2>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

export function PixelTag({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center border border-border px-1.5 py-0.5 font-pixel text-[0.6875rem] leading-none text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}
