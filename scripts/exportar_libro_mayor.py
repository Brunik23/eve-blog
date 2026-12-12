#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
exportar_libro_mayor.py - Convierte la bitacora de LibreOffice en notas del blog.

    python3 scripts/exportar_libro_mayor.py

Lee `Contable_v2.ods` (hojas Registro, Naves y Equipamiento) y crea:

  2_LibroMayor/2026-12-12-venta-veldspar-en-jita.md   (un archivo = un asiento)
  3_Hangar/tristan.md                                 (una nave = un archivo)

Reglas del flujo:

  * NUNCA sobrescribe un archivo que ya exista. Si despues exportas de nuevo,
    solo se crean los movimientos nuevos. Asi puedes editar a mano en Obsidian
    (narrativa, correcciones) sin que nada se te pise.
  * Todo lo generado sale con `draft: true`: nada se publica hasta que quites
    esa linea a mano. El blog ignora los borradores en sus calculos.
  * La narrativa del diario NO se toca desde aqui: se escribe a mano en
    0_Diario/.

No necesita LibreOffice ni librerias extra: lee el .ods como un zip.

Uso:
    python3 scripts/exportar_libro_mayor.py                 # exporta
    python3 scripts/exportar_libro_mayor.py --dry           # solo ensena
    python3 scripts/exportar_libro_mayor.py --force         # sobrescribe igual
    python3 scripts/exportar_libro_mayor.py --ods RUTA.ods  # otro archivo
"""

import argparse
import datetime as dt
import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path
import xml.etree.ElementTree as ET

# ------------------------------------------------------------------ rutas
RAIZ = Path(__file__).resolve().parent.parent
ODS_DEFECTO = Path.home() / "Documents" / "Blog" / "Contable_v2.ods"
DIR_LIBRO = RAIZ / "2_LibroMayor"
DIR_HANGAR = RAIZ / "3_Hangar"

NS = {
    "table": "urn:oasis:names:tc:opendocument:xmlns:table:1.0",
    "office": "urn:oasis:names:tc:opendocument:xmlns:office:1.0",
    "text": "urn:oasis:names:tc:opendocument:xmlns:text:1.0",
}
T = "{%s}" % NS["table"]
O = "{%s}" % NS["office"]
X = "{%s}" % NS["text"]

EPOCH = dt.date(1899, 12, 30)          # origen de los seriales de Calc

# La hoja usa Entrada/Gasto; el blog espera ingreso/gasto (z.enum estricto).
MAPEO_TIPO = {"Entrada": "ingreso", "Gasto": "gasto"}

CATEGORIAS_VALIDAS = {
    "contratos", "ventas", "reparaciones", "impuestos",
    "combustible", "equipamiento", "alquiler", "otros",
}
ESTADOS_VALIDOS = {"operativa", "en reparacion", "en reparaci\u00f3n",
                   "almacenada", "vendida"}


# ------------------------------------------------------------ lector de ODS
def leer_hojas(ods):
    """Devuelve {nombre_hoja: {fila: {columna: valor}}} con valores en crudo.

    Los valores son float (numeros), str (texto) o datetime.date (fechas).
    """
    with zipfile.ZipFile(ods) as z:
        raiz = ET.fromstring(z.read("content.xml"))

    hojas = {}
    for tabla in raiz.iter(T + "table"):
        nombre = tabla.get(T + "name")
        filas = {}
        idx_fila = 0
        for fila in tabla.findall(T + "table-row"):
            rep_fila = int(fila.get(T + "number-rows-repeated", 1))
            if idx_fila > 800:            # no nos interesa mas alla de la 800
                break
            if rep_fila > 1 and idx_fila >= 60:
                # cientos de filas vacias repetidas al final: se saltan
                idx_fila += rep_fila
                continue

            celdas = {}
            idx_col = 0
            for celda in fila.findall(T + "table-cell"):
                rep_col = int(celda.get(T + "number-columns-repeated", 1))
                valor = valor_celda(celda)
                if valor is not None:
                    if rep_col > 64:      # celda con contenido repetida: raro
                        rep_col = 1
                    for k in range(rep_col):
                        celdas[idx_col + k] = valor
                idx_col += rep_col
                if idx_col > 64:
                    break

            if celdas:
                filas[idx_fila] = celdas
            idx_fila += rep_fila

        hojas[nombre] = filas
    return hojas


def valor_celda(celda):
    tipo = celda.get(O + "value-type")
    if tipo in ("float", "currency", "percentage"):
        try:
            return float(celda.get(O + "value"))
        except (TypeError, ValueError):
            return None
    if tipo == "date":
        try:
            return dt.date.fromisoformat(celda.get(O + "date-value")[:10])
        except (TypeError, ValueError):
            return None
    if tipo == "boolean":
        return None
    # texto: todos los <text:p> de la celda
    partes = ["".join(p.itertext()) for p in celda.findall(".//" + X + "p")]
    texto = "\n".join(partes).strip()
    return texto or None


def celda(hojas, hoja, fila, col):
    """Valor de una celda; None si esta vacia o la hoja/fila no existe."""
    try:
        return hojas[hoja][fila][col]
    except KeyError:
        return None


def a_fecha(valor):
    """Convierte serial de Calc / date / 'YYYY-MM-DD' a date."""
    if isinstance(valor, dt.date):
        return valor
    if isinstance(valor, float):
        return EPOCH + dt.timedelta(days=int(round(valor)))
    if isinstance(valor, str):
        return dt.date.fromisoformat(valor.strip()[:10])
    raise ValueError("fecha no reconocida: %r" % (valor,))


# ------------------------------------------------------------------ utilidades
def slug(texto, maximo=60):
    """'Venta de Veldspar en Jita' -> 'venta-veldspar-en-jita'"""
    t = unicodedata.normalize("NFKD", str(texto))
    t = t.encode("ascii", "ignore").decode("ascii")
    t = t.lower()
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    t = t[:maximo].rstrip("-")
    return t or "sin-titulo"


def yaml_str(s):
    """Cadena segura para frontmatter YAML (comillas dobles + escapes)."""
    return json.dumps(str(s), ensure_ascii=False)


def isk(n):
    """2495000 -> '2.495.000,00' (solo para el cuerpo de la nota)."""
    entero, dec = ("%.2f" % float(n)).split(".")
    neg = entero.startswith("-")
    entero = entero.lstrip("-")
    grupos = []
    while entero:
        grupos.append(entero[-3:])
        entero = entero[:-3]
    salida = ".".join(reversed(grupos)) + "," + dec
    return ("-" if neg else "") + salida


def escribir(ruta, contenido, dry, force):
    """Crea el archivo solo si no existe (o si --force). True = escrito."""
    if ruta.exists() and not force:
        return False
    if dry:
        print("  [dry] crearia %s" % ruta.relative_to(RAIZ))
        return True
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(contenido, encoding="utf-8")
    return True


def unico(ruta_base, nombre):
    """Ruta libre de colisiones: nombre.md, nombre-2.md, nombre-3.md..."""
    candidato = ruta_base / nombre
    raiz, punto, sufijo = nombre.rpartition(".")
    n = 2
    while candidato.exists():
        candidato = ruta_base / ("%s-%d.%s" % (raiz, n, sufijo))
        n += 1
    return candidato


# --------------------------------------------------------------- movimientos
def exportar_movimientos(hojas, dry, force):
    """2_LibroMayor: una fila del Registro = un asiento.

    Los índices de `leer_hojas` son 0-based: la fila 4 de la hoja es el
    índice 3 (las filas 1-3 son título, aviso y cabeceras).
    """
    avisos, creados, existentes = [], 0, 0

    for fila in range(3, 600):
        fecha = celda(hojas, "Registro", fila, 0)
        concepto = celda(hojas, "Registro", fila, 1)
        tipo = celda(hojas, "Registro", fila, 2)
        categoria = celda(hojas, "Registro", fila, 3)
        monto = celda(hojas, "Registro", fila, 4)

        if concepto is None and monto is None:
            continue                     # fila vacia

        # validaciones: mejor avisar ahora que un build roto en Actions
        problemas = []
        if fecha is None:
            problemas.append("sin fecha")
        if not concepto:
            problemas.append("sin concepto")
        if tipo not in MAPEO_TIPO:
            problemas.append("tipo %r (esperado Entrada/Gasto)" % (tipo,))
        if not isinstance(monto, (int, float)) or monto <= 0:
            problemas.append("monto %r (debe ser un numero positivo)" % (monto,))
        if categoria not in CATEGORIAS_VALIDAS:
            problemas.append("categoria %r no esta en la lista del blog"
                             % (categoria,))
        if problemas:
            avisos.append("Registro fila %d: %s" % (fila + 1,
                                                    "; ".join(problemas)))
            continue

        fecha = a_fecha(fecha)
        iso = fecha.isoformat()
        nombre = "%s-%s.md" % (iso, slug(concepto))
        ruta = DIR_LIBRO / nombre
        if ruta.exists() and not force:
            existentes += 1      # ya exportado antes: no se toca
            continue
        if not ruta.exists():
            # dos movimientos distintos con el mismo concepto el mismo dia
            ruta = unico(DIR_LIBRO, nombre)

        cuerpo = (
            "%s - %s de %s ISK (categoria: %s).\n\n"
            "<!-- Anade aqui el detalle que quieras contar. Esta nota es un "
            "asiento contable; la narrativa va en 0_Diario/. -->\n"
            % (concepto, MAPEO_TIPO[tipo], isk(monto), categoria)
        )
        frente = (
            "---\n"
            "fecha: %s\n"
            "concepto: %s\n"
            "tipo: %s\n"
            "isk: %d\n"
            "categoria: %s\n"
            "draft: true\n"
            "---\n\n"
            % (iso, yaml_str(concepto), MAPEO_TIPO[tipo],
               int(round(monto)), yaml_str(categoria))
        )

        if escribir(ruta, frente + cuerpo, dry, force):
            creados += 1
            if not dry:
                print("  + %s" % ruta.relative_to(RAIZ))

    return creados, existentes, avisos


# -------------------------------------------------------------------- naves
def exportar_naves(hojas, dry, force):
    """3_Hangar: una fila de Naves = un archivo, con su equipamiento."""
    avisos, creados, existentes = [], 0, 0

    # equipamiento agrupado por nombre de nave
    equipo = {}
    for fila in range(3, 400):
        nave = celda(hojas, "Equipamiento", fila, 0)
        modulo = celda(hojas, "Equipamiento", fila, 1)
        if not nave and not modulo:
            continue
        if not nave or not modulo:
            avisos.append("Equipamiento fila %d: nave o modulo vacio" % (fila + 1))
            continue
        cantidad = celda(hojas, "Equipamiento", fila, 2) or 0
        precio = celda(hojas, "Equipamiento", fila, 3) or 0
        equipo.setdefault(str(nave).strip(), []).append(
            (str(modulo).strip(), float(cantidad), float(precio)))

    for fila in range(3, 200):
        nombre = celda(hojas, "Naves", fila, 0)
        if not nombre:
            continue
        nombre = str(nombre).strip()
        clase = celda(hojas, "Naves", fila, 1) or "Nave"
        estado = celda(hojas, "Naves", fila, 2) or "operativa"
        casco = celda(hojas, "Naves", fila, 3) or 0
        bodega = celda(hojas, "Naves", fila, 4)
        imagen = celda(hojas, "Naves", fila, 5)
        actualizada = celda(hojas, "Naves", fila, 6)

        problemas = []
        if str(estado).strip() not in ESTADOS_VALIDOS:
            problemas.append("estado %r (operativa|en reparacion|almacenada|vendida)"
                             % (estado,))
        if actualizada is None:
            problemas.append("sin fecha de actualizacion")
        if problemas:
            avisos.append("Naves fila %d (%s): %s" % (fila + 1, nombre,
                                                      "; ".join(problemas)))
            continue

        mods = equipo.get(nombre, [])
        total_eq = sum(c * p for _, c, p in mods)
        valor = float(casco) + total_eq     # coste de reposicion

        ruta = DIR_HANGAR / ("%s.md" % slug(nombre))
        if ruta.exists() and not force:
            existentes += 1      # ya exportada antes: no se toca
            continue
        if not ruta.exists():
            ruta = unico(DIR_HANGAR, ruta.name)

        cuerpo = [
            "---",
            "nombre: %s" % yaml_str(nombre),
            "clase: %s" % yaml_str(str(clase).strip()),
            "estado: %s" % str(estado).strip(),
        ]
        if bodega:
            cuerpo.append("bodega: %s" % yaml_str(str(bodega).strip()))
        cuerpo += [
            "valor_isk: %d" % int(round(valor)),
            "fecha_actualizacion: %s" % a_fecha(actualizada).isoformat(),
            "draft: true",
            "---",
            "",
        ]

        if imagen:
            src = str(imagen).strip()
            if not src.startswith(("http://", "https://", "/")):
                src = "/" + src.lstrip("./")
            cuerpo += ["![%s](%s)" % (nombre, src), ""]

        if mods:
            cuerpo += [
                "## Equipamiento",
                "",
                "| Modulo | Cantidad | Precio unitario | Total |",
                "| --- | ---: | ---: | ---: |",
            ]
            for modulo, cantidad, precio in mods:
                cuerpo.append("| %s | %d | %s | %s |"
                              % (modulo, int(cantidad), isk(precio),
                                 isk(cantidad * precio)))
            cuerpo += [
                "",
                "**Coste de reposicion: %s ISK** - casco %s + equipamiento %s."
                % (isk(valor), isk(casco), isk(total_eq)),
                "",
            ]
        else:
            cuerpo += [
                "Sin equipamiento registrado en la hoja Equipamiento.",
                "",
                "**Coste de reposicion: %s ISK** (solo el casco)."
                % isk(valor),
                "",
            ]

        cuerpo += ["<!-- El cuerpo de esta nota se conserva al reexportar. -->\n"]

        if escribir(ruta, "\n".join(cuerpo), dry, force):
            creados += 1
            if not dry:
                print("  + %s" % ruta.relative_to(RAIZ))

    return creados, existentes, avisos


# --------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description="Exporta Contable_v2.ods al blog.")
    ap.add_argument("--ods", default=str(ODS_DEFECTO),
                    help="ruta del archivo .ods (por defecto: %s)" % ODS_DEFECTO)
    ap.add_argument("--dry", action="store_true",
                    help="no escribe nada, solo ensena que haria")
    ap.add_argument("--force", action="store_true",
                    help="sobrescribe los archivos que ya existen (cuidado!)")
    args = ap.parse_args()

    ods = Path(args.ods).expanduser()
    if not ods.exists():
        print("No encuentro el archivo:\n  %s" % ods, file=sys.stderr)
        print("Pasalo con --ods RUTA.ods", file=sys.stderr)
        return 2

    print("Leyendo %s" % ods)
    try:
        hojas = leer_hojas(ods)
    except (zipfile.BadZipFile, ET.ParseError, KeyError) as e:
        print("No parece un .ods valido: %s" % e, file=sys.stderr)
        return 2

    print("Hojas encontradas: %s" % ", ".join(sorted(hojas)))
    for obligatoria in ("Registro", "Naves", "Equipamiento"):
        if obligatoria not in hojas:
            print("Falta la hoja %r: ese libro es de otra version."
                  % obligatoria, file=sys.stderr)
            return 2

    print("\n== Libro Mayor (2_LibroMayor/) ==")
    m_creados, m_existe, avisos_m = exportar_movimientos(hojas, args.dry,
                                                         args.force)

    print("\n== Hangar (3_Hangar/) ==")
    n_creados, n_existe, avisos_n = exportar_naves(hojas, args.dry, args.force)

    avisos = avisos_m + avisos_n
    print("\n" + "=" * 60)
    print("Movimientos: %d nuevos, %d ya existian (no se tocan)"
          % (m_creados, m_existe))
    print("Naves:      %d nuevas, %d ya existian (no se tocan)"
          % (n_creados, n_existe))
    if avisos:
        print("\nAvisos (%d) - revisa estas filas de la hoja:" % len(avisos))
        for a in avisos:
            print("  ! " + a)
    if args.dry:
        print("\n[dry] no se ha escrito nada.")
    else:
        print("\nSiguiente paso: revisa los archivos nuevos y quita 'draft: true'")
        print("en los que quieras publicar; luego haz commit y push.")
    return 1 if avisos else 0


if __name__ == "__main__":
    sys.exit(main())
