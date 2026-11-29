"""Genera los iconos PNG del prototipo (PWA / Android).
Uso: python scripts/generar-iconos.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

DESTINO = Path(__file__).resolve().parent.parent / "prototipo" / "assets"
TINTA = (23, 18, 16, 255)
AMBAR = (227, 161, 40, 255)
AMBAR_OSCURO = (185, 98, 43, 255)
CREMA = (255, 243, 220, 255)


def dibujar(lado: int, maskable: bool = False) -> Image.Image:
    escala = 4
    s = lado * escala
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    radio = 0 if maskable else int(s * 0.22)
    d.rounded_rectangle((0, 0, s - 1, s - 1), radius=radio, fill=TINTA)

    # El arte se dibuja en una caja de 512 y se escala.
    factor = s / 512
    margen = 0.70 if maskable else 1.0

    def t(*vals):
        """Convierte coordenadas de diseño (512) al lienzo, aplicando margen maskable."""
        salida = []
        for i, v in enumerate(vals):
            if i % 2 == 0:
                salida.append((256 + (v - 256) * margen) * factor)
            else:
                salida.append((256 + (v - 256) * margen) * factor)
        return salida

    # Asa del vaso (detrás del cuerpo)
    asa = t(318, 216, 428, 348)
    d.ellipse(asa, outline=AMBAR, width=int(28 * factor * margen))

    # Cuerpo del vaso
    cuerpo = t(160, 150, 342, 430)
    d.rounded_rectangle(cuerpo, radius=int(30 * factor), fill=AMBAR)
    # Sombra inferior
    d.rounded_rectangle(t(160, 360, 342, 430), radius=int(30 * factor), fill=AMBAR_OSCURO)

    # Brillo lateral
    d.rounded_rectangle(t(185, 205, 205, 400), radius=int(10 * factor), fill=(255, 232, 182, 90))

    # Espuma
    for cx, cy, r in ((186, 158, 30), (228, 146, 34), (276, 146, 34), (318, 158, 30)):
        d.ellipse(t(cx - r, cy - r, cx + r, cy + r), fill=CREMA)
    d.rounded_rectangle(t(158, 152, 344, 186), radius=int(17 * factor), fill=CREMA)
    # Burbujas
    for cx, cy, r in ((210, 250, 6), (252, 300, 5), (296, 262, 7), (236, 352, 5)):
        d.ellipse(t(cx - r, cy - r, cx + r, cy + r), fill=(255, 243, 220, 150))

    return img.resize((lado, lado), Image.LANCZOS)


if __name__ == "__main__":
    DESTINO.mkdir(parents=True, exist_ok=True)
    for lado in (192, 512):
        dibujar(lado).save(DESTINO / f"icono-{lado}.png")
    dibujar(512, maskable=True).save(DESTINO / "icono-maskable-512.png")
    print("Iconos generados en", DESTINO)
