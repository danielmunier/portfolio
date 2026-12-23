import { describe, expect, it } from "vitest"

import { formatVisitMessage } from "./visit-message"

describe("formatVisitMessage", () => {
  it("decodes the city and names the country in Portuguese", () => {
    expect(
      formatVisitMessage({
        city: "S%C3%A3o%20Paulo",
        region: "SP",
        country: "BR",
        source: "www.linkedin.com",
        device: "Chrome, Windows",
      })
    ).toBe(
      "Visita no danielmunier.com.br\nLocal: São Paulo, SP, Brasil\nVeio de: www.linkedin.com\nAparelho: Chrome, Windows"
    )
  })

  it("works without location and source", () => {
    expect(formatVisitMessage({})).toBe(
      "Visita no danielmunier.com.br\nLocal: não identificado\nVeio de: acesso direto"
    )
  })

  it("survives malformed headers and strips links from the source", () => {
    const message = formatVisitMessage({
      city: "%E0%A4%A",
      country: "??",
      source: "https://evil.com/\nclique aqui",
    })
    expect(message).toContain("Local: %E0%A4%A, ??")
    expect(message).toContain("Veio de: httpsevil.comcliqueaqui")
  })
})
