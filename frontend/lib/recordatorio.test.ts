import { expect, it } from "vitest";
import { recordatorio } from "./recordatorio";

const ics = recordatorio(new Date(2026, 11, 31), "https://ejemplo.test/mensaje", "abc", new Date(Date.UTC(2026, 11, 16, 12, 5, 9)));

it("es un evento de día entero, aunque cruce el año", () => {
  expect(ics).toContain("DTSTART;VALUE=DATE:20261231\r\n");
  expect(ics).toContain("DTEND;VALUE=DATE:20270101\r\n");
  expect(ics).toContain("DTSTAMP:20261216T120509Z\r\n");
});

it("cumple el formato: CRLF y líneas de hasta 75 bytes", () => {
  expect(ics.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  for (const l of ics.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
});

it("no dice nada de deudas", () => {
  expect(ics).not.toMatch(/deuda|banco|bcra/i);
});
