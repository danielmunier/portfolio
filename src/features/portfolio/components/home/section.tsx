import { cn } from "@/lib/utils"

export function Section({
  id,
  title,
  aside,
  className,
  children,
}: {
  id: string
  title: string
  aside?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        "mx-auto max-w-6xl scroll-mt-(--header-height) px-4 py-20 sm:py-28",
        className
      )}
    >
      <div className="scene-rise mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-14">
        <h2 className="font-pixel text-5xl/none tracking-tighter sm:text-7xl/none">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export const panel = "border border-frame bg-card/80 backdrop-blur-sm"
