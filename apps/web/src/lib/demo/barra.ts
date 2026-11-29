export interface InsumoBarra {
  nombre: string;
  stock: number;
  unidad: string;
  minimo: number;
  ubicacion: string;
}

export const barraDemo: InsumoBarra[] = [
  { nombre: "CO₂ 10 kg", stock: 1, unidad: "uds", minimo: 2, ubicacion: "Cuarto de gas" },
  { nombre: "Vasos 33 cl", stock: 180, unidad: "uds", minimo: 100, ubicacion: "Almacén" },
  { nombre: "Vasos de cata", stock: 120, unidad: "uds", minimo: 80, ubicacion: "Almacén" },
  { nombre: "Limpiador de líneas", stock: 1.5, unidad: "L", minimo: 1, ubicacion: "Almacén" },
  { nombre: "Servilletas", stock: 800, unidad: "uds", minimo: 400, ubicacion: "Barra" },
];
