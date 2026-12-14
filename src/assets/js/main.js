/* La Kasa Crea · interacción. Vanilla JS, sin dependencias. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => window.dataLayer.push({ event, ...params });
  const root = document.documentElement;
  const WA = root.dataset.wa;
  const BASE = root.dataset.base || '/';
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  /* ---------- preview: notas para Juano ocultas por defecto ---------- */
  if (root.dataset.preview) {
    const q = new URLSearchParams(location.search).get('notas');
    if (q !== null) ls.set('lk-notas', q === '0' ? '0' : '1');
    const on = () => ls.get('lk-notas') === '1';
    root.classList.toggle('show-notes', on());
    addEventListener('DOMContentLoaded', () => {
      const bar = document.createElement('div'); bar.className = 'review-bar';
      bar.innerHTML = `<button type="button" aria-pressed="${on()}">Notas para Juano</button>`;
      bar.firstChild.addEventListener('click', (e) => { const v = !on(); ls.set('lk-notas', v ? '1' : '0'); root.classList.toggle('show-notes', v); e.currentTarget.setAttribute('aria-pressed', v); });
      document.body.appendChild(bar);
    });
  }

  /* ---------- atribución: UTM + código de fuente (base del 10%) ---------- */
  const qs = new URLSearchParams(location.search);
  const store = (() => { try { return sessionStorage; } catch { return null; } })();
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'].forEach((k) => { if (qs.get(k) && store) store.setItem(k, qs.get(k)); });
  const get = (k) => (store && store.getItem(k)) || '';
  const code = (() => {
    const ref = get('ref'); const src = get('utm_source');
    if (ref) return 'WR-' + ref.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
    if (src) return 'WR-' + ({ linkedin: 'LI', instagram: 'IG', google: 'GBP', facebook: 'FB', tiktok: 'TT', email: 'MAIL' }[src.toLowerCase()] || src.toUpperCase().slice(0, 10));
    return '';
  })();
  const retag = (a) => { if (code && a) a.href = a.href.replace(/%5BWR-[^%]*%5D/, encodeURIComponent(`[${code}]`)); };
  $$('a[href^="https://wa.me/"]').forEach(retag);
  $$('input[data-utm]').forEach((i) => { i.value = get(i.dataset.utm); });
  const waUrl = (text, c) => `https://wa.me/${WA}?text=${encodeURIComponent(text + ` [${code || c || 'WR-WEB'}]`)}`;

  /* ---------- medición de clics ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.href.startsWith('https://wa.me/')) track('whatsapp_click', { cta: a.dataset.cta || a.textContent.trim().slice(0, 40), page: location.pathname });
    else if (a.href.startsWith('tel:')) track('phone_click');
    else if (a.href.startsWith('mailto:')) track('email_click');
  });

  /* ---------- scroll suave (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]'); if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const t = document.getElementById(decodeURIComponent(url.hash.slice(1))); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); history.replaceState(null, '', url.hash);
    });
  }

  /* ---------- header: se esconde al bajar, vuelve al subir ---------- */
  const header = $('.site-header');
  let lastY = scrollY;
  const onScroll = () => {
    if (!header) return;
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-hidden', y > 400 && y > lastY + 4 && !document.body.classList.contains('nav-open'));
    if (y < lastY - 4 || y < 400) header.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- parallax suave en imágenes ---------- */
  const para = $$('[data-speed]');
  if (para.length && !reduce) {
    const tick = () => {
      const vh = innerHeight;
      para.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = `translate3d(0, ${(-p * parseFloat(el.dataset.speed) * 100).toFixed(2)}%, 0)`;
      });
    };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  }

  /* ---------- hero: fotos que rotan con crédito ---------- */
  const slides = $$('.hero-slide');
  if (slides.length > 1) {
    const dots = $$('.hero-dots button'); const cap = $('[data-hero-caption]');
    let cur = 0, timer;
    const go = (n) => {
      slides[cur].classList.remove('is-on'); dots[cur] && dots[cur].removeAttribute('aria-current');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('is-on'); dots[cur] && dots[cur].setAttribute('aria-current', 'true');
      if (cap) cap.textContent = slides[cur].dataset.caption || '';
      clearTimeout(timer); if (!reduce && auto) timer = setTimeout(() => go(cur + 1), 6000);
    };
    let auto = true;
    dots.forEach((d, i) => d.addEventListener('click', () => { auto = false; go(i); clearTimeout(timer); }));
    if (!reduce) timer = setTimeout(() => go(1), 6000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else if (!reduce && auto) timer = setTimeout(() => go(cur + 1), 6000); });
  }

  /* ---------- contadores ---------- */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      const el = e.target, end = parseInt(el.dataset.count, 10), start = end > 1000 ? end - 40 : 0, t0 = performance.now(), d = 1400;
      const step = (t) => { const k = Math.min(1, (t - t0) / d); const v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    counters.forEach((c) => co.observe(c));
  }
  const toggle = $('.nav-toggle'); const nav = $('#nav');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open); document.body.classList.toggle('nav-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setNav(false); toggle.focus(); } });
    matchMedia('(min-width: 1121px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });
  }
  const here = location.pathname;
  $$('#nav li a').forEach((a) => {
    const p = new URL(a.href).pathname;
    const kids = (a.dataset.section || '').split(' ').filter(Boolean).map((k) => BASE + k);
    if (here === p) a.setAttribute('aria-current', 'page');
    else if (p !== BASE && (here.startsWith(p) || kids.some((k) => here.startsWith(k)))) a.setAttribute('aria-current', 'true');
  });

  /* ---------- aparición suave ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' }) : null;
  // En páginas interiores se anima sin tocar el HTML: títulos, tarjetas, pasos, tablas, imágenes.
  $$('main :is(.section, .cta-band) :is(.label, h2, .lead, .card, .steps > li, .table-wrap, .media-frame, .pill-list, .stats, .faq > details, .config, form.form, .timeline > li, .gallery > figure, .note, .media-video)').forEach((el) => {
    if (el.classList.contains('reveal') || el.querySelector('.reveal')) return;
    if (el.parentElement.closest('.reveal, .plano, .config, form, .card, .sticky')) return;
    el.classList.add('reveal');
  });
  $$('.reveal').forEach((el) => {
    if (reduce || !io) return el.classList.add('is-in');
    const sib = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = Math.min(sib.indexOf(el), 6);
    if (i > 0) { el.style.transitionDelay = i * 70 + 'ms'; el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true }); }
    io.observe(el);
  });

  /* ---------- plano de montaje ---------- */
  const plano = $('#plano');
  if (plano) {
    const data = JSON.parse($('#plano-data').textContent);
    const tip = $('.plano-tip', plano);
    const out = (k) => $(`[data-out="${k}"]`, plano);
    let scene = 'boda';
    const hot = (i, on) => {
      $$(`.scene[data-scene="${scene}"] [data-i="${i}"], .plano-side [data-i="${i}"]`, plano).forEach((el) => el.classList.toggle('is-hot', on));
      const txt = data[scene].items[i - 1];
      if (on && txt) { tip.textContent = txt; tip.classList.add('is-on'); } else tip.classList.remove('is-on');
    };
    const show = (s) => {
      scene = s; const d = data[s];
      $$('.plano-tabs [role="tab"]', plano).forEach((b) => { b.setAttribute('aria-selected', b.dataset.scene === s); b.tabIndex = b.dataset.scene === s ? 0 : -1; });
      $$('.scene', plano).forEach((g) => g.classList.toggle('is-active', g.dataset.scene === s));
      out('meta').textContent = d.meta; out('title').textContent = d.title;
      out('list').innerHTML = d.items.map((t, i) => `<li data-i="${i + 1}"><b>${String(i + 1).padStart(2, '0')}</b>${t}</li>`).join('');
      out('pkg').textContent = d.pkg[0]; out('pkg').href = BASE + d.pkg[1];
      out('cta').href = waUrl(d.wa, 'WR-WEB-PLANO');
      track('plano_scene', { scene: s });
    };
    $$('.plano-tabs [role="tab"]', plano).forEach((b, idx, all) => {
      b.addEventListener('click', () => show(b.dataset.scene));
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = all[(idx + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); show(n.dataset.scene); } });
    });
    plano.addEventListener('pointerover', (e) => { const g = e.target.closest('[data-i]'); if (g) hot(g.dataset.i, true); });
    plano.addEventListener('pointerout', (e) => { const g = e.target.closest('[data-i]'); if (g) hot(g.dataset.i, false); });
    retag(out('cta'));
  }

  /* ---------- filtros (roster y alquiler) ---------- */
  $$('[data-filter-group]').forEach((group) => {
    const target = $(group.dataset.filterGroup);
    const apply = (b) => {
      const byNeed = group.dataset.mode === 'need';
      // un solo filtro activo entre todas las barras del mismo catálogo
      $$('[data-filter-group="' + group.dataset.filterGroup + '"] .filter').forEach((x) => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.filter;
      $$('[data-cat]', target).forEach((it) => {
        it.hidden = it.dataset.cat !== 'cta' && f !== 'all' && (byNeed ? !(it.dataset.needs || '').split(' ').includes(f) : it.dataset.cat !== f);
      });
    };
    group.addEventListener('click', (e) => { const b = e.target.closest('.filter'); if (b) apply(b); });
    const para = new URLSearchParams(location.search).get('para');
    const pre = para && group.dataset.mode === 'need' && $('.filter[data-filter="' + para + '"]', group);
    if (pre) apply(pre);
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
    const label = (b, on) => { b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Quitar de cotización' : 'Agregar a cotización'; };
    $$('[data-add]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.add;
      if (items.has(id)) { items.delete(id); label(b, false); } else { items.set(id, b.dataset.name); label(b, true); track('cart_add', { item: id }); }
      render();
    }));
    $('.cart-clear', cart).addEventListener('click', () => { items.clear(); $$('[data-add]').forEach((b) => label(b, false)); render(); });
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
      if (!tipo || !pax || !serv.length) { $('.result', out).innerHTML = '<p class="label">Tu punto de partida</p><p class="empty">Elige tipo de evento, asistentes y lo que necesitas. Te mostramos el paquete Kasa que mejor encaja.</p>'; $('.config-send', out).hidden = true; return; }
      let id = 'tecnica-esencial';
      const big = pax === '300 a 800' || pax === 'Más de 800';
      if (serv.includes('Producción integral') || big || (serv.includes('Video y pantallas') && serv.includes('Iluminación')) || tipo === 'Festival o concierto') id = 'produccion-integral';
      else if (serv.includes('Banda o artista en vivo')) id = 'live-experience';
      else if (serv.includes('DJ')) id = 'dj-experience';
      const p = pk.find((x) => x.id === id);
      $('.result', out).innerHTML = `<p class="label">Tu punto de partida</p><p class="result-name">${p.nombre}</p><p>${p.resumen}</p><ul>${p.incluye.map((i) => `<li>${i}</li>`).join('')}</ul><p class="config-summary">${tipo} · ${pax} personas${lugar ? ' · ' + lugar : ''}<br>${serv.join(' · ')}</p>`;
      const text = `Hola, armé mi evento en la web de La Kasa Crea. Tipo de evento: ${tipo}. Asistentes: ${pax}. Lugar: ${lugar || '__'}. Servicio de interés: ${serv.join(', ')}. Paquete sugerido: ${p.nombre}. Fecha: __.`;
      const send = $('.config-send', out); send.hidden = false; send.href = waUrl(text, 'WR-WEB-CONF');
    };
    conf.addEventListener('change', update); update();
    $('.config-send', out).addEventListener('click', () => track('configurator_complete'));
  }

  /* ---------- buscador de artistas ---------- */
  const busca = $('#buscador-artistas');
  if (busca) {
    const grid = $('#roster-grid');
    const cards = grid ? $$('.artist[data-formatos]', grid) : [];
    const out = (k) => $(`[data-b="${k}"]`, busca);
    const checked = (n) => $$(`input[name="${n}"]:checked`, busca).map((i) => i.value);
    const v = (n) => (busca.elements[n] ? busca.elements[n].value.trim() : '');
    const update = () => {
      const fs = checked('formato'), gs = checked('genero');
      let n = 0;
      cards.forEach((c) => {
        const cf = c.dataset.formatos.split('|').filter(Boolean), cg = c.dataset.generos.split('|').filter(Boolean);
        const ok = (!fs.length || fs.some((f) => cf.includes(f))) && (!gs.length || gs.some((g) => cg.includes(g)));
        c.hidden = !ok; if (ok) n++;
      });
      out('count').textContent = n === 1 ? '1 artista' : `${n} artistas`;
      const parts = [v('tipo') && `Evento: ${v('tipo')}`, v('fecha') && `Fecha: ${v('fecha')}`, v('lugar') && `Lugar: ${v('lugar')}`, v('invitados') && `Invitados: ${v('invitados')}`, fs.length && `Formato: ${fs.join(', ')}`, gs.length && `Géneros: ${gs.join(', ')}`].filter(Boolean);
      out('summary').textContent = parts.length ? parts.join(' · ') : 'Elige formato y géneros: filtramos el roster aquí abajo.';
      const text = 'Hola, busco música para mi evento con La Kasa Crea.\n' + (parts.length ? parts.join('\n') : 'Tipo de evento: __. Fecha: __. Lugar: __. Invitados: __.') + (n === 0 ? '\nNo vi un artista con ese perfil en la web, ¿me recomiendan opciones?' : '');
      out('send').href = waUrl(text, 'WR-WEB-BUSCA');
    };
    busca.addEventListener('input', update); busca.addEventListener('change', update); update();
    out('send').addEventListener('click', () => track('artist_search', { formatos: checked('formato').join('|'), generos: checked('genero').join('|') }));
  }

  /* ---------- videos de artistas: reproducir al tocar ---------- */
  $$('.artist-media video, .media-video video').forEach((vid) => {
    const btn = vid.parentElement.querySelector('.play');
    const toggle = () => { if (vid.paused) { vid.muted = false; vid.play(); btn && (btn.hidden = true); track('video_play', { src: vid.currentSrc }); } else { vid.pause(); btn && (btn.hidden = false); } };
    btn && btn.addEventListener('click', toggle);
    vid.addEventListener('click', toggle);
  });

  /* ---------- formularios (cotización, artistas y aliados) ---------- */
  const msgFor = (el) => {
    const v = el.validity;
    if (v.valueMissing) return el.type === 'checkbox' ? 'Marca esta casilla para continuar.' : el.tagName === 'SELECT' ? 'Elige una opción.' : 'Completa este campo.';
    if (v.typeMismatch && el.type === 'email') return 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    if (v.typeMismatch || v.patternMismatch) return 'Revisa el formato de este campo.';
    return 'Revisa este campo.';
  };
  const setError = (el, msg) => {
    const box = el.closest('.field, .check') || el.parentElement;
    let err = box.querySelector('.field-error');
    if (!msg) { el.removeAttribute('aria-invalid'); box.classList.remove('has-error'); if (err) box.removeChild(err); return; }
    if (!err) { err = document.createElement('p'); err.className = 'field-error'; err.id = 'err-' + (el.id || el.name); box.appendChild(err); }
    err.textContent = msg; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', err.id); box.classList.add('has-error');
  };
  $$('form[data-quote]').forEach((form) => {
    const fields = () => $$('input, select, textarea', form).filter((el) => el.willValidate && el.type !== 'hidden');
    const recheck = (e) => { if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) setError(e.target, e.target.validity.valid ? '' : msgFor(e.target)); };
    form.addEventListener('input', recheck); form.addEventListener('change', recheck);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const st = $('.form-status', form);
      const all = fields(); const bad = all.filter((el) => !el.validity.valid);
      all.forEach((el) => setError(el, el.validity.valid ? '' : msgFor(el)));
      if (bad.length) {
        if (st) { st.className = 'form-status is-error'; st.textContent = bad.length === 1 ? 'Falta 1 campo por completar.' : 'Faltan ' + bad.length + ' campos por completar.'; }
        bad[0].focus(); return;
      }
      const fd = new FormData(form);
      const fcode = form.dataset.code || 'WR-WEB-FORM';
      fd.set('codigo', code || fcode); fd.set('pagina', location.pathname);
      const skip = ['codigo', 'pagina', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', '_hp'];
      const lines = [form.dataset.intro || 'Hola, quiero cotizar un evento con La Kasa Crea.'];
      for (const [k, v] of fd.entries()) if (v && !skip.includes(k)) lines.push(((form.querySelector('[name="' + k + '"]') || {}).dataset || {}).label ? form.querySelector('[name="' + k + '"]').dataset.label + ': ' + v : k + ': ' + v);
      track('form_submit', { form: form.id });
      if (form.dataset.endpoint && !fd.get('_hp')) { try { await fetch(form.dataset.endpoint, { method: 'POST', body: fd, mode: 'no-cors' }); } catch {} }
      const url = waUrl(lines.join('\n'), fcode);
      if (st) {
        st.className = 'form-status is-ok'; st.textContent = 'Listo. Abrimos WhatsApp con tu solicitud para que la envíes. ';
        const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '¿No se abrió? Ábrelo aquí.'; a.dataset.cta = 'form-fallback';
        st.appendChild(a);
      }
      location.href = url;
    });
  });
})();
