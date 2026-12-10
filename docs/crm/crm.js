/* La Kasa Crea · CRM local
   Sin servidor: los datos viven en IndexedDB de este navegador (respaldo en localStorage).
   Este archivo no contiene datos de prospectos: la base se carga con "Importar". */
(() => {
'use strict';

// ============ Catálogos ============
const ETAPAS_P = ['Por contactar', 'Contactado', 'Respondió', 'Reunión / visita', 'Propuesta enviada', 'Aliado activo', 'No interesado'];
const ETAPAS_O = ['Lead nuevo', 'Calificado', 'Cotizado', 'Negociación', 'Ganado', 'Perdido'];
const CERRADAS_O = ['Ganado', 'Perdido'];
const COL_P = [['#e0d7c4', '#17150f'], ['#f2e52b', '#17150f'], ['#dde24f', '#17150f'], ['#c8d400', '#17150f'], ['#7e5b23', '#fbf8f1'], ['#17150f', '#c8d400'], ['transparent', '#6f695c']];
const COL_O = [['#e0d7c4', '#17150f'], ['#f2e52b', '#17150f'], ['#dde24f', '#17150f'], ['#c8d400', '#17150f'], ['#17150f', '#c8d400'], ['transparent', '#6f695c']];
const TIPOS = { venue: 'Venue', wedding_planner: 'Wedding planner', fotografo: 'Fotógrafo', hotel: 'Hotel', agencia_btl: 'Agencia BTL', productora: 'Productora', corporativo: 'Corporativo', otro: 'Otro' };
const TIPO_ALIAS = { planner: 'wedding_planner', weddingplanner: 'wedding_planner', fotografa: 'fotografo', fotografia: 'fotografo', foto: 'fotografo', hacienda: 'venue', salon: 'venue', finca: 'venue', agencia: 'agencia_btl', btl: 'agencia_btl', empresa: 'corporativo' };
const TIPO_PREFIX = { venue: 'VEN', wedding_planner: 'WP', fotografo: 'FOT', hotel: 'HOT', agencia_btl: 'BTL', productora: 'PROD', corporativo: 'CORP', otro: 'ALI' };
const ID_PREFIX = { venue: 'ven', wedding_planner: 'wp', fotografo: 'fot', hotel: 'hot', agencia_btl: 'btl', productora: 'prod', corporativo: 'corp', otro: 'ali' };
const SEGMENTOS = ['Bodas', 'Corporativo', 'Venues', 'Aliados'];
const SEG_BY_TIPO = { venue: 'Venues', hotel: 'Venues', wedding_planner: 'Bodas', fotografo: 'Bodas', agencia_btl: 'Corporativo', productora: 'Corporativo', corporativo: 'Corporativo', otro: 'Aliados' };
const PRIORIDADES = ['A', 'B', 'C'];
const CANALES = ['Visita', 'WhatsApp', 'Instagram DM', 'Email', 'LinkedIn', 'Llamada'];
const TIPOS_EVENTO = ['Boda', 'Corporativo', 'Fiesta privada', 'Festival', 'Venue', 'Otro'];
const SERVICIOS = ['Booking', 'Sonido', 'Iluminación', 'Producción integral', 'Alquiler', 'Sonido e iluminación', 'DJ', 'Banda en vivo'];
const PAQUETES = ['Kasa Técnica Esencial', 'DJ Experience', 'Live Experience', 'Producción Integral'];
const REGISTRA = ['We Rock', 'La Kasa'];
const ACT_TIPOS = { mensaje: 'Mensaje', llamada: 'Llamada', visita: 'Visita', reunion: 'Reunión', propuesta: 'Propuesta', nota: 'Nota' };
const CONTACT_TYPES = ['mensaje', 'llamada', 'visita', 'reunion', 'propuesta'];
const MUNICIPIOS = ['Bogotá', 'Cajicá', 'Chía', 'Cota', 'Guasca', 'La Calera', 'Sopó', 'Subachoque', 'Tabio', 'Tenjo', 'Tocancipá', 'Zipaquirá'];
const CODIGOS = [
  ['WR-WEB', 'Sitio web, botones generales'], ['WR-WEB-CONF', 'Configurador "Arma tu evento"'], ['WR-WEB-PKG', 'Botón "Cotizar este paquete"'],
  ['WR-WEB-ART', 'Ficha de artista'], ['WR-WEB-ALQ', 'Carrito de alquiler'], ['WR-WEB-FORM', 'Formulario de cotización'],
  ['WR-WEB-BODA', 'Página de bodas'], ['WR-WEB-CORP', 'Página corporativa'], ['WR-WEB-TEC', 'Página técnica'], ['WR-WEB-GUIA', 'Guía de precios'],
  ['WR-WEB-CONTACTO', 'Página de contacto'], ['WR-LI', 'LinkedIn'], ['WR-IG', 'Instagram'], ['WR-GBP', 'Google Business Profile'],
  ['WR-FB', 'Facebook'], ['WR-TT', 'TikTok'], ['WR-MAIL', 'Correo'], ['WR-SHOW', 'Showcase La Kasa x La Ventana']
];
const CODIGOS_PATRON = [['WR-VEN-…', 'Venue aliado'], ['WR-WP-…', 'Wedding planner aliada'], ['WR-FOT-…', 'Fotógrafo aliado'], ['WR-HOT-…', 'Hotel aliado'], ['WR-BTL-…', 'Agencia u operador'], ['WR-REF-…', 'Referido de un cliente']];
const REF_BASE = 'https://werockagencia.github.io/lakasacrea-web/?ref=';

const TPL_DEFAULT = [
  { id: 'B', titulo: 'B. Venue de la Sabana', cuando: 'WhatsApp o correo, luego visita', para: ['venue', 'hotel'],
    texto: 'Hola {nombre}, soy {firma} de La Kasa Crea, la productora detrás del festival La Kasa x La Ventana. Hacemos sonido, iluminación, pantallas y DJ o bandas para bodas y eventos en la Sabana.\n\nMe encantaría proponerles algo sencillo: vamos a {empresa}, hacemos sin costo una visita técnica (energía, acústica, puntos de montaje) y les dejamos una ficha de "qué funciona en este espacio" para que la compartan con sus clientes. Además les hacemos fotos y video del lugar iluminado.\n\nSi les gusta cómo trabajamos, nos incluyen como proveedor recomendado y les reconocemos un [X]% por cada evento que nos refieran y se pague. Cada referido queda registrado con su código {codigo}. ¿Les queda bien una visita el [día] o el [día]?' },
  { id: 'B2', titulo: 'B2. Wedding planner', cuando: 'Instagram o WhatsApp', para: ['wedding_planner'],
    texto: 'Hola {nombre}, ¡qué lindo el trabajo que vi de la boda en [lugar]! Soy {firma} de La Kasa Crea. Nos encargamos del sonido, la iluminación y la música (DJ y bandas en vivo) de principio a fin.\n\nSabemos que lo que más le importa a una planner es que el proveedor llegue a tiempo, respete el cronograma y no le dé dolores de cabeza. Por eso trabajamos con un coordinador técnico por evento que habla solo contigo.\n\nTe propongo un café o una visita a nuestra bodega para que veas los equipos. Si referimos juntos, te reconocemos un [X]% o te damos tarifa preferencial, como te funcione mejor; tus referidos quedan registrados con el código {codigo}. ¿Te parece la otra semana?' },
  { id: 'B3', titulo: 'B3. Fotógrafo de bodas', cuando: 'Instagram o WhatsApp · adaptada de B2', para: ['fotografo'],
    texto: 'Hola {nombre}, vimos tu trabajo en bodas y nos encantó cómo cuentas la fiesta. Soy {firma} de La Kasa Crea: hacemos sonido, iluminación y música en vivo para bodas en {municipio} y alrededores.\n\nUna buena luz en pista también te ayuda a ti: en cada boda que hagamos juntos te compartimos el plan de iluminación para que llegues con todo listo. Si nos recomiendas con tus parejas, te reconocemos un [X]% por cada evento que se pague, registrado con tu código {codigo}. ¿Te tomas un café con nosotros la otra semana?' },
  { id: 'A4', titulo: 'A4. Productor de agencia BTL', cuando: 'LinkedIn o correo', para: ['agencia_btl', 'productora'],
    texto: 'Hola {nombre}, soy {firma} de La Kasa Crea. Somos productores técnicos en Bogotá y Cundinamarca: sonido, luces, pantallas, tarimas, backline y booking de artistas. Trabajamos de la mano con agencias como equipo propio o marca blanca, con tarifa de agencia. ¿Te puedo mandar nuestro listado de equipos y tarifas para que nos tengas en el banco de proveedores?' },
  { id: 'A', titulo: 'A. LinkedIn, primer mensaje', cuando: '24 horas después de que acepte', para: ['corporativo'],
    texto: 'Gracias por conectar, {nombre}. Una pregunta corta: ¿en {empresa} ya tienen definido cómo van a hacer los eventos del primer semestre (kickoff, Día de la Mujer, día de la familia)?\n\nTe pregunto porque hacemos la parte técnica y artística completa: llegamos, montamos, operamos y nos vamos sin que tu equipo se preocupe por nada. Si te sirve, te paso una guía de una página con lo que se necesita según el número de personas. ¿Te la mando?' },
  { id: 'A2', titulo: 'A2. LinkedIn, seguimiento', cuando: 'Día 4 o 5', para: [],
    texto: '{nombre}, te dejo la guía por aquí {link}. Incluye rangos de precio para 50, 150 y 300 personas en Bogotá. Si tienen algo en el radar, con 15 minutos te armo una propuesta sin compromiso.' },
  { id: 'A3', titulo: 'A3. LinkedIn, despedida amable', cuando: 'Día 20, si no hubo respuesta', para: [],
    texto: 'No te escribo más por ahora para no llenarte el inbox. Si en algún momento necesitas sonido, luces o un DJ o banda para un evento de {empresa}, aquí estoy. ¡Éxitos con el semestre!' },
  { id: 'C', titulo: 'C. Invitación al showcase', cuando: 'Semanas 8 a 10', para: [],
    texto: '{nombre}, el [fecha] vamos a hacer el La Kasa x La Ventana Showcase: una tarde para planners, venues y productores con demo en vivo de sonido, luces y pantallas, un set de nuestros artistas y algo de comer y tomar. Son cupos limitados (40 personas). ¿Te reservo uno? Confírmame por aquí: [link de WhatsApp con WR-SHOW]' },
  { id: 'E', titulo: 'E. Reseña después del evento', cuando: '24 a 72 horas después', para: [],
    texto: '¡Hola {nombre}! Gracias otra vez por confiar en La Kasa Crea para [evento]. Esperamos que lo hayan disfrutado tanto como nosotros.\n\nNos ayudaría muchísimo que nos dejes una reseña corta en Google contando cómo te fue. Toma un minuto: [link de reseña]\n\nY si conoces a alguien que esté organizando un evento o una boda, con gusto lo atendemos. Que nos escriba diciendo que va de tu parte.' },
  { id: 'F', titulo: 'F. Reactivar un cliente pasado', cuando: 'Clientes y aliados de años anteriores', para: [],
    texto: 'Hola {nombre}, ¿cómo vas? Te escribe {firma} de La Kasa Crea. Hicimos juntos [evento] en [año] y nos quedó muy bonito. Estamos armando agenda para el primer semestre de 2027. Si en {empresa} o en tu círculo tienen algo en el radar (lanzamiento, fiesta, boda, día de la familia), te separo fecha y te mando una propuesta. ¿Tienes algo en mente?' }
];

const P_FIELDS = ['id', 'nombre', 'tipo', 'segmento', 'municipio', 'direccion', 'web', 'instagram', 'telefono', 'email', 'contacto_nombre', 'contacto_cargo', 'capacidad', 'descripcion', 'fuente_url', 'prioridad', 'canal_sugerido', 'codigo_ref', 'etapa', 'proxima_accion', 'proxima_fecha', 'notas'];
const O_FIELDS = ['id', 'titulo', 'cliente', 'prospecto_id', 'codigo_fuente', 'tipo_evento', 'fecha_evento', 'municipio', 'invitados', 'servicio', 'paquete', 'etapa', 'registrado_por', 'fecha_registro', 'notas', 'proxima_accion', 'proxima_fecha'];
const P_LABELS = { id: 'ID', nombre: 'Nombre', tipo: 'Tipo', segmento: 'Segmento', municipio: 'Municipio', direccion: 'Dirección', web: 'Web', instagram: 'Instagram', telefono: 'Teléfono', email: 'Email', contacto_nombre: 'Contacto', contacto_cargo: 'Cargo del contacto', capacidad: 'Capacidad', descripcion: 'Descripción', fuente_url: 'Fuente del dato', prioridad: 'Prioridad', canal_sugerido: 'Canal sugerido', codigo_ref: 'Código de referido', etapa: 'Etapa', proxima_accion: 'Próxima acción', proxima_fecha: 'Fecha próxima acción', notas: 'Notas' };
const CSV_ALIAS = {
  id: ['id', 'slug'], nombre: ['nombre', 'name', 'empresa', 'negocio', 'nombre_comercial', 'razon_social', 'organizacion'],
  tipo: ['tipo', 'categoria', 'type', 'category'], segmento: ['segmento', 'segment'], municipio: ['municipio', 'ciudad', 'city', 'ubicacion', 'localidad'],
  direccion: ['direccion', 'address', 'dir'], web: ['web', 'sitio', 'sitio_web', 'website', 'url', 'pagina', 'pagina_web'],
  instagram: ['instagram', 'ig', 'insta', 'usuario_instagram'], telefono: ['telefono', 'tel', 'celular', 'whatsapp', 'phone', 'movil', 'numero'],
  email: ['email', 'correo', 'mail', 'e_mail', 'correo_electronico'], contacto_nombre: ['contacto', 'contacto_nombre', 'persona', 'nombre_contacto', 'responsable'],
  contacto_cargo: ['cargo', 'contacto_cargo', 'rol'], capacidad: ['capacidad', 'aforo'], descripcion: ['descripcion', 'description', 'detalle', 'que_hacen'],
  fuente_url: ['fuente', 'fuente_url', 'source', 'origen'], prioridad: ['prioridad', 'priority'], canal_sugerido: ['canal', 'canal_sugerido'],
  codigo_ref: ['codigo', 'codigo_ref', 'code', 'ref', 'codigo_referido'], etapa: ['etapa', 'estado', 'stage', 'status'],
  proxima_accion: ['proxima_accion', 'siguiente_accion', 'next_action'], proxima_fecha: ['proxima_fecha', 'fecha_proxima', 'next_date', 'fecha_seguimiento'], notas: ['notas', 'nota', 'notes', 'comentarios', 'observaciones']
};

// ============ Utilidades ============
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const flat = (s) => norm(s).replace(/[^a-z0-9]/g, '');
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
const pad = (n) => String(n).padStart(2, '0');
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDay(new Date());
const parseDay = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (iso, n) => { const d = parseDay(iso); d.setDate(d.getDate() + n); return isoDay(d); };
const diffDays = (a, b) => Math.round((parseDay(a) - parseDay(b)) / 864e5);
const nowISO = () => new Date().toISOString();
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const validDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '').slice(0, 10)) && !isNaN(parseDay(s));
const fmtDay = (iso) => { if (!validDay(iso)) return iso || ''; const d = parseDay(iso); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
const fmtDayShort = (iso) => { if (!validDay(iso)) return iso || ''; const d = parseDay(iso); const y = d.getFullYear() !== new Date().getFullYear() ? ` ${d.getFullYear()}` : ''; return `${d.getDate()} ${MESES[d.getMonth()]}${y}`; };
const fmtDateTime = (iso) => { const d = new Date(iso); if (isNaN(d)) return ''; let h = d.getHours(); const ap = h < 12 ? 'a. m.' : 'p. m.'; h = h % 12 || 12; return `${fmtDay(isoDay(d))}, ${h}:${pad(d.getMinutes())} ${ap}`; };
const fmtMonth = (ym) => { const [y, m] = ym.split('-').map(Number); return `${MESES_L[m - 1]} ${y}`; };
const relDay = (iso) => {
  if (!validDay(iso)) return '';
  const n = diffDays(iso, today());
  if (n === 0) return 'Hoy'; if (n === 1) return 'Mañana'; if (n === -1) return 'Ayer';
  if (n < 0) return `Hace ${-n} días`; if (n < 7) return `En ${n} días`; return fmtDayShort(iso);
};
const relAgo = (iso) => {
  if (!iso) return 'nunca';
  const n = diffDays(today(), isoDay(new Date(iso)));
  if (n <= 0) return 'hoy'; if (n === 1) return 'ayer'; return `hace ${n} días`;
};
const group3 = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtCOP = (n) => { n = Math.round(Number(n) || 0); return (n < 0 ? '-$' : '$') + group3(Math.abs(n)); };
const fmtNum = (n) => group3(Math.round(Number(n) || 0));
const parseCOP = (v) => { if (typeof v === 'number') return Math.round(v); const d = String(v ?? '').split(',')[0].replace(/[^\d]/g, ''); return d ? Number(d) : 0; };
const toDay = (v) => {
  v = String(v ?? '').trim(); if (!v) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  const m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/); if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
  return '';
};
const sum = (arr, k) => arr.reduce((a, r) => a + (Number(r[k]) || 0), 0);
const plural = (n, s, p) => `${fmtNum(n)} ${n === 1 ? s : (p || s + 's')}`;
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } };
const matchEnum = (v, list) => { const f = flat(v); if (!f) return ''; return list.find((x) => flat(x) === f) || null; };
const matchTipo = (v) => {
  const f = flat(v); if (!f) return '';
  for (const [k, l] of Object.entries(TIPOS)) if (flat(k) === f || flat(l) === f) return k;
  for (const [a, k] of Object.entries(TIPO_ALIAS)) if (f.includes(a)) return k;
  return null;
};
const normCode = (c) => { c = String(c ?? '').trim().toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, ''); if (!c) return ''; return c.startsWith('WR-') ? c : `WR-${c.replace(/^WR/, '')}`; };
const refLink = (code) => REF_BASE + encodeURIComponent(String(code || '').replace(/^WR-/, ''));
const igUrl = (v) => { v = String(v || '').trim(); if (!v) return ''; if (/^https?:\/\//i.test(v)) return v; if (/instagram\.com/i.test(v)) return 'https://' + v.replace(/^\/+/, ''); return 'https://instagram.com/' + v.replace(/^@/, ''); };
const webUrl = (v) => { v = String(v || '').trim(); if (!v) return ''; return /^https?:\/\//i.test(v) ? v : 'https://' + v; };
const waNumber = (tel) => {
  let d = String(tel || '').replace(/[^\d+]/g, ''); const intl = d.startsWith('+'); d = d.replace(/\+/g, '');
  if (!d) return ''; if (intl) return d; if (d.length === 10 && d[0] === '3') return '57' + d; if (d.startsWith('57') && d.length === 12) return d;
  if (d.length === 7 || d.length === 10) return '57' + d; return d;
};
const waUrl = (tel, text) => { const n = waNumber(tel); if (!n) return ''; return `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}`; };
const stageStyle = (kind, etapa) => { const list = kind === 'p' ? ETAPAS_P : ETAPAS_O; const cols = kind === 'p' ? COL_P : COL_O; const c = cols[Math.max(0, list.indexOf(etapa))]; return `--bg:${c[0]};--fg:${c[1]}`; };
const stagePill = (kind, etapa) => `<span class="stage${etapa === 'No interesado' || etapa === 'Perdido' ? ' stage--off' : ''}" style="${stageStyle(kind, etapa)}">${esc(etapa)}</span>`;
const prioPill = (p) => `<span class="prio prio-${esc(p)}" title="Prioridad ${esc(p)}">${esc(p)}</span>`;
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

// ============ Estado ============
const LS_DATA = 'lakasa-crm-data-v1';
const LS_UI = 'lakasa-crm-ui-v1';
const S = { prospectos: [], oportunidades: [], ajustes: null, seed: null };
const UI = Object.assign({ pView: 'tabla', oView: 'lista', pSort: { k: 'prioridad', d: 1 }, oSort: { k: 'fecha_registro', d: -1 } }, readJSON(LS_UI));
const saveUI = () => { try { localStorage.setItem(LS_UI, JSON.stringify(UI)); } catch (e) { /* sin espacio */ } };
const FP = { q: '', tipo: '', segmento: '', municipio: '', prioridad: '', etapa: '', canal: '', contacto: '' };
const CONTACTO = [['tel', 'Con teléfono o WhatsApp'], ['email', 'Con correo'], ['ig', 'Con Instagram'], ['sin', 'Sin datos de contacto']];
const TIPO_CHIPS = [['', 'Todos'], ['venue', 'Venues y lugares'], ['hotel', 'Hoteles'], ['wedding_planner', 'Wedding planners'], ['fotografo', 'Fotógrafos'], ['agencia_btl', 'Agencias BTL'], ['productora', 'Productoras'], ['corporativo', 'Empresas'], ['otro', 'Otros']];
const FO = { q: '', etapa: '', tipo_evento: '', registrado_por: '' };
const defAjustes = () => ({ key: 'main', meta_semanal: 15, registrado_por: 'We Rock', firma: '', plantillas: {}, ultima_copia: null, seed_descartada: false });
const findP = (id) => S.prospectos.find((p) => p.id === id);
const findO = (id) => S.oportunidades.find((o) => o.id === id);
const getRec = (kind, id) => (kind === 'p' ? findP(id) : findO(id));
const storeOf = (kind) => (kind === 'p' ? 'prospectos' : 'oportunidades');
const listOf = (kind) => (kind === 'p' ? S.prospectos : S.oportunidades);
const calcCom = (o) => (o.etapa === 'Ganado' ? Math.round((Number(o.valor) || 0) * 0.1) : 0);

// ============ Almacenamiento ============
const Store = {
  mode: 'idb', db: null,
  async init() {
    try {
      if (!window.indexedDB) throw new Error('sin IndexedDB');
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('lakasa-crm', 1);
        r.onupgradeneeded = () => {
          const db = r.result;
          ['prospectos', 'oportunidades'].forEach((s) => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); });
          if (!db.objectStoreNames.contains('ajustes')) db.createObjectStore('ajustes', { keyPath: 'key' });
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
        r.onblocked = () => rej(new Error('bloqueado'));
      });
      this.db.onversionchange = () => this.db.close();
    } catch (e) { this.mode = 'local'; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* opcional */ }
  },
  req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async loadAll() {
    if (this.mode === 'local') {
      const d = readJSON(LS_DATA);
      return { prospectos: d.prospectos || [], oportunidades: d.oportunidades || [], ajustes: d.ajustes || null };
    }
    const tx = this.db.transaction(['prospectos', 'oportunidades', 'ajustes']);
    const [p, o, a] = await Promise.all([this.req(tx.objectStore('prospectos').getAll()), this.req(tx.objectStore('oportunidades').getAll()), this.req(tx.objectStore('ajustes').get('main'))]);
    return { prospectos: p || [], oportunidades: o || [], ajustes: a || null };
  },
  tx(stores, fn) {
    return new Promise((res, rej) => {
      const t = this.db.transaction(stores, 'readwrite');
      fn(t); t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    }).then(markSaved, saveError);
  },
  put(store, items) {
    items = [].concat(items);
    if (this.mode === 'local') return this.saveLocal();
    return this.tx(store, (t) => { const s = t.objectStore(store); items.forEach((i) => s.put(i)); });
  },
  del(store, id) {
    if (this.mode === 'local') return this.saveLocal();
    return this.tx(store, (t) => t.objectStore(store).delete(id));
  },
  clearAll() {
    if (this.mode === 'local') { try { localStorage.removeItem(LS_DATA); } catch (e) { /* nada */ } return Promise.resolve(); }
    return this.tx(['prospectos', 'oportunidades', 'ajustes'], (t) => ['prospectos', 'oportunidades', 'ajustes'].forEach((s) => t.objectStore(s).clear()));
  },
  saveLocal() {
    try { localStorage.setItem(LS_DATA, JSON.stringify({ prospectos: S.prospectos, oportunidades: S.oportunidades, ajustes: S.ajustes })); markSaved(); } catch (e) { saveError(e); }
    return Promise.resolve();
  }
};
let savedAt = null;
function markSaved() { savedAt = new Date(); const el = $('#save-state'); if (el) { el.textContent = 'Guardado en este navegador'; el.classList.remove('err'); } }
function saveError(e) { console.warn('No se pudo guardar', e); toast('No se pudo guardar el cambio. Exporta una copia de seguridad.', 'error'); const el = $('#save-state'); if (el) { el.textContent = 'Error al guardar'; el.classList.add('err'); } }
const saveAjustes = () => Store.put('ajustes', S.ajustes);
function saveRec(kind, rec, touch = true) {
  if (touch) rec.actualizado = nowISO();
  if (kind === 'o') rec.comision = calcCom(rec);
  return Store.put(storeOf(kind), rec);
}

// ============ Normalización ============
function uniqueId(base, taken) { let id = base, i = 2; while (taken.has(id)) id = `${base}-${i++}`; taken.add(id); return id; }
function makeCode(p) { return `WR-${TIPO_PREFIX[p.tipo] || 'ALI'}-${slug(p.nombre).replace(/-/g, '').toUpperCase().slice(0, 14) || 'SINNOMBRE'}`; }
function normActs(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((a) => a && (a.texto || a.tipo)).map((a) => {
    let fecha = String(a.fecha || '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) fecha += 'T12:00:00';
    if (isNaN(new Date(fecha))) fecha = nowISO();
    const o = { id: a.id || uid('a'), fecha: new Date(fecha).toISOString(), tipo: ACT_TIPOS[a.tipo] ? a.tipo : 'nota', texto: String(a.texto || '') };
    if (a.etapa) o.etapa = a.etapa; if (a.auto) o.auto = true; if (a.por) o.por = a.por;
    return o;
  });
}
function normP(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const p = Object.assign({}, raw);
  for (const f of P_FIELDS) p[f] = raw[f] == null ? '' : String(raw[f]).trim();
  if (!p.nombre) return null;
  p.tipo = matchTipo(p.tipo) || 'otro';
  p.segmento = matchEnum(p.segmento, SEGMENTOS) || SEG_BY_TIPO[p.tipo] || 'Aliados';
  p.prioridad = PRIORIDADES.includes(p.prioridad.toUpperCase()) ? p.prioridad.toUpperCase() : 'B';
  p.canal_sugerido = matchEnum(p.canal_sugerido, CANALES) || (flat(p.canal_sugerido).includes('instagram') ? 'Instagram DM' : flat(p.canal_sugerido).includes('correo') ? 'Email' : '');
  p.etapa = matchEnum(p.etapa, ETAPAS_P) || (flat(p.etapa).startsWith('reunion') ? 'Reunión / visita' : 'Por contactar');
  p.proxima_fecha = toDay(p.proxima_fecha);
  p.codigo_ref = normCode(p.codigo_ref) || makeCode(p);
  p.actividades = normActs(raw.actividades);
  p.creado = raw.creado || nowISO();
  p.actualizado = raw.actualizado || p.creado;
  return p;
}
function normO(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const o = Object.assign({}, raw);
  for (const f of O_FIELDS) o[f] = raw[f] == null ? '' : String(raw[f]).trim();
  if (!o.titulo) o.titulo = o.cliente;
  if (!o.titulo) return null;
  o.valor = parseCOP(raw.valor);
  o.etapa = matchEnum(o.etapa, ETAPAS_O) || 'Lead nuevo';
  o.tipo_evento = matchEnum(o.tipo_evento, TIPOS_EVENTO) || (o.tipo_evento ? 'Otro' : '');
  o.codigo_fuente = normCode(o.codigo_fuente);
  o.registrado_por = matchEnum(o.registrado_por, REGISTRA) || o.registrado_por || '';
  o.fecha_evento = toDay(o.fecha_evento) || o.fecha_evento;
  o.proxima_fecha = toDay(o.proxima_fecha);
  o.fecha_registro = raw.fecha_registro && !isNaN(new Date(raw.fecha_registro)) ? raw.fecha_registro : (raw.creado || nowISO());
  o.actividades = normActs(raw.actividades);
  o.creado = raw.creado || o.fecha_registro;
  o.actualizado = raw.actualizado || o.creado;
  o.comision = calcCom(o);
  return o;
}
const isBlank = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
function mergeOne(ex, inc, present) {
  const newer = (inc.actualizado || '') > (ex.actualizado || '');
  const out = Object.assign({}, ex);
  for (const [k, v] of Object.entries(inc)) {
    if (k === 'actividades' || k === 'fecha_registro' || k === 'creado') continue;
    if (isBlank(v) || (present && !present.has(k))) continue;
    if (newer || isBlank(ex[k])) out[k] = v;
  }
  // el primer registro siempre gana (regla del 10%)
  if (inc.fecha_registro && ex.fecha_registro) out.fecha_registro = inc.fecha_registro < ex.fecha_registro ? inc.fecha_registro : ex.fecha_registro;
  if (inc.creado && ex.creado) out.creado = inc.creado < ex.creado ? inc.creado : ex.creado;
  const seen = new Set(); const acts = [];
  for (const a of [...(ex.actividades || []), ...(inc.actividades || [])]) {
    const k1 = 'id:' + a.id; const k2 = `${a.fecha}|${a.tipo}|${a.texto}`;
    if (seen.has(k1) || seen.has(k2)) continue;
    seen.add(k1); seen.add(k2); acts.push(a);
  }
  out.actividades = acts.sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  if (out.etapa !== undefined && out.valor !== undefined) out.comision = calcCom(out);
  return JSON.stringify(out) === JSON.stringify(ex) ? null : out;
}
function mergeInto(kind, rawList) {
  const list = listOf(kind); const normFn = kind === 'p' ? normP : normO;
  const map = new Map(list.map((r) => [r.id, r])); const taken = new Set(map.keys());
  const byName = new Map(list.map((r) => [flat(r.nombre || r.titulo), r.id]));
  const changed = []; let nuevos = 0, act = 0, igual = 0, invalidos = 0;
  for (const raw of rawList || []) {
    const r = normFn(raw); if (!r) { invalidos++; continue; }
    if (!r.id) {
      const sameName = byName.get(flat(r.nombre || r.titulo));
      r.id = sameName || uniqueId(kind === 'p' ? `${ID_PREFIX[r.tipo] || 'ali'}-${slug(r.nombre)}` : uid('op'), taken);
    }
    const ex = map.get(r.id);
    if (!ex) { map.set(r.id, r); taken.add(r.id); byName.set(flat(r.nombre || r.titulo), r.id); changed.push(r); nuevos++; }
    else { const m = mergeOne(ex, r, new Set(Object.keys(raw).filter((k) => !isBlank(raw[k])))); if (m) { map.set(r.id, m); changed.push(m); act++; } else igual++; }
  }
  if (kind === 'p') S.prospectos = [...map.values()]; else S.oportunidades = [...map.values()];
  return { changed, nuevos, act, igual, invalidos };
}

// ============ Métricas ============
function weekStart() { const d = new Date(); d.setHours(0, 0, 0, 0); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return d; }
function contactedThisWeek() {
  const ws = weekStart().toISOString();
  return S.prospectos.filter((p) => (p.actividades || []).some((a) => a.fecha >= ws && (CONTACT_TYPES.includes(a.tipo) || (a.auto && a.etapa === 'Contactado')))).length;
}
function countBy(list, k) { const o = {}; list.forEach((r) => { o[r[k]] = (o[r[k]] || 0) + 1; }); return o; }
function dueItems(maxDay) {
  const items = [];
  S.prospectos.forEach((p) => { if (validDay(p.proxima_fecha) && p.proxima_fecha <= maxDay && p.etapa !== 'No interesado') items.push({ kind: 'p', rec: p, fecha: p.proxima_fecha }); });
  S.oportunidades.forEach((o) => { if (validDay(o.proxima_fecha) && o.proxima_fecha <= maxDay && !CERRADAS_O.includes(o.etapa)) items.push({ kind: 'o', rec: o, fecha: o.proxima_fecha }); });
  return items.sort((a, b) => (a.fecha === b.fecha ? (a.rec.prioridad || 'B').localeCompare(b.rec.prioridad || 'B') : a.fecha < b.fecha ? -1 : 1));
}

// ============ Navegación ============
const NAV = [['hoy', 'Hoy', 'hoy'], ['prospectos', 'Prospectos', 'users'], ['oportunidades', 'Oportunidades', 'ticket'], ['plantillas', 'Plantillas', 'msg'], ['ajustes', 'Datos y ajustes', 'gear']];
const ROUTES = { hoy: renderHoy, prospectos: renderProspectos, oportunidades: renderOportunidades, plantillas: renderPlantillas, ajustes: renderAjustes };
function route() { const h = location.hash.replace(/^#\/?/, ''); const [name, qs] = h.split('?'); return { name: ROUTES[name] ? name : 'hoy', params: new URLSearchParams(qs || '') }; }
function renderNav(active) {
  const counts = { hoy: dueItems(today()).length };
  const html = NAV.map(([k, l, i]) => `<a href="#/${k}" class="nav-a"${k === active ? ' aria-current="page"' : ''}>${ic(i)}<span>${k === 'ajustes' && window.innerWidth < 860 ? 'Ajustes' : k === 'oportunidades' && window.innerWidth < 860 ? 'Oport.' : l}</span>${counts[k] ? `<em class="nav-badge" aria-label="${counts[k]} pendientes">${counts[k]}</em>` : ''}</a>`).join('');
  $('#nav-side').innerHTML = html; $('#nav-bottom').innerHTML = html;
}
function renderSideFoot() {
  const last = S.ajustes && S.ajustes.ultima_copia; const hasData = S.prospectos.length + S.oportunidades.length > 0;
  const stale = hasData && (!last || diffDays(today(), isoDay(new Date(last))) >= 7);
  $('#side-foot').innerHTML = `
    <div class="backup${stale ? ' backup--warn' : ''}">
      <span class="backup-dot" aria-hidden="true"></span>
      <div><b>Copia de seguridad</b><small>Última: ${esc(relAgo(last))}</small></div>
    </div>
    <button type="button" class="btn btn-lime btn-sm btn-block" data-action="export-json">${ic('down')}Exportar copia</button>
    <p class="save-state" id="save-state">${Store.mode === 'local' ? 'Guardado local (modo alterno)' : 'Guardado en este navegador'}</p>`;
}
let lastRoute = '';
function render() {
  const r = route();
  if (r.params.toString()) {
    if (r.name === 'prospectos') Object.keys(FP).forEach((k) => { FP[k] = r.params.get(k) || ''; });
    if (r.name === 'oportunidades') Object.keys(FO).forEach((k) => { FO[k] = r.params.get(k) || ''; });
    try { history.replaceState(null, '', `#/${r.name}`); } catch (e) { /* file:// en algunos navegadores */ }
  }
  ROUTES[r.name]();
  renderNav(r.name); renderSideFoot();
  document.title = `${NAV.find((n) => n[0] === r.name)[1]} · CRM La Kasa Crea`;
  if (lastRoute && lastRoute !== r.name) { window.scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
  lastRoute = r.name;
}
function refresh() {
  const r = route().name;
  if (r === 'prospectos') updateProspectos();
  else if (r === 'oportunidades') updateOportunidades();
  else if (r === 'hoy' || r === 'ajustes') ROUTES[r]();
  renderNav(r); renderSideFoot();
}

// ============ Vista: Hoy ============
function pageHead(eyebrow, title, lead = '', actions = '') {
  return `<header class="phead"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${lead ? `<p class="plead">${lead}</p>` : ''}</div>${actions ? `<div class="phead-actions">${actions}</div>` : ''}</header>`;
}
function emptyState() {
  const seed = S.seed && Array.isArray(S.seed.prospectos) ? S.seed.prospectos.length : 0;
  return `
  <section class="empty">
    <div class="empty-mark" aria-hidden="true">${ic('db')}</div>
    <h2>Bienvenido al CRM de La Kasa Crea</h2>
    <p>Para empezar, importa la base de prospectos (archivo <span class="mono">.json</span>) o una hoja de cálculo en CSV. Por privacidad, la información se guarda solo en este navegador y no en el sitio web.</p>
    <ol class="steps">
      <li><span><b>Importa la base.</b> Venues de la Sabana, wedding planners, fotógrafos, hoteles y agencias BTL en un solo lugar.</span></li>
      <li><span><b>Trabaja desde "Hoy".</b> Cada prospecto tiene una próxima acción con fecha. Marca "Hecho" y agenda la siguiente.</span></li>
      <li><span><b>Exporta una copia cada semana.</b> Si borras los datos del navegador o cambias de equipo, la copia es tu respaldo.</span></li>
    </ol>
    <div class="btn-row">
      ${seed ? `<button type="button" class="btn btn-lime" data-action="load-seed">${ic('db')}Cargar base inicial (${plural(seed, 'prospecto')})</button>` : ''}
      <button type="button" class="btn ${seed ? '' : 'btn-lime'}" data-action="import-json">${ic('up')}Importar base (JSON)</button>
      <button type="button" class="btn btn-ghost" data-action="import-csv">${ic('file')}Importar CSV</button>
      <button type="button" class="btn btn-ghost" data-action="new-p">${ic('plus')}Crear prospecto a mano</button>
    </div>
  </section>`;
}
function renderHoy() {
  const d = new Date(); const t = today();
  const eyebrow = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES_L[d.getMonth()]} de ${d.getFullYear()}`;
  const P = S.prospectos, O = S.oportunidades;
  if (!P.length && !O.length) { $('#main').innerHTML = pageHead(eyebrow, 'Hoy') + emptyState(); return; }
  const byEtapa = countBy(P, 'etapa');
  const contact = contactedThisWeek(); const meta = Math.max(1, Number(S.ajustes.meta_semanal) || 15);
  const pct = Math.min(100, Math.round((contact / meta) * 100));
  const abiertas = O.filter((o) => !CERRADAS_O.includes(o.etapa)); const ganadas = O.filter((o) => o.etapa === 'Ganado');
  const valorGanado = sum(ganadas, 'valor'); const comision = sum(ganadas, 'comision');
  const due = dueItems(t); const vencidas = due.filter((x) => x.fecha < t).length;
  const upcoming = dueItems(addDays(t, 7)).filter((x) => x.fecha > t);
  const aPorContactar = P.filter((p) => p.prioridad === 'A' && p.etapa === 'Por contactar').length;
  const sinAccion = P.filter((p) => !p.proxima_fecha && !['Aliado activo', 'No interesado'].includes(p.etapa)).length;
  const last = S.ajustes.ultima_copia; const stale = !last || diffDays(t, isoDay(new Date(last))) >= 7;
  const lead = due.length ? `Tienes ${plural(due.length, 'acción', 'acciones')} para hoy${vencidas ? `, ${vencidas} vencida${vencidas === 1 ? '' : 's'}` : ''}.` : 'Nada pendiente para hoy. Buen momento para contactar prospectos A.';

  const funnelTotal = P.length || 1;
  const funnel = ETAPAS_P.map((e) => ({ e, n: byEtapa[e] || 0 }));
  const oByEtapa = ETAPAS_O.map((e) => { const l = O.filter((o) => o.etapa === e); return { e, n: l.length, v: sum(l, 'valor') }; });

  $('#main').innerHTML = `
  ${pageHead(eyebrow, 'Hoy', lead, `<button type="button" class="btn btn-ghost" data-action="new-o">${ic('plus')}Oportunidad</button><button type="button" class="btn" data-action="new-p">${ic('plus')}Prospecto</button>`)}
  ${stale ? `<div class="banner" role="note">${ic('alert')}<p><b>${last ? `Tu última copia de seguridad fue ${relAgo(last)}.` : 'Aún no tienes copia de seguridad.'}</b> Los datos viven solo en este navegador. Exporta una copia y guárdala en Drive.</p><button type="button" class="btn btn-sm" data-action="export-json">${ic('down')}Exportar ahora</button></div>` : ''}
  <section class="kpis" aria-label="Indicadores">
    <a class="kpi" href="#/prospectos"><span class="kpi-l">Prospectos</span><b class="kpi-v">${fmtNum(P.length)}</b><span class="kpi-s">${fmtNum(P.filter((p) => p.prioridad === 'A').length)} prioridad A</span></a>
    <div class="kpi kpi--meter"><span class="kpi-l">Contactados esta semana</span><b class="kpi-v">${contact}<small> / ${meta}</small></b>
      <div class="meter" role="progressbar" aria-label="Meta semanal de contactos" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${contact}"><i style="width:${pct}%"></i></div>
      <span class="kpi-s">${contact >= meta ? 'Meta cumplida' : `Faltan ${meta - contact} para la meta`}</span></div>
    <a class="kpi" href="#/prospectos?etapa=${encodeURIComponent('Aliado activo')}"><span class="kpi-l">Aliados activos</span><b class="kpi-v">${fmtNum(byEtapa['Aliado activo'] || 0)}</b><span class="kpi-s">${fmtNum((byEtapa['Reunión / visita'] || 0) + (byEtapa['Propuesta enviada'] || 0))} en reunión o propuesta</span></a>
    <a class="kpi" href="#/oportunidades"><span class="kpi-l">Oportunidades abiertas</span><b class="kpi-v">${fmtNum(abiertas.length)}</b><span class="kpi-s mono">${fmtCOP(sum(abiertas, 'valor'))} en juego</span></a>
    <a class="kpi" href="#/oportunidades?etapa=Ganado"><span class="kpi-l">Valor ganado</span><b class="kpi-v kpi-money">${fmtCOP(valorGanado)}</b><span class="kpi-s">${plural(ganadas.length, 'evento ganado', 'eventos ganados')}</span></a>
    <div class="kpi kpi--accent"><span class="kpi-l">Comisión We Rock 10%</span><b class="kpi-v kpi-money">${fmtCOP(comision)}</b><span class="kpi-s">Acumulada sobre eventos ganados</span></div>
  </section>

  <div class="hoy-grid">
    <section class="card" aria-labelledby="h-acc">
      <header class="card-h"><h2 id="h-acc">Acciones de hoy y vencidas</h2><span class="count-pill">${due.length}</span></header>
      ${due.length ? `<ul class="acts">${due.map(actionItem).join('')}</ul>` : `<div class="mini-empty">${ic('check')}<p>Al día. ${aPorContactar ? `Tienes ${plural(aPorContactar, 'prospecto A', 'prospectos A')} por contactar.` : 'Agrega próximas acciones desde la ficha de cada prospecto.'}</p>${aPorContactar ? `<a class="btn btn-sm" href="#/prospectos?prioridad=A&etapa=${encodeURIComponent('Por contactar')}">Ver prospectos A</a>` : ''}</div>`}
      ${upcoming.length ? `<details class="upcoming"><summary>Próximos 7 días <span class="count-pill">${upcoming.length}</span></summary><ul class="acts acts--soft">${upcoming.map(actionItem).join('')}</ul></details>` : ''}
    </section>

    <div class="hoy-side">
      <section class="card" aria-labelledby="h-fun">
        <header class="card-h"><h2 id="h-fun">Embudo de aliados</h2><a class="link-sm" href="#/prospectos">Ver todo ${ic('arrow')}</a></header>
        <div class="funnel" role="img" aria-label="${esc(funnel.map((f) => `${f.e}: ${f.n}`).join(', '))}">
          ${funnel.filter((f) => f.n).map((f) => `<span style="flex:${f.n / funnelTotal};${stageStyle('p', f.e)}" class="${f.e === 'No interesado' ? 'off' : ''}" title="${esc(f.e)}: ${f.n}"></span>`).join('')}
        </div>
        <ul class="legend">
          ${funnel.map((f) => `<li><a href="#/prospectos?etapa=${encodeURIComponent(f.e)}"><i style="${stageStyle('p', f.e)}" class="${f.e === 'No interesado' ? 'off' : ''}"></i><span>${esc(f.e)}</span><b>${f.n}</b></a></li>`).join('')}
        </ul>
      </section>
      <section class="card" aria-labelledby="h-op">
        <header class="card-h"><h2 id="h-op">Oportunidades por etapa</h2><a class="link-sm" href="#/oportunidades">Ver todo ${ic('arrow')}</a></header>
        <ul class="opstages">${oByEtapa.map((x) => `<li><a href="#/oportunidades?etapa=${encodeURIComponent(x.e)}">${stagePill('o', x.e)}<span class="mono">${fmtCOP(x.v)}</span><b>${x.n}</b></a></li>`).join('')}</ul>
      </section>
      ${sinAccion ? `<section class="card card--tip"><p>${ic('flag')}<span><b>${plural(sinAccion, 'prospecto activo', 'prospectos activos')} sin próxima acción.</b> Ponles fecha para que no se enfríen.</span></p><a class="btn btn-sm btn-ghost" href="#/prospectos">Revisar</a></section>` : ''}
    </div>
  </div>`;
}
function actionItem({ kind, rec, fecha }) {
  const t = today(); const late = fecha < t;
  const name = kind === 'p' ? rec.nombre : rec.titulo;
  const meta = kind === 'p' ? [TIPOS[rec.tipo], rec.municipio, rec.canal_sugerido].filter(Boolean).join(' · ') : ['Oportunidad', rec.cliente, rec.codigo_fuente].filter(Boolean).join(' · ');
  const wa = kind === 'p' && rec.telefono ? waUrl(rec.telefono) : '';
  return `<li class="act${late ? ' act--late' : ''}">
    <button type="button" class="done" data-action="hecho" data-kind="${kind}" data-id="${esc(rec.id)}" aria-label="Marcar como hecho: ${esc(name)}">${ic('check')}</button>
    <div class="act-main">
      <button type="button" class="act-name" data-action="open" data-kind="${kind}" data-id="${esc(rec.id)}">${esc(name)}</button>
      <p>${esc(rec.proxima_accion || 'Sin detalle de la acción')}</p>
      <span class="meta">${esc(meta)}</span>
    </div>
    <div class="act-side">
      <span class="due${late ? ' due--late' : fecha === t ? ' due--today' : ''}">${esc(relDay(fecha))}</span>
      ${wa ? `<a class="icon-btn" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Abrir WhatsApp con ${esc(name)}">${ic('wa')}</a>` : ''}
    </div>
  </li>`;
}

// ============ Vista: Prospectos ============
function opts(list, sel, emptyLabel) {
  const o = list.map((x) => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
  return (emptyLabel != null ? `<option value="">${esc(emptyLabel)}</option>` : '') + o;
}
function viewToggle(name, cur, a, b) {
  return `<div class="seg" role="group" aria-label="Vista">
    <button type="button" data-action="view" data-v="${name}" data-val="${a[0]}" aria-pressed="${cur === a[0]}">${ic(a[2])}<span>${a[1]}</span></button>
    <button type="button" data-action="view" data-v="${name}" data-val="${b[0]}" aria-pressed="${cur === b[0]}">${ic(b[2])}<span>${b[1]}</span></button></div>`;
}
function renderProspectos() {
  const munis = [...new Set([...S.prospectos.map((p) => p.municipio).filter(Boolean)])].sort((a, b) => a.localeCompare(b, 'es'));
  $('#main').innerHTML = `
  ${pageHead('Base unificada de aliados', 'Prospectos', '', `${viewToggle('pView', UI.pView, ['tabla', 'Tabla', 'list'], ['kanban', 'Kanban', 'board'])}<button type="button" class="btn" data-action="new-p">${ic('plus')}Nuevo prospecto</button>`)}
  <div class="tchips" role="group" aria-label="Filtrar por tipo">${TIPO_CHIPS.map(([k, l]) => { const n = k ? S.prospectos.filter((p) => p.tipo === k).length : S.prospectos.length; return (k && !n) ? '' : `<button type="button" class="tchip" data-action="tipo-chip" data-val="${k}" aria-pressed="${FP.tipo === k}">${l}<span>${n}</span></button>`; }).join('')}</div>
  <div class="toolbar" role="search">
    <label class="search">${ic('search')}<span class="sr-only">Buscar prospectos</span><input type="search" data-filter="p:q" value="${esc(FP.q)}" placeholder="Buscar nombre, contacto, código…" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>
    <div class="filters">
      <label><span class="sr-only">Tipo</span><select data-filter="p:tipo">${opts(Object.entries(TIPOS), FP.tipo, 'Todos los tipos')}</select></label>
      <label><span class="sr-only">Segmento</span><select data-filter="p:segmento">${opts(SEGMENTOS, FP.segmento, 'Todos los segmentos')}</select></label>
      <label><span class="sr-only">Municipio</span><select data-filter="p:municipio">${opts(munis, FP.municipio, 'Todos los municipios')}</select></label>
      <label><span class="sr-only">Prioridad</span><select data-filter="p:prioridad">${opts(PRIORIDADES.map((x) => [x, `Prioridad ${x}`]), FP.prioridad, 'Toda prioridad')}</select></label>
      <label><span class="sr-only">Etapa</span><select data-filter="p:etapa">${opts(ETAPAS_P, FP.etapa, 'Todas las etapas')}</select></label>
      <label><span class="sr-only">Canal</span><select data-filter="p:canal">${opts(CANALES, FP.canal, 'Todos los canales')}</select></label>
      <label><span class="sr-only">Datos de contacto</span><select data-filter="p:contacto">${opts(CONTACTO, FP.contacto, 'Cualquier dato de contacto')}</select></label>
    </div>
  </div>
  <div id="results" class="results"></div>`;
  updateProspectos();
}
function filteredP() {
  const q = norm(FP.q);
  return S.prospectos.filter((p) => (!FP.tipo || p.tipo === FP.tipo) && (!FP.segmento || p.segmento === FP.segmento) && (!FP.municipio || p.municipio === FP.municipio)
    && (!FP.prioridad || p.prioridad === FP.prioridad) && (!FP.etapa || p.etapa === FP.etapa) && (!FP.canal || p.canal_sugerido === FP.canal)
    && (!FP.contacto || (FP.contacto === 'tel' ? !!p.telefono : FP.contacto === 'email' ? !!p.email : FP.contacto === 'ig' ? !!p.instagram : !(p.telefono || p.email || p.instagram)))
    && (!q || norm([p.nombre, p.municipio, p.contacto_nombre, p.codigo_ref, p.instagram, p.descripcion, p.notas, p.email, p.telefono, TIPOS[p.tipo], p.proxima_accion].join(' ')).includes(q)));
}
function sortList(list, sort, kind) {
  const { k, d } = sort; const etapas = kind === 'p' ? ETAPAS_P : ETAPAS_O;
  const val = (r) => {
    if (k === 'etapa') return etapas.indexOf(r.etapa);
    if (k === 'valor' || k === 'comision') return Number(r[k]) || 0;
    if (k === 'tipo') return TIPOS[r.tipo] || '';
    return r[k] ?? '';
  };
  return [...list].sort((a, b) => {
    let va = val(a), vb = val(b);
    if (k === 'proxima_fecha' || k === 'fecha_evento') { if (!va && vb) return 1; if (va && !vb) return -1; }
    let c = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), 'es', { sensitivity: 'base' });
    if (c === 0 && kind === 'p') c = a.nombre.localeCompare(b.nombre, 'es');
    return c * d;
  });
}
function activeFilters(F) { return Object.entries(F).filter(([, v]) => v).length; }
function resultsBar(n, total, F, one, many) {
  const af = activeFilters(F);
  return `<div class="rbar"><p><b>${fmtNum(n)}</b> de ${plural(total, one, many)}</p>${af ? `<button type="button" class="link-sm" data-action="clear-filters" data-kind="${F === FP ? 'p' : 'o'}">${ic('x')}Limpiar filtros (${af})</button>` : ''}</div>`;
}
function keepKanbanScroll(fn) {
  const kb = $('.kanban'); const left = kb ? kb.scrollLeft : 0; const tops = kb ? $$('.kcol-body', kb).map((c) => c.scrollTop) : [];
  fn();
  const nk = $('.kanban'); if (nk) { nk.scrollLeft = left; $$('.kcol-body', nk).forEach((c, i) => { c.scrollTop = tops[i] || 0; }); }
}
function updateProspectos() {
  const box = $('#results'); if (!box) return;
  if (!S.prospectos.length) { box.innerHTML = emptyState(); return; }
  const list = sortList(filteredP(), UI.pSort, 'p');
  keepKanbanScroll(() => {
    box.innerHTML = resultsBar(list.length, S.prospectos.length, FP, 'prospecto') + (!list.length ? noMatch('p') : UI.pView === 'kanban' ? kanban('p', list) : tableP(list));
  });
}
function noMatch(kind) { return `<div class="mini-empty mini-empty--box">${ic('search')}<p>Ningún registro coincide con la búsqueda y los filtros.</p><button type="button" class="btn btn-sm btn-ghost" data-action="clear-filters" data-kind="${kind}">Limpiar filtros</button></div>`; }
function th(key, label, sort, cls = '') {
  const on = sort.k === key; const dir = on ? (sort.d === 1 ? 'ascending' : 'descending') : 'none';
  return `<th scope="col" aria-sort="${dir}" class="${cls}"><button type="button" data-sort="${key}">${label}${ic(on ? (sort.d === 1 ? 'up1' : 'down1') : 'sort', 'sort-ic')}</button></th>`;
}
function tableP(list) {
  const t = today(); const s = UI.pSort;
  return `<div class="tablewrap"><table class="tbl" data-kind="p">
  <thead><tr>${th('nombre', 'Nombre', s)}${th('municipio', 'Municipio', s)}${th('prioridad', 'Prior.', s, 'c')}${th('etapa', 'Etapa', s)}${th('canal_sugerido', 'Canal', s)}${th('codigo_ref', 'Código', s)}${th('proxima_fecha', 'Próxima acción', s)}</tr></thead>
  <tbody>${list.map((p) => `<tr data-open="p:${esc(p.id)}" tabindex="0" aria-label="Abrir ${esc(p.nombre)}">
    <td data-l="Nombre" class="td-name"><b>${esc(p.nombre)}</b><small>${esc(TIPOS[p.tipo])}${p.contacto_nombre ? ' · ' + esc(p.contacto_nombre) : ''}</small></td>
    <td data-l="Municipio">${esc(p.municipio) || '<span class="muted">Sin dato</span>'}</td>
    <td data-l="Prioridad" class="c">${prioPill(p.prioridad)}</td>
    <td data-l="Etapa">${stagePill('p', p.etapa)}</td>
    <td data-l="Canal">${esc(p.canal_sugerido) || '<span class="muted">Sin definir</span>'}</td>
    <td data-l="Código"><span class="code">${esc(p.codigo_ref)}</span></td>
    <td data-l="Próxima">${p.proxima_fecha ? `<span class="due${p.proxima_fecha < t ? ' due--late' : p.proxima_fecha === t ? ' due--today' : ''}">${esc(relDay(p.proxima_fecha))}</span><small class="next">${esc(p.proxima_accion)}</small>` : '<span class="muted">Sin agendar</span>'}</td>
  </tr>`).join('')}</tbody></table></div>`;
}
function kanban(kind, list) {
  const etapas = kind === 'p' ? ETAPAS_P : ETAPAS_O; const t = today();
  return `<p class="hint hint--kb">Arrastra las tarjetas entre columnas, o usa el selector "Mover a" de cada tarjeta.</p>
  <div class="kanban" data-kind="${kind}">${etapas.map((e) => {
    const items = list.filter((r) => r.etapa === e);
    const total = kind === 'o' ? sum(items, 'valor') : 0;
    return `<section class="kcol" data-etapa="${esc(e)}" aria-label="${esc(e)}, ${items.length}">
      <header class="kcol-h"><span class="kdot${e === 'No interesado' || e === 'Perdido' ? ' off' : ''}" style="${stageStyle(kind, e)}"></span><h3>${esc(e)}</h3><span class="count-pill">${items.length}</span></header>
      ${kind === 'o' ? `<p class="kcol-sum mono">${fmtCOP(total)}</p>` : ''}
      <div class="kcol-body">${items.map((r) => kcard(kind, r, t)).join('') || '<p class="kempty">Suelta aquí</p>'}</div>
    </section>`;
  }).join('')}</div>`;
}
function kcard(kind, r, t) {
  const etapas = kind === 'p' ? ETAPAS_P : ETAPAS_O; const name = kind === 'p' ? r.nombre : r.titulo;
  const top = kind === 'p' ? `${prioPill(r.prioridad)}<span class="code code--sm">${esc(r.codigo_ref)}</span>` : `<span class="code code--sm">${esc(r.codigo_fuente || 'SIN CÓDIGO')}</span>${r.valor ? `<span class="mono kval">${fmtCOP(r.valor)}</span>` : ''}`;
  const meta = kind === 'p' ? [TIPOS[r.tipo], r.municipio].filter(Boolean).join(' · ') : [r.cliente, r.fecha_evento ? fmtDayShort(r.fecha_evento) : ''].filter(Boolean).join(' · ');
  return `<article class="kcard" draggable="true" data-id="${esc(r.id)}" data-open="${kind}:${esc(r.id)}" tabindex="0" aria-label="${esc(name)}">
    <div class="kcard-top">${top}</div>
    <h4>${esc(name)}</h4>
    ${meta ? `<p class="meta">${esc(meta)}</p>` : ''}
    <div class="kcard-foot">
      ${r.proxima_fecha ? `<span class="due due--sm${r.proxima_fecha < t ? ' due--late' : r.proxima_fecha === t ? ' due--today' : ''}">${ic('clock')}${esc(relDay(r.proxima_fecha))}</span>` : '<span></span>'}
      <label class="kmove"><span class="sr-only">Mover ${esc(name)} a</span><select data-move="${kind}:${esc(r.id)}">${etapas.map((e) => `<option${e === r.etapa ? ' selected' : ''}>${esc(e)}</option>`).join('')}</select></label>
    </div>
  </article>`;
}

// ============ Vista: Oportunidades ============
function renderOportunidades() {
  $('#main').innerHTML = `
  ${pageHead('Eventos y leads · regla del 10%', 'Oportunidades', '', `${viewToggle('oView', UI.oView, ['lista', 'Lista', 'list'], ['kanban', 'Kanban', 'board'])}<button type="button" class="btn" data-action="new-o">${ic('plus')}Nueva oportunidad</button>`)}
  <div id="o-summary"></div>
  <div class="toolbar" role="search">
    <label class="search">${ic('search')}<span class="sr-only">Buscar oportunidades</span><input type="search" data-filter="o:q" value="${esc(FO.q)}" placeholder="Buscar título, cliente, código…" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>
    <div class="filters">
      <label><span class="sr-only">Etapa</span><select data-filter="o:etapa">${opts(ETAPAS_O, FO.etapa, 'Todas las etapas')}</select></label>
      <label><span class="sr-only">Tipo de evento</span><select data-filter="o:tipo_evento">${opts(TIPOS_EVENTO, FO.tipo_evento, 'Todo tipo de evento')}</select></label>
      <label><span class="sr-only">Registrado por</span><select data-filter="o:registrado_por">${opts(REGISTRA, FO.registrado_por, 'Registrado por todos')}</select></label>
    </div>
  </div>
  <div id="results" class="results"></div>
  <section class="card months" id="o-months" aria-labelledby="h-mes"></section>`;
  updateOportunidades();
}
function filteredO() {
  const q = norm(FO.q);
  return S.oportunidades.filter((o) => (!FO.etapa || o.etapa === FO.etapa) && (!FO.tipo_evento || o.tipo_evento === FO.tipo_evento) && (!FO.registrado_por || o.registrado_por === FO.registrado_por)
    && (!q || norm([o.titulo, o.cliente, o.codigo_fuente, o.municipio, o.servicio, o.paquete, o.notas, (findP(o.prospecto_id) || {}).nombre].join(' ')).includes(q)));
}
function updateOportunidades() {
  const box = $('#results'); if (!box) return;
  const O = S.oportunidades; const ab = O.filter((o) => !CERRADAS_O.includes(o.etapa)); const g = O.filter((o) => o.etapa === 'Ganado');
  $('#o-summary').innerHTML = `<div class="strip">
    <div><span>Abiertas</span><b>${ab.length}</b><small class="mono">${fmtCOP(sum(ab, 'valor'))}</small></div>
    <div><span>Ganadas</span><b>${g.length}</b><small class="mono">${fmtCOP(sum(g, 'valor'))}</small></div>
    <div class="strip-accent"><span>Comisión We Rock 10%</span><b class="mono">${fmtCOP(sum(g, 'comision'))}</b><small>Sobre valor antes de IVA</small></div>
    <div><span>Perdidas</span><b>${O.filter((o) => o.etapa === 'Perdido').length}</b><small>${O.length ? Math.round((g.length / Math.max(1, g.length + O.filter((o) => o.etapa === 'Perdido').length)) * 100) + '% de cierre' : 'Sin datos'}</small></div>
  </div>`;
  if (!O.length) {
    box.innerHTML = `<div class="mini-empty mini-empty--box">${ic('ticket')}<p><b>Aún no hay oportunidades.</b> Registra cada lead apenas llegue: el primer registro con fecha es la prueba del 10%.</p><button type="button" class="btn btn-sm" data-action="new-o">${ic('plus')}Registrar oportunidad</button></div>`;
  } else {
    const list = sortList(filteredO(), UI.oSort, 'o');
    keepKanbanScroll(() => { box.innerHTML = resultsBar(list.length, O.length, FO, 'oportunidad', 'oportunidades') + (!list.length ? noMatch('o') : UI.oView === 'kanban' ? kanban('o', list) : tableO(list)); });
  }
  renderMonths();
}
function tableO(list) {
  const s = UI.oSort;
  return `<div class="tablewrap"><table class="tbl" data-kind="o">
  <thead><tr>${th('titulo', 'Oportunidad', s)}${th('codigo_fuente', 'Código fuente', s)}${th('etapa', 'Etapa', s)}${th('fecha_evento', 'Evento', s)}${th('valor', 'Valor', s, 'r')}${th('comision', 'Comisión 10%', s, 'r')}${th('fecha_registro', 'Registro 10%', s)}</tr></thead>
  <tbody>${list.map((o) => { const p = findP(o.prospecto_id); return `<tr data-open="o:${esc(o.id)}" tabindex="0" aria-label="Abrir ${esc(o.titulo)}">
    <td data-l="Oportunidad" class="td-name"><b>${esc(o.titulo)}</b><small>${esc([o.cliente, p ? 'vía ' + p.nombre : ''].filter(Boolean).join(' · ') || o.tipo_evento || '')}</small></td>
    <td data-l="Código">${o.codigo_fuente ? `<span class="code">${esc(o.codigo_fuente)}</span>` : '<span class="warn-chip">Sin código</span>'}</td>
    <td data-l="Etapa">${stagePill('o', o.etapa)}</td>
    <td data-l="Evento">${o.fecha_evento ? esc(fmtDay(o.fecha_evento)) : '<span class="muted">Por definir</span>'}</td>
    <td data-l="Valor" class="r mono">${o.valor ? fmtCOP(o.valor) : '<span class="muted">Sin valor</span>'}</td>
    <td data-l="Comisión" class="r mono">${o.comision ? `<b>${fmtCOP(o.comision)}</b>` : '<span class="muted">Al ganar</span>'}</td>
    <td data-l="Registro 10%" class="mono small">${esc(fmtDateTime(o.fecha_registro))}</td>
  </tr>`; }).join('')}</tbody></table></div>`;
}
function renderMonths() {
  const box = $('#o-months'); if (!box) return;
  const m = {};
  S.oportunidades.forEach((o) => {
    const key = (validDay(o.fecha_evento) ? o.fecha_evento : isoDay(new Date(o.fecha_registro))).slice(0, 7);
    const r = m[key] || (m[key] = { n: 0, g: 0, v: 0, c: 0, pipe: 0 });
    r.n++; if (o.etapa === 'Ganado') { r.g++; r.v += o.valor || 0; r.c += o.comision || 0; } else if (o.etapa !== 'Perdido') r.pipe += o.valor || 0;
  });
  const keys = Object.keys(m).sort().reverse();
  box.innerHTML = `<header class="card-h"><h2 id="h-mes">Totales por mes</h2><span class="hint">Mes del evento (o del registro si no hay fecha)</span></header>
  ${keys.length ? `<div class="tablewrap"><table class="tbl tbl--plain"><thead><tr><th scope="col">Mes</th><th scope="col" class="r">Oportunidades</th><th scope="col" class="r">En juego</th><th scope="col" class="r">Ganadas</th><th scope="col" class="r">Valor ganado</th><th scope="col" class="r">Comisión 10%</th></tr></thead>
  <tbody>${keys.map((k) => `<tr><td data-l="Mes"><b>${esc(fmtMonth(k))}</b></td><td data-l="Oportunidades" class="r">${m[k].n}</td><td data-l="En juego" class="r mono">${fmtCOP(m[k].pipe)}</td><td data-l="Ganadas" class="r">${m[k].g}</td><td data-l="Valor ganado" class="r mono">${fmtCOP(m[k].v)}</td><td data-l="Comisión" class="r mono"><b>${fmtCOP(m[k].c)}</b></td></tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">Total</th><td class="r">${S.oportunidades.length}</td><td class="r mono">${fmtCOP(keys.reduce((a, k) => a + m[k].pipe, 0))}</td><td class="r">${keys.reduce((a, k) => a + m[k].g, 0)}</td><td class="r mono">${fmtCOP(keys.reduce((a, k) => a + m[k].v, 0))}</td><td class="r mono"><b>${fmtCOP(keys.reduce((a, k) => a + m[k].c, 0))}</b></td></tr></tfoot></table></div>` : '<p class="muted pad">Los totales aparecen cuando registres oportunidades.</p>'}`;
}

// ============ Vista: Plantillas ============
function getTemplates() { const ov = (S.ajustes && S.ajustes.plantillas) || {}; return TPL_DEFAULT.map((t) => ({ ...t, original: t.texto, texto: ov[t.id] ?? t.texto, editada: ov[t.id] != null && ov[t.id] !== t.texto })); }
function renderPlantillas() {
  $('#main').innerHTML = `
  ${pageHead('Del plan de captación', 'Plantillas', 'Mensajes listos para copiar. Edítalos aquí y se guardan en este navegador. Desde la ficha de cada prospecto, "Usar plantilla" llena los datos solos.')}
  <section class="card legend-card">
    <h2 class="h-sm">Campos automáticos</h2>
    <ul class="ph-list">
      <li><code>{nombre}</code> Contacto, o "equipo de" + empresa si no hay contacto</li>
      <li><code>{empresa}</code> Nombre comercial del prospecto</li>
      <li><code>{municipio}</code> Municipio (o "la Sabana")</li>
      <li><code>{codigo}</code> Código de referido, ej. WR-VEN-…</li>
      <li><code>{link}</code> Link de referido al sitio</li>
      <li><code>{firma}</code> Tu nombre, desde Ajustes</li>
    </ul>
    <p class="hint">Lo que va entre [corchetes] se completa a mano antes de enviar.</p>
  </section>
  <div class="tpl-grid">${getTemplates().map((t) => `
    <article class="card tpl" data-tpl="${t.id}">
      <header class="tpl-h"><div><h2>${esc(t.titulo)}</h2><p class="tpl-when">${esc(t.cuando)}</p></div>${t.editada ? '<span class="badge-ed">Editada</span>' : ''}</header>
      ${t.para.length ? `<p class="tpl-for">Sugerida para: ${t.para.map((x) => `<span>${esc(TIPOS[x])}</span>`).join('')}</p>` : ''}
      <label class="sr-only" for="tpl-${t.id}">Texto de ${esc(t.titulo)}</label>
      <textarea id="tpl-${t.id}" class="tpl-text" data-tpl-edit="${t.id}" rows="${Math.min(14, Math.max(5, Math.ceil(t.texto.length / 62) + (t.texto.match(/\n/g) || []).length))}">${esc(t.texto)}</textarea>
      <footer class="tpl-f">
        <button type="button" class="btn btn-sm" data-action="tpl-copy" data-id="${t.id}">${ic('copy')}Copiar</button>
        ${t.editada ? `<button type="button" class="btn btn-sm btn-ghost" data-action="tpl-reset" data-id="${t.id}">Restaurar original</button>` : ''}
        <span class="tpl-saved" aria-live="polite"></span>
      </footer>
    </article>`).join('')}</div>`;
}

// ============ Vista: Ajustes ============
function renderAjustes() {
  const a = S.ajustes; const seed = S.seed && Array.isArray(S.seed.prospectos) ? S.seed.prospectos.length : 0;
  $('#main').innerHTML = `
  ${pageHead('Configuración', 'Datos y ajustes')}
  <div class="set-grid">
    <section class="card" aria-labelledby="h-datos">
      <header class="card-h"><h2 id="h-datos">Datos y copias de seguridad</h2></header>
      <div class="store-box">
        ${ic('db')}
        <div><b>${plural(S.prospectos.length, 'prospecto')} · ${plural(S.oportunidades.length, 'oportunidad', 'oportunidades')}</b>
        <p>Guardados solo en este navegador (${Store.mode === 'idb' ? 'IndexedDB' : 'localStorage, modo alterno'}). No se envían a ningún servidor. Última copia de seguridad: <b>${esc(a.ultima_copia ? fmtDateTime(a.ultima_copia) : 'nunca')}</b>.</p></div>
      </div>
      <h3 class="h-xs">Exportar</h3>
      <div class="btn-row">
        <button type="button" class="btn btn-lime" data-action="export-json">${ic('down')}Copia completa (JSON)</button>
        <button type="button" class="btn btn-ghost" data-action="export-csv-p">${ic('down')}Prospectos (CSV)</button>
        <button type="button" class="btn btn-ghost" data-action="export-csv-o">${ic('down')}Oportunidades (CSV)</button>
      </div>
      <h3 class="h-xs">Importar</h3>
      <div class="btn-row">
        ${seed ? `<button type="button" class="btn" data-action="load-seed">${ic('db')}Cargar base inicial (${seed})</button>` : ''}
        <button type="button" class="btn" data-action="import-json">${ic('up')}Importar base (JSON)</button>
        <button type="button" class="btn btn-ghost" data-action="import-csv">${ic('file')}Importar CSV</button>
      </div>
      <p class="hint">Al importar se combinan los registros por <span class="mono">id</span>: no se duplican, se conserva la versión editada más reciente y se suman las actividades. El CSV exportado usa punto y coma para abrir directo en Excel.</p>
    </section>

    <section class="card" aria-labelledby="h-pref">
      <header class="card-h"><h2 id="h-pref">Preferencias</h2></header>
      <div class="fgrid">
        <div class="fld"><label for="aj-meta">Meta semanal de contactos</label><input id="aj-meta" type="number" min="1" max="500" inputmode="numeric" data-aj="meta_semanal" value="${esc(a.meta_semanal)}"><p class="hint">Prospectos distintos con mensaje, llamada, visita, reunión o propuesta en la semana (lunes a domingo).</p></div>
        <div class="fld"><label for="aj-reg">Quién registra en este equipo</label><select id="aj-reg" data-aj="registrado_por">${opts(REGISTRA, a.registrado_por)}</select><p class="hint">Se usa como "Registrado por" en las oportunidades nuevas.</p></div>
        <div class="fld fld--full"><label for="aj-firma">Tu nombre para las plantillas</label><input id="aj-firma" type="text" data-aj="firma" value="${esc(a.firma)}" placeholder="Ej. Juan Esteban" autocomplete="name"><p class="hint">Reemplaza <code>{firma}</code> en los mensajes.</p></div>
      </div>
    </section>

    <section class="card" aria-labelledby="h-cod">
      <header class="card-h"><h2 id="h-cod">Códigos de fuente</h2></header>
      <p class="hint">Todo lead lleva un código. Es la prueba de origen para el 10% de We Rock.</p>
      <ul class="codes">${CODIGOS.map(([c, l]) => `<li><span class="code">${c}</span><span>${esc(l)}</span></li>`).join('')}${CODIGOS_PATRON.map(([c, l]) => `<li><span class="code code--ghost">${c}</span><span>${esc(l)}</span></li>`).join('')}</ul>
    </section>

    <section class="card card--danger" aria-labelledby="h-risk">
      <header class="card-h"><h2 id="h-risk">Borrar datos de este navegador</h2></header>
      <p>Elimina todos los prospectos, oportunidades y ajustes guardados aquí. No se puede deshacer. Exporta una copia antes.</p>
      <button type="button" class="btn btn-danger" data-action="reset-all">${ic('trash')}Borrar todos los datos</button>
    </section>
  </div>`;
}

// ============ Drawer (ficha) ============
const P_FORM = [
  { k: 'nombre', l: 'Nombre comercial', req: 1, full: 1 },
  { k: 'tipo', l: 'Tipo', t: 'select', o: () => Object.entries(TIPOS) },
  { k: 'segmento', l: 'Segmento', t: 'select', o: () => SEGMENTOS },
  { k: 'municipio', l: 'Municipio', list: 'dl-muni' },
  { k: 'canal_sugerido', l: 'Canal sugerido', t: 'select', o: () => CANALES, empty: 'Sin definir' },
  { k: 'contacto_nombre', l: 'Contacto' },
  { k: 'contacto_cargo', l: 'Cargo' },
  { k: 'telefono', l: 'Teléfono / WhatsApp', t: 'tel' },
  { k: 'email', l: 'Email', t: 'email' },
  { k: 'instagram', l: 'Instagram', ph: '@usuario o URL' },
  { k: 'web', l: 'Web', ph: 'sitio.com' },
  { k: 'direccion', l: 'Dirección', full: 1 },
  { k: 'capacidad', l: 'Capacidad / aforo' },
  { k: 'codigo_ref', l: 'Código de referido', mono: 1, hint: 'Formato WR-VEN-…, WR-WP-…, WR-FOT-…' },
  { k: 'descripcion', l: 'Descripción', t: 'textarea', full: 1, ph: 'Qué hacen y por qué encaja' },
  { k: 'fuente_url', l: 'Fuente del dato', full: 1, ph: 'De dónde salió la información' },
  { k: 'notas', l: 'Notas', t: 'textarea', full: 1 }
];
const O_FORM = [
  { k: 'titulo', l: 'Título', req: 1, full: 1, ph: 'Boda García · Hacienda X' },
  { k: 'cliente', l: 'Cliente final' },
  { k: 'prospecto_id', l: 'Aliado que la refirió', t: 'select', o: () => [...S.prospectos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((p) => [p.id, p.nombre]), empty: 'Sin aliado' },
  { k: 'codigo_fuente', l: 'Código de fuente', req: 1, mono: 1, list: 'dl-cod', hint: 'Prueba del 10%. Ej. WR-WEB, WR-LI, WR-VEN-…' },
  { k: 'tipo_evento', l: 'Tipo de evento', t: 'select', o: () => TIPOS_EVENTO, empty: 'Sin definir' },
  { k: 'fecha_evento', l: 'Fecha del evento', t: 'date' },
  { k: 'municipio', l: 'Municipio', list: 'dl-muni' },
  { k: 'invitados', l: 'Invitados', im: 'numeric' },
  { k: 'servicio', l: 'Servicio', list: 'dl-serv' },
  { k: 'paquete', l: 'Paquete', t: 'select', o: () => PAQUETES, empty: 'Sin paquete' },
  { k: 'valor', l: 'Valor (COP antes de IVA)', t: 'cop' },
  { k: 'registrado_por', l: 'Registrado por', t: 'select', o: () => REGISTRA, empty: 'Sin definir' },
  { k: 'notas', l: 'Notas', t: 'textarea', full: 1 }
];
function field(f, rec, prefix = 'f') {
  const id = `${prefix}-${f.k}`; const v = rec[f.k] ?? '';
  let input;
  const common = `id="${id}" data-f="${f.k}"${f.req ? ' required aria-required="true"' : ''}`;
  if (f.t === 'select') {
    let list = f.o(); const has = list.some((x) => String(Array.isArray(x) ? x[0] : x) === String(v));
    if (v && !has) list = [...list, [v, `${v} (importado)`]];
    input = `<select ${common}>${opts(list, v, f.empty != null ? f.empty : null)}</select>`;
  } else if (f.t === 'textarea') input = `<textarea ${common} rows="3"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}>${esc(v)}</textarea>`;
  else if (f.t === 'cop') input = `<input ${common} type="text" inputmode="numeric" class="mono" value="${v ? esc(fmtCOP(v)) : ''}" placeholder="$0">`;
  else input = `<input ${common} type="${f.t === 'date' ? 'date' : f.t === 'email' ? 'email' : f.t === 'tel' ? 'tel' : 'text'}"${f.im ? ` inputmode="${f.im}"` : ''}${f.list ? ` list="${f.list}"` : ''}${f.mono ? ' class="mono"' : ''} value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''} autocomplete="off">`;
  return `<div class="fld${f.full ? ' fld--full' : ''}"><label for="${id}">${esc(f.l)}${f.req ? ' <span class="req">obligatorio</span>' : ''}</label>${input}${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ''}</div>`;
}
function datalists() {
  const munis = [...new Set([...MUNICIPIOS, ...S.prospectos.map((p) => p.municipio).filter(Boolean)])].sort((a, b) => a.localeCompare(b, 'es'));
  const codes = [...CODIGOS.map((c) => c[0]), ...S.prospectos.map((p) => p.codigo_ref).filter(Boolean)];
  return `<datalist id="dl-muni">${munis.map((m) => `<option value="${esc(m)}">`).join('')}</datalist>
  <datalist id="dl-cod">${[...new Set(codes)].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
  <datalist id="dl-serv">${SERVICIOS.map((s) => `<option value="${esc(s)}">`).join('')}</datalist>`;
}
let DR = null; let drawerReturn = null;
function openDrawer(kind, id, noCommit = false) {
  const rec = getRec(kind, id); if (!rec) return;
  if (DR && !noCommit) commitDrawer();
  if (!DR) drawerReturn = document.activeElement;
  DR = { kind, id };
  const root = $('#drawer-root');
  const isP = kind === 'p';
  root.innerHTML = `<div class="scrim" data-action="close-drawer"></div>
  <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="dw-title">
    <header class="dw-head" id="dw-head"></header>
    <div class="dw-body">
      <div class="dw-actions" id="dw-actions"></div>
      <div class="dw-stage">
        <div class="fld"><label for="dw-etapa">Etapa</label><select id="dw-etapa" data-f="etapa">${opts(isP ? ETAPAS_P : ETAPAS_O, rec.etapa)}</select></div>
        ${isP ? `<div class="fld"><label for="dw-prio">Prioridad</label><select id="dw-prio" data-f="prioridad">${opts(PRIORIDADES.map((x) => [x, `${x} · ${x === 'A' ? 'encaje alto' : x === 'B' ? 'encaje medio' : 'encaje bajo'}`]), rec.prioridad)}</select></div>`
    : `<div class="reg10"><span>Registro 10%</span><b class="mono">${esc(fmtDateTime(rec.fecha_registro))}</b><small>Primer registro con fecha. No se edita.</small></div>`}
      </div>
      ${isP ? '' : `<div class="com-box" id="dw-com"></div>`}
      <section class="dw-sec" aria-labelledby="dw-next-h">
        <h3 id="dw-next-h">Próximo paso</h3>
        <div class="fgrid fgrid--next">
          <div class="fld fld--grow"><label for="dw-pa">Acción</label><input id="dw-pa" type="text" data-f="proxima_accion" value="${esc(rec.proxima_accion)}" placeholder="Ej. Enviar mensaje B (venue)" autocomplete="off"></div>
          <div class="fld"><label for="dw-pf">Fecha</label><input id="dw-pf" type="date" data-f="proxima_fecha" value="${esc(rec.proxima_fecha)}"></div>
        </div>
        <div class="chips" role="group" aria-label="Fecha rápida">
          <button type="button" class="chip" data-action="quick-date" data-days="0">Hoy</button>
          <button type="button" class="chip" data-action="quick-date" data-days="1">Mañana</button>
          <button type="button" class="chip" data-action="quick-date" data-days="3">En 3 días</button>
          <button type="button" class="chip" data-action="quick-date" data-days="7">En 1 semana</button>
          <button type="button" class="chip" data-action="quick-date" data-days="14">En 2 semanas</button>
          <button type="button" class="chip chip--ghost" data-action="quick-date" data-days="">Sin fecha</button>
        </div>
      </section>
      <section class="dw-sec" aria-labelledby="dw-act-h">
        <h3 id="dw-act-h">Actividad</h3>
        <form class="addact" id="dw-addact">
          <div class="addact-row">
            <label class="sr-only" for="dw-at">Tipo de actividad</label>
            <select id="dw-at">${opts(Object.entries(ACT_TIPOS), 'mensaje')}</select>
            <label class="sr-only" for="dw-ad">Fecha de la actividad</label>
            <input id="dw-ad" type="date" value="${today()}" max="${addDays(today(), 1)}">
          </div>
          <label class="sr-only" for="dw-ax">Detalle</label>
          <textarea id="dw-ax" rows="2" placeholder="Qué pasó: le escribí por WhatsApp, quedó de responder el jueves…"></textarea>
          <div class="addact-f"><span class="hint">Ctrl + Enter para guardar</span><button type="submit" class="btn btn-sm">${ic('plus')}Registrar</button></div>
        </form>
        <ol class="timeline" id="dw-timeline"></ol>
      </section>
      ${isP ? `<section class="dw-sec" id="dw-linked"></section>` : ''}
      <section class="dw-sec" aria-labelledby="dw-data-h">
        <h3 id="dw-data-h">Datos</h3>
        <div class="fgrid">${(isP ? P_FORM : O_FORM).map((f) => field(f, rec)).join('')}</div>
        <p class="hint">Los cambios se guardan solos al salir de cada campo.</p>
      </section>
      <footer class="dw-foot">
        <p class="mono small">ID ${esc(rec.id)} · Creado ${esc(fmtDay(isoDay(new Date(rec.creado))))} · Editado ${esc(fmtDateTime(rec.actualizado))}</p>
        <button type="button" class="btn btn-sm btn-danger-ghost" data-action="del-rec">${ic('trash')}Eliminar ${isP ? 'prospecto' : 'oportunidad'}</button>
      </footer>
    </div>
    ${datalists()}
  </aside>`;
  renderDrawerChrome(); renderTimeline(); renderLinked();
  document.body.classList.add('locked');
  requestAnimationFrame(() => { if (!DR) return; root.classList.add('open'); const c = $('#dw-close'); if (c) c.focus(); });
}
function renderDrawerChrome() {
  if (!DR) return; const rec = getRec(DR.kind, DR.id); if (!rec) return;
  const isP = DR.kind === 'p';
  $('#dw-head').innerHTML = `<div class="dw-title">
      <p class="eyebrow">${isP ? `${esc(TIPOS[rec.tipo])}${rec.municipio ? ' · ' + esc(rec.municipio) : ''}` : `Oportunidad${rec.tipo_evento ? ' · ' + esc(rec.tipo_evento) : ''}`}</p>
      <h2 id="dw-title">${esc(isP ? rec.nombre : rec.titulo)}</h2>
      <div class="dw-tags">${stagePill(DR.kind, rec.etapa)}${isP ? prioPill(rec.prioridad) : ''}<span class="code">${esc((isP ? rec.codigo_ref : rec.codigo_fuente) || 'SIN CÓDIGO')}</span></div>
    </div>
    <button type="button" class="icon-btn icon-btn--lg" id="dw-close" data-action="close-drawer" aria-label="Cerrar ficha">${ic('x')}</button>`;
  let a = '';
  if (isP) {
    const wa = waUrl(rec.telefono);
    a += wa ? `<a class="qa qa--wa" href="${esc(wa)}" target="_blank" rel="noopener">${ic('wa')}<span>WhatsApp</span></a>` : `<span class="qa qa--off" title="Agrega un teléfono para usar WhatsApp">${ic('wa')}<span>WhatsApp</span></span>`;
    a += `<button type="button" class="qa qa--main" data-action="use-tpl">${ic('msg')}<span>Usar plantilla</span></button>`;
    if (rec.instagram) a += `<a class="qa" href="${esc(igUrl(rec.instagram))}" target="_blank" rel="noopener">${ic('ig')}<span>Instagram</span></a>`;
    if (rec.web) a += `<a class="qa" href="${esc(webUrl(rec.web))}" target="_blank" rel="noopener">${ic('globe')}<span>Web</span></a>`;
    if (rec.telefono) a += `<a class="qa" href="tel:${esc(String(rec.telefono).replace(/[^\d+]/g, ''))}">${ic('phone')}<span>Llamar</span></a>`;
    if (rec.email) a += `<a class="qa" href="mailto:${esc(rec.email)}">${ic('mail')}<span>Email</span></a>`;
    a += `<button type="button" class="qa" data-action="copy-ref">${ic('link')}<span>Copiar link de referido</span></button>`;
    a += `<button type="button" class="qa" data-action="copy-code">${ic('copy')}<span>Copiar código</span></button>`;
    a += `<button type="button" class="qa" data-action="new-o-from">${ic('ticket')}<span>Registrar oportunidad</span></button>`;
  } else {
    const p = findP(rec.prospecto_id);
    if (p) a += `<button type="button" class="qa qa--main" data-action="open" data-kind="p" data-id="${esc(p.id)}">${ic('users')}<span>Ver aliado: ${esc(p.nombre)}</span></button>`;
    a += `<button type="button" class="qa" data-action="copy-code">${ic('copy')}<span>Copiar código</span></button>`;
    if (p && p.telefono) a += `<a class="qa" href="${esc(waUrl(p.telefono))}" target="_blank" rel="noopener">${ic('wa')}<span>WhatsApp del aliado</span></a>`;
  }
  $('#dw-actions').innerHTML = a;
  const com = $('#dw-com');
  if (com) com.innerHTML = rec.etapa === 'Ganado'
    ? `<span>Comisión We Rock 10%</span><b class="mono">${fmtCOP(rec.comision)}</b><small>${fmtCOP(rec.valor)} × 10%</small>`
    : `<span>Comisión We Rock 10%</span><b class="mono muted">${rec.valor ? fmtCOP(Math.round(rec.valor * 0.1)) : '$0'}</b><small>Se causa al marcar la oportunidad como Ganado.</small>`;
}
function renderTimeline() {
  if (!DR) return; const rec = getRec(DR.kind, DR.id); const box = $('#dw-timeline'); if (!box || !rec) return;
  const acts = [...(rec.actividades || [])].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  box.innerHTML = acts.length ? acts.map((a) => `<li class="tl${a.auto ? ' tl--auto' : ''}">
    <span class="tl-dot tl-${esc(a.tipo)}" aria-hidden="true"></span>
    <div class="tl-b"><p class="tl-h"><b>${a.auto ? 'Cambio de etapa' : esc(ACT_TIPOS[a.tipo] || a.tipo)}</b><time datetime="${esc(a.fecha)}">${esc(fmtDateTime(a.fecha))}</time>${a.por ? `<span class="muted">· ${esc(a.por)}</span>` : ''}</p>
    ${a.texto ? `<p class="tl-t">${esc(a.texto)}</p>` : ''}</div>
    <button type="button" class="icon-btn icon-btn--sm" data-action="del-act" data-act="${esc(a.id)}" aria-label="Eliminar actividad del ${esc(fmtDateTime(a.fecha))}">${ic('x')}</button>
  </li>`).join('') : '<li class="tl-empty">Sin actividad todavía. Registra cada mensaje, llamada o visita: así se ve el avance y cuenta para la meta semanal.</li>';
}
function renderLinked() {
  const box = $('#dw-linked'); if (!box || !DR) return;
  const ops = S.oportunidades.filter((o) => o.prospecto_id === DR.id);
  box.innerHTML = `<h3>Oportunidades referidas <span class="count-pill">${ops.length}</span></h3>${ops.length ? `<ul class="linked">${ops.map((o) => `<li><button type="button" data-action="open" data-kind="o" data-id="${esc(o.id)}"><b>${esc(o.titulo)}</b>${stagePill('o', o.etapa)}<span class="mono">${o.valor ? fmtCOP(o.valor) : ''}</span></button></li>`).join('')}</ul>` : '<p class="muted small">Cuando este aliado refiera un evento, regístralo con "Registrar oportunidad" para que quede su código.</p>'}`;
}
function closeDrawer() {
  if (!DR) return; commitDrawer(); DR = null;
  const root = $('#drawer-root'); root.classList.remove('open'); document.body.classList.remove('locked');
  setTimeout(() => { if (!DR) root.innerHTML = ''; }, 220);
  if (drawerReturn && document.contains(drawerReturn)) drawerReturn.focus(); else $('#main').focus({ preventScroll: true });
  drawerReturn = null;
}
function commitDrawer() { if (!DR) return; $$('#drawer-root [data-f]').forEach((el) => commitField(el, true)); }
function commitField(el, quiet = false) {
  if (!DR) return; const { kind, id } = DR; const rec = getRec(kind, id); if (!rec) return;
  const k = el.dataset.f; let v = el.value;
  if (k === 'valor') { v = parseCOP(v); el.value = v ? fmtCOP(v) : ''; } else v = String(v).trim();
  if ((k === 'nombre' || k === 'titulo') && !v) { el.value = rec[k]; if (!quiet) toast('Este campo es obligatorio.', 'error'); return; }
  if (k === 'codigo_ref' || k === 'codigo_fuente') {
    v = normCode(v);
    if (k === 'codigo_fuente' && !v) { el.value = rec[k]; if (!quiet) toast('El código de fuente es obligatorio: es la prueba del 10%.', 'error'); return; }
    el.value = v;
  }
  if (rec[k] === v) return;
  if (k === 'etapa') { setEtapa(kind, rec, v); return; }
  rec[k] = v;
  if (kind === 'o' && k === 'prospecto_id' && v) {
    const p = findP(v);
    if (p && !rec.codigo_fuente) { rec.codigo_fuente = p.codigo_ref; const c = $('#f-codigo_fuente'); if (c) c.value = p.codigo_ref; }
    else if (p && rec.codigo_fuente !== p.codigo_ref && !quiet) toast(`Ojo: el código del aliado es ${p.codigo_ref}. Si este lead vino por él, actualiza el código de fuente.`, 'warn');
  }
  saveRec(kind, rec);
  if (!quiet) { renderDrawerChrome(); flashSaved(el); refresh(); }
}
function flashSaved(el) { const f = el.closest('.fld'); if (!f) return; f.classList.remove('saved'); void f.offsetWidth; f.classList.add('saved'); }
function setEtapa(kind, rec, etapa, opts2 = {}) {
  const old = rec.etapa; if (old === etapa) return;
  rec.etapa = etapa;
  rec.actividades = rec.actividades || [];
  rec.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', auto: true, etapa, texto: `${old} → ${etapa}`, por: S.ajustes.registrado_por });
  saveRec(kind, rec);
  if (DR && DR.kind === kind && DR.id === rec.id) { const sel = $('#dw-etapa'); if (sel) sel.value = etapa; renderDrawerChrome(); renderTimeline(); }
  if (!opts2.silent) {
    toast(kind === 'o' && etapa === 'Ganado' ? `Ganado. Comisión 10%: ${fmtCOP(rec.comision)}` : `${kind === 'p' ? rec.nombre : rec.titulo}: ${etapa}`, 'ok');
    refresh();
  }
}

// ============ Modales ============
let modalReturn = null;
function modal({ title, body, foot, onSubmit, wide, onMount }) {
  const root = $('#modal-root'); if (!root.innerHTML) modalReturn = document.activeElement;
  root.innerHTML = `<div class="mscrim" data-mclose></div>
  <form class="modal${wide ? ' modal--wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="m-title" novalidate>
    <header class="m-head"><h2 id="m-title">${title}</h2><button type="button" class="icon-btn" data-mclose aria-label="Cerrar">${ic('x')}</button></header>
    <div class="m-body">${body}</div>
    <footer class="m-foot">${foot}</footer>
  </form>`;
  const form = $('form', root);
  form.addEventListener('submit', (e) => { e.preventDefault(); if (onSubmit) onSubmit(form, e.submitter); });
  $$('[data-mclose]', root).forEach((b) => b.addEventListener('click', closeModal));
  root.classList.add('open');
  if (onMount) onMount(form);
  setTimeout(() => { const f = $('[autofocus]', form) || $('input:not([type=hidden]),select,textarea', form) || $('.m-foot .btn', form); if (f) f.focus(); }, 20);
  return form;
}
function closeModal() {
  const root = $('#modal-root'); if (!root.innerHTML) return;
  root.classList.remove('open'); root.innerHTML = '';
  if (modalReturn && document.contains(modalReturn)) modalReturn.focus();
  modalReturn = null;
}
function confirmDialog(msg, { title = '¿Seguro?', ok = 'Confirmar', danger = false, word = '' } = {}) {
  return new Promise((resolve) => {
    let done = false; const fin = (v) => { if (done) return; done = true; closeModal(); resolve(v); };
    const form = modal({
      title: esc(title),
      body: `<p class="m-text">${msg}</p>${word ? `<div class="fld"><label for="m-word">Escribe <b class="mono">${esc(word)}</b> para confirmar</label><input id="m-word" type="text" autocomplete="off" autofocus></div>` : ''}`,
      foot: `<button type="button" class="btn btn-ghost" data-cancel>Cancelar</button><button type="submit" class="btn ${danger ? 'btn-danger' : ''}">${esc(ok)}</button>`,
      onSubmit: () => {
        if (word && $('#m-word').value.trim().toUpperCase() !== word) { toast(`Escribe ${word} para confirmar.`, 'error'); $('#m-word').focus(); return; }
        fin(true);
      }
    });
    $('[data-cancel]', form).addEventListener('click', () => fin(false));
    $$('[data-mclose]', $('#modal-root')).forEach((b) => b.addEventListener('click', () => fin(false)));
    const obs = new MutationObserver(() => { if (!$('#modal-root').innerHTML) { obs.disconnect(); fin(false); } });
    obs.observe($('#modal-root'), { childList: true });
  });
}

// ---- Nuevo prospecto
function newProspect() {
  modal({
    title: 'Nuevo prospecto',
    body: `<div class="fgrid">
      <div class="fld fld--full"><label for="np-n">Nombre comercial <span class="req">obligatorio</span></label><input id="np-n" name="nombre" required autocomplete="off" autofocus></div>
      <div class="fld"><label for="np-t">Tipo</label><select id="np-t" name="tipo">${opts(Object.entries(TIPOS), 'venue')}</select></div>
      <div class="fld"><label for="np-m">Municipio</label><input id="np-m" name="municipio" list="np-dl" autocomplete="off"><datalist id="np-dl">${MUNICIPIOS.map((m) => `<option value="${m}">`).join('')}</datalist></div>
      <div class="fld"><label for="np-p">Prioridad</label><select id="np-p" name="prioridad">${opts(PRIORIDADES, 'B')}</select></div>
      <div class="fld"><label for="np-c">Canal sugerido</label><select id="np-c" name="canal_sugerido">${opts(CANALES, 'WhatsApp', 'Sin definir')}</select></div>
      <div class="fld"><label for="np-tel">Teléfono</label><input id="np-tel" name="telefono" type="tel" autocomplete="off"></div>
      <div class="fld"><label for="np-ig">Instagram</label><input id="np-ig" name="instagram" placeholder="@usuario" autocomplete="off"></div>
    </div><p class="hint">El código de referido se genera solo. Completas el resto en la ficha.</p>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn">${ic('plus')}Crear y abrir ficha</button>`,
    onSubmit: (form) => {
      const fd = Object.fromEntries(new FormData(form));
      if (!fd.nombre.trim()) { toast('Escribe el nombre del prospecto.', 'error'); $('#np-n').focus(); return; }
      const dup = S.prospectos.find((p) => flat(p.nombre) === flat(fd.nombre));
      if (dup) { closeModal(); toast('Ese prospecto ya existe. Abrimos su ficha.', 'warn'); openDrawer('p', dup.id); return; }
      const p = normP({ ...fd, etapa: 'Por contactar', proxima_accion: 'Primer contacto', proxima_fecha: today() });
      const taken = new Set(S.prospectos.map((x) => x.id));
      p.id = uniqueId(`${ID_PREFIX[p.tipo]}-${slug(p.nombre)}`, taken);
      const codes = new Set(S.prospectos.map((x) => x.codigo_ref)); let c = p.codigo_ref, i = 2; while (codes.has(c)) c = `${p.codigo_ref}${i++}`; p.codigo_ref = c;
      S.prospectos.push(p); saveRec('p', p, false);
      closeModal(); toast(`Prospecto creado: ${p.nombre}`); refresh(); openDrawer('p', p.id);
    }
  });
}
// ---- Nueva oportunidad
function newOpportunity(fromP) {
  const ps = [...S.prospectos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const chips = ['WR-WEB', 'WR-LI', 'WR-IG', 'WR-GBP', 'WR-SHOW'];
  modal({
    title: 'Nueva oportunidad',
    body: `<div class="fgrid">
      <div class="fld fld--full"><label for="no-t">Título <span class="req">obligatorio</span></label><input id="no-t" name="titulo" placeholder="Boda García · Hacienda X" autocomplete="off" autofocus></div>
      <div class="fld"><label for="no-c">Cliente final</label><input id="no-c" name="cliente" autocomplete="off"></div>
      <div class="fld"><label for="no-p">Aliado que la refirió</label><select id="no-p" name="prospecto_id">${opts(ps.map((p) => [p.id, p.nombre]), fromP ? fromP.id : '', 'Sin aliado')}</select></div>
      <div class="fld fld--full"><label for="no-cod">Código de fuente <span class="req">obligatorio</span></label><input id="no-cod" name="codigo_fuente" class="mono" list="no-dl" value="${fromP ? esc(fromP.codigo_ref) : ''}" placeholder="WR-WEB" autocomplete="off">
        <datalist id="no-dl">${[...new Set([...CODIGOS.map((c) => c[0]), ...ps.map((p) => p.codigo_ref)])].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
        <div class="chips chips--tight">${chips.map((c) => `<button type="button" class="chip mono" data-code="${c}">${c}</button>`).join('')}</div>
        <p class="hint">Es la prueba del origen para el 10%. Si llegó por WhatsApp, usa el código entre corchetes del mensaje.</p></div>
      <div class="fld"><label for="no-te">Tipo de evento</label><select id="no-te" name="tipo_evento">${opts(TIPOS_EVENTO, fromP && fromP.segmento === 'Bodas' ? 'Boda' : '', 'Sin definir')}</select></div>
      <div class="fld"><label for="no-f">Fecha del evento</label><input id="no-f" name="fecha_evento" type="date"></div>
      <div class="fld"><label for="no-v">Valor estimado (COP antes de IVA)</label><input id="no-v" name="valor" inputmode="numeric" class="mono" placeholder="$0" autocomplete="off"></div>
      <div class="fld"><label for="no-r">Registrado por</label><select id="no-r" name="registrado_por">${opts(REGISTRA, S.ajustes.registrado_por)}</select></div>
    </div><p class="hint">La fecha y hora de registro se guardan solas al crearla: es el primer timestamp de la regla del 10%.</p>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn">${ic('plus')}Registrar oportunidad</button>`,
    onMount: (form) => {
      $('#no-p', form).addEventListener('change', (e) => { const p = findP(e.target.value); const c = $('#no-cod', form); if (p && (!c.value || c.value.startsWith('WR-') && S.prospectos.some((x) => x.codigo_ref === c.value) || chips.includes(c.value))) c.value = p.codigo_ref; });
      $$('[data-code]', form).forEach((b) => b.addEventListener('click', () => { $('#no-cod', form).value = b.dataset.code; }));
      $('#no-v', form).addEventListener('blur', (e) => { const n = parseCOP(e.target.value); e.target.value = n ? fmtCOP(n) : ''; });
    },
    onSubmit: (form) => {
      const fd = Object.fromEntries(new FormData(form));
      if (!fd.titulo.trim()) { toast('Escribe un título para la oportunidad.', 'error'); $('#no-t').focus(); return; }
      if (!normCode(fd.codigo_fuente)) { toast('El código de fuente es obligatorio: es la prueba del 10%.', 'error'); $('#no-cod').focus(); return; }
      const p = findP(fd.prospecto_id);
      const now = nowISO();
      const o = normO({ ...fd, municipio: p ? p.municipio : '', etapa: 'Lead nuevo', fecha_registro: now, creado: now, proxima_accion: 'Calificar y cotizar', proxima_fecha: today() });
      o.id = uniqueId(uid('op'), new Set(S.oportunidades.map((x) => x.id)));
      o.actividades.push({ id: uid('a'), fecha: now, tipo: 'nota', texto: `Lead registrado con código ${o.codigo_fuente}`, por: o.registrado_por });
      S.oportunidades.push(o); saveRec('o', o, false);
      if (p) { p.actividades = p.actividades || []; p.actividades.push({ id: uid('a'), fecha: now, tipo: 'nota', texto: `Refirió la oportunidad "${o.titulo}"` }); saveRec('p', p); }
      closeModal(); toast('Oportunidad registrada. Registro 10% guardado.'); refresh(); openDrawer('o', o.id);
    }
  });
}
// ---- Hecho
function openDone(kind, id) {
  const rec = getRec(kind, id); if (!rec) return; const isP = kind === 'p';
  const etapas = isP ? ETAPAS_P : ETAPAS_O;
  const next = isP && rec.etapa === 'Por contactar' ? 'Contactado' : rec.etapa;
  const tipo = isP ? ({ Visita: 'visita', Llamada: 'llamada' }[rec.canal_sugerido] || 'mensaje') : 'llamada';
  const name = isP ? rec.nombre : rec.titulo;
  modal({
    title: `Hecho: ${esc(name)}`,
    body: `<div class="fgrid">
      <div class="fld"><label for="d-t">Qué hiciste</label><select id="d-t" name="tipo">${opts(Object.entries(ACT_TIPOS), tipo)}</select></div>
      <div class="fld"><label for="d-e">Etapa</label><select id="d-e" name="etapa">${opts(etapas, next)}</select></div>
      <div class="fld fld--full"><label for="d-x">Detalle</label><textarea id="d-x" name="texto" rows="2" autofocus>${esc(rec.proxima_accion)}</textarea></div>
      <div class="fld fld--grow"><label for="d-na">Siguiente acción</label><input id="d-na" name="accion" value="Hacer seguimiento" autocomplete="off"></div>
      <div class="fld"><label for="d-nf">Fecha</label><input id="d-nf" name="fecha" type="date" value="${addDays(today(), 3)}"></div>
    </div>
    <div class="chips" role="group" aria-label="Fecha rápida"><button type="button" class="chip" data-d="1">Mañana</button><button type="button" class="chip" data-d="3">En 3 días</button><button type="button" class="chip" data-d="7">En 1 semana</button><button type="button" class="chip" data-d="14">En 2 semanas</button><button type="button" class="chip chip--ghost" data-d="">Sin siguiente acción</button></div>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn">${ic('check')}Guardar</button>`,
    onMount: (form) => $$('[data-d]', form).forEach((b) => b.addEventListener('click', () => { $('#d-nf', form).value = b.dataset.d === '' ? '' : addDays(today(), Number(b.dataset.d)); if (b.dataset.d === '') $('#d-na', form).value = ''; })),
    onSubmit: (form) => {
      const fd = Object.fromEntries(new FormData(form));
      rec.actividades = rec.actividades || [];
      rec.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: fd.tipo, texto: fd.texto.trim() || rec.proxima_accion || ACT_TIPOS[fd.tipo], por: S.ajustes.registrado_por });
      rec.proxima_accion = fd.fecha ? (fd.accion.trim() || 'Hacer seguimiento') : fd.accion.trim();
      rec.proxima_fecha = fd.fecha || '';
      if (fd.etapa !== rec.etapa) setEtapa(kind, rec, fd.etapa, { silent: true }); else saveRec(kind, rec);
      closeModal(); toast(fd.fecha ? `Listo. Siguiente: ${relDay(fd.fecha).toLowerCase()}.` : 'Listo. Sin siguiente acción agendada.'); refresh();
      if (DR && DR.id === rec.id) openDrawer(kind, rec.id, true);
    }
  });
}
// ---- Plantilla para prospecto
function fillTemplate(text, p) {
  const first = (p.contacto_nombre || '').trim().split(/\s+/)[0];
  const map = { nombre: first || `equipo de ${p.nombre}`, empresa: p.nombre, municipio: p.municipio || 'la Sabana', codigo: p.codigo_ref, link: refLink(p.codigo_ref), firma: (S.ajustes.firma || '').trim() || '[tu nombre]' };
  return text.replace(/\{(\w+)\}/g, (m, k, off, str) => {
    if (!(k in map)) return m; let v = map[k];
    const before = str.slice(0, off).replace(/[ \t]+$/, '');
    if (!before || /[.!?¡¿\n]$/.test(before)) v = v.charAt(0).toUpperCase() + v.slice(1);
    return v;
  });
}
function openTemplate(p) {
  const tpls = getTemplates(); const sug = tpls.filter((t) => t.para.includes(p.tipo)); const rest = tpls.filter((t) => !t.para.includes(p.tipo));
  const ordered = [...sug, ...rest]; const first = ordered[0];
  const wa = !!waNumber(p.telefono);
  modal({
    title: `Plantilla para ${esc(p.nombre)}`, wide: true,
    body: `<div class="fld"><label for="t-sel">Plantilla</label><select id="t-sel">${ordered.map((t) => `<option value="${t.id}">${esc(t.titulo)}${sug.includes(t) ? ' · sugerida' : ''}</option>`).join('')}</select></div>
      <div class="fld"><label for="t-txt">Mensaje (puedes ajustarlo antes de enviar)</label><textarea id="t-txt" rows="11" class="tpl-text">${esc(fillTemplate(first.texto, p))}</textarea><p class="hint" id="t-pend"></p></div>
      <fieldset class="checks"><legend class="sr-only">Al enviar</legend>
        <label><input type="checkbox" id="t-log" checked> Registrar mensaje en la actividad</label>
        ${p.etapa === 'Por contactar' ? '<label><input type="checkbox" id="t-stage" checked> Mover a "Contactado"</label>' : ''}
        <label><input type="checkbox" id="t-fu" checked> Agendar seguimiento en 4 días</label>
      </fieldset>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button>
      ${p.instagram ? `<button type="submit" class="btn btn-ghost" value="ig">${ic('ig')}Copiar y abrir Instagram</button>` : ''}
      <button type="submit" class="btn ${wa ? 'btn-ghost' : ''}" value="copy">${ic('copy')}Copiar</button>
      ${wa ? `<button type="submit" class="btn" value="wa">${ic('wa')}Abrir en WhatsApp</button>` : ''}`,
    onMount: (form) => {
      const pend = () => { const m = $('#t-txt', form).value.match(/\[[^\]]+\]/g); $('#t-pend', form).innerHTML = m ? `${ic('alert')} Completa antes de enviar: ${[...new Set(m)].map((x) => `<code>${esc(x)}</code>`).join(' ')}` : ''; };
      $('#t-sel', form).addEventListener('change', (e) => { const t = tpls.find((x) => x.id === e.target.value); $('#t-txt', form).value = fillTemplate(t.texto, p); pend(); });
      $('#t-txt', form).addEventListener('input', pend); pend();
    },
    onSubmit: (form, btn) => {
      const text = $('#t-txt', form).value; const how = btn ? btn.value : 'copy';
      const tpl = tpls.find((x) => x.id === $('#t-sel', form).value);
      const log = $('#t-log', form).checked; const stage = $('#t-stage', form) && $('#t-stage', form).checked; const fu = $('#t-fu', form).checked;
      if (how === 'wa') window.open(waUrl(p.telefono, text), '_blank', 'noopener');
      else { copyText(text, how === 'ig' ? 'Mensaje copiado. Pégalo en el DM.' : 'Mensaje copiado.'); if (how === 'ig') window.open(igUrl(p.instagram), '_blank', 'noopener'); }
      if (log) { p.actividades = p.actividades || []; p.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'mensaje', texto: `Plantilla ${tpl.titulo} por ${how === 'wa' ? 'WhatsApp' : how === 'ig' ? 'Instagram' : 'mensaje copiado'}`, por: S.ajustes.registrado_por }); }
      if (fu) { p.proxima_accion = 'Seguimiento al mensaje'; p.proxima_fecha = addDays(today(), 4); }
      if (stage) setEtapa('p', p, 'Contactado', { silent: true }); else if (log || fu) saveRec('p', p);
      closeModal(); if (how === 'wa') toast('WhatsApp abierto con el mensaje.'); refresh();
      if (DR && DR.id === p.id) openDrawer('p', p.id, true);
    }
  });
}

// ============ Importar / exportar ============
function download(name, content, type) {
  const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function exportJSON() {
  if (DR) commitDrawer();
  const a = S.ajustes;
  const data = { version: 1, app: 'lakasa-crm', exportado: nowISO(), prospectos: S.prospectos, oportunidades: S.oportunidades, ajustes: { meta_semanal: a.meta_semanal, registrado_por: a.registrado_por, firma: a.firma, plantillas: a.plantillas } };
  download(`lakasa-crm-${today()}.json`, JSON.stringify(data, null, 2), 'application/json');
  a.ultima_copia = nowISO(); saveAjustes(); renderSideFoot(); if (route().name === 'hoy' || route().name === 'ajustes') refresh();
  toast(`Copia descargada: lakasa-crm-${today()}.json. Guárdala en Drive.`);
}
function csvCell(v) { v = v == null ? '' : String(v); return /[";\n\r,]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }
function exportCSV(kind) {
  const list = listOf(kind); if (!list.length) { toast('No hay registros para exportar.', 'warn'); return; }
  const cols = kind === 'p' ? [...P_FIELDS, 'num_actividades', 'ultima_actividad', 'creado', 'actualizado'] : [...O_FIELDS, 'valor', 'comision', 'aliado', 'creado', 'actualizado'];
  const rows = list.map((r) => cols.map((c) => {
    if (c === 'num_actividades') return (r.actividades || []).length;
    if (c === 'ultima_actividad') { const l = [...(r.actividades || [])].sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0]; return l ? `${l.fecha.slice(0, 10)} ${ACT_TIPOS[l.tipo]}: ${l.texto}` : ''; }
    if (c === 'aliado') return (findP(r.prospecto_id) || {}).nombre || '';
    return r[c];
  }).map(csvCell).join(';'));
  download(`lakasa-crm-${kind === 'p' ? 'prospectos' : 'oportunidades'}-${today()}.csv`, '﻿' + [cols.join(';'), ...rows].join('\r\n'), 'text/csv;charset=utf-8');
  toast(`CSV de ${kind === 'p' ? 'prospectos' : 'oportunidades'} descargado.`);
}
function readFile(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsText(file, 'utf-8'); }); }
async function importJSONFile(file) {
  let data;
  try { data = JSON.parse(await readFile(file)); } catch (e) { toast('El archivo no es un JSON válido.', 'error'); return; }
  if (Array.isArray(data)) data = { prospectos: data };
  if (!data || (!Array.isArray(data.prospectos) && !Array.isArray(data.oportunidades))) { toast('El archivo no tiene "prospectos" ni "oportunidades".', 'error'); return; }
  confirmImport(data, file.name);
}
function confirmImport(data, label) {
  const np = (data.prospectos || []).length, no = (data.oportunidades || []).length;
  const backup = data.app === 'lakasa-crm' && data.ajustes;
  modal({
    title: 'Importar base',
    body: `<div class="imp-sum"><p class="mono small">${esc(label)}</p><ul><li><span><b>${fmtNum(np)}</b> prospectos</span></li><li><span><b>${fmtNum(no)}</b> oportunidades</span></li></ul></div>
      <p class="m-text">Se combinan con lo que ya tienes, sin duplicar: los registros con el mismo <span class="mono">id</span> conservan la versión editada más reciente y suman sus actividades.</p>
      ${backup ? '<label class="checks"><input type="checkbox" id="imp-aj" checked> Restaurar también ajustes y plantillas de la copia</label>' : ''}`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn btn-lime">${ic('up')}Importar</button>`,
    onSubmit: async () => {
      const withAj = backup && $('#imp-aj') && $('#imp-aj').checked;
      const rp = mergeInto('p', data.prospectos || []); const ro = mergeInto('o', data.oportunidades || []);
      if (withAj) { const a = data.ajustes; Object.assign(S.ajustes, { meta_semanal: Number(a.meta_semanal) || S.ajustes.meta_semanal, registrado_por: a.registrado_por || S.ajustes.registrado_por, firma: a.firma ?? S.ajustes.firma, plantillas: a.plantillas || S.ajustes.plantillas }); }
      await persistAll(rp.changed, ro.changed, withAj);
      closeModal();
      const parts = [];
      if (np) parts.push(`${rp.nuevos} prospectos nuevos, ${rp.act} actualizados`);
      if (no) parts.push(`${ro.nuevos} oportunidades nuevas, ${ro.act} actualizadas`);
      const skip = rp.igual + ro.igual; const bad = rp.invalidos + ro.invalidos;
      toast(`Importado: ${parts.join(' · ')}${skip ? `. ${skip} sin cambios` : ''}${bad ? `. ${bad} sin nombre, omitidos` : ''}.`, 'ok', 6000);
      render();
    }
  });
}
async function persistAll(ps, os, aj) {
  if (Store.mode === 'local') return Store.saveLocal();
  if (ps.length) await Store.put('prospectos', ps);
  if (os.length) await Store.put('oportunidades', os);
  if (aj) await saveAjustes();
}
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const cnt = (ch) => first.split(ch).length;
  const delim = cnt(';') > cnt(',') && cnt(';') >= cnt('\t') ? ';' : cnt('\t') > cnt(',') ? '\t' : ',';
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"' && f === '') q = true;
    else if (c === delim) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim() !== ''));
}
function guessField(h) {
  const n = norm(h).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  for (const [k, al] of Object.entries(CSV_ALIAS)) if (al.includes(n)) return k;
  for (const [k, al] of Object.entries(CSV_ALIAS)) if (al.some((a) => a.length > 3 && n.includes(a))) return k;
  return '';
}
async function importCSVFile(file) {
  let rows;
  try { rows = parseCSV(await readFile(file)); } catch (e) { toast('No se pudo leer el CSV.', 'error'); return; }
  if (rows.length < 2) { toast('El CSV necesita una fila de encabezados y al menos una fila de datos.', 'error'); return; }
  const headers = rows[0].map((h) => String(h).trim()); const data = rows.slice(1);
  const used = new Set();
  const guesses = headers.map((h) => { const g = guessField(h); if (g && !used.has(g)) { used.add(g); return g; } return ''; });
  modal({
    title: 'Importar prospectos desde CSV', wide: true,
    body: `<p class="m-text"><b>${fmtNum(data.length)}</b> filas en <span class="mono">${esc(file.name)}</span>. Elige a qué campo del CRM va cada columna. Lo que quede en "No importar" se ignora.</p>
    <div class="tablewrap map-wrap"><table class="tbl tbl--plain map"><thead><tr><th scope="col">Columna del archivo</th><th scope="col">Ejemplo</th><th scope="col">Campo del CRM</th></tr></thead><tbody>
    ${headers.map((h, i) => `<tr><td><b>${esc(h || `Columna ${i + 1}`)}</b></td><td class="small muted">${esc((data.find((r) => r[i]) || [])[i] || '').slice(0, 48)}</td>
      <td><label class="sr-only" for="map-${i}">Campo para ${esc(h)}</label><select id="map-${i}" data-col="${i}">${opts(P_FIELDS.map((k) => [k, P_LABELS[k]]), guesses[i], 'No importar')}</select></td></tr>`).join('')}
    </tbody></table></div>
    <p class="hint">Obligatorio: una columna con el <b>Nombre</b>. Si no hay id, se crea uno y se combinan los prospectos con el mismo nombre.</p>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn btn-lime">${ic('up')}Importar ${fmtNum(data.length)} filas</button>`,
    onSubmit: async (form) => {
      const map = $$('[data-col]', form).map((s) => s.value);
      if (!map.includes('nombre')) { toast('Asigna una columna al campo Nombre.', 'error'); return; }
      const dupField = map.filter(Boolean).find((v, i, a) => a.indexOf(v) !== i);
      if (dupField) { toast(`El campo ${P_LABELS[dupField]} está asignado a dos columnas.`, 'error'); return; }
      const raws = data.map((r) => { const o = {}; map.forEach((k, i) => { if (k) o[k] = (r[i] || '').trim(); }); return o; });
      const res = mergeInto('p', raws);
      await persistAll(res.changed, [], false);
      closeModal();
      toast(`CSV importado: ${res.nuevos} nuevos, ${res.act} actualizados${res.igual ? `, ${res.igual} sin cambios` : ''}${res.invalidos ? `, ${res.invalidos} sin nombre` : ''}.`, 'ok', 6000);
      render();
    }
  });
}
async function probeSeed() {
  // Solo en local: en el sitio publicado el archivo no existe y no queremos un 404 en consola.
  const h = location.hostname;
  if (!(h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || h.endsWith('.localhost'))) return;
  try {
    const r = await fetch('./data/prospectos.json', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (j && Array.isArray(j.prospectos) && j.prospectos.length) { S.seed = j; if (route().name === 'hoy' || route().name === 'ajustes' || route().name === 'prospectos') render(); }
  } catch (e) { /* la base inicial solo existe en local */ }
}

// ============ Portapapeles y avisos ============
function copyText(text, okMsg = 'Copiado.') {
  const fallback = () => {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove();
    toast(ok ? okMsg : 'No se pudo copiar. Selecciona el texto y cópialo a mano.', ok ? 'ok' : 'error');
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => toast(okMsg), fallback);
  else fallback();
}
function toast(msg, type = 'ok', ms = 3600) {
  const box = $('#toasts'); const el = document.createElement('div');
  el.className = `toast toast--${type}`; el.innerHTML = `${ic(type === 'error' || type === 'warn' ? 'alert' : 'check')}<span>${esc(msg)}</span>`;
  box.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 260); }, ms);
}

// ============ Eventos ============
async function onAction(btn, e) {
  const a = btn.dataset.action; const kind = btn.dataset.kind; const id = btn.dataset.id;
  const rec = DR ? getRec(DR.kind, DR.id) : null;
  switch (a) {
    case 'open': e.preventDefault(); openDrawer(kind, id); break;
    case 'hecho': openDone(kind, id); break;
    case 'new-p': newProspect(); break;
    case 'new-o': newOpportunity(); break;
    case 'new-o-from': if (rec) newOpportunity(rec); break;
    case 'close-drawer': closeDrawer(); break;
    case 'export-json': exportJSON(); break;
    case 'export-csv-p': exportCSV('p'); break;
    case 'export-csv-o': exportCSV('o'); break;
    case 'import-json': $('#file-json').click(); break;
    case 'import-csv': $('#file-csv').click(); break;
    case 'load-seed': if (S.seed) confirmImport(S.seed, 'Base inicial · data/prospectos.json'); break;
    case 'view': UI[btn.dataset.v] = btn.dataset.val; saveUI(); $$(`[data-v="${btn.dataset.v}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === btn))); refresh(); break;
    case 'tipo-chip': FP.tipo = btn.dataset.val || ''; render(); break;
    case 'clear-filters': { const F = kind === 'o' ? FO : FP; Object.keys(F).forEach((k) => { F[k] = ''; }); render(); break; }
    case 'copy-ref': if (rec) copyText(refLink(rec.codigo_ref), 'Link de referido copiado.'); break;
    case 'copy-code': if (rec) copyText(DR.kind === 'p' ? rec.codigo_ref : rec.codigo_fuente, 'Código copiado.'); break;
    case 'use-tpl': if (rec) { commitDrawer(); openTemplate(rec); } break;
    case 'quick-date': {
      const inp = $('#dw-pf'); if (!inp) break;
      inp.value = btn.dataset.days === '' ? '' : addDays(today(), Number(btn.dataset.days));
      if (btn.dataset.days !== '' && !$('#dw-pa').value.trim()) $('#dw-pa').value = 'Hacer seguimiento';
      commitField($('#dw-pa')); commitField(inp); break;
    }
    case 'del-act': {
      if (!rec) break;
      if (!(await confirmDialog('Se elimina esta actividad del historial.', { title: 'Eliminar actividad', ok: 'Eliminar', danger: true }))) break;
      rec.actividades = (rec.actividades || []).filter((x) => x.id !== btn.dataset.act); saveRec(DR.kind, rec); renderTimeline(); refresh(); toast('Actividad eliminada.');
      break;
    }
    case 'del-rec': {
      if (!rec) break; const k = DR.kind; const name = k === 'p' ? rec.nombre : rec.titulo;
      const linked = k === 'p' ? S.oportunidades.filter((o) => o.prospecto_id === rec.id).length : 0;
      if (!(await confirmDialog(`Vas a eliminar <b>${esc(name)}</b> con todo su historial.${linked ? ` Tiene ${linked} oportunidad(es) vinculada(s): se conservan, pero sin aliado.` : ''} No se puede deshacer.`, { title: 'Eliminar registro', ok: 'Eliminar', danger: true }))) break;
      DR = null; $('#drawer-root').classList.remove('open'); $('#drawer-root').innerHTML = ''; document.body.classList.remove('locked');
      if (k === 'p') { S.prospectos = S.prospectos.filter((p) => p.id !== rec.id); const ch = S.oportunidades.filter((o) => o.prospecto_id === rec.id); ch.forEach((o) => { o.prospecto_id = ''; }); if (ch.length) Store.put('oportunidades', ch); }
      else S.oportunidades = S.oportunidades.filter((o) => o.id !== rec.id);
      await Store.del(storeOf(k), rec.id); toast(`Eliminado: ${name}`); refresh(); $('#main').focus({ preventScroll: true });
      break;
    }
    case 'tpl-copy': copyText($(`#tpl-${id}`).value, 'Plantilla copiada.'); break;
    case 'tpl-reset': delete S.ajustes.plantillas[id]; saveAjustes(); renderPlantillas(); toast('Plantilla restaurada.'); break;
    case 'reset-all': {
      if (!(await confirmDialog('Se borran <b>todos</b> los prospectos, oportunidades y ajustes de este navegador. Te recomendamos exportar una copia antes.', { title: 'Borrar todos los datos', ok: 'Sí, continuar', danger: true }))) break;
      if (!(await confirmDialog('Última confirmación. Esta acción no se puede deshacer.', { title: 'Confirmar borrado', ok: 'Borrar todo', danger: true, word: 'BORRAR' }))) break;
      await Store.clearAll(); S.prospectos = []; S.oportunidades = []; S.ajustes = defAjustes(); await saveAjustes();
      toast('Datos borrados.'); location.hash = '#/hoy'; render();
      break;
    }
    default: break;
  }
}
function bind() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (btn && !btn.closest('[aria-disabled="true"]')) { onAction(btn, e); return; }
    const sortB = e.target.closest('[data-sort]');
    if (sortB) { const kind = sortB.closest('table').dataset.kind; const S2 = kind === 'p' ? UI.pSort : UI.oSort; const k = sortB.dataset.sort; if (S2.k === k) S2.d *= -1; else { S2.k = k; S2.d = 1; } saveUI(); refresh(); const nb = $(`table[data-kind="${kind}"] [data-sort="${k}"]`); if (nb) nb.focus(); return; }
    const open = e.target.closest('[data-open]');
    if (open && !e.target.closest('select, a, button, label, input')) openDrawer(open.dataset.open.slice(0, 1), open.dataset.open.slice(2));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if ($('#modal-root').innerHTML) { closeModal(); e.preventDefault(); return; } if (DR) { closeDrawer(); e.preventDefault(); return; } }
    if (e.key === 'Tab') trapFocus(e);
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('[data-open]')) { e.preventDefault(); openDrawer(t.dataset.open.slice(0, 1), t.dataset.open.slice(2)); return; }
    if (e.key === '/' && !t.closest('input, textarea, select, [contenteditable]')) { const s = $('[data-filter$=":q"]'); if (s) { e.preventDefault(); s.focus(); s.select(); } }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && t.id === 'dw-ax') { e.preventDefault(); $('#dw-addact').requestSubmit(); }
  });
  const onFilter = (el) => { const [kind, k] = el.dataset.filter.split(':'); (kind === 'p' ? FP : FO)[k] = el.value; if (kind === 'p' && k === 'tipo') return render(); if (kind === 'p') updateProspectos(); else updateOportunidades(); };
  const debFilter = debounce(onFilter, 120);
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('[data-filter]') && el.type === 'search') debFilter(el);
    if (el.matches('[data-tpl-edit]')) saveTpl(el);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-filter]')) onFilter(el);
    else if (el.matches('[data-move]')) { const [k] = el.dataset.move.split(':'); const id = el.dataset.move.slice(2); const r = getRec(k, id); if (r) setEtapa(k, r, el.value); }
    else if (el.closest('#drawer-root') && el.matches('[data-f]')) commitField(el);
    else if (el.matches('[data-aj]')) {
      const k = el.dataset.aj; let v = el.value;
      if (k === 'meta_semanal') { v = Math.max(1, Math.min(500, parseInt(v, 10) || 15)); el.value = v; }
      S.ajustes[k] = typeof v === 'string' ? v.trim() : v; saveAjustes(); toast('Ajuste guardado.'); renderSideFoot();
    }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'dw-addact') return; e.preventDefault(); if (!DR) return;
    const rec = getRec(DR.kind, DR.id); const texto = $('#dw-ax').value.trim(); const tipo = $('#dw-at').value; const d = $('#dw-ad').value || today();
    if (!texto && tipo === 'nota') { toast('Escribe la nota.', 'error'); $('#dw-ax').focus(); return; }
    const fecha = d === today() ? nowISO() : new Date(`${d}T12:00:00`).toISOString();
    rec.actividades = rec.actividades || []; rec.actividades.push({ id: uid('a'), fecha, tipo, texto, por: S.ajustes.registrado_por });
    saveRec(DR.kind, rec); $('#dw-ax').value = ''; renderTimeline(); refresh();
    toast(`Actividad registrada: ${ACT_TIPOS[tipo]}.`);
    if (DR.kind === 'p' && rec.etapa === 'Por contactar' && CONTACT_TYPES.includes(tipo)) toast('¿Ya hubo contacto? Puedes mover la etapa a "Contactado".', 'warn', 4500);
  });
  // Arrastrar y soltar en kanban
  let drag = null;
  document.addEventListener('dragstart', (e) => {
    const card = e.target.closest && e.target.closest('.kcard'); if (!card) return;
    drag = { kind: card.closest('.kanban').dataset.kind, id: card.dataset.id };
    e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', card.dataset.id); } catch (er) { /* IE */ }
    setTimeout(() => card.classList.add('dragging'), 0);
  });
  document.addEventListener('dragend', () => { $$('.dragging').forEach((c) => c.classList.remove('dragging')); $$('.kcol.over').forEach((c) => c.classList.remove('over')); drag = null; });
  document.addEventListener('dragover', (e) => { const col = e.target.closest && e.target.closest('.kcol'); if (!col || !drag) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; $$('.kcol.over').forEach((c) => c !== col && c.classList.remove('over')); col.classList.add('over'); });
  document.addEventListener('dragleave', (e) => { const col = e.target.closest && e.target.closest('.kcol'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('over'); });
  document.addEventListener('drop', (e) => {
    const col = e.target.closest && e.target.closest('.kcol'); if (!col || !drag) return; e.preventDefault();
    const r = getRec(drag.kind, drag.id); if (r && r.etapa !== col.dataset.etapa) setEtapa(drag.kind, r, col.dataset.etapa);
    col.classList.remove('over'); drag = null;
  });
  $('#file-json').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importJSONFile(f); });
  $('#file-csv').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importCSVFile(f); });
  window.addEventListener('hashchange', () => { if (DR) closeDrawer(); closeModal(); render(); });
  window.addEventListener('resize', debounce(() => renderNav(route().name), 200));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && DR) commitDrawer(); });
  window.addEventListener('beforeunload', () => { if (DR) commitDrawer(); });
}
const saveTpl = debounce((el) => {
  const id = el.dataset.tplEdit; const t = TPL_DEFAULT.find((x) => x.id === id);
  if (el.value === t.texto) delete S.ajustes.plantillas[id]; else S.ajustes.plantillas[id] = el.value;
  saveAjustes(); const s = el.closest('.tpl').querySelector('.tpl-saved'); if (s) { s.textContent = 'Guardado'; setTimeout(() => { s.textContent = ''; }, 1500); }
}, 450);
function trapFocus(e) {
  const scope = $('#modal-root').innerHTML ? $('#modal-root .modal') : DR ? $('#drawer-root .drawer') : null; if (!scope) return;
  const f = $$('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])', scope).filter((x) => x.getClientRects().length);
  if (!f.length) return; const first = f[0], last = f[f.length - 1];
  if (!scope.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

// ============ Inicio ============
async function init() {
  bind();
  await Store.init();
  try {
    const d = await Store.loadAll();
    S.prospectos = d.prospectos.map(normP).filter((p) => p && p.id);
    S.oportunidades = d.oportunidades.map(normO).filter((o) => o && o.id);
    S.ajustes = Object.assign(defAjustes(), d.ajustes || {});
  } catch (e) {
    console.warn(e); S.ajustes = defAjustes(); toast('No se pudieron leer los datos guardados.', 'error');
  }
  if (!S.ajustes.plantillas) S.ajustes.plantillas = {};
  render();
  if (!S.prospectos.length) probeSeed();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
