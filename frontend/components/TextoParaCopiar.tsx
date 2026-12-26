"use client";

import { useState } from "react";

type Props = {
  /** Id del título que nombra al campo. */
  titulo: string;
  textoInicial: string;
  boton: string;
  copiadoTexto: string;
};

/** Un texto armado que se puede corregir y copiar. Para volver al original, cambiarle la key. */
export function TextoParaCopiar({ titulo, textoInicial, boton, copiadoTexto }: Props) {
  const [texto, setTexto] = useState(textoInicial);
  const [copiado, setCopiado] = useState<"si" | "no" | null>(null);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado("si");
    } catch {
      setCopiado("no");
    }
  }

  return (
    <>
      <p id={`${titulo}-ayuda`} className="mt-0.5 text-[0.95rem] text-grafito-suave">
        Completá lo que está entre [corchetes]. Podés cambiar lo que quieras.
      </p>
      <textarea
        aria-labelledby={titulo}
        aria-describedby={`${titulo}-ayuda`}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setCopiado(null);
        }}
        className="mt-4 field-sizing-content min-h-80 w-full resize-y rounded-2xl border-2 border-linea bg-fondo p-4 leading-relaxed focus:border-tinta focus:bg-superficie focus:outline-none"
      />
      <button
        type="button"
        onClick={copiar}
        className="presionable mt-4 min-h-14 w-full rounded-2xl bg-tinta px-6 text-lg font-semibold text-white hover:bg-tinta-hover"
      >
        {boton}
      </button>
      <p role="status" className="mt-3 text-center font-semibold empty:hidden">
        {copiado === "si" ? (
          <span className="text-sit-ok-tinta">{copiadoTexto}</span>
        ) : copiado === "no" ? (
          "No pudimos copiarlo. Mantené apretado el texto y elegí «Copiar»."
        ) : null}
      </p>
    </>
  );
}
