export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function splitBottle(total: number, people: number): { per: number; remainder: number } {
  if (!Number.isFinite(total) || total < 0) throw new Error("Importe no válido");
  if (!Number.isInteger(people) || people < 1) throw new Error("Número de personas no válido");
  if (people > 10) throw new Error("Máximo 10 personas por botella");

  const per = roundMoney(total / people);
  const remainder = roundMoney(total - per * people);
  return { per, remainder };
}

export function finalPrice(base: number, discountPct = 0, surcharge = 0): number {
  if (!Number.isFinite(base) || base < 0) throw new Error("Precio no válido");
  if (!Number.isFinite(discountPct) || discountPct < 0 || discountPct > 100) {
    throw new Error("Descuento no válido");
  }
  if (!Number.isFinite(surcharge) || surcharge < 0) throw new Error("Recargo no válido");

  return roundMoney(base * (1 - discountPct / 100) + surcharge);
}

export function formatMoney(value: number, locale = "es-ES"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(value);
}
