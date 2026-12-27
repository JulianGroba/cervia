import { finalPrice, roundMoney } from "@cervia/core";

export interface Socio {
  id: string;
  nombre: string;
  iniciales: string;
  color: string;
}

export interface Bebida {
  id: string;
  nombre: string;
  precio: number;
}

export interface Consumo {
  id: string;
  socioId: string;
  bebidaId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  pagado: boolean;
  hora: string;
}

export interface SesionBarra {
  abierta: boolean;
  abiertaPor: string | null;
  abiertaEn: string | null;
  consumos: Consumo[];
}

export interface ResumenSesion {
  total: number;
  cobrado: number;
  pendiente: number;
  consumiciones: number;
}

export interface ResumenSocio {
  pendiente: number;
  pagado: number;
  consumiciones: number;
  texto: string;
}

export const DESCUENTO_APERTURA = 50;

export const SOCIOS: Socio[] = [
  { id: "bea", nombre: "Bea Calviño", iniciales: "BC", color: "#b9622b" },
  { id: "brais", nombre: "Brais Otero", iniciales: "BO", color: "#3f6a5a" },
  { id: "xoan", nombre: "Xoán Rivas", iniciales: "XR", color: "#3f5f7a" },
  { id: "anton", nombre: "Antón Ferro", iniciales: "AF", color: "#7c5a8c" },
  { id: "uxia", nombre: "Uxía Loureiro", iniciales: "UL", color: "#c06a4a" },
  { id: "iria", nombre: "Iria Vázquez", iniciales: "IV", color: "#6f8c4e" },
  { id: "mauri", nombre: "Mauri", iniciales: "M", color: "#9a6b2f" },
  { id: "noa", nombre: "Noa Souto", iniciales: "NS", color: "#7a4f5a" },
];

export const BEBIDAS: Bebida[] = [
  { id: "cana", nombre: "Caña", precio: 2.5 },
  { id: "cata", nombre: "Cata", precio: 3.5 },
  { id: "pinta", nombre: "Pinta", precio: 4.5 },
  { id: "botella", nombre: "Botella", precio: 16 },
  { id: "refresco", nombre: "Refresco", precio: 2 },
];

export function crearSesionVacia(): SesionBarra {
  return { abierta: false, abiertaPor: null, abiertaEn: null, consumos: [] };
}

export function abrirSesion(socioId: string): SesionBarra {
  return {
    abierta: true,
    abiertaPor: socioId,
    abiertaEn: new Date().toISOString(),
    consumos: [],
  };
}

export function cerrarSesion(sesion: SesionBarra): SesionBarra {
  // Se conserva abiertaPor para que el resumen de la última barra mantenga el −50 %.
  return { ...sesion, abierta: false };
}

function nuevoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function anotarConsumo(
  sesion: SesionBarra,
  socioId: string,
  bebida: Bebida
): SesionBarra {
  if (!sesion.abierta) return sesion;

  const existente = sesion.consumos.find(
    (c) => c.socioId === socioId && c.bebidaId === bebida.id && !c.pagado
  );

  if (existente) {
    return {
      ...sesion,
      consumos: sesion.consumos.map((c) =>
        c.id === existente.id ? { ...c, cantidad: c.cantidad + 1 } : c
      ),
    };
  }

  const linea: Consumo = {
    id: nuevoId(),
    socioId,
    bebidaId: bebida.id,
    nombre: bebida.nombre,
    precioUnitario: bebida.precio,
    cantidad: 1,
    pagado: false,
    hora: new Date().toISOString(),
  };

  return { ...sesion, consumos: [...sesion.consumos, linea] };
}

export function deshacerUltimo(sesion: SesionBarra, socioId: string): SesionBarra {
  for (let i = sesion.consumos.length - 1; i >= 0; i -= 1) {
    const linea = sesion.consumos[i];
    if (!linea || linea.socioId !== socioId || linea.pagado) continue;

    const consumos =
      linea.cantidad > 1
        ? sesion.consumos.map((c, idx) =>
            idx === i ? { ...c, cantidad: c.cantidad - 1 } : c
          )
        : sesion.consumos.filter((_, idx) => idx !== i);

    return { ...sesion, consumos };
  }

  return sesion;
}

export function cobrarSocio(sesion: SesionBarra, socioId: string): SesionBarra {
  return {
    ...sesion,
    consumos: sesion.consumos.map((c) =>
      c.socioId === socioId && !c.pagado ? { ...c, pagado: true } : c
    ),
  };
}

export function esApertura(sesion: SesionBarra, socioId: string): boolean {
  return sesion.abiertaPor === socioId;
}

export function precioParaSocio(precioBase: number, apertura: boolean): number {
  return finalPrice(precioBase, apertura ? DESCUENTO_APERTURA : 0);
}

export function totalLinea(consumo: Consumo, abiertaPor: string | null): number {
  const apertura = consumo.socioId === abiertaPor;
  const unitario = precioParaSocio(consumo.precioUnitario, apertura);
  return roundMoney(unitario * consumo.cantidad);
}

export function resumenSesion(sesion: SesionBarra): ResumenSesion {
  let total = 0;
  let cobrado = 0;
  let pendiente = 0;
  let consumiciones = 0;

  for (const consumo of sesion.consumos) {
    const importe = totalLinea(consumo, sesion.abiertaPor);
    total += importe;
    consumiciones += consumo.cantidad;
    if (consumo.pagado) cobrado += importe;
    else pendiente += importe;
  }

  return {
    total: roundMoney(total),
    cobrado: roundMoney(cobrado),
    pendiente: roundMoney(pendiente),
    consumiciones,
  };
}

function textoBebidas(consumos: Consumo[]): string {
  const porBebida = new Map<string, number>();

  for (const consumo of consumos) {
    porBebida.set(consumo.nombre, (porBebida.get(consumo.nombre) ?? 0) + consumo.cantidad);
  }

  return Array.from(porBebida.entries())
    .map(([nombre, cantidad]) => {
      const base = nombre.toLowerCase();
      return `${cantidad} ${base}${cantidad === 1 ? "" : "s"}`;
    })
    .join(" · ");
}

export function resumenSocio(sesion: SesionBarra, socioId: string): ResumenSocio {
  const propios = sesion.consumos.filter((c) => c.socioId === socioId);
  const pendientes = propios.filter((c) => !c.pagado);
  const pagados = propios.filter((c) => c.pagado);

  return {
    pendiente: roundMoney(
      pendientes.reduce((suma, c) => suma + totalLinea(c, sesion.abiertaPor), 0)
    ),
    pagado: roundMoney(
      pagados.reduce((suma, c) => suma + totalLinea(c, sesion.abiertaPor), 0)
    ),
    consumiciones: pendientes.reduce((suma, c) => suma + c.cantidad, 0),
    texto: textoBebidas(pendientes),
  };
}

export function horaCorta(iso: string | null): string {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  const horas = String(fecha.getHours()).padStart(2, "0");
  const minutos = String(fecha.getMinutes()).padStart(2, "0");
  return `${horas}:${minutos}`;
}

export function nombreSocio(id: string | null): string {
  if (!id) return "";
  return SOCIOS.find((s) => s.id === id)?.nombre ?? "";
}

function lineaDemo(
  n: number,
  socioId: string,
  bebidaId: string,
  cantidad: number,
  pagado = false
): Consumo {
  const bebida = BEBIDAS.find((b) => b.id === bebidaId);
  if (!bebida) throw new Error(`Bebida de demo inexistente: ${bebidaId}`);

  return {
    id: `demo-${n}`,
    socioId,
    bebidaId,
    nombre: bebida.nombre,
    precioUnitario: bebida.precio,
    cantidad,
    pagado,
    hora: new Date().toISOString(),
  };
}

/** Sesión de ejemplo para enseñar la pantalla sin tener que anotar todo a mano. */
export function crearSesionDemo(): SesionBarra {
  return {
    abierta: true,
    abiertaPor: "bea",
    abiertaEn: new Date().toISOString(),
    consumos: [
      lineaDemo(1, "bea", "cana", 2),
      lineaDemo(2, "bea", "cata", 1),
      lineaDemo(3, "brais", "cana", 2),
      lineaDemo(4, "brais", "pinta", 1),
      lineaDemo(5, "xoan", "botella", 1),
      lineaDemo(6, "anton", "cana", 1, true),
      lineaDemo(7, "anton", "cana", 1),
      lineaDemo(8, "uxia", "refresco", 1),
      lineaDemo(9, "mauri", "cata", 2),
    ],
  };
}
