import { neon } from "@neondatabase/serverless"

export type Visit = {
  city: string | null
  region: string | null
  country: string | null
  source: string | null
  device: string | null
}

export type SavedVisit = Visit & { id: string; createdAt: string }
export type Count = { label: string; total: number }
export type DayCount = { day: string; total: number }

export type VisitStats = {
  today: number
  week: number
  month: number
  allTime: number
  days: DayCount[]
  places: Count[]
  sources: Count[]
  devices: Count[]
  recent: SavedVisit[]
}

// The endpoint is public: past this, visits in the same hour are not saved.
const MAX_PER_HOUR = 200

let tableReady: Promise<unknown> | undefined

function getSql() {
  const url = process.env.DATABASE_URL
  return url ? neon(url) : null
}

function ensureTable(sql: NonNullable<ReturnType<typeof getSql>>) {
  tableReady ??= sql
    .transaction([
      sql`SELECT pg_advisory_xact_lock(7241)`,
      sql`CREATE TABLE IF NOT EXISTS visits (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        created_at timestamptz NOT NULL DEFAULT now(),
        city text,
        region text,
        country text,
        source text,
        device text
      )`,
      sql`CREATE INDEX IF NOT EXISTS visits_created_at_idx ON visits (created_at)`,
    ])
    .catch((error: unknown) => {
      tableReady = undefined
      throw error
    })
  return tableReady
}

export async function saveVisit(visit: Visit) {
  const sql = getSql()
  if (!sql) return
  await ensureTable(sql)
  await sql`
    INSERT INTO visits (city, region, country, source, device)
    SELECT ${visit.city}::text, ${visit.region}::text, ${visit.country}::text,
           ${visit.source}::text, ${visit.device}::text
    WHERE (SELECT count(*) FROM visits
           WHERE created_at > now() - interval '1 hour') < ${MAX_PER_HOUR}`
}

/** Everything the /visitas page shows, or null when there is no database. */
export async function getVisitStats(): Promise<VisitStats | null> {
  const sql = getSql()
  if (!sql) return null
  await ensureTable(sql)

  const [totals, days, places, sources, devices, recent] =
    await sql.transaction(
      [
        sql`WITH v AS (
              SELECT (created_at AT TIME ZONE 'America/Sao_Paulo')::date AS day,
                     (now() AT TIME ZONE 'America/Sao_Paulo')::date AS today
              FROM visits)
            SELECT count(*) FILTER (WHERE day = today)::int AS today,
                   count(*) FILTER (WHERE day > today - 7)::int AS week,
                   count(*) FILTER (WHERE day > today - 30)::int AS month,
                   count(*)::int AS "allTime"
            FROM v`,
        sql`SELECT to_char(d.day, 'YYYY-MM-DD') AS day, count(v.id)::int AS total
            FROM generate_series(
              (now() AT TIME ZONE 'America/Sao_Paulo')::date - 29,
              (now() AT TIME ZONE 'America/Sao_Paulo')::date,
              interval '1 day') AS d(day)
            LEFT JOIN visits v
              ON (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date = d.day::date
            GROUP BY d.day ORDER BY d.day`,
        sql`SELECT coalesce(nullif(concat_ws(', ', city, region, country), ''), 'Não identificado') AS label,
                   count(*)::int AS total
            FROM visits WHERE created_at > now() - interval '30 days'
            GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 10`,
        sql`SELECT coalesce(source, 'Acesso direto') AS label, count(*)::int AS total
            FROM visits WHERE created_at > now() - interval '30 days'
            GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 10`,
        sql`SELECT coalesce(device, 'Não identificado') AS label, count(*)::int AS total
            FROM visits WHERE created_at > now() - interval '30 days'
            GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 10`,
        sql`SELECT id::text, created_at::text AS "createdAt", city, region, country, source, device
            FROM visits ORDER BY created_at DESC LIMIT 50`,
      ],
      { readOnly: true }
    )

  return {
    ...(totals[0] as Pick<VisitStats, "today" | "week" | "month" | "allTime">),
    days: days as DayCount[],
    places: places as Count[],
    sources: sources as Count[],
    devices: devices as Count[],
    recent: recent as SavedVisit[],
  }
}
