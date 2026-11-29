import type { Cata, Existencia, Turno } from "@cervia/core";
import { catasDemo, historialCatas, type HistorialCata } from "./demo/catas";
import { stockDemo } from "./demo/stock";
import { turnosDemo } from "./demo/turnos";
import { barraDemo, type InsumoBarra } from "./demo/barra";

/**
 * Capa de datos de la web.
 *
 * Hoy devuelve datos de demo para poder maquetar y validar las pantallas.
 * Cuando Supabase esté conectado, se sustituye el cuerpo de estas funciones
 * por consultas al cliente de Supabase; las páginas y componentes no cambian.
 */
export async function getCatas(): Promise<Cata[]> {
  return catasDemo;
}

export async function getHistorialCatas(): Promise<HistorialCata[]> {
  return historialCatas;
}

export async function getTurnos(): Promise<Turno[]> {
  return turnosDemo;
}

export async function getStock(): Promise<Existencia[]> {
  return stockDemo;
}

export async function getBarra(): Promise<InsumoBarra[]> {
  return barraDemo;
}
