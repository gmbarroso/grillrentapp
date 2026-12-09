import { describe, expect, it } from "vitest"
import { parseGuestCsv } from "./guestCsv"

describe("parseGuestCsv", () => {
  it("reads one name per line and skips the header", () => {
    const result = parseGuestCsv("nome\nAna Souza\nBruno Lima\n")
    expect(result.guests.map((guest) => guest.name)).toEqual(["Ana Souza", "Bruno Lima"])
  })

  it("supports semicolon files from Excel with a document column", () => {
    const result = parseGuestCsv("Nome;Documento\r\nAna Souza;123.456.789-00\r\n")
    expect(result.guests).toEqual([{ name: "Ana Souza", document: "123.456.789-00" }])
  })

  it("handles quoted names containing the delimiter", () => {
    const result = parseGuestCsv('"Souza, Ana",RG 12\nBruno')
    expect(result.guests.map((guest) => guest.name)).toEqual(["Souza, Ana", "Bruno"])
  })

  it("drops duplicates ignoring accents, case and names already on the list", () => {
    const result = parseGuestCsv("José Silva\njose  silva\nMaria", ["Maria"])
    expect(result.guests.map((guest) => guest.name)).toEqual(["José Silva"])
    expect(result.duplicates).toBe(2)
  })

  it("counts empty or oversized names as invalid", () => {
    const result = parseGuestCsv(`;123\n${"a".repeat(130)}\nAna`)
    expect(result.invalid).toBe(2)
    expect(result.guests).toHaveLength(1)
  })
})
