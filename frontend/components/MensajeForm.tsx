"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Entidad } from "@/lib/api";
import { useDeudaElegida } from "@/lib/deudaElegida";
import { armarMensaje, armarReclamo, esObjetivo, MENSAJES, type Objetivo, OBJETIVOS, sumarHabiles } from "@/lib/mensajes";
import { nombreLegible } from "@/lib/nombres";
import { fechaLarga, leerPesos, pesos } from "@/lib/pesos";
import { recordatorio } from "@/lib/recordatorio";
import { Campo } from "./Campo";
import { IconoAviso, IconoFlecha } from "./Iconos";
import { TextoParaCopiar } from "./TextoParaCopiar";

const OTRA = "otra";

export function MensajeForm() {
  const { entidades, indice } = useDeudaElegida();
  const para = useSearchParams().get("para");
  return (
    <Formulario
      key={`${para}-${indice}-${entidades.length}`}
      entidades={entidades}
      indice={indice}
      objetivoInicial={esObjetivo(para) ? para : "refinanciar"}
    />
  );
}

/**
 * El formulario en blanco, para el HTML estático: lo elegido viene en la URL y
 * recién se conoce en el navegador. Sin esto la página llega vacía y salta al
 * cargar. Va sin la fecha límite, que sería la del día del build.
 */
export function MensajeFormInicial() {
  return <Formulario entidades={[]} indice={-1} objetivoInicial="refinanciar" sinFecha />;
}

function Formulario({
  entidades,
  indice,
  objetivoInicial,
  sinFecha = false,
}: {
  entidades: Entidad[];
  indice: number;
  objetivoInicial: Objetivo;
  sinFecha?: boolean;
}) {
  const [objetivo, setObjetivo] = useState(objetivoInicial);
  const [elegida, setElegida] = useState(entidades.length === 0 ? OTRA : String(Math.max(0, indice)));
  const [otra, setOtra] = useState("");
  const [monto, setMonto] = useState("");

  const tipo = MENSAJES[objetivo];
  const entidad = (elegida === OTRA ? otra.trim() : nombreLegible(entidades[Number(elegida)].nombre)) || "[la entidad]";
  const leido = leerPesos(monto);
  const montoMal = monto.trim() !== "" && leido === null;
  const texto = armarMensaje(objetivo, { entidad, monto: leido ? pesos(Math.round(Number(leido) * 100)) : undefined });

  return (
    <>
      <fieldset className="mt-8">
        <legend className="text-xl font-bold text-tinta">¿Qué necesitás?</legend>
        <div className="mt-3 divide-y divide-linea overflow-hidden rounded-2xl bg-superficie shadow-tarjeta">
          {OBJETIVOS.map((o) => (
            <label
              key={o}
              className="flex cursor-pointer gap-3.5 px-5 py-3.5 transition-colors hover:bg-fondo has-checked:bg-tinta-clara has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-tinta"
            >
              <input
                type="radio"
                name="objetivo"
                value={o}
                checked={o === objetivo}
                onChange={() => setObjetivo(o)}
                className="mt-1 size-5 shrink-0 accent-tinta outline-none"
              />
              <span>
                <span className="block font-semibold text-tinta">{MENSAJES[o].titulo}</span>
                <span className="block text-[0.95rem] text-pretty text-grafito-suave">{MENSAJES[o].ayuda}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
        {entidades.length > 0 ? (
          <div>
            <label htmlFor="entidad" className="block font-semibold text-tinta">
              ¿A quién le escribís?
            </label>
            <p className="text-sm text-grafito-suave">Las que figuran en tu consulta.</p>
            <select
              id="entidad"
              value={elegida}
              onChange={(e) => setElegida(e.target.value)}
              className="mt-1.5 min-h-[3.25rem] w-full rounded-xl border-2 border-linea bg-superficie px-3 text-lg text-tinta focus:border-tinta focus:outline-none"
            >
              {entidades.map((e, i) => (
                <option key={i} value={i}>
                  {nombreLegible(e.nombre)}
                </option>
              ))}
              <option value={OTRA}>Otra entidad</option>
            </select>
          </div>
        ) : null}
        {elegida === OTRA ? (
          <Campo
            id="otra"
            etiqueta={entidades.length > 0 ? "¿Cuál?" : "¿A quién le escribís?"}
            ayuda="El banco, la tarjeta o la financiera."
            valor={otra}
            onChange={(v) => setOtra(v)}
            texto
          />
        ) : null}
        {tipo.pideMonto ? (
          <Campo
            id="monto"
            etiqueta={tipo.pideMonto.etiqueta}
            ayuda={tipo.pideMonto.ayuda}
            valor={monto}
            error={montoMal ? "Escribilo con números, por ejemplo 80.000." : undefined}
            onChange={(v) => setMonto(v)}
            prefijo="$"
          />
        ) : null}
      </div>

      {tipo.reconoce ? (
        <p className="mt-6 flex gap-3 rounded-2xl border border-aviso-borde bg-aviso p-4 text-[0.95rem] text-pretty">
          <IconoAviso className="mt-0.5 size-5 shrink-0 text-sit-leve-tinta" />
          <span>
            <strong>Si hace años que no pagás esta deuda, consultá antes de mandarlo.</strong> Las deudas dejan de poder
            reclamarse en la Justicia después de un tiempo (en general 5 años, y 3 para tarjetas de crédito), y reconocer
            que debés puede hacer que ese plazo empiece de cero. Te puede orientar un abogado o Defensa del Consumidor.
          </span>
        </p>
      ) : null}

      <section aria-labelledby="tu-mensaje" className="mt-6 overflow-hidden rounded-3xl bg-superficie shadow-elevada">
        <div className="p-6 sm:p-8">
          <h2 id="tu-mensaje" className="text-xl font-bold">
            Tu mensaje
          </h2>
          {/* La key descarta lo corregido a mano si cambia algo de arriba. */}
          <TextoParaCopiar
            key={texto}
            titulo="tu-mensaje"
            textoInicial={texto}
            boton="Copiar el mensaje"
            copiadoTexto="Copiado. Pegalo donde se lo vayas a mandar."
          />
        </div>
      </section>

      <Despues objetivo={objetivo} entidad={entidad} sinFecha={sinFecha} />
    </>
  );
}

function agendar() {
  // El plazo tiene que haber pasado: se avisa el día hábil siguiente.
  const ics = recordatorio(sumarHabiles(new Date(), 11), `${location.origin}/mensaje`, crypto.randomUUID());
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "recordatorio.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function Despues({ objetivo, entidad, sinFecha }: { objetivo: Objetivo; entidad: string; sinFecha: boolean }) {
  const tipo = MENSAJES[objetivo];
  const reclamo = armarReclamo(objetivo, entidad);
  return (
    <section className="mt-12" aria-labelledby="despues">
      <h2 id="despues" className="text-2xl font-bold">
        Después de mandarlo
      </h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-pretty marker:text-tinta">
        {tipo.despues.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {objetivo === "refinanciar" ? (
        <Link href="/oferta" className="mt-4 inline-block font-semibold text-tinta underline underline-offset-4">
          Ver si me conviene una oferta
        </Link>
      ) : null}
      <div className="mt-8 border-t-2 border-tinta pt-4">
        <h3 className="text-lg font-bold">Si no te responden</h3>
        <p className="mt-1 max-w-prose text-pretty">
          Tienen 10 días hábiles. Si lo mandás hoy, vencen{" "}
          {sinFecha ? (
            "en unas dos semanas"
          ) : (
            <>
              alrededor del <strong className="text-tinta">{fechaLarga(sumarHabiles(new Date(), 10))}</strong>
            </>
          )}{" "}
          (más, si hay feriados). Pasado ese plazo, o si la respuesta no te sirve, podés reclamar gratis ante el BCRA.
        </p>
        <button
          type="button"
          onClick={agendar}
          className="presionable mt-4 min-h-12 w-full rounded-2xl border-2 border-tinta px-5 font-semibold text-tinta hover:bg-tinta-clara sm:w-auto"
        >
          Agendar un recordatorio
        </button>
        <p className="mt-2 text-sm text-grafito-suave">
          Se guarda en tu calendario y no menciona la deuda. Pide abrir un archivo: aceptalo.
        </p>

        <details className="desplegable mt-6 overflow-hidden rounded-3xl bg-superficie shadow-tarjeta">
          <summary className="flex min-h-14 items-center gap-3 px-5 py-3 font-semibold text-tinta sm:px-7">
            <IconoFlecha className="flecha size-5 shrink-0 text-grafito-suave" />
            Ya pasó el plazo: armar el reclamo
          </summary>
          <div className="border-t border-linea p-6 sm:p-8">
            {tipo.reclamo.limite ? <p className="mb-5 text-pretty">{tipo.reclamo.limite}</p> : null}
            <h4 className="font-bold text-tinta">Tené a mano</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-tinta">
              {tipo.reclamo.necesitas.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <h4 id="tu-reclamo" className="mt-6 font-bold text-tinta">
              Tu reclamo para el BCRA
            </h4>
            <TextoParaCopiar
              key={reclamo}
              titulo="tu-reclamo"
              textoInicial={reclamo}
              boton="Copiar el reclamo"
              copiadoTexto="Copiado. Pegalo en el formulario del BCRA."
            />
            <a
              href={tipo.reclamo.url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block font-semibold text-tinta underline underline-offset-4"
            >
              Ir al trámite gratuito del BCRA (se abre en su web)
            </a>
          </div>
        </details>
      </div>
    </section>
  );
}
