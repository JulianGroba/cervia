import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Consumo, SesionBarra } from "./model";

const CLAVE = "cervia.barra.v1";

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
    typeof c.pagado === "boolean" &&
    typeof c.hora === "string"
  );
}

export async function cargarSesion(): Promise<SesionBarra | null> {
  try {
    const bruto = await AsyncStorage.getItem(CLAVE);
    if (!bruto) return null;

    const datos = JSON.parse(bruto) as Partial<SesionBarra>;
    if (typeof datos.abierta !== "boolean" || !Array.isArray(datos.consumos)) {
      return null;
    }

    return {
      abierta: datos.abierta,
      abiertaPor: typeof datos.abiertaPor === "string" ? datos.abiertaPor : null,
      abiertaEn: typeof datos.abiertaEn === "string" ? datos.abiertaEn : null,
      consumos: datos.consumos.filter(esConsumo),
    };
  } catch {
    return null;
  }
}

export async function guardarSesion(sesion: SesionBarra): Promise<void> {
  try {
    await AsyncStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    // Demo local: si falla el almacenamiento, la sesión sigue en memoria.
  }
}
