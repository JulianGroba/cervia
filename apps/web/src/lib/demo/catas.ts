import type { Cata } from "@cervia/core";

export interface HistorialCata {
  fecha: string;
  titulo: string;
  asistentes: number;
  nota: string;
}

export const catasDemo: Cata[] = [
  {
    id: "cata-1",
    titulo: "Lúpulos del Pacífico · IPA americanas",
    descripcion: "Cata comparada de IPA americanas con guía de notas y ficha de maridaje.",
    fecha: "2026-12-05",
    hora: "19:00",
    lugar: "Local CERVIA",
    plazas: 20,
    precioSocio: 12,
    precioInvitado: 18,
    estado: "abierta",
    apuntados: 14,
    apuntada: true,
  },
  {
    id: "cata-2",
    titulo: "Cervezas de abadía belgas",
    descripcion: "Dubbel, tripel y quadrupel: azúcar, especias y paciencia.",
    fecha: "2027-01-09",
    hora: "19:00",
    lugar: "Local CERVIA",
    plazas: 20,
    precioSocio: 12,
    precioInvitado: 18,
    estado: "abierta",
    apuntados: 8,
    apuntada: true,
  },
  {
    id: "cata-3",
    titulo: "Maridaje con conservas de la ría",
    descripcion: "Cuatro pases con conservas artesanas y cervezas de la casa.",
    fecha: "2027-02-13",
    hora: "19:30",
    lugar: "Local CERVIA",
    plazas: 20,
    precioSocio: 15,
    precioInvitado: 22,
    estado: "abierta",
    apuntados: 11,
    apuntada: false,
  },
  {
    id: "cata-4",
    titulo: "Cervezas ahumadas",
    descripcion: "Rauchbier, maltas ahumadas y un par de sorpresas.",
    fecha: "2027-03-13",
    hora: "19:00",
    lugar: "Local CERVIA",
    plazas: 20,
    precioSocio: 12,
    precioInvitado: 18,
    estado: "abierta",
    apuntados: 3,
    apuntada: false,
  },
];

export const historialCatas: HistorialCata[] = [
  { fecha: "2026-11-08", titulo: "Sour & wild: fermentación mixta", asistentes: 18, nota: "4,2" },
  { fecha: "2026-10-11", titulo: "Lager: el arte de la paciencia", asistentes: 20, nota: "4,0" },
  { fecha: "2026-09-13", titulo: "Cerveza y queso de tetilla", asistentes: 16, nota: "4,5" },
  { fecha: "2026-06-14", titulo: "Trigo y witbier", asistentes: 17, nota: "3,9" },
];
