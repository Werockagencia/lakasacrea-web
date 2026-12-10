# lakasacrea.com · sitio nuevo (preview estática → WordPress)

Preview: https://werockagencia.github.io/lakasacrea-web/ (noindex, solo para revisión con La Kasa Crea).

## Cómo se trabaja
```bash
npm install
npm run preview      # build para GitHub Pages en docs/ (base /lakasacrea-web/, noindex)
node serve.mjs       # http://localhost:4321/lakasacrea-web/
npm run build        # build de producción (base "/", indexable) → docs/
```
`docs/` es el resultado; se edita siempre `src/`.

## Estructura
| Carpeta | Qué es | En WordPress será |
|---|---|---|
| `src/layout.html` | Documento base, metas, JSON-LD | `header.php`/`footer.php` o `templates/index.html` del tema de bloques |
| `src/partials/*.html` | Header, footer, banda CTA, iconos | `parts/*.html` (template parts) |
| `src/pages/**.html` | Una página = una URL real | Páginas de WP (contenido) o plantillas `page-<slug>.html` |
| `src/components.mjs` | Bloques con datos (paquetes, roster, FAQ, catálogo, configurador, formulario) | Bloques/patrones con loops de CPT |
| `src/data/*.json` | Paquetes, artistas, equipos, FAQs | CPT `paquete`, `artista`, `equipo`, `faq` (+ ACF para la ficha de 12 campos del artista) |
| `src/assets/css/main.css` | Tokens en `:root` + componentes | `theme.json` (colores, tipografías) + `style.css` |
| `src/assets/js/main.js` | Interacción y medición | Se encola igual (`wp_enqueue_script`) |

Front matter de cada página (`---json … ---`): `path`, `title`, `description`, `h1`, `crumb`, `crumbs`, `og`, `schema`, `hero`. En WP: título SEO y meta en Rank Math, schema propio por plantilla.

## Sistema visual de páginas interiores
- **Hero fotográfico**: `"hero": { "img", "alt", "pos", "credit" }` en el front matter. El build inyecta la foto (única imagen `eager` + `fetchpriority`), las migas y el crédito dentro de la primera `<section class="page-hero">`. En WP: imagen destacada + campos ACF (posición y crédito).
- **Ritmo de secciones**: `.section` (oscuro, retícula de puntos), `.section--alt` (oscuro cálido, curvas de nivel), `.section--bone` (papel) y banda fotográfica `{{component:banda|img|alt|Frase con *acento*|línea de apoyo}}`. Todas las secciones se apilan con borde superior redondeado.
- **Movimiento**: `main.js` agrega `.reveal` a títulos, tarjetas, pasos, tablas e imágenes de las páginas interiores (escalonado), y respeta `prefers-reduced-motion`. Sin JS todo queda visible (`<noscript>`).
- **Formularios**: validación en línea con mensajes en español, foco en el primer error y estado de éxito con enlace de respaldo a WhatsApp.

## Arquitectura por audiencias (dic 2026)
Menú: Inicio · Artistas (`/artistas/`) · Producción de eventos (`/produccion-de-eventos/`) · Para profesionales (`/profesionales/`) · La Kasa (`/nosotros/`) · Contacto, más el botón "Cotiza tu evento" → `/cotiza/`.
- **Artistas**: hub con dos caminos. Contratar (`/booking-artistas/` y fichas) y "¿Eres artista?" (propuesta de valor + registro en `/artistas/#registro`).
- **Producción de eventos**: por tipo de evento (bodas, empresa, fiestas privadas, festivales, venues), paquetes (`/paquetes/`), producción técnica y alquiler.
- **Para profesionales**: atajos, condiciones para aliados y cotización rápida para planners, venues, hoteles y agencias.
- **La Kasa**: nosotros, festival, experiencias (`/experiencias/`) y Red de Aliados.
- En el header, `data-section` lista las rutas hijas que marcan cada ítem como activo. Las migas de cada página hija llevan el hub como padre (`crumbs` en el front matter).
- No cambió ninguna URL existente; solo se agregaron los hubs.

## Reglas de contenido
1. Los documentos de Juano mandan (Catálogo, Guía de implementación web, Kit de Red de Aliados).
2. Nada inventado: clientes, cifras, testimonios, inventario y precios solo con confirmación. Lo pendiente va en `.note-pending`.
3. Precios "desde" solo cuando los paquetes estén costeados.
4. No declarar exclusividad/representación de artistas sin acuerdo firmado. Marcar equipos propios vs. aliados.

## Migración (fase 2)
- Tema a medida en Hostinger, staging primero. Limpiar WordPress actual: borrar `/lakasacrea2/`, `/hello-world/`, productos vencidos, ocultar `/author/*`, quitar WooCommerce del sitio comercial.
- Redirecciones 301: `redirects.csv`.
- Medición y leads: `MEDICION.md` e `integraciones/apps-script-leads.gs`.
