import { describe, expect, it } from "vitest";
import { armarMensaje, armarReclamo, esObjetivo, MENSAJES, objetivoPara, OBJETIVOS, sumarHabiles } from "./mensajes";

describe("armarMensaje", () => {
  it.each(OBJETIVOS)("%s: nombra a la entidad y deja los datos personales sin completar", (o) => {
    const m = armarMensaje(o, { entidad: "Banco X", monto: "$ 50.000" });
    expect(m).toContain("Banco X");
    expect(m).toContain("[tu nombre y apellido]");
    expect(m).not.toContain("undefined");
    expect(m.includes("$ 50.000")).toBe(MENSAJES[o].pideMonto !== undefined);
  });

  it.each(OBJETIVOS)("%s: no duplica el punto de S.A.", (o) => {
    expect(armarMensaje(o, { entidad: "Banco X S.A." })).not.toContain("..");
  });

  it("averiguar no reconoce la deuda", () => {
    const m = armarMensaje("averiguar", { entidad: "X" });
    expect(m).toContain("no reconozco la deuda");
    expect(m).not.toMatch(/mi deuda/i);
  });

  it("sin monto, deja el lugar marcado", () => {
    expect(armarMensaje("quita", { entidad: "X" })).toContain("[monto]");
  });
});

describe("armarReclamo", () => {
  it.each(OBJETIVOS)("%s: tiene lo que exige el BCRA", (o) => {
    const r = armarReclamo(o, "Banco X S.A.");
    expect(r).toContain("Banco X S.A. Número de reclamo: [número]");
    expect(r).toContain("10 días hábiles");
    expect(r).not.toContain("..");
    expect(r).not.toContain("undefined");
  });

  it("averiguar y trato no reconocen la deuda", () => {
    for (const o of ["averiguar", "trato"] as const) {
      expect(armarReclamo(o, "X")).toContain("no implica reconocer la deuda");
      expect(armarReclamo(o, "X")).not.toMatch(/mi deuda|cuánto debo/i);
    }
  });

  it("solo corregir va por el trámite de la Central de Deudores", () => {
    const central = OBJETIVOS.filter((o) => MENSAJES[o].reclamo.url.includes("central-deudores"));
    expect(central).toEqual(["corregir"]);
  });
});

it("objetivoPara: negociar desde la 3, averiguar en la 5", () => {
  expect(objetivoPara("ok")).toBeNull();
  expect(objetivoPara("leve")).toBeNull();
  expect(objetivoPara("problemas")).toBe("refinanciar");
  expect(objetivoPara("irrecuperable")).toBe("averiguar");
});

it("esObjetivo no acepta cualquier cosa de la URL", () => {
  expect(esObjetivo("quita")).toBe(true);
  expect(esObjetivo("toString")).toBe(false);
  expect(esObjetivo(null)).toBe(false);
});

it("sumarHabiles saltea fines de semana", () => {
  // viernes 4/12/2026 + 10 hábiles = viernes 18/12
  expect(sumarHabiles(new Date(2026, 11, 4), 10)).toEqual(new Date(2026, 11, 18));
  // sábado + 1 = lunes
  expect(sumarHabiles(new Date(2026, 11, 5), 1)).toEqual(new Date(2026, 11, 7));
});
