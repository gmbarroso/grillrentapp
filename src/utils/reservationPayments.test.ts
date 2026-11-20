import { describe, expect, it } from "vitest"
import { zonedReservationInstant } from "./reservationPayments"
describe("reservation times belong to the condominium", () => {
  it("converts São Paulo independently of the browser timezone", () =>
    expect(
      zonedReservationInstant(
        "2026-11-23",
        "08:00",
        "America/Sao_Paulo",
      ).toISOString(),
    ).toBe("2026-11-23T11:00:00.000Z"))
  it("supports a condominium in Manaus", () =>
    expect(
      zonedReservationInstant(
        "2026-11-23",
        "08:00",
        "America/Manaus",
      ).toISOString(),
    ).toBe("2026-11-23T12:00:00.000Z"))
  it("keeps a daily boundary on the actual local date", () =>
    expect(
      zonedReservationInstant(
        "2026-11-24",
        "00:00",
        "America/Sao_Paulo",
      ).toISOString(),
    ).toBe("2026-11-24T03:00:00.000Z"))
  it("rejects invalid calendar dates instead of silently shifting them", () =>
    expect(() =>
      zonedReservationInstant("2026-02-30", "08:00", "America/Sao_Paulo"),
    ).toThrow())
  it("rejects a local time skipped by daylight saving", () =>
    expect(() =>
      zonedReservationInstant("2027-03-14", "02:30", "America/New_York"),
    ).toThrow())
})
