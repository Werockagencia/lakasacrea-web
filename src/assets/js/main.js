/* La Kasa Crea · interacción. Vanilla JS, sin dependencias. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => window.dataLayer.push({ event, ...params });
  const WA = document.documentElement.dataset.wa;

  /* ---------- preview: comparar dos direcciones tipográficas (?fuente=b) ---------- */
  if (document.documentElement.dataset.preview) {
    const q = new URLSearchParams(location.search).get('fuente');
    let f = q || (() => { try { return localStorage.getItem('lk-fuente'); } catch { return null; } })() || 'a';
    try { localStorage.setItem('lk-fuente', f); } catch {}
    if (f === 'b') {
      document.documentElement.classList.add('font-b');
      const l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Unbounded:wght@700;800;900&family=Space+Grotesk:wght@400;500;700&display=swap';
      document.head.appendChild(l);
    }
    addEventListener('DOMContentLoaded', () => {
      const d = document.createElement('div'); d.className = 'font-switch'; d.setAttribute('aria-label', 'Comparar tipografías');
      d.innerHTML = '<a href="?fuente=a"' + (f !== 'b' ? ' aria-current="true"' : '') + '>Tipo A · Stencil</a><a href="?fuente=b"' + (f === 'b' ? ' aria-current="true"' : '') + '>Tipo B · Unbounded</a>';
      document.body.appendChild(d);
    });
  }

  /* ---------- atribución: UTM + código de fuente (base del 10%) ---------- */
  const qs = new URLSearchParams(location.search);
  const store = (() => { try { return sessionStorage; } catch { return null; } })();
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'].forEach((k) => { if (qs.get(k) && store) store.setItem(k, qs.get(k)); });
  const get = (k) => (store && store.getItem(k)) || '';
  const sourceCode = () => {
    const ref = get('ref'); const src = get('utm_source');
    if (ref) return 'WR-' + ref.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
    if (src) return 'WR-' + ({ linkedin: 'LI', instagram: 'IG', google: 'GBP', facebook: 'FB', tiktok: 'TT', email: 'MAIL' }[src.toLowerCase()] || src.toUpperCase().slice(0, 10));
    return '';
  };
  const code = sourceCode();
  if (code) $$('a[href^="https://wa.me/"]').forEach((a) => { a.href = a.href.replace(/%5BWR-[^%]*%5D/, encodeURIComponent(`[${code}]`)); });
  $$('input[data-utm]').forEach((i) => { i.value = get(i.dataset.utm); });
  const waUrl = (text, c) => `https://wa.me/${WA}?text=${encodeURIComponent(text + ` [${code || c || 'WR-WEB'}]`)}`;

  /* ---------- medición de clics ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.href.startsWith('https://wa.me/')) track('whatsapp_click', { cta: a.dataset.cta || a.textContent.trim().slice(0, 40), page: location.pathname });
    else if (a.href.startsWith('tel:')) track('phone_click');
    else if (a.href.startsWith('mailto:')) track('email_click');
  });

  /* ---------- header ---------- */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const toggle = $('.nav-toggle'); const nav = $('#nav');
  toggle && toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open); nav.classList.toggle('is-open', open); document.body.classList.toggle('nav-open', open);
  });
  $$('#nav a').forEach((a) => {
    const here = location.pathname.replace(/index\.html$/, '');
    if (a.getAttribute('href') !== document.documentElement.dataset.base && here.startsWith(new URL(a.href).pathname)) a.setAttribute('aria-current', 'page');
  });

  /* ---------- cursor ---------- */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const c = document.createElement('div'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    addEventListener('pointermove', (e) => { c.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; }, { passive: true });
    document.addEventListener('pointerover', (e) => c.classList.toggle('is-hover', !!e.target.closest('a,button,summary,label,.opt')));
  }

  /* ---------- títulos que se encienden como LED ---------- */
  $$('.led-in').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((word) => {
            if (/^\s+$/.test(word) || !word) { frag.append(word); return; }
            const w = document.createElement('span'); w.style.whiteSpace = 'nowrap';
            [...word].forEach((ch) => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = ch; w.append(s); });
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.ch', el).forEach((s) => s.setAttribute('aria-hidden', 'true'));
  });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .led-in').forEach((el) => (reduce ? el.classList.add('is-in') : io.observe(el)));

  /* ---------- campo LED del hero: la foto convertida en matriz de puntos ---------- */
  const canvas = $('canvas.led-field');
  if (canvas) {
    const src = $(canvas.dataset.src);
    const ctx = canvas.getContext('2d');
    let dots = [], W, H, step, mouse = { x: -999, y: -999 }, raf, visible = true;
    const sample = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = W < 700 ? 9 : 12;
      const cols = Math.ceil(W / step), rows = Math.ceil(H / step);
      const off = document.createElement('canvas'); off.width = cols; off.height = rows;
      const o = off.getContext('2d', { willReadFrequently: true });
      const ir = src.naturalWidth / src.naturalHeight, cr = cols / rows;
      let sw = src.naturalWidth, sh = src.naturalHeight, sx = 0, sy = 0;
      if (ir > cr) { sw = sh * cr; sx = (src.naturalWidth - sw) / 2; } else { sh = sw / cr; sy = (src.naturalHeight - sh) / 2; }
      o.drawImage(src, sx, sy, sw, sh, 0, 0, cols, rows);
      const d = o.getImageData(0, 0, cols, rows).data;
      dots = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const k = (y * cols + x) * 4; const l = (0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]) / 255;
        dots.push({ x: x * step + step / 2, y: y * step + step / 2, l, g: d[k + 1] / 255 });
      }
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of dots) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y; const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 160);
        const flick = reduce ? 0 : Math.sin(t / 700 + p.x * 0.02 + p.y * 0.015) * 0.08;
        const v = Math.min(1, p.l * 1.05 + near * 0.7 + flick);
        if (v < 0.16) continue;
        const r = (step / 2) * (0.25 + v * 0.75);
        ctx.fillStyle = near > 0.2 ? `rgba(242,229,43,${0.3 + v * 0.6})` : `rgba(200,212,0,${0.06 + v * 0.5})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };
    const start = () => { sample(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
    src.complete && src.naturalWidth ? start() : src.addEventListener('load', start, { once: true });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(start, 200); });
    canvas.parentElement.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; }, { passive: true });
    canvas.parentElement.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 }; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } }).observe(canvas);
  }

  /* ---------- filtros (roster y alquiler) ---------- */
  $$('[data-filter-group]').forEach((group) => {
    const target = $(group.dataset.filterGroup);
    group.addEventListener('click', (e) => {
      const b = e.target.closest('.filter'); if (!b) return;
      $$('.filter', group).forEach((x) => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.filter;
      $$('[data-cat]', target).forEach((it) => { it.hidden = f !== 'all' && it.dataset.cat !== f; });
    });
  });

  /* ---------- carrito de cotización (alquiler) ---------- */
  const cart = $('.cart');
  if (cart) {
    const items = new Map();
    const render = () => {
      cart.hidden = items.size === 0;
      $('.cart-count', cart).textContent = `${items.size} equipo${items.size === 1 ? '' : 's'} en tu cotización`;
      const text = 'Hola, quiero consultar disponibilidad y tarifa de estos equipos:\n' + [...items.values()].map((n) => '• ' + n).join('\n') + '\nFecha: __. Lugar: __. ¿Necesito transporte y técnico?: __.';
      $('.cart-send', cart).href = waUrl(text, 'WR-WEB-ALQ');
    };
    $$('[data-add]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.add;
      if (items.has(id)) { items.delete(id); b.setAttribute('aria-pressed', 'false'); b.querySelector('span').textContent = 'Agregar a cotización'; }
      else { items.set(id, b.dataset.name); b.setAttribute('aria-pressed', 'true'); b.querySelector('span').textContent = 'Quitar de cotización'; track('cart_add', { item: id }); }
      render();
    }));
    $('.cart-clear', cart).addEventListener('click', () => { items.clear(); $$('[data-add]').forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.querySelector('span').textContent = 'Agregar a cotización'; }); render(); });
  }

  /* ---------- configurador "Arma tu evento" ---------- */
  const conf = $('#configurador');
  if (conf) {
    const pk = JSON.parse($('#paquetes-data').textContent);
    const out = $('.config-out', conf);
    const val = (n) => { const i = $(`input[name="${n}"]:checked`, conf); return i ? i.value : ''; };
    const vals = (n) => $$(`input[name="${n}"]:checked`, conf).map((i) => i.value);
    const update = () => {
      const tipo = val('tipo'), pax = val('pax'), lugar = val('lugar'), serv = vals('serv');
      if (!tipo || !pax || !serv.length) { $('.result', out).innerHTML = '<p class="empty">Elige tipo de evento, asistentes y lo que necesitas. Te mostramos el paquete Kasa que mejor encaja.</p>'; $('.config-send', out).hidden = true; return; }
      let id = 'tecnica-esencial';
      const big = pax === '300 a 800' || pax === 'Más de 800';
      if (serv.includes('Producción integral') || big || (serv.includes('Video y pantallas') && serv.includes('Iluminación')) || tipo === 'Festival o concierto') id = 'produccion-integral';
      else if (serv.includes('Banda o artista en vivo')) id = 'live-experience';
      else if (serv.includes('DJ')) id = 'dj-experience';
      const p = pk.find((x) => x.id === id);
      $('.result', out).innerHTML = `<p class="label">Tu punto de partida</p><p class="result-name led-solid">${p.nombre}</p><p>${p.resumen}</p><ul>${p.incluye.map((i) => `<li>${i}</li>`).join('')}</ul><p class="config-summary">${tipo} · ${pax} personas${lugar ? ' · ' + lugar : ''}<br>${serv.join(' · ')}</p>`;
      const text = `Hola, armé mi evento en la web de La Kasa Crea. Tipo de evento: ${tipo}. Asistentes: ${pax}. Lugar: ${lugar || '__'}. Servicio de interés: ${serv.join(', ')}. Paquete sugerido: ${p.nombre}. Fecha: __.`;
      const send = $('.config-send', out); send.hidden = false; send.href = waUrl(text, 'WR-WEB-CONF');
    };
    conf.addEventListener('change', update); update();
    $('.config-send', out).addEventListener('click', () => track('configurator_complete'));
  }

  /* ---------- formulario de cotización ---------- */
  $$('form[data-quote]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const fd = new FormData(form); const st = $('.form-status', form);
      const fcode = form.dataset.code || 'WR-WEB-FORM';
      fd.set('codigo', code || fcode); fd.set('pagina', location.pathname);
      const lines = [form.dataset.intro || 'Hola, quiero cotizar un evento con La Kasa Crea.'];
      for (const [k, v] of fd.entries()) if (v && !['codigo', 'pagina', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', '_hp'].includes(k)) lines.push(`${form.querySelector(`[name="${k}"]`)?.dataset.label || k}: ${v}`);
      track('form_submit', { form: form.id });
      const endpoint = form.dataset.endpoint;
      if (endpoint && !fd.get('_hp')) {
        try { await fetch(endpoint, { method: 'POST', body: fd, mode: 'no-cors' }); st.textContent = 'Recibimos tu solicitud. Te escribimos pronto.'; } catch { /* sigue a WhatsApp */ }
      }
      st.textContent = 'Abriendo WhatsApp con tu solicitud…';
      location.href = waUrl(lines.join('\n'), 'WR-WEB-FORM');
    });
  });
})();
