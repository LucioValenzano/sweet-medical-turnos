export function formatearFechaTurno(fechaISO) {
  if (!fechaISO) {
    return "-";
  }

  const isoMatch = String(fechaISO).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!isoMatch) {
    return String(fechaISO);
  }

  const [, year, month, day] = isoMatch;
  const fecha = new Date(Number(year), Number(month) - 1, Number(day));

  if (Number.isNaN(fecha.getTime())) {
    return String(fechaISO);
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(fecha);
}
