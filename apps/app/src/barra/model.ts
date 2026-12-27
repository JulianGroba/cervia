import { finalPrice, roundMoney } from "@cervia/core";

export interface Socio {
  id: string;
  nombre: string;
  iniciales: string;
  color: string;
  saldoInicial: number;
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
  aceptado: boolean;
  hora: string;
}

export interface SesionBarra {
  abierta: boolean;
  abiertaPor: string | null;
  abiertaEn: string | null;
  consumos: Consumo[];
}

export type Saldos = Record<string, number>;

export interface PrecioGrifo {
  id: string;
  numero: number;
  nombre: string;
  cana: number;
  pinta: number;
}

export interface PreciosBarra {
  grifos: PrecioGrifo[];
  botella: number;
  cata: number;
}

export interface EstadoBarra {
  sesion: SesionBarra;
  saldos: Saldos;
  precios: PreciosBarra;
}

export interface ResumenSesion {
  total: number;
  aceptado: number;
  porAceptar: number;
  consumiciones: number;
}

export interface ResumenSocio {
  porAceptar: number;
  aceptado: number;
  consumicionesPorAceptar: number;
  saldo: number;
  texto: string;
}

export interface ResultadoAceptar {
  sesion: SesionBarra;
  saldos: Saldos;
  importe: number;
  consumiciones: number;
}

export const DESCUENTO_APERTURA = 50;

export const SOCIOS: Socio[] = [
  { id: "bea", nombre: "Bea Calviño", iniciales: "BC", color: "#b9622b", saldoInicial: 24.5 },
  { id: "brais", nombre: "Brais Otero", iniciales: "BO", color: "#3f6a5a", saldoInicial: 15 },
  { id: "xoan", nombre: "Xoán Rivas", iniciales: "XR", color: "#3f5f7a", saldoInicial: 30 },
  { id: "anton", nombre: "Antón Ferro", iniciales: "AF", color: "#7c5a8c", saldoInicial: 10 },
  { id: "uxia", nombre: "Uxía Loureiro", iniciales: "UL", color: "#c06a4a", saldoInicial: 12 },
  { id: "iria", nombre: "Iria Vázquez", iniciales: "IV", color: "#6f8c4e", saldoInicial: 8 },
  { id: "mauri", nombre: "Mauri", iniciales: "M", color: "#9a6b2f", saldoInicial: 20 },
  { id: "noa", nombre: "Noa Souto", iniciales: "NS", color: "#7a4f5a", saldoInicial: 18 },
];

export const PRECIOS_DEFECTO: PreciosBarra = {
  grifos: [
    { id: "g1", numero: 1, nombre: "Ría Pale Ale", cana: 2.5, pinta: 4.5 },
    { id: "g2", numero: 2, nombre: "Maruxeira IPA", cana: 3, pinta: 5 },
    { id: "g3", numero: 3, nombre: "Ribeira Stout", cana: 3, pinta: 5 },
    { id: "g4", numero: 4, nombre: "Lager de Beiramar", cana: 2.2, pinta: 3.8 },
  ],
  botella: 16,
  cata: 3.5,
};

export function clonarPrecios(precios: PreciosBarra): PreciosBarra {
  return {
    grifos: precios.grifos.map((g) => ({ ...g })),
    botella: precios.botella,
    cata: precios.cata,
  };
}

export function crearPreciosDefecto(): PreciosBarra {
  return clonarPrecios(PRECIOS_DEFECTO);
}

export function bebidaGrifo(grifo: PrecioGrifo, formato: "cana" | "pinta"): Bebida {
  return {
    id: `${grifo.id}-${formato}`,
    nombre: `${formato === "cana" ? "Caña" : "Pinta"} · Grifo ${grifo.numero}`,
    precio: formato === "cana" ? grifo.cana : grifo.pinta,
  };
}

export function bebidaManual(tipo: "Botella" | "Cata", precio: number): Bebida {
  return { id: tipo.toLowerCase(), nombre: tipo, precio: roundMoney(precio) };
}

/** Acepta "2,50", "2.50" o "2,5". Devuelve null si no es un precio positivo. */
export function parsePrecio(texto: string): number | null {
  const limpio = texto.trim().replace(",", ".");
  if (!limpio) return null;

  const valor = Number(limpio);
  if (!Number.isFinite(valor) || valor <= 0) return null;

  return roundMoney(valor);
}

export function precioATexto(precio: number): string {
  return String(precio).replace(".", ",");
}

export function normalizarPrecios(valor: unknown): PreciosBarra | null {
  if (!valor || typeof valor !== "object") return null;
  const p = valor as Record<string, unknown>;

  if (!Array.isArray(p.grifos) || p.grifos.length !== PRECIOS_DEFECTO.grifos.length) {
    return null;
  }

  const grifos: PrecioGrifo[] = [];
  for (const item of p.grifos) {
    if (!item || typeof item !== "object") return null;
    const g = item as Record<string, unknown>;

    if (
      typeof g.id !== "string" ||
      typeof g.nombre !== "string" ||
      typeof g.numero !== "number" ||
      !Number.isInteger(g.numero) ||
      typeof g.cana !== "number" ||
      typeof g.pinta !== "number" ||
      !Number.isFinite(g.cana) ||
      !Number.isFinite(g.pinta) ||
      g.cana <= 0 ||
      g.pinta <= 0
    ) {
      return null;
    }

    grifos.push({
      id: g.id,
      numero: g.numero,
      nombre: g.nombre,
      cana: roundMoney(g.cana),
      pinta: roundMoney(g.pinta),
    });
  }

  if (
    typeof p.botella !== "number" ||
    typeof p.cata !== "number" ||
    !Number.isFinite(p.botella) ||
    !Number.isFinite(p.cata) ||
    p.botella <= 0 ||
    p.cata <= 0
  ) {
    return null;
  }

  return {
    grifos,
    botella: roundMoney(p.botella),
    cata: roundMoney(p.cata),
  };
}

export function saldosIniciales(): Saldos {
  const saldos: Saldos = {};
  for (const socio of SOCIOS) saldos[socio.id] = socio.saldoInicial;
  return saldos;
}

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
    (c) =>
      c.socioId === socioId &&
      c.bebidaId === bebida.id &&
      c.precioUnitario === bebida.precio &&
      !c.aceptado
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
    aceptado: false,
    hora: new Date().toISOString(),
  };

  return { ...sesion, consumos: [...sesion.consumos, linea] };
}

export function deshacerUltimo(sesion: SesionBarra, socioId: string): SesionBarra {
  for (let i = sesion.consumos.length - 1; i >= 0; i -= 1) {
    const linea = sesion.consumos[i];
    if (!linea || linea.socioId !== socioId || linea.aceptado) continue;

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

export function aceptarConsumos(
  sesion: SesionBarra,
  saldos: Saldos,
  socioId: string
): ResultadoAceptar {
  const pendientes = sesion.consumos.filter(
    (c) => c.socioId === socioId && !c.aceptado
  );

  if (pendientes.length === 0) {
    return { sesion, saldos, importe: 0, consumiciones: 0 };
  }

  const importe = roundMoney(
    pendientes.reduce((total, c) => total + totalLinea(c, sesion.abiertaPor), 0)
  );
  const consumiciones = pendientes.reduce((total, c) => total + c.cantidad, 0);

  const saldoActual = saldos[socioId] ?? saldoInicialSocio(socioId);

  return {
    sesion: {
      ...sesion,
      consumos: sesion.consumos.map((c) =>
        c.socioId === socioId && !c.aceptado ? { ...c, aceptado: true } : c
      ),
    },
    saldos: {
      ...saldos,
      [socioId]: roundMoney(saldoActual - importe),
    },
    importe,
    consumiciones,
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
  let aceptado = 0;
  let porAceptar = 0;
  let consumiciones = 0;

  for (const consumo of sesion.consumos) {
    const importe = totalLinea(consumo, sesion.abiertaPor);
    total += importe;
    consumiciones += consumo.cantidad;
    if (consumo.aceptado) aceptado += importe;
    else porAceptar += importe;
  }

  return {
    total: roundMoney(total),
    aceptado: roundMoney(aceptado),
    porAceptar: roundMoney(porAceptar),
    consumiciones,
  };
}

function textoBebidas(consumos: Consumo[]): string {
  const porBebida = new Map<string, number>();

  for (const consumo of consumos) {
    porBebida.set(consumo.nombre, (porBebida.get(consumo.nombre) ?? 0) + consumo.cantidad);
  }

  return Array.from(porBebida.entries())
    .map(([nombre, cantidad]) => `${cantidad}× ${nombre}`)
    .join(" · ");
}

function saldoInicialSocio(socioId: string): number {
  return SOCIOS.find((s) => s.id === socioId)?.saldoInicial ?? 0;
}

export function resumenSocio(
  sesion: SesionBarra,
  saldos: Saldos,
  socioId: string
): ResumenSocio {
  const propios = sesion.consumos.filter((c) => c.socioId === socioId);
  const pendientes = propios.filter((c) => !c.aceptado);
  const aceptados = propios.filter((c) => c.aceptado);

  return {
    porAceptar: roundMoney(
      pendientes.reduce((suma, c) => suma + totalLinea(c, sesion.abiertaPor), 0)
    ),
    aceptado: roundMoney(
      aceptados.reduce((suma, c) => suma + totalLinea(c, sesion.abiertaPor), 0)
    ),
    consumicionesPorAceptar: pendientes.reduce((suma, c) => suma + c.cantidad, 0),
    saldo: roundMoney(saldos[socioId] ?? saldoInicialSocio(socioId)),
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

export function saldosTrasAceptados(
  consumos: Consumo[],
  abiertaPor: string | null
): Saldos {
  const saldos = saldosIniciales();

  for (const consumo of consumos) {
    if (!consumo.aceptado) continue;
    saldos[consumo.socioId] = roundMoney(
      (saldos[consumo.socioId] ?? 0) - totalLinea(consumo, abiertaPor)
    );
  }

  return saldos;
}

function lineaDemo(
  n: number,
  socioId: string,
  bebida: Bebida,
  cantidad: number,
  aceptado = false
): Consumo {
  return {
    id: `demo-${n}`,
    socioId,
    bebidaId: bebida.id,
    nombre: bebida.nombre,
    precioUnitario: bebida.precio,
    cantidad,
    aceptado,
    hora: new Date().toISOString(),
  };
}

function grifoDemo(id: string): PrecioGrifo {
  const grifo = PRECIOS_DEFECTO.grifos.find((g) => g.id === id);
  if (!grifo) throw new Error(`Grifo de demo inexistente: ${id}`);
  return grifo;
}

/** Sesión de ejemplo para enseñar la pantalla sin tener que anotar todo a mano. */
export function crearSesionDemo(): SesionBarra {
  const cata = bebidaManual("Cata", PRECIOS_DEFECTO.cata);
  const botella = bebidaManual("Botella", PRECIOS_DEFECTO.botella);

  return {
    abierta: true,
    abiertaPor: "bea",
    abiertaEn: new Date().toISOString(),
    consumos: [
      lineaDemo(1, "bea", bebidaGrifo(grifoDemo("g1"), "cana"), 2),
      lineaDemo(2, "bea", cata, 1),
      lineaDemo(3, "brais", bebidaGrifo(grifoDemo("g1"), "cana"), 2),
      lineaDemo(4, "brais", bebidaGrifo(grifoDemo("g2"), "pinta"), 1),
      lineaDemo(5, "xoan", botella, 1, true),
      lineaDemo(6, "anton", cata, 1, true),
      lineaDemo(7, "anton", bebidaGrifo(grifoDemo("g4"), "cana"), 1),
      lineaDemo(8, "uxia", bebidaGrifo(grifoDemo("g1"), "pinta"), 1),
      lineaDemo(9, "mauri", cata, 2, true),
    ],
  };
}

export function crearEstadoDemo(): EstadoBarra {
  const sesion = crearSesionDemo();
  return {
    sesion,
    saldos: saldosTrasAceptados(sesion.consumos, sesion.abiertaPor),
    precios: crearPreciosDefecto(),
  };
}
