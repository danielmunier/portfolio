import type { Metadata } from "next"
import { cookies } from "next/headers"

import {
  getVisitStats,
  type Count,
  type DayCount,
  type SavedVisit,
} from "@/lib/visits"
import { ACCESS_COOKIE, isValidKey } from "@/lib/visits-access"
import { Window } from "@/features/portfolio/components/window"

import { UnlockForm } from "./unlock-form"

export const metadata: Metadata = {
  title: "Visitas",
  robots: { index: false, follow: false },
}

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
})

function formatDay(day: string) {
  const [, month, date] = day.split("-")
  return `${date}/${month}`
}

function formatVisits(total: number) {
  return total === 1 ? "1 visita" : `${total} visitas`
}

function DayChart({ days }: { days: DayCount[] }) {
  const max = Math.max(1, ...days.map((day) => day.total))
  return (
    <div>
      <ul className="flex h-40 items-end border-b-2 border-frame">
        {days.map(({ day, total }, index) => (
          <li
            key={day}
            tabIndex={0}
            aria-label={`${formatDay(day)}: ${formatVisits(total)}`}
            className="group relative flex h-full flex-1 items-end px-px outline-none hover:bg-muted focus-visible:bg-muted"
          >
            <span
              className="w-full bg-game"
              style={{ height: `${(total / max) * 100}%` }}
            />
            <span
              aria-hidden
              className={`pointer-events-none absolute top-0 z-10 hidden border-2 border-frame bg-card px-2 py-1 text-xs whitespace-nowrap group-hover:block group-focus-visible:block ${index < days.length / 2 ? "left-full" : "right-full"}`}
            >
              {formatDay(day)}: {formatVisits(total)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{formatDay(days[0].day)}</span>
        <span>Pico: {formatVisits(Math.max(...days.map((d) => d.total)))}</span>
        <span>Hoje</span>
      </div>
    </div>
  )
}

function Ranking({ items }: { items: Count[] }) {
  if (!items.length) return <Empty />
  return (
    <ol className="space-y-3 text-sm">
      {items.map(({ label, total }) => (
        <li key={label}>
          <div className="flex justify-between gap-4">
            <span className="min-w-0 wrap-break-word">{label}</span>
            <span className="tabular-nums">{total}</span>
          </div>
          <div className="mt-1 h-1.5 bg-muted">
            <div
              className="h-full bg-game"
              style={{ width: `${(total / items[0].total) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  )
}

function RecentVisits({ visits }: { visits: SavedVisit[] }) {
  if (!visits.length) return <Empty />
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            {["Quando", "Local", "Veio de", "Aparelho"].map((title) => (
              <th key={title} className="pr-4 pb-2 font-normal">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visits.map((visit) => (
            <tr key={visit.id} className="border-t">
              <td className="py-2 pr-4 whitespace-nowrap tabular-nums">
                {dateTime.format(new Date(visit.createdAt))}
              </td>
              <td className="py-2 pr-4">
                {[visit.city, visit.region, visit.country]
                  .filter(Boolean)
                  .join(", ") || "Não identificado"}
              </td>
              <td className="py-2 pr-4">{visit.source ?? "Acesso direto"}</td>
              <td className="py-2">{visit.device ?? "Não identificado"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Empty() {
  return <p className="text-sm text-muted-foreground">Nenhuma visita ainda.</p>
}

export default async function VisitsPage() {
  const store = await cookies()
  if (!isValidKey(store.get(ACCESS_COOKIE)?.value)) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Window id="unlock" index={0} title="Visitas">
          <UnlockForm />
        </Window>
      </div>
    )
  }

  const stats = await getVisitStats()
  if (!stats) {
    return (
      <p className="mx-auto max-w-6xl px-4 py-16">
        O banco das visitas não está conectado (falta DATABASE_URL).
      </p>
    )
  }

  const totals = [
    ["Hoje", stats.today],
    ["7 dias", stats.week],
    ["30 dias", stats.month],
    ["Desde o começo", stats.allTime],
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <h1 className="font-pixel text-2xl">Visitas</h1>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {totals.map(([label, total]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-pixel text-3xl">{total}</dd>
          </div>
        ))}
      </dl>
      <Window id="days" index={1} title="Por dia">
        <DayChart days={stats.days} />
      </Window>
      <div className="grid items-start gap-8 lg:grid-cols-3">
        <Window id="places" index={2} title="De onde são">
          <Ranking items={stats.places} />
        </Window>
        <Window id="sources" index={3} title="Por onde vieram">
          <Ranking items={stats.sources} />
        </Window>
        <Window id="devices" index={4} title="Aparelhos">
          <Ranking items={stats.devices} />
        </Window>
      </div>
      <Window id="recent" index={5} title="Últimas 50">
        <RecentVisits visits={stats.recent} />
      </Window>
      <p className="text-sm text-muted-foreground">
        A cidade é aproximada, vem da conexão da pessoa. As listas mostram os
        últimos 30 dias. Este navegador não entra na conta.
      </p>
    </div>
  )
}
