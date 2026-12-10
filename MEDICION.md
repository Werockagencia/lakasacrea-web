# Medición y trazabilidad de leads (base del 10%)

## Códigos de fuente
Todo link de WhatsApp del sitio termina con un código entre corchetes, por ejemplo `[WR-WEB]`.

| Código | Origen |
|---|---|
| `WR-WEB` | Sitio web, botones generales |
| `WR-WEB-CONF` | Configurador "Arma tu evento" |
| `WR-WEB-PKG` | Botón "Cotizar este paquete" |
| `WR-WEB-ART` | Ficha de artista / "Recomiéndame un artista" |
| `WR-WEB-ALQ` | Carrito de cotización de alquiler |
| `WR-WEB-FORM` | Formulario de cotización |
| `WR-WEB-BODA`, `WR-WEB-CORP`, `WR-WEB-TEC`, `WR-WEB-GUIA`, `WR-WEB-CONTACTO` | Páginas específicas |
| `WR-WEB-EVENTOS` | Hub Producción de eventos |
| `WR-WEB-FIESTA` | Tarjeta "Fiestas privadas" en Producción de eventos |
| `WR-WEB-PRO` | Sección Para profesionales (planners, venues, hoteles, agencias) |
| `WR-WEB-ARTISTA` | Registro de artistas en /artistas/ (formulario y WhatsApp) |
| `WR-WEB-COTIZA` | Cotizador inteligente (/cotiza/ y home) |
| `WR-LI`, `WR-IG`, `WR-GBP`, `WR-FB`, `WR-TT`, `WR-MAIL` | Se ponen solos cuando la visita llega con `?utm_source=linkedin/instagram/google/...` |
| `WR-<ALIADO>` | Visita con `?ref=<aliado>` (ej. `?ref=VEN-HACIENDAX`) |

El código se guarda en la sesión: si alguien entra desde LinkedIn y navega 5 páginas, todos los botones llevan `[WR-LI]`.

## Convención UTM
`utm_source` = linkedin / instagram / google / nombre del aliado · `utm_medium` = organic / referral / dm / email · `utm_campaign` = bodas-2027 / q1-2027-corporativo / showcase-feb27 · `utm_content` = id del post.

## Eventos que ya envía el sitio a `dataLayer`
`whatsapp_click` (con `cta` y `page`), `form_submit`, `configurator_complete`, `cart_add`, `phone_click`, `email_click`.

## Activar GA4 + GTM (cuando La Kasa tenga cuentas)
1. Crear propiedad GA4 y contenedor GTM con la cuenta de La Kasa, dar acceso de editor a We Rock.
2. Pegar el snippet de GTM en `src/layout.html` (donde está el comentario "GA4/GTM").
3. En GTM: activador "Evento personalizado" por cada evento de arriba → etiqueta "Evento de GA4" con el mismo nombre.
4. Marcar `whatsapp_click`, `form_submit` y `configurator_complete` como conversiones (eventos clave).

## Formulario → Google Sheet
Ver `integraciones/apps-script-leads.gs`. La hoja trae columnas `estado`, `valor_cerrado` y `comision_10` (fórmula automática) para la conciliación mensual.
