import { z } from "zod";

export const formatoSchema = z.enum(["cata", "cana", "pinta"]);
export const pagoSchema = z.enum(["monedero", "efectivo", "invitacion"]);
export const rolSchema = z.enum(["socio", "barra", "junta", "admin"]);

export const loginSchema = z.object({
  email: z.string().email("Correo no válido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

export const consumoSchema = z
  .object({
    socioId: z.string().uuid().nullable(),
    grifo: z.number().int().min(1).max(4),
    formato: formatoSchema,
    pago: pagoSchema,
    invitado: z.boolean(),
  })
  .refine((value) => (value.invitado ? value.socioId === null : value.socioId !== null), {
    message: "Un invitado no lleva socio; un socio sí",
    path: ["socioId"],
  });

export const bottleSplitSchema = z.object({
  existenciaId: z.string().uuid(),
  participantes: z.array(z.string().uuid().nullable()).min(1).max(10),
  pago: pagoSchema,
});

export const stockLoadSchema = z.object({
  existenciaId: z.string().uuid(),
  cantidad: z.number().positive("La cantidad debe ser mayor que 0"),
  precio: z.number().nonnegative().optional(),
});

export const voteSchema = z.object({
  votacionId: z.string().uuid(),
  opcionId: z.string().uuid(),
});

export const turnoSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha no válida"),
});

export type ConsumoInput = z.infer<typeof consumoSchema>;
export type BottleSplitInput = z.infer<typeof bottleSplitSchema>;
export type StockLoadInput = z.infer<typeof stockLoadSchema>;
