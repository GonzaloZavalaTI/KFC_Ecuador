from pathlib import Path
from PIL import Image

# Carpeta donde están tus imágenes descargadas
CARPETA = Path("frontend/public/img")
BORRAR_ORIGINALES = True  # Cambia a False si quieres conservar los .webp

convertidas = 0
errores = 0

for archivo in CARPETA.iterdir():
    if archivo.is_file() and archivo.suffix.lower() in {".webp", ".jpg", ".jpeg"}:
        destino = archivo.with_suffix(".png")
        try:
            with Image.open(archivo) as img:
                img.save(destino, format="PNG")
            if BORRAR_ORIGINALES and destino.exists():
                archivo.unlink()
            print(f"OK: {archivo.name} -> {destino.name}")
            convertidas += 1
        except Exception as e:
            print(f"ERROR en {archivo.name}: {e}")
            errores += 1

print(f"\nListo: {convertidas} imágenes convertidas a PNG. Errores: {errores}")