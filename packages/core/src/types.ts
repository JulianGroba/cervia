export const APP_NAME = "CERVIA";

export type Rol = "socio" | "barra" | "junta" | "admin";
export type Formato = "cata" | "cana" | "pinta";
export type Pago = "monedero" | "efectivo" | "invitacion";
export type TipoMovimiento = "entrada" | "salida" | "ajuste" | "merma";

export interface Perfil {
  id: string;
  numero: string | null;
  nombre: string;
  rol: Rol;
  activo: boolean;
}

export interface Existencia {
  id: string;
  cervezaId: string;
  nombre: string;
  tipo: string;
  fabrica: string;
  formato: string;
  minimo: number;
  pvp: number;
  coste?: number;
  uds: number;
}

export interface GrifoPublico {
  n: number;
  nombre: string | null;
  tipo: string | null;
  fabrica: string | null;
  restanteL: number;
  temperatura: number | null;
  precioCata: number;
  precioCana: number;
  precioPinta: number;
}

export interface Consumo {
  id: string;
  socioId: string | null;
  invitado: boolean;
  grupoId: string | null;
  producto: string;
  formato: string;
  precioBase: number;
  descuentoPct: number;
  recargo: number;
  importe: number;
  pago: Pago;
  creadoEn: string;
}

export interface Turno {
  fecha: string;
  socioId: string | null;
  socioNombre?: string | null;
  fijo: boolean;
  abierto: boolean;
  abiertoEn: string | null;
  cerradoEn: string | null;
  nota: string | null;
}

export interface OpcionVotacion {
  id: string;
  texto: string;
  votos: number;
  pct: number;
}

export interface Votacion {
  id: string;
  pregunta: string;
  detalle: string;
  cierra: string;
  estado: "abierta" | "cerrada";
  opciones: OpcionVotacion[];
  miVoto: string | null;
}

export interface Cata {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string | null;
  lugar: string;
  plazas: number;
  precioSocio: number;
  precioInvitado: number;
  estado: "abierta" | "cerrada";
  apuntados?: number;
  apuntada?: boolean;
}
