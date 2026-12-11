# 📊 PANEL DE CONTROL

> [!info] Nota local — no se publica en el blog
> Este archivo está fuera de las carpetas `0_`–`3_`, así que Astro lo ignora.
> Sirve para revisar el estado del archivo antes de hacer push.

## Inventario

```dataview
TABLE WITHOUT ID
  rows.file.link AS "Entrada",
  rows.fecha AS "Fecha",
  rows.draft AS "Borrador"
FROM "0_Diario"
SORT fecha DESC
```

## Misiones

```dataview
TABLE WITHOUT ID
  file.link AS "Misión",
  fecha AS "Fecha",
  sector AS "Sector",
  seguridad AS "Sec.",
  recompensa_isk AS "Recompensa",
  resultado AS "Resultado"
FROM "1_Misiones"
SORT fecha DESC
```

## Libro Mayor

```dataview
TABLE WITHOUT ID
  file.link AS "Asiento",
  fecha AS "Fecha",
  concepto AS "Concepto",
  tipo AS "Tipo",
  isk AS "ISK",
  categoria AS "Categoría"
FROM "2_LibroMayor"
SORT fecha DESC
```

### Balance total

```dataviewjs
try {
  const movs = dv.pages('"2_LibroMayor"');
  const ingresos = movs.where(p => p.tipo === 'ingreso').array().reduce((s, p) => s + (p.isk || 0), 0);
  const gastos = movs.where(p => p.tipo === 'gasto').array().reduce((s, p) => s + (p.isk || 0), 0);
  const fmt = n => new Intl.NumberFormat('es-ES').format(n);
  dv.paragraph(`**Ingresos:** ${fmt(ingresos)} ISK · **Gastos:** ${fmt(gastos)} ISK · **Balance:** ${fmt(ingresos - gastos)} ISK`);
} catch (e) {
  dv.paragraph('⚠️ Error en la consulta: ' + e.message);
}
```

## Hangar

```dataview
TABLE WITHOUT ID
  file.link AS "Nave",
  clase AS "Clase",
  estado AS "Estado",
  valor_isk AS "Valor",
  fecha_actualizacion AS "Actualizado"
FROM "3_Hangar"
SORT nombre ASC
```

## ⚠️ Borradores pendientes (draft: true)

```dataview
LIST
FROM "0_Diario" OR "1_Misiones" OR "2_LibroMayor" OR "3_Hangar"
WHERE draft = true
SORT file.mtime DESC
```

---

**Recordatorio del flujo:** escribe → quita `draft: true` → revisa este panel → `git add . && git commit && git push` → GitHub Actions publica los cambios.
