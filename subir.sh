#!/usr/bin/env bash
# ============================================================
#  subir.sh — publica tus cambios en el blog
#
#  Uso:  ./subir.sh
#
#  Hazlo al terminar tu sesión de juego, cuando ya tengas
#  guardados el Excel y las notas. Él solo hace cuatro cosas:
#
#    1. Lee Contable_v2.ods y crea las notas que falten.
#    2. Prepara todos los cambios.
#    3. Los sube a GitHub.
#    4. GitHub construye y publica la web (1 minuto approx.).
# ============================================================
set -e
cd "$(dirname "$0")"

echo "---------------------------------------------"
echo " PUBLICANDO TU BITÁCORA"
echo "---------------------------------------------"

# ¿Está el libro guardado en LibreOffice?
LOCK=$(ls .~lock.* 2>/dev/null | head -1 || true)
if [ -n "$LOCK" ]; then
  echo "AVISO: parece que tienes un archivo de la bitácora ABIERTO."
  echo "       Si acabas de editarlo, pulsa Ctrl+S en LibreOffice antes"
  echo "       de continuar; si no, se publicará lo último guardado."
  echo
fi

echo "[1/3] Leyendo Contable_v2.ods ..."
if ! python3 scripts/exportar_libro_mayor.py; then
  echo
  echo "AVISO: el exportador ha terminado con avisos (mira arriba)."
  echo "       Suele ser una fila mal rellenada; se sube igual lo demás."
fi
echo

echo "[2/3] Preparando cambios ..."
git add -A

if git diff --cached --quiet; then
  echo
  echo "No hay nada nuevo que subir: todo ya estaba publicado."
  exit 0
fi

echo
echo "Cambios que se van a subir:"
git diff --cached --stat
echo

echo "[3/3] Subiendo a GitHub ..."
git commit -q -m "Bitácora: $(date '+%d/%m/%Y %H:%M')"
git push -q origin main

echo
echo "¡Listo! GitHub está construyendo la web."
echo "En un minuto verás los cambios en:"
echo "    https://brunik23.github.io/eve-blog/"
echo
echo "Si no los ves aún, refresca con Ctrl+Shift+R."
