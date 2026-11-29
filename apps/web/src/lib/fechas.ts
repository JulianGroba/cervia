const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export function partesFecha(iso: string): {
  dia: string;
  mes: string;
  diaSemana: string;
  anio: string;
} {
  const [anio, mes, dia] = iso.split("-").map(Number);
  if (!anio || !mes || !dia) return { dia: "--", mes: "", diaSemana: "", anio: "" };
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return {
    dia: String(dia).padStart(2, "0"),
    mes: MESES[mes - 1] ?? "",
    diaSemana: DIAS[fecha.getUTCDay()] ?? "",
    anio: String(anio),
  };
}

export function fechaMedia(iso: string): string {
  const { dia, mes, anio } = partesFecha(iso);
  return `${dia} ${mes} ${anio}`;
}
