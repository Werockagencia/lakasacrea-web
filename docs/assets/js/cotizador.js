/* La Kasa Crea · Cotizador inteligente "Cotiza tu evento". Vanilla JS, sin dependencias.
   El formulario es la fuente de verdad: cada respuesta vive en un input y se guarda en sessionStorage.
   Salida: brief por WhatsApp con código de fuente (base del 10% de We Rock) + POST opcional al Apps Script. */
(() => {
  const root = document.getElementById('cotizador');
  if (!root || root.dataset.init) return;
  root.dataset.init = '1';
  const $ = (s, c = root) => c.querySelector(s);
  const $$ = (s, c = root) => [...c.querySelectorAll(s)];
  const form = $('#cz-form');
  const html = document.documentElement;
  const WA = root.dataset.wa || html.dataset.wa || '';
  const BASE = root.dataset.base || html.dataset.base || '/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => window.dataLayer.push({ event, ...params });
  const out = (k) => $(`[data-out="${k}"]`);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- atribución: misma lógica de main.js (ref / utm_source → código WR-…) ---------- */
  const qs = new URLSearchParams(location.search);
  const store = (() => { try { sessionStorage.getItem('x'); return sessionStorage; } catch { return null; } })();
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'].forEach((k) => { if (qs.get(k) && store) store.setItem(k, qs.get(k)); });
  const sget = (k) => (store && store.getItem(k)) || '';
  const srcCode = (() => {
    const ref = sget('ref'); const src = sget('utm_source');
    if (ref) return 'WR-' + ref.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
    if (src) return 'WR-' + ({ linkedin: 'LI', instagram: 'IG', google: 'GBP', facebook: 'FB', tiktok: 'TT', email: 'MAIL' }[src.toLowerCase()] || src.toUpperCase().slice(0, 10));
    return '';
  })();
  const codeFor = (fallback) => srcCode || fallback;
  const waUrl = (text, fallback) => `https://wa.me/${WA}?text=${encodeURIComponent(text + `\n\n[${codeFor(fallback)}]`)}`;

  /* ---------- lectura del formulario ---------- */
  const named = (n) => $$(`[name="${n}"]`, form);
  const val = (n) => { const els = named(n); if (!els.length) return ''; if (els[0].type === 'radio' || els[0].type === 'checkbox') { const c = els.find((e) => e.checked); return c ? c.value : ''; } return els[0].value.trim(); };
  const vals = (n) => named(n).filter((e) => e.checked).map((e) => e.value);
  const key = (n) => { const c = named(n).find((e) => e.checked); return c ? (c.dataset.k || c.value) : ''; };
  const keys = (n) => named(n).filter((e) => e.checked).map((e) => e.dataset.k || e.value);
  const setCheck = (n, k, on) => { const el = named(n).find((e) => (e.dataset.k || e.value) === k); if (el && el.checked !== on) { el.checked = on; return el; } return null; };

  /* ---------- flujos y pasos ---------- */
  const FLOW = { evento: ['quien', 'evento', 'detalles', 'necesidades', 'montaje', 'contacto'], artista: ['quien', 'artista'] };
  const NAMES = { quien: '¿Quién eres?', evento: '¿Qué vas a celebrar?', detalles: '¿Cuándo, dónde y cuántos?', necesidades: '¿Qué necesitas?', montaje: 'Tu montaje', contacto: 'Tus datos', artista: 'Tu proyecto artístico', listo: 'Enviado' };
  const PKG = {
    'tecnica-esencial': ['Kasa Técnica Esencial', 'Sonido y operación técnica para que todo se escuche bien de principio a fin.'],
    'dj-experience': ['Kasa DJ Experience', 'DJ seleccionado para tu público, sonido de pista e iluminación que cambia el ambiente.'],
    'live-experience': ['Kasa Live Experience', 'Artista o banda en vivo con curaduría, más el soporte técnico que necesita para sonar bien.'],
    'produccion-integral': ['Kasa Producción Integral', 'Planeación, artistas, sonido, iluminación, video y proveedores coordinados por un solo equipo.'],
  };
  const state = { step: 'quien', max: 0, sent: false, text: '' };
  const flowName = () => (key('quien') === 'artista' ? 'artista' : 'evento');
  const flow = () => FLOW[flowName()];
  const stepEl = (s) => $(`.cz-step[data-step="${s}"]`);

  /* ---------- persistencia ---------- */
  const SKEY = 'lk-cotizador';
  const save = () => {
    if (!store) return;
    const f = {};
    $$('[name]', form).forEach((el) => {
      if (el.name === '_hp') return;
      if (el.type === 'radio' || el.type === 'checkbox') { if (el.checked) (f[el.name] = f[el.name] || []).push(el.value); } else if (el.value) f[el.name] = el.value;
    });
    try { store.setItem(SKEY, JSON.stringify({ v: 1, step: state.step, max: state.max, sent: state.sent, text: state.text, f })); } catch {}
  };
  const restore = () => {
    if (!store) return false;
    let d; try { d = JSON.parse(store.getItem(SKEY) || 'null'); } catch { d = null; }
    if (!d || d.v !== 1) return false;
    $$('[name]', form).forEach((el) => {
      const v = d.f[el.name]; if (v === undefined) return;
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value); else el.value = v;
    });
    state.step = d.step || 'quien'; state.max = d.max || 0; state.sent = !!d.sent; state.text = d.text || '';
    return true;
  };

  /* ---------- lógica de necesidades y paquete ---------- */
  const sizeIdx = () => (key('invitados') === '' ? -1 : +key('invitados'));
  const needs = () => {
    const m = keys('musica'), t = keys('tecnica'), integral = !!val('integral');
    const ev = key('evento'), sz = Math.max(sizeIdx(), 0);
    let live = m.includes('live'), dj = m.includes('dj'); const rec = m.includes('rec'); const sug = {};
    if (rec && !live && !dj) { if (ev === 'venue' || ev === 'festival') { live = true; sug.live = 1; } else { dj = true; sug.dj = 1; } }
    const o = { live, dj, rec, integral, sug };
    if (integral) {
      o.sonido = o.luces = true; o.video = ev === 'empresa' || ev === 'festival' || sz >= 3;
      o.tarima = live || ev === 'empresa' || ev === 'festival'; o.backline = live; o.streaming = false;
    } else ['sonido', 'luces', 'video', 'tarima', 'backline', 'streaming'].forEach((k) => { o[k] = t.includes(k); });
    o.any = m.length > 0 || t.length > 0 || integral;
    return o;
  };
  const pkgId = (n) => {
    const ev = key('evento'), sz = sizeIdx();
    if (n.integral || sz >= 3 || ev === 'festival' || (n.video && n.luces && n.tarima)) return 'produccion-integral';
    if (n.live) return 'live-experience';
    if (n.dj) return 'dj-experience';
    return 'tecnica-esencial';
  };

  /* ---------- plano de montaje: se compone según las respuestas ---------- */
  const R = (x, y, w, h, rx = 0) => `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}/>`;
  const C = (cx, cy, r) => `<circle class="shape" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const T = (x, y, s, cls = '', anchor = '') => `<text${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
  const buildPlan = (pid) => {
    const ev = key('evento') || 'otro', esp = key('espacio') || 'nose';
    const szRaw = sizeIdx(), sz = Math.max(szRaw, 0) || (szRaw < 0 ? 1 : 0);
    const n = needs();
    const items = [], g = [];
    const add = (txt, shapes, cls = '') => { items.push(txt); g.push(`<g data-i="${items.length}"${cls ? ` class="${cls}"` : ''}>${shapes}</g>`); };
    const deco = (s) => g.push(`<g class="deco" aria-hidden="true">${s}</g>`);
    const hatchC = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${pid})" stroke="#17150f" stroke-width="1.2"/>`;
    let mode = 'social';
    if (ev === 'festival' || (sz >= 3 && esp === 'aire')) mode = 'festival';
    else if (ev === 'empresa' || sz >= 3) mode = 'auditorio';
    else if (ev === 'venue' || (esp === 'hotel' && sz === 0 && ev !== 'boda')) mode = 'venue';
    const outdoor = esp === 'aire' || (mode === 'festival' && esp !== 'salon' && esp !== 'hotel');
    const lugar = val('lugar') && key('lugar') !== 'otro' ? val('lugar') : '';
    const tag = (outdoor ? 'AIRE LIBRE' : { salon: 'SALÓN DE EVENTOS', finca: 'HACIENDA O FINCA', hotel: 'HOTEL O RESTAURANTE', nose: 'TU ESPACIO', aire: 'AIRE LIBRE' }[esp]) + (lugar ? ' · ' + lugar.toUpperCase() : '');
    const pax = val('invitados') ? val('invitados').toUpperCase() + ' PERSONAS' : 'TU PÚBLICO';
    const sugTxt = ' (te proponemos opciones)';
    if (outdoor) deco('<circle class="tree" cx="22" cy="28" r="9"/><circle class="tree" cx="36" cy="18" r="6"/><circle class="tree" cx="400" cy="26" r="9"/><circle class="tree" cx="404" cy="292" r="8"/><circle class="tree" cx="390" cy="302" r="5"/>');
    else deco('<rect class="area" x="12" y="12" width="396" height="296" rx="8"/>');
    deco(T(22, 302, tag, 'tag'));
    let title;

    if (mode === 'venue') {
      title = 'Música que acompaña sin tapar la conversación';
      const stage = n.live || n.tarima;
      if (stage) add(n.tarima ? 'Tarima baja para el show' : 'Espacio definido para el show, sin estorbar las mesas', R(28, 28, 124, 66, 3), 'fill');
      if (n.live) add('Artista o banda en vivo, en el formato que pida la noche' + (n.sug.live ? sugTxt : ''), C(62, 54, 8) + C(90, 54, 8) + C(118, 54, 8), 'acc');
      if (n.backline) add('Backline: los instrumentos y amplificadores que usan los músicos', R(38, 72, 20, 13) + R(122, 72, 20, 13));
      if (n.dj) add('Cabina de DJ' + (n.sug.dj ? sugTxt : ' con música para cada momento'), R(stage ? 166 : 40, 34, 62, 26, 3) + T(stage ? 190 : 64, 51, 'DJ'), 'acc');
      if (n.sonido) add('Sonido compacto, a un volumen que deja conversar', R(24, 106, 18, 18) + R(242, 36, 18, 18));
      if (n.video) add('Pantalla para visuales, video o transmisiones', R(266, 18, 60, 8), 'acc');
      if (n.luces) add('Luz cálida de ambiente', C(210, 22, 5) + C(24, 190, 5) + C(24, 256, 5) + C(210, 298, 5) + C(300, 298, 5));
      deco([[120, 172], [182, 212], [240, 162], [112, 250], [250, 250], [186, 124]].map(([x, y]) => hatchC(x, y, 12)).join('') + '<rect x="340" y="44" width="40" height="216" rx="3" fill="#e0d7c4" stroke="#17150f" stroke-width="1.4"/>' + T(346, 156, 'BARRA', 'tag'));
      if (n.streaming) add('Cámara para transmitir en vivo o grabar la presentación', R(168, 86, 16, 11, 2) + '<path class="shape" d="M168 91.5l-8 -5v10z"/>');
      if (n.sonido || n.luces || n.video) add('Técnico pendiente de que todo funcione durante el evento', R(262, 270, 60, 24, 3) + T(272, 286, 'MEZCLA'), 'fill');
    } else {
      const W = [120, 150, 180, 220, 240][sz], sx = 210 - W / 2, sy = 30, sh = mode === 'festival' ? 78 : 58;
      const hasStage = n.tarima || n.live;
      const boothOnFloor = n.dj && !hasStage;
      const L = hasStage ? sx : boothOnFloor ? 168 : 192, Rr = hasStage ? sx + W : boothOnFloor ? 252 : 228;
      title = mode === 'festival' ? 'Escenario y sonido para un público grande'
        : ev === 'empresa' ? 'Que el mensaje se vea y se escuche hasta la última fila'
        : ev === 'boda' ? 'Ceremonia, cena y pista en un solo montaje'
        : ev === 'fiesta' ? 'Una fiesta que suena y se ve como la imaginas' : 'Un montaje a la medida de tu evento';
      if (n.luces && hasStage) add('Luces de escenario montadas en estructura', `<line x1="${sx}" y1="19" x2="${sx + W}" y2="19" stroke="#17150f" stroke-width="1.5"/>` + [0.08, 0.29, 0.5, 0.71, 0.92].map((k) => C(Math.round(sx + W * k), 19, 5)).join(''));
      if (hasStage) add(n.tarima ? 'Tarima para el show' + (ev === 'empresa' ? ' y los presentadores' : '') : 'Zona de escenario para los músicos', R(sx, sy, W, sh, 3) + T(sx + 1, sy + sh + 11, n.tarima ? 'TARIMA' : 'ESCENARIO', 'tag'), 'fill');
      if (n.video) {
        if (hasStage) add('Pantalla LED al fondo del escenario para video, logos o presentaciones', R(sx + 18, sy + 4, W - 36, 7), 'acc');
        else add('Pantalla para video, fotos o presentaciones', R(30, 36, 64, 9) + T(36, 58, 'PANTALLA', 'tag'), 'acc');
      }
      if (n.backline) add('Backline: batería, teclado y amplificadores para los músicos', C(210, sy + 24, 10) + R(sx + 14, sy + 16, 20, 14) + R(sx + W - 34, sy + 16, 20, 14));
      if (n.live) add('Artista o banda en vivo' + (n.sug.live ? sugTxt : ', elegidos para tu público'), C(186, sy + sh - 14, 6) + C(210, sy + sh - 14, 6) + C(234, sy + sh - 14, 6), 'acc');
      if (n.dj) {
        const dtxt = 'Cabina de DJ' + (n.sug.dj ? ': te recomendamos un DJ para este tipo de evento' : ' con música para cada momento');
        if (!hasStage) add(dtxt, R(168, 34, 84, 30, 3) + T(210, 53, 'CABINA DJ', '', 'middle'), 'acc');
        else if (n.live) add(dtxt, R(sx + W - 50, sy + sh + 6, 50, 18, 3) + T(sx + W - 25, sy + sh + 19, 'DJ', '', 'middle'), 'acc');
        else add(dtxt, R(176, sy + sh - 30, 68, 22, 3) + T(210, sy + sh - 15, 'CABINA DJ', '', 'middle'), 'acc');
      }
      if (n.sonido && !n.live && !boothOnFloor) {
        const ax = n.dj ? sx + 12 : 200, ay = hasStage ? sy + sh - 18 : 44;
        add('Micrófonos para discursos y presentaciones', R(ax, ay, 20, 12, 2) + C(ax + 10, ay + 6, 2.5));
      }
      if (n.sonido) {
        if (sz >= 3) add('Sistema de sonido principal con bajos, para que se escuche bien hasta el fondo', R(L - 36, sy, 24, 50) + R(Rr + 12, sy, 24, 50) + R(L - 38, sy + 56, 28, 16) + R(Rr + 10, sy + 56, 28, 16), 'acc');
        else add('Sonido a los dos lados, del tamaño justo para tu espacio', R(L - 34, sy + 8, 22, 22) + R(Rr + 12, sy + 8, 22, 22));
        if (n.dj && sz >= 1 && sz < 3) add('Bajos para que la pista se sienta', R(L - 36, sy + 36, 26, 12), 'fill');
        if (sz >= 3 && (outdoor || sz === 4)) add('Torres de refuerzo para que el sonido llegue al fondo', R(60, 186, 18, 18) + R(342, 186, 18, 18));
      }
      let fohX, fohY;
      if (mode === 'social') {
        const r = [38, 48, 56][Math.min(sz, 2)];
        deco(`<circle class="area" cx="210" cy="170" r="${r}"/>` + T(210, 173, 'PISTA', 'tag', 'middle'));
        const tables = [[80, 230], [340, 230], [120, 256], [300, 256], [72, 150], [338, 150], [94, 194], [326, 194]].slice(0, [4, 6, 8][Math.min(sz, 2)]);
        deco(tables.map(([x, y]) => hatchC(x, y, 13)).join('') + T(58, 282, 'MESAS', 'tag'));
        if (n.luces) add(outdoor ? 'Luces de ambiente alrededor de la pista' : 'Luces de ambiente sobre muros y estructura', [[30, 80], [30, 190], [30, 262], [390, 80], [390, 190], [390, 250]].map(([x, y]) => C(x, y, 6)).join(''));
        if (ev === 'boda') {
          const mesa = '<rect class="shape" x="170" y="264" width="80" height="16" rx="2"/>';
          if (n.sonido) add('Micrófono inalámbrico para votos, brindis y discursos', mesa + C(210, 254, 5)); else deco(mesa.replace('class="shape"', 'fill="#fbf8f1" stroke="#17150f" stroke-width="1.4"'));
          deco(T(210, 294, 'MESA PRINCIPAL', 'tag', 'middle'));
        }
        fohX = 338; fohY = 270;
        if (n.sonido || n.luces || n.video) {
          add('Técnico operando el montaje durante todo el evento', R(fohX, fohY, 56, 24, 3) + T(fohX + 28, fohY + 16, 'MEZCLA', '', 'middle'), 'fill');
          deco(`<path class="cable" d="M366 ${fohY} V112 H${Math.min(Rr + 40, 366)}"/>`);
        }
        if (n.streaming) add('Cámaras para transmitir en vivo o grabar el evento', R(290, 280, 16, 11, 2) + '<path class="shape" d="M290 285.5l-8 -5v10z"/>');
      } else {
        const fest = mode === 'festival';
        deco(fest ? `<rect class="hatch" x="40" y="140" width="340" height="104" fill="url(#${pid})"/>` : `<rect class="hatch" x="70" y="122" width="280" height="118" fill="url(#${pid})"/>`);
        const paxLabel = (`<rect x="${210 - pax.length * 3.4 - 8}" y="${fest ? 182 : 171}" width="${pax.length * 6.8 + 16}" height="18" rx="3" fill="#fbf8f1"/>` + T(210, fest ? 195 : 184, pax, 'tag', 'middle'));
        if (n.luces && !hasStage) add('Iluminación de ambiente para el espacio', C(30, 100, 6) + C(30, 226, 6) + C(390, 100, 6) + C(390, 226, 6));
        fohX = fest ? 174 : 178; fohY = 258;
        if (n.sonido || n.luces || n.video) {
          add((sz >= 3 ? 'Consola de control frente al escenario, con técnicos de sonido' : 'Punto de control con técnico durante todo el evento') + (n.video ? ' y video' : ''), R(fohX, fohY, fest ? 72 : 64, fest ? 38 : 30, 3) + T(210, fohY + (fest ? 23 : 19), 'CONTROL', '', 'middle'), 'fill');
          deco(`<path class="cable" d="M210 ${fohY} V${sy + sh + (n.dj && n.live ? 26 : 4)}"/>`);
        }
        deco(paxLabel);
        if (n.streaming) add('Cámaras para transmitir en vivo o grabar el evento', R(136, 266, 16, 11, 2) + '<path class="shape" d="M152 271.5l8 -5v10z"/>');
      }
    }
    const metaParts = [val('evento'), val('invitados') && val('invitados') + ' personas', val('espacio') && key('espacio') !== 'nose' && val('espacio'), lugar].filter(Boolean);
    const svg = `<svg viewBox="0 0 420 320" role="img" aria-label="Plano de montaje sugerido, vista superior. ${esc(title)}. ${items.length} elementos, descritos en la lista."><defs><pattern id="${pid}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#17150f" stroke-opacity=".18" stroke-width="2"/></pattern></defs>${g.join('')}</svg>`;
    return { svg, items, title, meta: metaParts.join(' · '), n, pkg: pkgId(n) };
  };

  let planSig = '';
  const renderPlan = () => {
    const p = buildPlan('cz-hatch');
    const sig = p.svg;
    if (sig !== planSig) {
      planSig = sig;
      out('svg').innerHTML = p.svg;
      out('list').innerHTML = p.items.length ? p.items.map((t, i) => `<li data-i="${i + 1}"><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(t)}</span></li>`).join('') : '<li class="is-empty"><span>Prende algún elemento arriba para armar tu montaje.</span></li>';
      out('meta').textContent = p.meta; out('title').textContent = p.title;
      const [name, desc] = PKG[p.pkg];
      out('pkg-name').textContent = name; out('pkg-desc').textContent = desc; out('pkg-link').href = `${BASE}paquetes/#${p.pkg}`;
      out('mini').innerHTML = buildPlan('cz-hatch-mini').svg;
    }
    $$('.cz-tg').forEach((b) => {
      const [nm, k] = b.dataset.tg.split(':');
      const on = nm === 'integral' ? p.n.integral : keys(nm).includes(k);
      b.setAttribute('aria-pressed', on);
      b.disabled = nm === 'tecnica' && p.n.integral;
    });
    return p;
  };
  const plano = $('#cz-plano'), tip = $('.cz-plano-tip', plano);
  const hot = (i, on) => {
    $$(`[data-i="${i}"]`, plano).forEach((el) => el.classList.toggle('is-hot', on));
    const li = $(`ol [data-i="${i}"] span`, plano);
    if (on && li) { tip.textContent = li.textContent; tip.classList.add('is-on'); } else tip.classList.remove('is-on');
  };
  plano.addEventListener('pointerover', (e) => { const el = e.target.closest('[data-i]'); if (el) hot(el.dataset.i, true); });
  plano.addEventListener('pointerout', (e) => { const el = e.target.closest('[data-i]'); if (el) hot(el.dataset.i, false); });

  /* ---------- resumen en vivo ---------- */
  const fmtDate = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if (!m) return v; const d = new Date(+m[1], +m[2] - 1, +m[3]); const s = d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1); };
  const fechaTxt = () => (val('fecha') && !val('fecha_nd') ? fmtDate(val('fecha')) : val('fecha_nd') ? 'Por definir' : '');
  const lugarTxt = () => { const l = val('lugar'), d = val('lugar_detalle'); if (!l) return d; return key('lugar') === 'otro' ? (d || 'Otro lugar') : l + (d ? ` (${d})` : ''); };
  const tecnicaTxt = () => (val('integral') ? 'Producción completa (que La Kasa defina lo necesario)' : vals('tecnica').join(', '));
  const musicaTxt = () => vals('musica').join(', ');
  const rows = () => {
    if (flowName() === 'artista') return [['Perfil', 'Artista', 'quien'], ['Nombre artístico', val('a_nombre'), 'artista'], ['Formato', val('a_formato'), 'artista'], ['Géneros', val('a_generos'), 'artista'], ['Ciudad', val('a_ciudad'), 'artista']];
    const perfil = { persona: 'Evento personal', empresa: 'Empresa o agencia', planner: 'Planner, venue u hotel' }[key('quien')] || '';
    const idx = flow().indexOf('montaje');
    return [['Perfil', perfil, 'quien'], ['Evento', val('evento'), 'evento'], ['Fecha', fechaTxt(), 'detalles'], ['Lugar', lugarTxt(), 'detalles'], ['Personas', val('invitados'), 'detalles'], ['Espacio', val('espacio'), 'detalles'], ['Horario', val('horario'), 'detalles'],
      ['Música', [musicaTxt(), vals('formatos').join(', '), vals('generos').join(', ')].filter(Boolean).join(' · '), 'necesidades'], ['Técnica', val('integral') ? 'Producción completa' : vals('tecnica').map((v) => v.replace(/ \(.*\)/, '')).join(', '), 'necesidades'],
      ['Paquete sugerido', state.max >= idx && needs().any ? PKG[pkgId(needs())][0] : '', 'montaje']];
  };
  let liveT;
  const renderSummary = () => {
    const rs = rows().filter((r) => r[1]);
    out('side-h').textContent = flowName() === 'artista' ? 'Tu perfil hasta ahora' : 'Tu evento hasta ahora';
    out('brief').innerHTML = rs.map(([l, v, s]) => `<div><dt>${l}</dt><dd>${esc(v)}</dd>${state.step !== 'listo' && s !== state.step ? `<button type="button" data-go="${s}" aria-label="Cambiar ${l.toLowerCase()}">Cambiar</button>` : ''}</div>`).join('');
    out('brief-empty').hidden = rs.length > 0;
    const showMini = flowName() === 'evento' && state.step !== 'montaje' && state.step !== 'quien' && !!key('evento');
    out('mini').hidden = !showMini;
    const line = rs.slice(1, 5).map((r) => r[1]).join(' · ') || (rs[0] ? rs[0][1] : 'Aún sin respuestas');
    out('sum-line').textContent = line;
    clearTimeout(liveT);
    liveT = setTimeout(() => { const lv = $('#cz-live'); const txt = rs.length ? 'Resumen actualizado: ' + rs.map((r) => `${r[0]}: ${r[1]}`).join('. ') : ''; if (lv.textContent !== txt) lv.textContent = txt; }, 900);
  };

  /* ---------- validación ---------- */
  const setErr = (box, msg, id) => {
    if (!box) return;
    let p = box.querySelector(':scope > .cz-error');
    if (!msg) { if (p) p.remove(); box.classList.remove('has-error'); $$('[aria-invalid]', box).forEach((e) => { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); }); return; }
    if (!p) { p = document.createElement('p'); p.className = 'cz-error'; p.id = 'cz-err-' + id; box.appendChild(p); }
    p.textContent = msg; box.classList.add('has-error');
  };
  const fieldErr = (el, msg) => { const box = el.closest('.cz-field, .cz-check'); setErr(box, msg, el.name); if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'cz-err-' + el.name); } };
  const phoneOk = (v) => v.replace(/\D/g, '').length >= 7;
  const checkField = (el) => {
    const v = el.value.trim();
    if (el.type === 'checkbox') return el.required && !el.checked ? 'Marca esta casilla para continuar.' : '';
    if (el.required && !v) return el.tagName === 'SELECT' ? 'Elige una opción.' : 'Completa este campo.';
    if (el.type === 'tel' && v && !phoneOk(v)) return 'Escribe un número de WhatsApp válido, por ejemplo 300 123 4567.';
    if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    return '';
  };
  const validate = (s, show = true) => {
    const el = stepEl(s); const bad = [];
    const group = (n, msg) => { const box = $(`[data-group="${n}"]`, el); const ok = !!val(n); if (show) setErr(box, ok ? '' : msg, n); if (!ok) bad.push(named(n)[0]); };
    if (s === 'quien') group('quien', 'Elige una opción para continuar.');
    if (s === 'evento') group('evento', 'Elige una opción para continuar.');
    if (s === 'detalles') {
      group('lugar', 'Elige dónde será. Si no aparece, usa "Otro".');
      const det = named('lugar_detalle')[0]; const need = key('lugar') === 'otro' && !det.value.trim();
      if (show) fieldErr(det, need ? 'Cuéntanos en qué municipio o lugar será.' : ''); if (need) bad.push(det);
      group('invitados', 'Elige un rango aproximado de personas.');
    }
    if (s === 'necesidades') {
      const ok = needs().any; const p = $('#cz-err-necesidades');
      if (show) { p.hidden = ok; p.textContent = ok ? '' : 'Marca al menos una opción. Si no sabes cuál, elige "Producción completa".'; }
      if (!ok) bad.push(named('musica')[0]);
    }
    if (s === 'contacto' || s === 'artista') {
      $$('input, select, textarea', el).filter((f) => f.name && f.name !== '_hp').forEach((f) => { const m = checkField(f); if (show) fieldErr(f, m); if (m) bad.push(f); });
    }
    return bad;
  };

  /* ---------- navegación ---------- */
  const status = $('#cz-status'), btnNext = $('#cz-next'), btnBack = $('#cz-back');
  const renderChrome = () => {
    const f = flow(), i = f.indexOf(state.step), done = state.step === 'listo';
    const total = f.length, n = done ? total : i + 1;
    $('#cz-count').innerHTML = done ? '<b>Enviado</b><span>Gracias por contarnos</span>' : `<b>Paso ${n} de ${total}</b><span>${NAMES[state.step]}</span>`;
    const bar = $('.cz-progress'); bar.setAttribute('aria-valuemax', total); bar.setAttribute('aria-valuenow', n); bar.firstElementChild.style.transform = `scaleX(${n / total})`;
    btnBack.hidden = i <= 0 || done;
    $('#cz-bar').hidden = done;
    $('#cz-reset').hidden = done || (i <= 0 && !val('quien'));
    btnNext.firstElementChild.textContent = i === total - 1 ? 'Enviar por WhatsApp' : state.step === 'montaje' ? 'Se ve bien, continuar' : 'Continuar';
    root.dataset.step = state.step; root.dataset.flow = flowName();
    out('empresa-label').textContent = key('quien') === 'planner' ? 'Empresa, venue u hotel' : 'Empresa';
    $('#cz-musica-mas').hidden = keys('musica').length === 0;
    const integral = !!val('integral');
    named('tecnica').forEach((e) => { e.disabled = integral; });
    $('#cz-tecnica-opts').classList.toggle('is-off', integral);
  };
  const go = (s, opts = {}) => {
    const { focus = true, dir = 1, silent = false } = opts;
    $$('.cz-step').forEach((el) => el.classList.toggle('is-active', el.dataset.step === s));
    state.step = s; status.textContent = '';
    const i = flow().indexOf(s); if (i > state.max) state.max = i;
    root.dataset.dir = dir < 0 ? 'back' : 'next';
    renderChrome(); if (flowName() === 'evento') renderPlan(); renderSummary(); save();
    if (!silent) track('cotizador_step', { step: s, step_name: NAMES[s], step_number: i + 1, flow: flowName() });
    if (focus) {
      const h = $('.cz-h', stepEl(s)); if (h) h.focus({ preventScroll: true });
      const r = root.getBoundingClientRect();
      if (r.top < 70 || r.top > innerHeight * 0.55) window.scrollTo({ top: scrollY + r.top - 96, behavior: reduce ? 'auto' : 'smooth' });
    }
  };
  const next = () => {
    const bad = validate(state.step);
    if (bad.length) { status.textContent = bad.length === 1 ? 'Falta un dato para continuar.' : `Faltan ${bad.length} datos para continuar.`; bad[0].focus(); return; }
    const f = flow(), i = f.indexOf(state.step);
    if (i === f.length - 1) return send();
    go(f[i + 1]);
  };
  const back = () => { const f = flow(), i = f.indexOf(state.step); if (i > 0) go(f[i - 1], { dir: -1 }); };
  btnNext.addEventListener('click', next);
  btnBack.addEventListener('click', back);
  form.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input:not([type="checkbox"]):not([type="radio"])')) { e.preventDefault(); next(); } });

  /* ---------- cambios en el formulario ---------- */
  let auto;
  form.addEventListener('change', (e) => {
    const t = e.target; if (!t.name) return;
    if (t.name === 'musica' && t.checked) {
      const k = t.dataset.k;
      if (k === 'rec') { setCheck('musica', 'live', false); setCheck('musica', 'dj', false); } else setCheck('musica', 'rec', false);
      if (!val('integral')) { setCheck('tecnica', 'sonido', true); if (k === 'dj') setCheck('tecnica', 'luces', true); if (k === 'live') setCheck('tecnica', 'backline', true); }
    }
    if (t.name === 'fecha_nd' && t.checked) named('fecha')[0].value = '';
    if (t.name === 'fecha' && t.value) named('fecha_nd')[0].checked = false;
    if (t.name === 'lugar') { const lab = $('#cz-lugar-detalle-l'); lab.innerHTML = key('lugar') === 'otro' ? '¿En qué municipio o lugar?' : 'Nombre del lugar o zona <span class="cz-optional">(opcional)</span>'; }
    // quitar errores ya resueltos
    if (t.closest('.has-error') || status.textContent || !$('#cz-err-necesidades').hidden) { const left = validate(state.step).length; if (!left) status.textContent = ''; }
    renderChrome(); if (flowName() === 'evento') renderPlan(); renderSummary(); save();
  });
  form.addEventListener('input', (e) => {
    const t = e.target; if (t.getAttribute('aria-invalid')) fieldErr(t, checkField(t));
    if (/^(text|tel|email|textarea|date)$/.test(t.type) || t.tagName === 'TEXTAREA') { renderSummary(); save(); }
  });
  // un clic en las tarjetas de los dos primeros pasos avanza solo (con teclado se usa Continuar)
  form.addEventListener('click', (e) => {
    const lab = e.target.closest('.cz-opt'); if (!lab || e.target.tagName === 'INPUT' || !e.detail) return;
    const step = lab.closest('.cz-step').dataset.step; if (step !== 'quien' && step !== 'evento') return;
    clearTimeout(auto); auto = setTimeout(() => { if (state.step === step && val(step)) next(); }, reduce ? 0 : 260);
  });
  $$('.cz-tg').forEach((b) => b.addEventListener('click', () => {
    const [nm, k] = b.dataset.tg.split(':'); const el = named(nm).find((x) => (x.dataset.k || x.value) === k); if (!el || el.disabled) return;
    el.checked = !el.checked; el.dispatchEvent(new Event('change', { bubbles: true }));
    track('cotizador_toggle', { item: k, on: el.checked });
  }));
  out('brief').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; closeSheet(); go(b.dataset.go, { dir: -1 }); });

  /* ---------- hoja de resumen en móvil ---------- */
  const side = $('#cz-side'), sumToggle = $('#cz-sum-toggle'), sheet = $('#cz-sheet'), brief = $('.cz-brief');
  const openSheet = () => { if (!sheet.showModal || sheet.open) return; sheet.appendChild(brief); sheet.showModal(); sumToggle.setAttribute('aria-expanded', 'true'); };
  const dock = () => { if (brief.parentElement !== side) side.insertBefore(brief, side.firstChild); sumToggle.setAttribute('aria-expanded', 'false'); };
  function closeSheet() { if (sheet.open) sheet.close(); dock(); }
  sheet.addEventListener('close', dock); // también cubre el cierre con Escape
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  sumToggle.addEventListener('click', () => (sheet.open ? closeSheet() : openSheet()));
  $('#cz-side-close').addEventListener('click', closeSheet);
  matchMedia('(min-width: 960px)').addEventListener('change', closeSheet);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => html.classList.toggle('cz-inview', e.isIntersecting)), { rootMargin: '-25% 0px -25% 0px' }).observe(root);

  /* ---------- mensaje y envío ---------- */
  const sec = (title, lines) => { const l = lines.filter((x) => x && x[1]).map(([k, v]) => `${k}: ${v}`); return l.length ? `*${title}*\n${l.join('\n')}` : ''; };
  const buildMessage = () => {
    if (flowName() === 'artista') {
      return ['Hola, soy artista y quiero ser parte de La Kasa Crea.',
        sec('MI PROYECTO', [['Nombre artístico', val('a_nombre')], ['Formato', val('a_formato')], ['Géneros', val('a_generos')], ['Ciudad', val('a_ciudad')], ['Links', val('a_links')], ['Sobre el proyecto', val('a_desc')]]),
        sec('CONTACTO', [['Persona de contacto', val('a_contacto')], ['WhatsApp', val('a_whatsapp')], ['Autoriza tratamiento de datos', val('a_consentimiento')]])].filter(Boolean).join('\n\n');
    }
    const p = buildPlan('x');
    const montaje = needs().any ? `*MONTAJE SUGERIDO EN LA WEB*\nPaquete de partida: ${PKG[p.pkg][0]}${p.items.length ? '\n' + p.items.map((t) => '• ' + t).join('\n') : ''}` : '';
    return ['Hola, quiero cotizar un evento con La Kasa Crea.',
      sec('QUIÉN SOY', [['Perfil', val('quien')], ['Nombre', val('nombre')], ['Empresa', val('empresa')], ['WhatsApp', val('whatsapp')], ['Correo', val('correo')]]),
      sec('EL EVENTO', [['Tipo de evento', val('evento')], ['Fecha', fechaTxt() || 'Por definir'], ['Lugar', lugarTxt()], ['Personas', val('invitados')], ['Tipo de espacio', val('espacio')], ['Horario', val('horario')]]),
      sec('LO QUE NECESITO', [['Música', musicaTxt()], ['Formatos', vals('formatos').join(', ')], ['Géneros', vals('generos').join(', ')], ['Producción técnica', tecnicaTxt()]]),
      montaje,
      sec('ADICIONAL', [['Presupuesto estimado', val('presupuesto')], ['Comentarios', val('comentarios')], ['Cómo nos conoció', val('origen')], ['Autoriza tratamiento de datos', val('consentimiento')]]),
    ].filter(Boolean).join('\n\n');
  };
  const fallbackCode = () => (flowName() === 'artista' ? 'WR-WEB-ARTISTA' : root.dataset.code || 'WR-WEB-COTIZA');
  const postLead = (text) => {
    const ep = root.dataset.endpoint; if (!ep || named('_hp')[0].value) return;
    const art = flowName() === 'artista';
    const fd = new FormData();
    const set = (k, v) => fd.set(k, v || '');
    set('codigo', codeFor(fallbackCode())); set('pagina', location.pathname);
    set('nombre', art ? [val('a_nombre'), val('a_contacto')].filter(Boolean).join(' / ') : [val('nombre'), val('empresa')].filter(Boolean).join(' / '));
    set('telefono', art ? val('a_whatsapp') : val('whatsapp')); set('correo', val('correo'));
    set('tipo', art ? 'Artista: ' + val('a_formato') : val('evento'));
    set('fecha', art ? val('a_ciudad') : [fechaTxt() || 'Por definir', lugarTxt()].filter(Boolean).join(', '));
    set('asistentes', val('invitados'));
    set('servicio', art ? val('a_generos') : [musicaTxt(), tecnicaTxt()].filter(Boolean).join(' + '));
    set('presupuesto', val('presupuesto')); set('descripcion', text); set('origen', val('origen'));
    set('perfil', val('quien')); set('paquete', art ? '' : PKG[pkgId(needs())][0]);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((k) => set(k, sget(k)));
    try { fetch(ep, { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(() => {}); } catch {}
  };
  const renderDone = (opened) => {
    const art = flowName() === 'artista';
    const name = (art ? val('a_nombre') : val('nombre')).split(' ')[0];
    out('done-name').textContent = name || 'ya casi';
    out('done-sub').textContent = opened ? 'Abrimos WhatsApp con tu resumen. Solo falta que oprimas enviar en el chat.' : 'Tu resumen está listo. Toca el botón para abrir WhatsApp y enviarlo.';
    out('done-wa').href = waUrl(state.text, fallbackCode());
    out('done-wa').firstElementChild.textContent = opened ? 'Abrir WhatsApp de nuevo' : 'Abrir WhatsApp';
    out('next-2t').textContent = art ? 'Revisamos tu perfil' : 'Revisamos tu fecha y tu lugar';
    out('next-2d').textContent = art ? 'Escuchamos tu música y miramos en qué tipo de eventos encaja.' : 'Confirmamos disponibilidad de artistas y equipos para ese día.';
    out('next-3t').textContent = art ? 'Te escribimos cuando haya un evento para ti' : 'Te respondemos con una propuesta';
    out('next-3d').textContent = art ? 'Por el mismo chat de WhatsApp, con las condiciones del evento.' : 'Ajustada a tu evento, por el mismo chat de WhatsApp.';
    $('#cz-again').textContent = art ? 'Enviar otro perfil' : 'Empezar otra cotización';
  };
  function send() {
    const text = buildMessage(); state.text = text; state.sent = true;
    const url = waUrl(text, fallbackCode());
    const art = flowName() === 'artista';
    track('cotizador_complete', { flow: flowName(), perfil: key('quien'), tipo_evento: art ? '' : key('evento'), paquete: art ? '' : pkgId(needs()), codigo: codeFor(fallbackCode()) });
    postLead(text);
    let w = null;
    if (!named('_hp')[0].value) { track('whatsapp_click', { cta: 'cotizador-enviar', page: location.pathname }); try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch {} }
    renderDone(!!w);
    go('listo', { silent: true });
  }
  $('#cz-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget; const txt = state.text + `\n\n[${codeFor(fallbackCode())}]`;
    try { await navigator.clipboard.writeText(txt); b.textContent = 'Resumen copiado'; } catch { b.textContent = 'No se pudo copiar'; }
    setTimeout(() => { b.textContent = 'Copiar mi resumen'; }, 2600);
  });
  const resetAll = () => {
    form.reset(); state.sent = false; state.text = ''; state.max = 0; planSig = '';
    $$('.cz-error:not(.cz-error--step)').forEach((p) => p.remove()); $$('.has-error').forEach((b) => b.classList.remove('has-error')); $$('[aria-invalid]').forEach((b) => b.removeAttribute('aria-invalid'));
    $('#cz-err-necesidades').hidden = true;
    go('quien', { dir: -1 });
  };
  $('#cz-edit').addEventListener('click', () => { state.sent = false; go(flow()[flow().length - 1], { dir: -1 }); });
  $('#cz-again').addEventListener('click', resetAll);
  $('#cz-reset').addEventListener('click', resetAll);

  /* ---------- inicio: sesión guardada + enlaces directos (?para= / ?evento=) ---------- */
  const fecha = named('fecha')[0]; const now = new Date();
  fecha.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  restore();
  const para = (qs.get('para') || '').toLowerCase(), evq = (qs.get('evento') || '').toLowerCase();
  const paraMap = { artista: 'artista', artistas: 'artista', planner: 'planner', venue: 'planner', hotel: 'planner', aliado: 'planner', empresa: 'empresa', agencia: 'empresa', persona: 'persona', evento: 'persona' };
  const evMap = { boda: 'boda', bodas: 'boda', fiesta: 'fiesta', privado: 'fiesta', empresa: 'empresa', corporativo: 'empresa', festival: 'festival', concierto: 'festival', venue: 'venue', hotel: 'venue', otro: 'otro' };
  let start = state.step;
  if (paraMap[para] || evMap[evq]) {
    if (state.sent) { form.reset(); state.max = 0; state.text = ''; } // una cotización ya enviada no se mezcla con una nueva
    state.sent = false;
    if (paraMap[para]) named('quien').forEach((e) => { e.checked = e.dataset.k === paraMap[para]; });
    if (evMap[evq]) named('evento').forEach((e) => { e.checked = e.dataset.k === evMap[evq]; });
    start = !val('quien') ? 'quien' : flowName() === 'artista' ? 'artista' : !val('evento') ? 'evento' : evMap[evq] ? 'detalles' : 'evento';
    state.max = Math.max(state.max, flow().indexOf(start));
  }
  if (state.sent && state.text) { renderDone(true); start = 'listo'; }
  else if (start === 'listo' || (!flow().includes(start))) start = 'quien';
  if (key('lugar') === 'otro') $('#cz-lugar-detalle-l').textContent = '¿En qué municipio o lugar?';
  out('help-wa').href = waUrl('Hola, quiero cotizar un evento con La Kasa Crea y prefiero que me asesoren directamente.', root.dataset.code || 'WR-WEB-COTIZA');
  root.classList.add('is-ready');
  go(start, { focus: false, silent: start === 'listo' });
})();
