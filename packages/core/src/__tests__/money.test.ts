import { describe, expect, it } from "vitest";
import { finalPrice, roundMoney, splitBottle } from "../money";

describe("roundMoney", () => {
  it("redondea al céntimo", () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
    expect(roundMoney(3.205)).toBe(3.21);
  });
});

describe("splitBottle", () => {
  it("reparte 16 € entre 5 sin resto", () => {
    expect(splitBottle(16, 5)).toEqual({ per: 3.2, remainder: 0 });
  });

  it("deja el resto en la primera parte", () => {
    expect(splitBottle(10, 3)).toEqual({ per: 3.33, remainder: 0.01 });
  });

  it("rechaza grupos imposibles", () => {
    expect(() => splitBottle(16, 0)).toThrow();
    expect(() => splitBottle(16, 11)).toThrow();
  });
});

describe("finalPrice", () => {
  it("aplica el descuento de barra", () => {
    expect(finalPrice(1.6, 50, 0)).toBe(0.8);
  });

  it("aplica el recargo de invitado", () => {
    expect(finalPrice(1.6, 0, 0.5)).toBe(2.1);
  });

  it("aplica descuento a la parte de una botella", () => {
    expect(finalPrice(16 / 2, 50, 0)).toBe(4);
  });

  it("rechaza descuentos fuera de rango", () => {
    expect(() => finalPrice(1.6, 120, 0)).toThrow();
  });
});
