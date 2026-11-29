"""Genera la imagen 1280x640 para la tarjeta social del repositorio.

Uso: python scripts/build-social-preview.py
Requiere Pillow. Después se sube a mano en GitHub:
Settings -> Social preview.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
PROPUESTA = RAIZ / "propuesta"
ANCHO, ALTO = 1280, 640
TINTA = (23, 18, 16)
TINTA_2 = (36, 27, 23)
CREMA = (255, 243, 220)
GRIS = (196, 184, 167)
AMBAR = (227, 161, 40)
COBRE = (185, 98, 43)


def fuente(nombre: str, tamano: int):
    for ruta in (f"C:/Windows/Fonts/{nombre}.ttf", f"C:/Windows/Fonts/{nombre}.ttc"):
        try:
            return ImageFont.truetype(ruta, tamano)
        except OSError:
            continue
    return ImageFont.load_default()


def gradiente() -> Image.Image:
    img = Image.new("RGB", (ANCHO, ALTO), TINTA)
    d = ImageDraw.Draw(img)
    for y in range(ALTO):
        t = y / ALTO
        color = tuple(round(TINTA[i] + (TINTA_2[i] - TINTA[i]) * t) for i in range(3))
        d.line((0, y, ANCHO, y), fill=color)
    return img


def captura() -> tuple[Image.Image, Image.Image]:
    original = Image.open(PROPUESTA / "web-panel.png").convert("RGB")
    destino = (570, 396)
    recorte = original.resize(destino, Image.Resampling.LANCZOS)

    mascara = Image.new("L", destino, 0)
    ImageDraw.Draw(mascara).rounded_rectangle((0, 0, destino[0] - 1, destino[1] - 1), radius=18, fill=255)
    return recorte, mascara


def main() -> None:
    img = gradiente().convert("RGBA")
    d = ImageDraw.Draw(img)

    # Halo cálido detrás de la captura.
    halo = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse((700, -120, 1320, 600), fill=(*AMBAR, 26))
    halo = halo.filter(ImageFilter.GaussianBlur(70))
    img = Image.alpha_composite(img, halo)

    # Marca y titular.
    d = ImageDraw.Draw(img)
    d.ellipse((70, 56, 122, 108), fill=TINTA_2, outline=(*AMBAR, 180), width=2)
    d.text((86, 68), "C", font=fuente("georgia", 28), fill=AMBAR)
    d.text((140, 62), "C E R V I A", font=fuente("georgia", 30), fill=CREMA)

    d.text(
        (72, 132),
        "ASOCIACIÓN CERVEZEIRA VIGUESA",
        font=fuente("segoeui", 13),
        fill=AMBAR,
    )

    d.text((68, 184), "Catas, turnos, stock", font=fuente("georgia", 46), fill=CREMA)
    d.text((68, 238), "y barra, en orden.", font=fuente("georgia", 46), fill=CREMA)

    d.text(
        (72, 330),
        "Web pública + área de socios + app Android.",
        font=fuente("segoeui", 21),
        fill=GRIS,
    )
    d.text(
        (72, 362),
        "Next.js 16 · React 19 · Expo 58 · Supabase",
        font=fuente("segoeui", 18),
        fill=(*CREMA, 210),
    )

    d.line((72, 420, 560, 420), fill=(*CREMA, 40), width=1)
    d.text(
        (72, 444),
        "Monorepo abierto, datos de socios protegidos con RLS.",
        font=fuente("segoeui", 16),
        fill=GRIS,
    )
    d.text(
        (72, 560),
        "github.com/JulianGroba/cervia",
        font=fuente("segoeui", 18),
        fill=AMBAR,
    )

    # Captura enmarcada.
    recorte, mascara = captura()
    sombra = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sombra)
    sd.rounded_rectangle((636, 110, 636 + 570, 110 + 396), radius=22, fill=(0, 0, 0, 120))
    sombra = sombra.filter(ImageFilter.GaussianBlur(24))
    img = Image.alpha_composite(img, sombra)

    marco = Image.new("RGBA", (570 + 12, 396 + 12), (0, 0, 0, 0))
    md = ImageDraw.Draw(marco)
    md.rounded_rectangle((0, 0, 570 + 11, 396 + 11), radius=22, fill=(*CREMA, 24))
    img.alpha_composite(marco, (630, 104))
    img.paste(recorte, (636, 110), mascara)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((636, 110, 636 + 570, 110 + 396), radius=18, outline=(*CREMA, 60), width=1)

    # Etiqueta sobre la captura.
    d.rounded_rectangle((1216, 82, 1272, 104), radius=11, fill=TINTA)
    d.text((1226, 85), "demo", font=fuente("segoeui", 11), fill=AMBAR)

    salida = PROPUESTA / "social-preview.png"
    img.convert("RGB").save(salida, optimize=True)
    print(f"{salida} · {salida.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
