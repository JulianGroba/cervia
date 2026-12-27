import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  SOCIOS,
  crearPreciosDefecto,
  normalizarPrecios,
  saldosIniciales,
  type Consumo,
  type EstadoBarra,
  type Saldos,
  type SesionBarra,
} from "./model";

const CLAVE = "cervia.barra.v2";

function esConsumo(valor: unknown): valor is Consumo {
  if (!valor || typeof valor !== "object") return false;
  const c = valor as Record<string, unknown>;

  return (
    typeof c.id === "string" &&
    typeof c.socioId === "string" &&
    typeof c.bebidaId === "string" &&
    typeof c.nombre === "string" &&
    typeof c.precioUnitario === "number" &&
    Number.isFinite(c.precioUnitario) &&
    typeof c.cantidad === "number" &&
    Number.isInteger(c.cantidad) &&
    c.cantidad > 0 &&
    typeof c.aceptado === "boolean" &&
    typeof c.hora === "string"
  );
}

function normalizarSesion(valor: unknown): SesionBarra | null {
  if (!valor || typeof valor !== "object") return null;
  const s = valor as Record<string, unknown>;

  if (typeof s.abierta !== "boolean" || !Array.isArray(s.consumos)) return null;

  return {
    abierta: s.abierta,
    abiertaPor: typeof s.abiertaPor === "string" ? s.abiertaPor : null,
    abiertaEn: typeof s.abiertaEn === "string" ? s.abiertaEn : null,
    consumos: s.consumos.filter(esConsumo),
  };
}

function normalizarSaldos(valor: unknown): Saldos | null {
  if (!valor || typeof valor !== "object") return null;
  const s = valor as Record<string, unknown>;
  const saldos: Saldos = {};

  for (const socio of SOCIOS) {
    const saldo = s[socio.id];
    if (typeof saldo !== "number" || !Number.isFinite(saldo)) return null;
    saldos[socio.id] = saldo;
  }

  return saldos;
}

export async function cargarEstado(): Promise<EstadoBarra | null> {
  try {
    const bruto = await AsyncStorage.getItem(CLAVE);
    if (!bruto) return null;

    const datos = JSON.parse(bruto) as Partial<EstadoBarra>;
    const sesion = normalizarSesion(datos.sesion);
    if (!sesion) return null;

    return {
      sesion,
      saldos: normalizarSaldos(datos.saldos) ?? saldosIniciales(),
      precios: normalizarPrecios(datos.precios) ?? crearPreciosDefecto(),
    };
  } catch {
    return null;
  }
}

export async function guardarEstado(estado: EstadoBarra): Promise<void> {
  try {
    await AsyncStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    // Demo local: si falla el almacenamiento, la sesión sigue en memoria.
  }
}
