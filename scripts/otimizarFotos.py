"""Gera versões WebP leves das fotos das festas para a home.

Uso: python scripts/otimizarFotos.py
Lê public/images/*.jpg e grava public/images/otimizadas/<slug>-<largura>.webp.
Os originais ficam intactos (o crédito do fotógrafo está no nome do arquivo).
"""
import re
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps

ORIGEM = Path("public/images")
DESTINO = ORIGEM / "otimizadas"
LARGURAS = (800, 1600)
QUALIDADE = 72


def slug(nome: str) -> str:
    ascii_ = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", ascii_.lower()).strip("-")


def main() -> None:
    DESTINO.mkdir(exist_ok=True)
    for foto in sorted(ORIGEM.glob("*.jpg")):
        with Image.open(foto) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            for largura in LARGURAS:
                copia = img.copy()
                if copia.width > largura:
                    altura = round(copia.height * largura / copia.width)
                    copia = copia.resize((largura, altura), Image.LANCZOS)
                saida = DESTINO / f"{slug(foto.stem)}-{largura}.webp"
                copia.save(saida, "WEBP", quality=QUALIDADE, method=6)
                print(f"{saida.name}: {saida.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
