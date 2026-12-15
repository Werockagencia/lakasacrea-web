// Componentes de datos. En WordPress cada uno = un template-part con un loop (CPT o ACF).
const arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const waBtn = (ctx, label, text, code, cls = '') =>
  `<a class="btn ${cls}" href="${ctx.esc(ctx.waLink(code, text))}" target="_blank" rel="noopener" data-cta="${ctx.esc(label)}"><span class="dot"></span><span>${label}</span></a>`;

export const components = {
  // 3 líneas de negocio (Catálogo de Juano)
  lineas(ctx) {
    const L = [
      { n: '01', t: 'Booking y curaduría artística', tag: 'El talento correcto para cada escenario', d: 'Te ayudamos a elegir la música: DJs, solistas, dúos, tríos y grupos de varios géneros, y shows especiales. Confirmamos que estén disponibles y los acompañamos el día del evento.', href: 'booking-artistas/', img: 'cantante-azul' },
      { n: '02', t: 'Producción técnica', tag: 'La técnica que hace posible la experiencia', d: 'Llevamos, instalamos y manejamos el sonido, las luces, las pantallas y la tarima. También el backline, que son los instrumentos y amplificadores que usan los músicos.', href: 'produccion-tecnica/', img: 'luces-pista' },
      { n: '03', t: 'Alquiler de equipos', tag: 'Equipos listos para tu producción', d: 'Si ya tienes quién los maneje, alquila solo lo que necesitas: sonido y micrófonos, luces, instrumentos, pantallas y equipos de grabación.', href: 'alquiler/', img: 'estudio-grabacion' },
    ];
    return `<div class="lines">${L.map((l) => `
      <a class="line-card reveal" href="${ctx.BASE}${l.href}">
        <span class="bg" aria-hidden="true">${ctx.img(l.img, '', { sizes: '33vw' })}</span>
        <span class="num" aria-hidden="true">${l.n}</span>
        <h3>${l.t}</h3>
        <span class="tag">${l.tag}</span>
        <p>${l.d}</p>
        <span class="link-arrow">Ver más ${arrow}</span>
      </a>`).join('')}</div>`;
  },

  // 4 paquetes Kasa. arg "detalle" muestra lo que incluye abierto.
  paquetes(ctx, arg) {
    const open = arg === 'detalle';
    return `<div class="packages">${ctx.data.paquetes.map((p) => `
      <article class="pkg reveal" id="${p.id}">
        <div class="pkg-media">${ctx.img(p.img, p.nombre, { sizes: '(min-width:1200px) 25vw, (min-width:700px) 50vw, 100vw' })}<span class="chip">${p.ideal}</span></div>
        <div class="pkg-body">
          <h3><small>Paquete</small>${p.nombre}</h3>
          <p>${p.resumen}</p>
          ${open ? '' : '<details><summary>Ver qué incluye +</summary>'}
          <ul>${p.incluye.map((i) => `<li>${i}</li>`).join('')}</ul>
          ${open ? `<p style="margin-top:0"><strong>Ideal para:</strong> ${p.para}</p>` : '</details>'}
          <div class="pkg-foot">
            <div class="pkg-price">${p.desde ? `Desde <b>${p.desde}</b>` : '<b>Precio a la medida</b> · se cotiza según fecha, lugar y aforo'}</div>
            ${waBtn(ctx, 'Cotizar este paquete', p.wa, 'WR-WEB-PKG')}
          </div>
        </div>
      </article>`).join('')}</div>`;
  },

  // datos de paquetes para el configurador
  'paquetes-data'(ctx) {
    return `<script type="application/json" id="paquetes-data">${JSON.stringify(ctx.data.paquetes.map(({ id, nombre, resumen, incluye }) => ({ id, nombre, resumen, incluye })))}</script>`;
  },

  // 4 segmentos
  segmentos(ctx) {
    const S = [
      { t: 'Bodas y celebraciones', d: 'Personaliza tu boda con artistas en vivo. Ceremonia, cóctel y fiesta con un solo equipo. También cumpleaños y aniversarios.', href: 'bodas/', img: 'pareja-baile', cta: 'Diseñar mi boda' },
      { t: 'Eventos de empresa', d: 'Fiestas de fin de año, lanzamientos, convenciones y activaciones de marca, con el show y la técnica en un solo equipo.', href: 'eventos-corporativos/', img: 'pista-laser', cta: 'Ver eventos corporativos' },
      { t: 'Festivales y conciertos', d: 'Diez años produciendo La Kasa x La Ventana. Escenarios, artistas y operación para conciertos y festivales.', href: 'festivales-y-cultura/', img: 'festival-tarima', cta: 'Ver festivales' },
      { t: 'Hoteles, restaurantes y espacios', d: 'Música en vivo todo el año y soporte técnico para hoteles, bares, restaurantes, haciendas y espacios culturales.', href: 'venues/', img: 'banda-escenario', cta: 'Ver venues' },
    ];
    return `<div class="segments">${S.map((s) => `
      <a class="seg reveal" href="${ctx.BASE}${s.href}">
        ${ctx.img(s.img, '', { sizes: '(min-width:800px) 50vw, 100vw' })}
        <div class="seg-body"><h3>${s.t}</h3><p>${s.d}</p><span class="link-arrow">${s.cta} ${arrow}</span></div>
      </a>`).join('')}</div>`;
  },

  // formatos artísticos
  formatos(ctx) {
    return `<div class="formats">${ctx.data.artistas.formatos.map((f) => `
      <a class="format reveal" href="#roster" data-format="${f.id}">
        ${ctx.img(f.img, '', { sizes: '(min-width:1200px) 25vw, (min-width:700px) 50vw, 100vw' })}
        <div><h3>${f.nombre}</h3><p>${f.desc}</p></div>
      </a>`).join('')}</div>`;
  },

  // buscador de artistas (pedido de Juano, dic 2026): datos del evento + formatos + géneros → filtra el roster y arma el WhatsApp
  buscador(ctx) {
    const F = ctx.data.artistas.filtros;
    const chips = (name, vals) => vals.map((v) => `<label class="opt"><input type="checkbox" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
    return `<form class="config buscador" id="buscador-artistas" onsubmit="return false" aria-label="Buscador de artistas">
      <div class="config-steps">
        <fieldset><legend>01 · Cuéntanos un poco más</legend>
          <div class="form" style="gap:12px">
            <div class="field"><label for="b-tipo">Tipo de evento</label><select id="b-tipo" name="tipo"><option value="">Elige una opción</option>${F.tipoEvento.map((t) => `<option>${t}</option>`).join('')}</select></div>
            <div class="field"><label for="b-fecha">Fecha</label><input id="b-fecha" name="fecha" type="date"></div>
            <div class="field"><label for="b-lugar">Lugar</label><input id="b-lugar" name="lugar" type="text" placeholder="Ej: hacienda en Chía"></div>
            <div class="field"><label for="b-inv">Número de invitados</label><select id="b-inv" name="invitados"><option value="">Elige una opción</option>${F.invitados.map((t) => `<option>${t}</option>`).join('')}</select></div>
          </div>
        </fieldset>
        <fieldset><legend>02 · Formato</legend><div class="opts">${chips('formato', F.formatos)}</div></fieldset>
        <fieldset style="margin:0"><legend>03 · Géneros musicales</legend><div class="opts">${chips('genero', F.generos)}</div></fieldset>
      </div>
      <div class="config-out" aria-live="polite">
        <p class="label">Tu búsqueda</p>
        <p class="result-name" data-b="count">${ctx.data.artistas.roster.length} artistas</p>
        <p data-b="summary" class="config-summary">Elige formato y géneros: filtramos el roster aquí abajo.</p>
        <p style="margin:0">También ofrecemos <strong>shows especiales y personalizados</strong>. Si no ves lo que buscas, te proponemos opciones con disponibilidad para tu fecha.</p>
        <a class="btn" data-b="send" href="${ctx.esc(ctx.waLink('WR-WEB-BUSCA', 'Hola, busco música para mi evento.'))}" target="_blank" rel="noopener" data-cta="buscador"><span>Enviar mi búsqueda</span></a>
        <a class="link-arrow" href="#roster">Ver artistas ↓</a>
      </div>
    </form>`;
  },

  // roster. Ficha de 12 campos de la Guía; data-formatos/data-generos para el buscador.
  roster(ctx, arg, page) {
    const R = ctx.data.artistas.roster.filter((a) => !arg || a.formato === arg);
    page.schemaExtra.push({
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Roster de artistas La Kasa Crea',
      itemListElement: R.filter((a) => !a.ejemplo).map((a, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': a.integrantes === '1' ? 'Person' : 'MusicGroup', name: a.nombre, ...(a.genero !== 'Por confirmar' ? { genre: a.genero } : {}), description: a.bio, ...(a.pagina ? { url: ctx.site.prodUrl + '/' + a.pagina } : {}) } })),
    });
    const pend = (v) => (v === 'Por confirmar' ? `<span class="is-pend">Por confirmar</span>` : v);
    return `<div class="roster" id="roster-grid">${R.map((a) => `
      <article class="artist reveal${a.ejemplo ? ' is-example' : ''}" data-cat="${a.formato}" data-formatos="${(a.formatos || []).join('|')}" data-generos="${(a.generos || []).join('|')}" id="artista-${a.slug}">
        <div class="artist-media">${a.video ? `<video src="${ctx.BASE}assets/video/${a.video}" poster="${ctx.BASE}assets/img/${a.img}-800.webp" muted loop playsinline preload="none" aria-label="Video de ${a.nombre} en vivo"></video><button class="play" type="button" aria-label="Reproducir video de ${a.nombre}">▶</button>` : ctx.img(a.img, a.nombre, { sizes: '(min-width:1100px) 25vw, (min-width:640px) 50vw, 100vw' })}<span class="chip chip--acid">${a.vinculo}</span></div>
        <div class="artist-body">
          <h3>${a.pagina ? `<a href="${ctx.BASE}${a.pagina}">${a.nombre}</a>` : a.nombre}</h3>
          <dl class="spec">
            <dt>Género</dt><dd>${pend(a.genero)}</dd>
            <dt>Formato</dt><dd>${a.formatoDetalle} · ${a.integrantes} ${a.integrantes === '1' ? 'persona' : 'músicos'}</dd>
            ${a.instrumentos ? `<dt>Instrumentos</dt><dd>${a.instrumentos}</dd>` : ''}
            <dt>Duración</dt><dd>${pend(a.duracion)}</dd>
            <dt>Ideal</dt><dd>${a.ideal}</dd>
            <dt>Tarifa</dt><dd>${a.tarifa}</dd>
          </dl>
          ${a.recorrido && a.recorrido.length ? `<details class="recorrido">
            <summary>Dónde ha tocado <span class="mono">${a.recorrido.length}</span></summary>
            <ol>${a.recorrido.map((r) => `<li><span class="mono">${r.anio}</span><span>${r.evento}${r.lugar ? ` <em>· ${r.lugar}</em>` : ''}</span></li>`).join('')}</ol>
          </details>` : ''}
          ${a.pagina ? `<a class="link-arrow" href="${ctx.BASE}${a.pagina}">Ver ficha completa</a>` : ''}
          ${waBtn(ctx, 'Solicitar disponibilidad', `Hola, quiero consultar la disponibilidad de ${a.nombre}. Fecha: __. Lugar: __. Tipo de evento: __.`, 'WR-WEB-ART', 'btn--sm')}
        </div>
      </article>`).join('')}
      <article class="artist artist--cta reveal" data-cat="cta">
        <h3>¿No sabes a quién llevar?</h3>
        <p>Cuéntanos el evento, el público y el ambiente que quieres. Te proponemos opciones con disponibilidad para tu fecha.</p>
        ${waBtn(ctx, 'Recomiéndame un artista', 'Hola, quiero que me recomienden un artista para mi evento. Tipo de evento: __. Fecha: __. Lugar: __. Asistentes: __. Estilo: __.', 'WR-WEB-ART')}
      </article></div>`;
  },

  // cartel festival 2025
  lineup(ctx) {
    return `<div class="lineup">${ctx.data.artistas.festival2025.map((a) => `<figure class="reveal">${ctx.img(a.img, `${a.nombre} en La Kasa x La Ventana 2025`, { sizes: '(min-width:1200px) 16vw, (min-width:700px) 25vw, 50vw' })}<figcaption>${a.nombre}</figcaption></figure>`).join('')}</div>`;
  },

  // banda fotográfica con frase. arg = "img|alt|Frase con *acento*|línea de apoyo"
  banda(ctx, arg) {
    const [name, alt, quote, cite] = (arg || '').split('|');
    const q = ctx.esc(quote || '').replace(/\*([^*]+)\*/, '<span class="led-solid">$1</span>');
    return `<section class="photo-band photo-band--sm" aria-label="${ctx.esc((quote || '').replace(/\*/g, ''))}">
  <div class="pb-img" data-speed="0.14">${ctx.img(name, alt || '', { sizes: '100vw' })}</div>
  <div class="wrap">
    <p class="pb-quote reveal">${q}</p>
    ${cite ? `<p class="pb-cite reveal">${ctx.esc(cite)}</p>` : ''}
  </div>
</section>`;
  },

  // galería: arg = lista "img:caption,img:caption"
  galeria(ctx, arg) {
    const items = (arg || 'luces-pista:Producción técnica,dj-cabina:DJ,banda-escenario:Banda en vivo,pista-humo:Pista,show-cueva:Show en espacio natural,festival-tarima:Festival').split(',').map((s) => s.split(':'));
    return `<div class="gallery">${items.map(([i, c], k) => `<figure class="reveal">${ctx.img(i, c, { sizes: k === 0 ? '(min-width:900px) 50vw, 100vw' : '(min-width:900px) 25vw, 50vw' })}<figcaption><span class="chip">${c}</span></figcaption></figure>`).join('')}</div>`;
  },

  // FAQ + schema FAQPage. arg = grupos separados por coma
  faq(ctx, arg, page) {
    const groups = (arg || 'general').split(',');
    const all = Object.assign({}, ...Object.entries(ctx.data).filter(([k]) => k.startsWith('faqs')).map(([, v]) => v));
    const Q = groups.flatMap((g) => { if (!all[g.trim()]) throw new Error('Grupo de FAQ no existe: ' + g); return all[g.trim()]; });
    const prev = page.schemaExtra.find((s) => s['@type'] === 'FAQPage');
    const entities = Q.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } }));
    if (prev) prev.mainEntity.push(...entities);
    else page.schemaExtra.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: entities });
    return `<div class="faq">${Q.map((q) => `<details><summary>${q.q}</summary><div class="ans"><p>${q.a}</p></div></details>`).join('')}</div>`;
  },

  // catálogo de alquiler con carrito de cotización
  alquiler(ctx, arg) {
    const E = ctx.data.equipos;
    const cats = arg ? arg.split(',').map((c) => c.trim()) : null;
    const items = E.items.filter((i) => !cats || cats.includes(i.cat));
    const NEEDS = { fiesta: ['sonido', 'microfonos', 'iluminacion', 'dj', 'video'], conferencia: ['sonido', 'microfonos', 'video'], 'en-vivo': ['sonido', 'microfonos', 'backline', 'iluminacion'], grabacion: ['grabacion', 'microfonos'] };
    const needsOf = (cat) => Object.keys(NEEDS).filter((k) => NEEDS[k].includes(cat)).join(' ');
    const needBar = arg ? '' : `<div class="filters filters--need" role="toolbar" aria-label="Filtrar por lo que vas a hacer" data-filter-group="#gear-grid" data-mode="need">
      <span class="mono filters-label">¿Para qué lo necesitas?</span>
      <button class="filter" aria-pressed="false" data-filter="fiesta">Boda o fiesta</button>
      <button class="filter" aria-pressed="false" data-filter="conferencia">Conferencia o evento de empresa</button>
      <button class="filter" aria-pressed="false" data-filter="en-vivo">Banda o show en vivo</button>
      <button class="filter" aria-pressed="false" data-filter="grabacion">Grabar audio o video</button>
    </div>`;
    const filters = arg ? '' : needBar + `<div class="filters" role="toolbar" aria-label="Filtrar equipos" data-filter-group="#gear-grid">
      <button class="filter" aria-pressed="true" data-filter="all">Todo</button>
      ${E.categorias.map((c) => `<button class="filter" aria-pressed="false" data-filter="${c.id}">${c.nombre}</button>`).join('')}
    </div>`;
    return `${filters}<div class="gear" id="gear-grid">${items.map((i) => `
      <article class="gear-item reveal" data-cat="${i.cat}" data-needs="${needsOf(i.cat)}">
        <div class="row"><span class="chip">${E.categorias.find((c) => c.id === i.cat).nombre}</span>${i.propio === true ? '<span class="chip chip--acid">Equipo propio</span>' : i.propio === false ? '<span class="chip">Equipo aliado</span>' : ''}${i.confirmado ? '' : '<span class="chip chip--warn">Inventario por confirmar</span>'}</div>
        <h3>${i.nombre}</h3>
        ${i.marca && i.marca !== 'Por confirmar' ? `<p class="mono">${i.marca}${i.modelo ? ' · ' + i.modelo : ''}</p>` : ''}
        <p>${i.detalle}</p>
        <button class="btn btn--ghost btn--sm" type="button" data-add="${i.id}" data-name="${ctx.esc(i.nombre)}" aria-pressed="false"><span>Agregar a cotización</span></button>
      </article>`).join('')}</div>
      <div class="cart" hidden role="region" aria-live="polite" aria-label="Tu cotización">
        <strong class="cart-count">0 equipos</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn--sm btn--ghost cart-clear" type="button" style="--fg:var(--night)"><span>Vaciar</span></button><a class="btn btn--sm cart-send" href="#" target="_blank" rel="noopener" data-cta="carrito"><span class="dot"></span><span>Consultar disponibilidad y tarifa</span></a></div>
      </div>`;
  },

  // configurador "Arma tu evento"
  configurador(ctx) {
    const opt = (name, type, vals) => vals.map((v) => `<label class="opt"><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
    return `${components['paquetes-data'](ctx)}
    <form class="config" id="configurador" onsubmit="return false" aria-label="Arma tu evento">
      <div class="config-steps">
        <fieldset><legend>01 · Tipo de evento</legend><div class="opts">${opt('tipo', 'radio', ['Boda', 'Fiesta de empresa', 'Lanzamiento o activación', 'Festival o concierto', 'Celebración social', 'Venue o programación'])}</div></fieldset>
        <fieldset><legend>02 · Asistentes</legend><div class="opts">${opt('pax', 'radio', ['Hasta 50', '50 a 150', '150 a 300', '300 a 800', 'Más de 800'])}</div></fieldset>
        <fieldset><legend>03 · Lugar</legend><div class="opts">${opt('lugar', 'radio', ['Salón o auditorio', 'Hacienda o finca', 'Aire libre', 'Hotel o restaurante', 'Aún no sé'])}</div></fieldset>
        <fieldset style="margin:0"><legend>04 · Lo que necesitas</legend><div class="opts">${opt('serv', 'checkbox', ['Sonido', 'DJ', 'Banda o artista en vivo', 'Iluminación', 'Video y pantallas', 'Tarima', 'Backline', 'Producción integral'])}</div></fieldset>
      </div>
      <div class="config-out" aria-live="polite">
        <div class="result"></div>
        <a class="btn config-send" hidden href="#" target="_blank" rel="noopener" data-cta="configurador"><span class="dot"></span><span>Enviar por WhatsApp</span></a>
        <p class="form-note" style="margin:0">Te respondemos con una propuesta a la medida. El precio final depende de fecha, duración, lugar, aforo, artistas, rider, personal, transporte y montaje.</p>
      </div>
    </form>`;
  },

  // formulario de cotización (9 campos de la Guía + "¿Cómo nos conociste?")
  formulario(ctx) {
    const sel = (n, label, opts, req = true) => `<div class="field"><label for="f-${n}">${label}</label><select id="f-${n}" name="${n}" data-label="${label}" ${req ? 'required' : ''}><option value="">Elige una opción</option>${opts.map((o) => `<option>${o}</option>`).join('')}</select></div>`;
    const inp = (n, label, type = 'text', req = true, extra = '') => `<div class="field"><label for="f-${n}">${label}</label><input id="f-${n}" name="${n}" type="${type}" data-label="${label}" ${req ? 'required' : ''} ${extra}></div>`;
    return `<form class="form" id="form-cotiza" data-quote data-endpoint="" novalidate>
      ${inp('nombre', 'Nombre y empresa', 'text', true, 'autocomplete="name"')}
      ${inp('telefono', 'WhatsApp o teléfono', 'tel', true, 'autocomplete="tel" inputmode="tel"')}
      ${inp('correo', 'Correo', 'email', true, 'autocomplete="email"')}
      ${sel('tipo', 'Tipo de evento', ['Corporativo', 'Boda', 'Social', 'Festival', 'Venue', 'Otro'])}
      ${inp('fecha', 'Fecha y ciudad del evento', 'text', true, 'placeholder="Ej: 14 de febrero, Chía"')}
      ${sel('asistentes', 'Número de asistentes', ['Hasta 50', '50 a 150', '150 a 300', '300 a 800', 'Más de 800'])}
      ${sel('servicio', 'Servicio de interés', ['Booking de artistas', 'Sonido', 'Iluminación', 'Backline', 'Producción integral', 'Otro'])}
      ${sel('presupuesto', 'Presupuesto estimado (opcional)', ['Menos de $3.000.000', '$3.000.000 a $8.000.000', '$8.000.000 a $20.000.000', 'Más de $20.000.000', 'Aún no lo sé'], false)}
      <div class="field full"><label for="f-descripcion">Cuéntanos tu evento <span class="opt-tag">(opcional)</span></label><textarea id="f-descripcion" name="descripcion" data-label="Descripción" placeholder="Qué imaginas, horarios, referencias, artistas que te gustan…"></textarea></div>
      ${sel('origen', '¿Cómo nos conociste?', ['Google', 'Instagram', 'LinkedIn', 'Recomendación de un cliente', 'Un venue o wedding planner', 'Festival La Kasa x La Ventana', 'Otro'])}
      <div class="field" style="position:absolute;left:-9999px" aria-hidden="true"><label for="f-hp">No llenar</label><input id="f-hp" name="_hp" tabindex="-1" autocomplete="off"></div>
      <input type="hidden" name="utm_source" data-utm="utm_source"><input type="hidden" name="utm_medium" data-utm="utm_medium"><input type="hidden" name="utm_campaign" data-utm="utm_campaign"><input type="hidden" name="utm_content" data-utm="utm_content">
      <div class="full" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
        <button class="btn" type="submit"><span class="dot"></span><span>Cotiza tu evento</span></button>
        <p class="form-note" style="margin:0">Los campos sin la marca (opcional) son obligatorios. Al enviar se abre WhatsApp con tu solicitud y la recibimos también en ${ctx.site.email}.</p>
        <p class="form-status" role="status"></p>
      </div>
    </form>`;
  },
};
