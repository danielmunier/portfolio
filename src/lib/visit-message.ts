export type Visit = {
  city?: string | null
  region?: string | null
  country?: string | null
  source?: string | null
  device?: string | null
}

/** Vercel URL-encodes the city header ("S%C3%A3o%20Paulo"). */
function decode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function getCountryName(code: string) {
  try {
    return new Intl.DisplayNames(["pt-BR"], { type: "region" }).of(code) ?? code
  } catch {
    return code
  }
}

/** The source comes from the browser, so it can be anything. */
function cleanSource(source: string) {
  return source.replace(/[^\w.-]/g, "").slice(0, 60)
}

export function formatVisitMessage(visit: Visit) {
  const place = [
    visit.city && decode(visit.city),
    visit.region,
    visit.country && getCountryName(visit.country),
  ]
    .filter(Boolean)
    .join(", ")
  const source = visit.source ? cleanSource(visit.source) : ""

  return [
    "Visita no danielmunier.com.br",
    `Local: ${place || "não identificado"}`,
    `Veio de: ${source || "acesso direto"}`,
    visit.device && `Aparelho: ${visit.device}`,
  ]
    .filter(Boolean)
    .join("\n")
}
