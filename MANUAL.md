# MANUAL DE LA BITÁCORA

> Esto es lo único que necesitas leer para trabajar con tu blog.
> Tres herramientas, cinco reglas y un comando.

---

## 1. Tus tres herramientas

| Herramienta | Qué es | Para qué la usas |
|---|---|---|
| **LibreOffice** | `Contable_v2.ods` (en `Documents/Blog/`) | Los **números**: ingresos y gastos |
| **Obsidian** | Las carpetas de este vault | Las **letras**: diario, misiones, naves, muertes, y las fotos |
| **La terminal** | El comando `./subir.sh` | **Subir** todo a internet |

GitHub no lo tocas: solo construye y publica cuando tú lo dices.

---

## 2. Tu rutina de una sesión de juego

1. **Juega.** Toma las capturas de pantalla que te interesen.
2. **Al terminar**, abre `Contable_v2.ods` → hoja **Registro** → anota cada
   movimiento en una fila (fecha, concepto, tipo, categoría, monto).
   **Ctrl+S** para guardar.
3. **Abre Obsidian** y crea la nota del día con su plantilla (ver §4).
   Escribe tu relato ahí.
4. **Edita las capturas** (recorta, pon flechas, resalta) y **pégalas en la
   nota** con Ctrl+V. Obsidian las guarda solo en `public/imagenes/`.
5. **Sube todo**: en la terminal, `./subir.sh`.
6. **Mira el resultado** en <https://brunik23.github.io/eve-blog/>.

---

## 3. Dónde va cada cosa

| Lo que quieres guardar | Carpeta | Nombre del archivo |
|---|---|---|
| Ingresos y gastos del día | `Contable_v2.ods` → hoja **Registro** | — (una fila por movimiento) |
| Una misión hecha | `1_Misiones/` | `2026-12-12-caza-de-piratas-en-kehjarta.md` |
| Tu diario personal | `0_Diario/` | `2026-12-12-casi-pierdo-el-tristan.md` |
| Una nave (presupuesto) | `3_Hangar/` | `tristan.md` |
| Una muerte | `4_Muertes/` | `2026-12-08-el-velator-no-volvio.md` |
| Fotos editadas | `public/imagenes/` | cualquier nombre `.png` / `.jpg` |

**La carpeta decide qué es la nota.** Una nota de misión fuera de
`1_Misiones/` no aparecerá en el blog, aunque esté perfectamente escrita.

El **nombre del archivo** no lo pienses mucho: usa `AAAA-MM-DD-y-una-descripción`.
El blog lo convierte en la dirección web.

---

## 4. Cómo crear una nota en Obsidian

1. **Diario:** `Ctrl+N` (ya está configurado para crearla en `0_Diario`).
   Para el resto: **botón derecho en la carpeta → Nuevo archivo**.
2. Ponle el nombre: `2026-12-12-caza-de-piratas-en-kehjarta`
3. Abre la nota y pulsa **`Ctrl+P`** → escribe **`plantilla`** →
   **Insertar plantilla** → elige la que corresponda.
   (`plantilla-mision`, `plantilla-diario`, `plantilla-hangar`,
   `plantilla-muerte`, `plantilla-libro-mayor`)
4. Rellena. Lo que no sepas, déjalo vacío o bórralo: solo hay dos campos
   obligatorios en cada tipo (ver §5).

---

## 5. Relleno correcto, campo por campo

### 5.1 `Contable_v2.ods` — hoja **Registro**

| Campo | Qué poner | Ejemplo | Mal |
|---|---|---|---|
| **Fecha** | `día/mes/año` | `12/12/2026` | ~~2026-12-12~~ (aquí sí, con barras) |
| **Concepto** | Una frase corta y concreta | `Venta de 5.000 Veldspar en Jita` | ~~dinero~~ |
| **Tipo** | Elige de la lista | `Entrada` | ~~ingreso~~ (usa la lista) |
| **Categoría** | Elige de la lista | `ventas` | ~~ventas del mercado~~ |
| **Monto** | El número del juego, **sin puntos ni comas** | `1250000` | ~~1.250.000,00~~ |

- **Entrada** = ganas ISK · **Gasto** = pierdes ISK.
- Categorías válidas: `contratos, ventas, reparaciones, impuestos,
  combustible, equipamiento, alquiler, otros`.
- **No borres las filas del Registro**: es tu histórico para siempre.
  (Al empezar de cero, borra solo las filas de ejemplo 4 a 8.)
- Si te quedas sin filas, copia la última hacia abajo **y también la
  columna F** (está oculta, el blog la necesita).

### 5.2 `1_Misiones/` — misiones

| Campo | Obligatorio | Qué poner | Ejemplo |
|---|---|---|---|
| `titulo` | ✅ | Nombre de la misión | `Caza de piratas en Kehjarta` |
| `fecha` | ✅ | `AAAA-MM-DD` | `2026-12-12` |
| `sector` | ✅ | Sistema o zona | `Kehjarta` |
| `seguridad` | ✅ | Número de 0.0 a 1.0 | `0.4` |
| `agente` | | Nombre del NPC | `Orem Zafir` |
| `contrato` | | Nombre del contrato | `Purga de piratas` |
| `recompensa_isk` | | Número sin formato | `24000` |
| `naves` | | Lista entre corchetes | `["Tristan"]` |
| `resultado` | | `completada` / `fallida` / `en curso` | `completada` |
| `imagen` | | Nombre del archivo de foto | `mision-kehjarta.png` |
| `bodega` | | Lista de lo gastado | `["400 balas de Tritanio", "3 drones"]` |
| `draft` | ✅ | `true` mientras escribes, `false` para publicar | `false` |

### 5.3 `0_Diario/` — tu narrativa

| Campo | Obligatorio | Ejemplo |
|---|---|---|
| `titulo` | ✅ | `Casi pierdo el Tristan en Kehjarta` |
| `fecha` | ✅ | `2026-12-12` |
| `ubicacion` | | `Kehjarta` |
| `naves` | | `["Tristan"]` |
| `animo` | | `aliviado` |
| `draft` | ✅ | `false` |

El cuerpo de la nota es **libre**: ahí va tu historia. Este es el campo que
le da sentido a todos los demás números.

### 5.4 `3_Hangar/` — naves

| Campo | Obligatorio | Qué poner | Ejemplo |
|---|---|---|---|
| `nombre` | ✅ | Nombre de la nave | `Tristan` |
| `clase` | ✅ | Tipo | `Fragata — Gallente` |
| `estado` | | `operativa` / `en reparación` / `almacenada` / `vendida` | `operativa` |
| `bodega` | | Dónde está | `Hangar de Amet` |
| `valor_isk` | | Lo que costaría una nueva | `2495000` |
| `fecha_actualizacion` | ✅ | `AAAA-MM-DD` | `2026-12-12` |
| `draft` | ✅ | | `false` |

En el cuerpo de la nota va la **tabla de equipamiento** (módulos, cantidad,
precio). El exportador la genera solo desde las hojas **Naves** y
**Equipamiento** del ODS.

### 5.5 `4_Muertes/` — pérdidas

| Campo | Obligatorio | Ejemplo |
|---|---|---|
| `titulo` | ✅ | `El Velator no volvió de la escalada` |
| `fecha` | ✅ | `2026-12-08` |
| `nave` | ✅ | `Velator` |
| `causa` | ✅ | `Emboscada de piratas en la escalada` |
| `lugar` | | `Amet` |
| `perdida_isk` | | `47000` |
| `draft` | ✅ | `false` |

---

## 6. Las 5 reglas de oro

1. **Fecha** siempre `AAAA-MM-DD` → `2026-12-12`. (Excepto en el ODS, que
   es `12/12/2026`.)
2. **Números** siempre "de juego": `1250000`, nunca `1.250.000,00` ni
   `1250000 ISK`. El blog los formatea solo.
3. **`draft: true`** = borrador, **no se publica**. **`draft: false`** = se
   publica. Todo lo generado sale en `true` a propósito: revísalo y cámbialo.
4. **No borres filas del Registro** ni archivos ya escritos a mano: el
   exportador nunca sobrescribe lo que ya existe.
5. **Guarda el ODS (Ctrl+S) antes de subir.** Si no, se publicará lo último
   que hayas guardado.

---

## 7. Las fotos

- **Dónde:** siempre en `public/imagenes/`. Obsidian ya está configurado
  para guardarlas ahí solo, así que **con pegarla (Ctrl+V) basta**.
- **Escribe la nota con la foto dentro** y el blog la muestra en su sitio:

  ```markdown
  ![La emboscada en la escalada](emboscada.png)
  ```

  También valen `imagenes/emboscada.png` o la ruta completa: el blog lo
  entiende de todas formas.
- En el campo `imagen:` de una misión, pon solo el nombre:
  `imagen: emboscada.png`.
- **Edita antes de pegar**: recorta lo que sobre, pon una flecha o resalta
  lo importante. Una captura de 2560×1440 a tamaño real no se ve bien.
- Tamaño recomendado: **menos de 1 MB** y ancho máximo ~1200 px.
- Las fotos se publican con el resto: si la nota tiene `draft: true`, la
  foto no se verá.

---

## 8. Publicar (lo de GitHub)

### Opción fácil: el botón del escritorio

Hay un icono **«Publicar bitacora»** en tu escritorio. Doble clic, se abre
una ventana que hace todo sola y al final te dice si ha ido bien.

### Opción normal: la terminal

```bash
./subir.sh
```

Eso solo:

1. Lee `Contable_v2.ods` y crea las notas de los movimientos nuevos.
2. Prepara todos tus cambios.
3. Los sube a GitHub.
4. GitHub construye y publica la web (un minuto).

**Comprobación:** abre <https://brunik23.github.io/eve-blog/> y pulsa
**Ctrl+Shift+R** (el navegador guarda copias viejas).

> ¿Sin terminal? Dime "sube los cambios" y lo hago yo.

---

## 9. Si algo falla

| Sintoma | Causa | Solución |
|---|---|---|
| La web no cambia | No se subió, o el navegador cachea | `./subir.sh` y Ctrl+Shift+R |
| GitHub dice que falla la construcción | Un campo mal rellenado | El mensaje dice **el archivo y el campo**; arréglalo y vuelve a subir |
| No aparece en la web | La nota tiene `draft: true` | Cámbialo a `false` y sube |
| No aparece en la web | La nota está en la carpeta equivocada | Muévela a la carpeta correcta |
| La foto no se ve | El archivo no está en `public/imagenes/` | Mueve o vuelve a pegar la foto ahí |
| Falta un movimiento en la web | El ODS no estaba guardado | Ctrl+S en LibreOffice y vuelve a subir |

---

## 10. Empezar de cero (borrar la maqueta)

Todo lo que ahora mismo hay en el blog es **ejemplo**. Para empezar con tus
datos reales, dime "borra los datos de ejemplo" y lo hago yo, o ejecuta:

```bash
rm 0_Diario/*.md 1_Misiones/*.md 2_LibroMayor/*.md 3_Hangar/*.md 4_Muertes/*.md
```

Y en el `Contable_v2.ods`, selecciona las filas 4 a 8 de la hoja
**Registro** y pulsa **Suprimir**.
