"""Genera el GIF de portada del README desde las capturas de la web.

Uso: python scripts/build-readme-gif.py
Requiere Pillow (el mismo requisito que scripts/generar-iconos.py).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
PROPUESTA = RAIZ / "propuesta"
ANCHO, ALTO_IMG, BARRA = 1200, 800, 44
ALTO = ALTO_IMG + BARRA
FONDO = (239, 233, 221)
TINTA = (23, 18, 16)
CREMA = (255, 243, 220)
AMBAR = (227, 161, 40)
DURACION = 2400

CAPTURAS = [
    ("web-panel.png", "Resumen"),
    ("web-catas.png", "Catas"),
    ("web-turnos.png", "Turnos"),
    ("web-stock.png", "Stock"),
]


def fuente(tamano: int):
    for ruta in ("C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"):
        try:
            return ImageFont.truetype(ruta, tamano)
        except OSError:
            continue
    return ImageFont.load_default()


def preparar(nombre: str, etiqueta: str) -> Image.Image:
    original = Image.open(PROPUESTA / nombre).convert("RGB")
    alto = round(original.height * ANCHO / original.width)
    img = original.resize((ANCHO, alto), Image.Resampling.LANCZOS)

    lienzo = Image.new("RGB", (ANCHO, ALTO), FONDO)
    lienzo.paste(img.crop((0, 0, ANCHO, min(alto, ALTO_IMG))), (0, 0))

    dibujo = ImageDraw.Draw(lienzo)
    dibujo.rectangle((0, ALTO_IMG, ANCHO, ALTO), fill=TINTA)
    dibujo.rectangle((0, ALTO_IMG, ANCHO, ALTO_IMG + 3), fill=AMBAR)

    f = fuente(18)
    dibujo.text((24, ALTO_IMG + 12), etiqueta, font=f, fill=CREMA)

    derecha = "CERVIA · datos de demo"
    caja = dibujo.textbbox((0, 0), derecha, font=f)
    dibujo.text(
        (ANCHO - (caja[2] - caja[0]) - 24, ALTO_IMG + 12),
        derecha,
        font=f,
        fill=(255, 253, 248, 190),
    )
    return lienzo


def main() -> None:
    frames = [
        preparar(nombre, etiqueta).convert("P", palette=Image.ADAPTIVE, colors=256)
        for nombre, etiqueta in CAPTURAS
    ]
    salida = PROPUESTA / "web-demo.gif"
    frames[0].save(
        salida,
        save_all=True,
        append_images=frames[1:],
        duration=DURACION,
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"{salida} · {salida.stat().st_size // 1024} KB · {len(frames)} frames")


if __name__ == "__main__":
    main()
