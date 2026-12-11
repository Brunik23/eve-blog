# ARCHIVO PERSONAL — Blog de EVE Online

Blog para la historia de un personaje de EVE Online. La premisa: un espía
corporativo intercepta los archivos de la oficina personal del personaje —
diario, misiones, libro mayor de ISK y hangar de naves.

- **Obsidian** = donde escribes (fuente de verdad).
- **Astro** = que convierte esas notas en el sitio web.
- **GitHub** = que publica el sitio automáticamente al hacer push.

## Estructura

```
EvE_Blog/
├── 0_Diario/         ← Bitácora narrativa (voz del personaje)
├── 1_Misiones/       ← Contratos y cacerías ejecutadas
├── 2_LibroMayor/     ← Un archivo = un asiento de ISK (ingreso/gasto)
├── 3_Hangar/         ← Un archivo = una nave (el cuerpo guarda el fito)
├── 9_Plantillas/     ← Plantillas de Obsidian (Ctrl+P → "Plantillas: insertar plantilla")
├── public/imagenes/  ← Arrastra aquí las capturas de pantalla
├── src/              ← Código del sitio (Astro)
├── .github/workflows ← Deploy automático a GitHub Pages
└── astro.config.mjs, package.json, ...
```

**La llave primaria es la fecha.** Todas las colecciones comparten el campo
`fecha` (formato ISO `2027-01-01`), y con ella Astro genera la vista enlazada
de cada día: `/dia/2027-01-01/` reúne misiones + movimientos + diario + hangar
de esa fecha.

## Flujo de trabajo

1. Abre el vault **EvE_Blog** en Obsidian.
2. Crea una entrada con una plantilla (`9_Plantillas/`), rellena el frontmatter
   y escribe. Cuando la entrada esté lista, cambia `draft: true` a `draft: false`.
3. Guarda y haz push a GitHub:
   ```bash
   cd ~/obsidian-edu/Blog/EvE_Blog
   git add .
   git commit -m "Entrada: 01/01/2027 cacería en Kehjarta"
   git push
   ```
4. GitHub Actions construye y publica el blog solo.

### Trabajo en local

```bash
npm run dev      # http://localhost:4321 con vista previa en vivo
npm run build    # genera dist/ (producción)
npm run preview  # sirve dist/
```

> Si tienes Obsidian abierto mientras trabajas, reinícialo después de tocar
> `.obsidian/app.json` para que no sobrescriba los ajustes.

## Frontmatter de cada colección

### `0_Diario/` — diario personal
```yaml
titulo: "Primera salida"
fecha: 2027-01-01        # ISO obligatorio
ubicacion: "Kehjarta"    # opcional
naves: ["Caracal"]       # opcional
animo: "Motivado"        # opcional
draft: false             # true = no se publica
```

### `1_Misiones/` — bitácora de misiones
```yaml
titulo: "Cacería de piratas en Kehjarta"
fecha: 2027-01-01
sector: "Kehjarta, constelación Ouelletta"
seguridad: 1.0           # número (1.0, 0.5, -1.0...)
agente: "Renna Vos"
contrato: "Eliminar la célula (9/9)"
recompensa_isk: 1250000
naves: ["Caracal"]
resultado: completada    # completada | fallida | en curso
draft: false
```

### `2_LibroMayor/` — movimientos de ISK (un archivo = un asiento)
```yaml
fecha: 2027-01-01
concepto: "Contrato: cacería en Kehjarta"
tipo: ingreso            # ingreso | gasto
isk: 1250000             # número positivo siempre
categoria: contratos     # contratos, ventas, reparaciones, impuestos, ...
mision: 2027-01-01-caceria-piratas-kehjarta   # opcional: nombre del archivo de 1_Misiones/
draft: false
```

### `3_Hangar/` — naves (el cuerpo guarda el fito)
```yaml
nombre: Caracal
clase: Crucero ligero — Caldari
estado: operativa         # operativa | en reparación | almacenada | vendida
bodega: "Estación de Kehjarta"
valor_isk: 24500000
fecha_actualizacion: 2027-01-01
draft: false
```

> Astro valida el frontmatter: si falta un campo obligatorio o el formato no
> es correcto, `npm run build` avisa con el nombre del archivo. Esa es tu
> "constraint de base de datos".

## Imágenes

- Las capturas se guardan en **`public/imagenes/`** (Obsidian ya está
  configurado para adjuntarlas ahí automáticamente).
- En las notas, enlázalas como Markdown normal:
  `![Caracal](public/imagenes/carakal.png)` — el sitio se encarga de
  convertir la ruta a `/imagenes/carakal.png`.
- Ejemplo ya incluido en `3_Hangar/Caracal.md` (usa `placeholder.svg`;
  sustitúyelo por tus capturas reales).

## Publicar en GitHub Pages

1. Crea el repositorio e inicia git (desde la carpeta del vault):
   ```bash
   cd ~/obsidian-edu/Blog/EvE_Blog
   gh auth login                 # una sola vez
   git config --global user.name  "Tu Nombre"
   git config --global user.email "tu@email"
   git init
   git add .
   git commit -m "Blog: estructura inicial"
   gh repo create eve-blog --public --source=. --push
   ```
2. En GitHub: **Settings → Pages → Source: GitHub Actions**.
3. `site` y `base` ya están configurados en `astro.config.mjs` para
   `https://brunik23.github.io/eve-blog` (si cambias de repositorio, ajusta
   ambos valores).
4. Cada push a `main` reconstruye y publica el blog.

## Personalización

- `src/config.ts` — nombre del personaje, corporación y título del blog.
- `src/styles/global.css` — colores del tema (variables en `:root`).
- `src/content.config.ts` — esquemas (campos) de cada colección.

## Notas

- `draft: true` oculta la entrada del blog publicado (aparece igual en local).
- Las notas fuera de las carpetas `0_`–`3_` (como `Bienvenido.md` o las
  plantillas) no se publican.
- Este proyecto es ficción inspirada en EVE Online; EVE Online es marca de
  CCP Games.
