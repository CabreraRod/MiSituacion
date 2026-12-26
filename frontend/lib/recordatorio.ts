// Un recordatorio para el calendario del celular, en formato iCalendar
// (RFC 5545). Se arma en el navegador. No nombra a la entidad ni habla de
// deudas: los calendarios se comparten y se ven en la pantalla bloqueada.

const dos = (n: number) => String(n).padStart(2, "0");
const dia = (d: Date) => `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}`;

export function recordatorio(fecha: Date, url: string, id: string, ahora = new Date()): string {
  const fin = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + 1);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mi Situacion//ES",
    "BEGIN:VEVENT",
    `UID:${id}`,
    `DTSTAMP:${ahora.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${dia(fecha)}`,
    `DTEND;VALUE=DATE:${dia(fin)}`,
    "SUMMARY:¿Me contestaron el reclamo?",
    "DESCRIPTION:Si no te contestaron\\, seguí desde acá.",
    `URL:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:¿Me contestaron el reclamo?",
    "TRIGGER:PT10H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
