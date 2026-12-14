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
const TIPOS = { venue: 'Venue', wedding_planner: 'Wedding planner', fotografo: 'Fotógrafo', hotel: 'Hotel', agencia_btl: 'Agencia BTL', productora: 'Productora', corporativo: 'Corporativo', colegio: 'Colegio', universidad: 'Universidad', restaurante: 'Restaurante', cafe: 'Café', bar: 'Bar', artista: 'Artista', otro: 'Otro' };
const ZONAS = ['Sabana Centro', 'Sabana Occidente', 'Oriente', 'Norte de Bogotá', 'Bogotá centro y otros', 'Otra'];
const CONFIANZA = ['alta', 'media', 'baja'];
const TIPO_ALIAS = { planner: 'wedding_planner', weddingplanner: 'wedding_planner', fotografa: 'fotografo', fotografia: 'fotografo', foto: 'fotografo', hacienda: 'venue', salon: 'venue', finca: 'venue', agencia: 'agencia_btl', btl: 'agencia_btl', empresa: 'corporativo', restaurant: 'restaurante', cafeteria: 'cafe', gastrobar: 'bar', escuela: 'colegio', musico: 'artista', banda: 'artista', orquesta: 'artista' };
const TIPO_PREFIX = { venue: 'VEN', wedding_planner: 'WP', fotografo: 'FOT', hotel: 'HOT', agencia_btl: 'BTL', productora: 'PROD', corporativo: 'CORP', colegio: 'COL', universidad: 'UNI', restaurante: 'RES', cafe: 'CAF', bar: 'BAR', artista: 'ART', otro: 'ALI' };
const ID_PREFIX = { venue: 'ven', wedding_planner: 'wp', fotografo: 'fot', hotel: 'hot', agencia_btl: 'btl', productora: 'prod', corporativo: 'corp', colegio: 'col', universidad: 'uni', restaurante: 'res', cafe: 'caf', bar: 'bar', artista: 'art', otro: 'ali' };
const SEGMENTOS = ['Bodas', 'Corporativo', 'Venues', 'Educación', 'Artistas', 'Aliados'];
const SEG_BY_TIPO = { venue: 'Venues', hotel: 'Venues', wedding_planner: 'Bodas', fotografo: 'Bodas', agencia_btl: 'Corporativo', productora: 'Corporativo', corporativo: 'Corporativo', restaurante: 'Venues', cafe: 'Venues', bar: 'Venues', colegio: 'Educación', universidad: 'Educación', artista: 'Artistas', otro: 'Aliados' };
const PRIORIDADES = ['A', 'B', 'C'];
const FORMATOS = ['DJ', 'Selector/a', 'Solista', 'Dúo', 'Trío', 'Grupo musical', 'Orquesta', 'Show especial'];
const NIVELES = ['emergente', 'en crecimiento', 'consolidado'];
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

// Eventos confirmados
const ESTADOS_E = ['Confirmado', 'En preparación', 'Listo para el evento', 'Realizado', 'Cerrado y pagado', 'Cancelado'];
const ACTIVOS_E = ['Confirmado', 'En preparación', 'Listo para el evento'];
const COL_E = [['#c8d400', '#17150f'], ['#f2e52b', '#17150f'], ['#17150f', '#c8d400'], ['#7e5b23', '#fbf8f1'], ['#4d5a00', '#fbf8f1'], ['transparent', '#6f695c']];
const EQUIPOS = [['sonido', 'Sonido'], ['iluminacion', 'Iluminación'], ['backline', 'Backline'], ['video', 'Video / LED'], ['tarima', 'Tarima'], ['dj', 'Cabina DJ'], ['streaming', 'Streaming']];
const CHECK_DEFAULT = [['visita', 'Visita técnica'], ['rider', 'Rider confirmado'], ['cronograma', 'Cronograma enviado'], ['transporte', 'Transporte'], ['montaje', 'Montaje confirmado con el lugar'], ['anticipo', 'Pago anticipo'], ['saldo', 'Pago saldo'], ['resena', 'Reseña solicitada post-evento']];
const COM_ESTADOS = [['pendiente', 'Pendiente'], ['facturada', 'Facturada'], ['pagada', 'Pagada']];
const ARTISTAS_DEFAULT = ['Grupo Aché', 'Da Get Up', 'Sr Moon', 'La Pola'];
const ROLES_CREW = ['Coordinador', 'Ingeniero de sonido', 'Luces', 'Video / LED', 'Backline', 'Roadie', 'Stage manager', 'DJ', 'Conductor', 'Producción'];
const E_FIELDS = ['id', 'titulo', 'cliente_nombre', 'cliente_telefono', 'cliente_correo', 'oportunidad_id', 'prospecto_id', 'codigo_fuente', 'tipo_evento', 'paquete', 'fecha', 'hora_montaje', 'hora_inicio', 'hora_fin', 'hora_desmontaje', 'lugar', 'municipio', 'direccion', 'maps_url', 'invitados', 'proveedores', 'contrato_fecha', 'anticipo_fecha', 'saldo_fecha', 'comision_estado', 'estado', 'notas', 'resultado'];
const TPL_EVENTO = [
  { id: 'EV1', titulo: 'Recordatorio al cliente', cuando: '3 a 5 días antes del evento', para: [],
    texto: 'Hola {cliente}, te escribe {firma} de La Kasa Crea. Te confirmamos los detalles de {evento}:\n\nFecha: {fecha}\nMontaje: {montaje}\nInicio: {hora}\nLugar: {lugar}\nDirección: {direccion}\n\n¿Nos confirmas el nombre y teléfono del contacto en sitio y el acceso para el montaje? Quedamos atentos.' },
  { id: 'EV2', titulo: 'Llamado al crew', cuando: '2 o 3 días antes, al grupo del crew', para: [],
    texto: 'Hola equipo, llamado para {evento}.\n\nFecha: {fecha}\nLlegada y montaje: {montaje}\nInicio: {hora}\nLugar: {lugar}\nDirección: {direccion}\nUbicación: {maps}\nArtistas: {artistas}\n\nCronograma:\n{cronograma}\n\nCrew:\n{crew}\n\nPor favor confirma que estás. Gracias.' },
  { id: 'EV3', titulo: 'Cobro de saldo', cuando: 'Antes de la fecha límite del saldo', para: [],
    texto: 'Hola {cliente}, ¿cómo vas? Te escribe {firma} de La Kasa Crea. Te recordamos el saldo de {saldo} de {evento}, con fecha límite {saldo_fecha}. Si ya hiciste el pago, por favor envíanos el soporte por aquí. ¡Muchas gracias!' },
  { id: 'EV4', titulo: 'Reseña después del evento', cuando: '24 a 72 horas después', para: [],
    texto: '¡Hola {cliente}! Gracias otra vez por confiar en La Kasa Crea para {evento}. Esperamos que lo hayan disfrutado tanto como nosotros.\n\nNos ayudaría muchísimo una reseña corta en Google contando cómo te fue. Toma un minuto: {link_resena}\n\nY si conoces a alguien que esté organizando un evento o una boda, con gusto lo atendemos. Que nos escriba diciendo que va de tu parte.' }
];

const TPL_DEFAULT = [
  { id: 'B', titulo: 'B. Venue de la Sabana', cuando: 'WhatsApp o correo, luego visita', para: ['venue', 'hotel', 'restaurante', 'cafe', 'bar'],
    texto: 'Hola {nombre}, soy {firma} de La Kasa Crea, la productora detrás del festival La Kasa x La Ventana. Hacemos sonido, iluminación, pantallas y DJ o bandas para bodas y eventos en la Sabana.\n\nMe encantaría proponerles algo sencillo: vamos a {empresa}, hacemos sin costo una visita técnica (energía, acústica, puntos de montaje) y les dejamos una ficha de "qué funciona en este espacio" para que la compartan con sus clientes. Además les hacemos fotos y video del lugar iluminado.\n\nSi les gusta cómo trabajamos, nos incluyen como proveedor recomendado y les reconocemos un [X]% por cada evento que nos refieran y se pague. Cada referido queda registrado con su código {codigo}. ¿Les queda bien una visita el [día] o el [día]?' },
  { id: 'B2', titulo: 'B2. Wedding planner', cuando: 'Instagram o WhatsApp', para: ['wedding_planner'],
    texto: 'Hola {nombre}, ¡qué lindo el trabajo que vi de la boda en [lugar]! Soy {firma} de La Kasa Crea. Nos encargamos del sonido, la iluminación y la música (DJ y bandas en vivo) de principio a fin.\n\nSabemos que lo que más le importa a una planner es que el proveedor llegue a tiempo, respete el cronograma y no le dé dolores de cabeza. Por eso trabajamos con un coordinador técnico por evento que habla solo contigo.\n\nTe propongo un café o una visita a nuestra bodega para que veas los equipos. Si referimos juntos, te reconocemos un [X]% o te damos tarifa preferencial, como te funcione mejor; tus referidos quedan registrados con el código {codigo}. ¿Te parece la otra semana?' },
  { id: 'B3', titulo: 'B3. Fotógrafo de bodas', cuando: 'Instagram o WhatsApp · adaptada de B2', para: ['fotografo'],
    texto: 'Hola {nombre}, vimos tu trabajo en bodas y nos encantó cómo cuentas la fiesta. Soy {firma} de La Kasa Crea: hacemos sonido, iluminación y música en vivo para bodas en {municipio} y alrededores.\n\nUna buena luz en pista también te ayuda a ti: en cada boda que hagamos juntos te compartimos el plan de iluminación para que llegues con todo listo. Si nos recomiendas con tus parejas, te reconocemos un [X]% por cada evento que se pague, registrado con tu código {codigo}. ¿Te tomas un café con nosotros la otra semana?' },
  { id: 'G', titulo: 'G. Colegios y universidades: grados, prom, bazares y bienestar', cuando: 'Correo o WhatsApp a rectoría, bienestar o asociación de padres', para: ['colegio', 'universidad'],
    texto: 'Hola {nombre}, soy {firma} de La Kasa Crea, productora técnica y artística de la Sabana. Acompañamos a colegios y universidades en grados, prom, bazares, semanas culturales y jornadas de bienestar: sonido, iluminación, tarima, pantallas y DJ o música en vivo, con montaje y operación a cargo de nuestro equipo.\n\nSabemos que en estos eventos lo más importante es la seguridad, la puntualidad y un presupuesto claro. Por eso entregamos la propuesta por escrito, con horarios de montaje y un coordinador único durante todo el evento.\n\n¿Ya tienen fechas para el próximo semestre? Con gusto les preparamos una cotización sin compromiso. Su código de referencia es {codigo}.' },
  { id: 'H', titulo: 'H. Invitación a artistas: únete a La Kasa Crea', cuando: 'Instagram, WhatsApp o correo de booking', para: ['artista'],
    texto: 'Hola {nombre}, soy {firma} de La Kasa Crea, la productora detrás del festival La Kasa x La Ventana en la Sabana de Bogotá. Nos gusta mucho tu propuesta y queremos invitarte a hacer parte de nuestro catálogo de artistas para bodas, eventos corporativos, fiestas privadas y festivales.\n\nTe ofrecemos acompañamiento técnico en cada fecha (sonido, luces, backline y operación), apoyo promocional en nuestras redes y propuestas comerciales, y un equipo que se encarga de la logística para que tú solo pienses en el show.\n\n¿Conversamos 15 minutos esta semana? Tu código de registro es {codigo}.' },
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

const P_FIELDS = ['id', 'nombre', 'tipo', 'segmento', 'municipio', 'direccion', 'web', 'instagram', 'telefono', 'email', 'contacto_nombre', 'contacto_cargo', 'capacidad', 'descripcion', 'fuente_url', 'prioridad', 'canal_sugerido', 'codigo_ref', 'etapa', 'proxima_accion', 'proxima_fecha', 'notas', 'zona', 'barrio', 'whatsapp', 'facebook', 'linkedin', 'google_maps', 'eventos_tipo', 'servicios_externos', 'verificado', 'fecha_verificacion', 'confianza', 'genero', 'formato', 'integrantes', 'spotify', 'youtube', 'soundcloud', 'booking_contacto', 'booking_email', 'nivel', 'encaje'];
const O_FIELDS = ['id', 'titulo', 'cliente', 'prospecto_id', 'codigo_fuente', 'tipo_evento', 'fecha_evento', 'municipio', 'invitados', 'servicio', 'paquete', 'etapa', 'registrado_por', 'fecha_registro', 'notas', 'proxima_accion', 'proxima_fecha'];
const P_LABELS = { id: 'ID', nombre: 'Nombre', tipo: 'Tipo', segmento: 'Segmento', municipio: 'Municipio', direccion: 'Dirección', web: 'Web', instagram: 'Instagram', telefono: 'Teléfono', email: 'Email', contacto_nombre: 'Contacto', contacto_cargo: 'Cargo del contacto', capacidad: 'Capacidad', descripcion: 'Descripción', fuente_url: 'Fuente del dato', prioridad: 'Prioridad', canal_sugerido: 'Canal sugerido', codigo_ref: 'Código de referido', etapa: 'Etapa', proxima_accion: 'Próxima acción', proxima_fecha: 'Fecha próxima acción', notas: 'Notas', zona: 'Zona', barrio: 'Barrio o vereda', whatsapp: 'WhatsApp', facebook: 'Facebook', linkedin: 'LinkedIn', google_maps: 'Google Maps', eventos_tipo: 'Tipo de eventos', servicios_externos: 'Proveedores externos', verificado: 'Verificado', fecha_verificacion: 'Fecha de verificación', confianza: 'Confianza del dato', genero: 'Género musical', formato: 'Formato', integrantes: 'Integrantes', spotify: 'Spotify', youtube: 'YouTube', soundcloud: 'SoundCloud', booking_contacto: 'Contacto de booking', booking_email: 'Correo de booking', nivel: 'Nivel', encaje: 'Encaje' };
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
const S = { prospectos: [], oportunidades: [], eventos: [], ajustes: null, seed: null };
const UI = Object.assign({ pView: 'tabla', oView: 'lista', eView: 'calendario', calMes: '', calSel: '', calSeg: true, calOps: true, pSort: { k: 'prioridad', d: 1 }, oSort: { k: 'fecha_registro', d: -1 } }, readJSON(LS_UI));
const saveUI = () => { try { localStorage.setItem(LS_UI, JSON.stringify(UI)); } catch (e) { /* sin espacio */ } };
const FP = { q: '', tipo: '', segmento: '', municipio: '', prioridad: '', etapa: '', canal: '', contacto: '', zona: '', confianza: '', formato: '', nivel: '' };
const CONTACTO = [['tel', 'Con teléfono o WhatsApp'], ['email', 'Con correo'], ['ig', 'Con Instagram'], ['sin', 'Sin datos de contacto']];
const TIPO_CHIPS = [['', 'Todos'], ['venue', 'Venues y lugares'], ['hotel', 'Hoteles'], ['wedding_planner', 'Wedding planners'], ['fotografo', 'Fotógrafos'], ['agencia_btl', 'Agencias BTL'], ['productora', 'Productoras'], ['corporativo', 'Empresas'], ['colegio', 'Colegios'], ['universidad', 'Universidades'], ['restaurante', 'Restaurantes'], ['cafe', 'Cafés'], ['bar', 'Bares'], ['artista', 'Artistas'], ['otro', 'Otros']];
const FO = { q: '', etapa: '', tipo_evento: '', registrado_por: '' };
const FE = { q: '', estado: '', cuando: 'proximos' };
const defAjustes = () => ({ key: 'main', meta_semanal: 15, registrado_por: 'We Rock', firma: '', plantillas: {}, ultima_copia: null, seed_descartada: false, artistas: ARTISTAS_DEFAULT.slice(), link_resena: '' });
const findP = (id) => S.prospectos.find((p) => p.id === id);
const findO = (id) => S.oportunidades.find((o) => o.id === id);
const findE = (id) => S.eventos.find((e) => e.id === id);
const getRec = (kind, id) => (kind === 'p' ? findP(id) : kind === 'e' ? findE(id) : findO(id));
const storeOf = (kind) => (kind === 'p' ? 'prospectos' : kind === 'e' ? 'eventos' : 'oportunidades');
const listOf = (kind) => (kind === 'p' ? S.prospectos : kind === 'e' ? S.eventos : S.oportunidades);
const waOf = (p) => (p ? p.whatsapp || p.telefono || '' : '');
const STORES = ['prospectos', 'oportunidades', 'eventos', 'ajustes'];
const DB_VERSION = 2;
const calcCom = (o) => (o.etapa === 'Ganado' ? Math.round((Number(o.valor) || 0) * 0.1) : 0);

// ============ Almacenamiento ============
const Store = {
  mode: 'idb', db: null,
  async init() {
    try {
      if (!window.indexedDB) throw new Error('sin IndexedDB');
      this.db = await new Promise((res, rej) => {
        // v1: prospectos, oportunidades, ajustes. v2: + eventos. La migración solo agrega almacenes: nunca borra ni toca los datos existentes.
        const r = indexedDB.open('lakasa-crm', DB_VERSION);
        r.onupgradeneeded = () => {
          const db = r.result;
          ['prospectos', 'oportunidades', 'eventos'].forEach((s) => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); });
          if (!db.objectStoreNames.contains('ajustes')) db.createObjectStore('ajustes', { keyPath: 'key' });
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
        // Otra pestaña con la versión anterior abierta: esperamos a que la cierre (no caemos al modo alterno vacío).
        r.onblocked = () => { const b = $('.boot'); if (b) b.textContent = 'Actualizando la base de datos del CRM. Cierra las otras pestañas del CRM para continuar.'; };
      });
      this.db.onversionchange = () => { this.db.close(); toast('El CRM se actualizó en otra pestaña. Recarga esta página para seguir guardando.', 'warn', 12000); };
    } catch (e) { this.mode = 'local'; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* opcional */ }
  },
  req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async loadAll() {
    if (this.mode === 'local') {
      const d = readJSON(LS_DATA);
      return { prospectos: d.prospectos || [], oportunidades: d.oportunidades || [], eventos: d.eventos || [], ajustes: d.ajustes || null };
    }
    const tx = this.db.transaction(STORES);
    const [p, o, e, a] = await Promise.all([this.req(tx.objectStore('prospectos').getAll()), this.req(tx.objectStore('oportunidades').getAll()), this.req(tx.objectStore('eventos').getAll()), this.req(tx.objectStore('ajustes').get('main'))]);
    return { prospectos: p || [], oportunidades: o || [], eventos: e || [], ajustes: a || null };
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
    return this.tx(STORES, (t) => STORES.forEach((s) => t.objectStore(s).clear()));
  },
  saveLocal() {
    try { localStorage.setItem(LS_DATA, JSON.stringify({ prospectos: S.prospectos, oportunidades: S.oportunidades, eventos: S.eventos, ajustes: S.ajustes })); markSaved(); } catch (e) { saveError(e); }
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
  if (kind === 'e') { rec.comision = calcComE(rec); syncChecklist(rec); }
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
const asBool = (v) => v === true || v === 1 || ['true', 'si', 'sí', '1', 'x', 'yes'].includes(norm(v));
const normHora = (v) => { const m = String(v ?? '').trim().match(/^(\d{1,2})[:.h](\d{2})/); if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return ''; return `${pad(m[1])}:${m[2]}`; };
const strList = (v) => { const arr = Array.isArray(v) ? v : String(v ?? '').split(/[,;\n]/); const seen = new Set(); return arr.map((x) => String(x ?? '').trim()).filter((x) => { const k = flat(x); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };
const saldoOf = (e) => Math.max(0, (Number(e.valor) || 0) - (Number(e.anticipo_monto) || 0));
const saldoDue = (e) => e.saldo_fecha || e.fecha || '';
const calcComE = (e) => (e.codigo_fuente && e.estado !== 'Cancelado' ? Math.round((Number(e.valor) || 0) * 0.1) : 0);
function defChecklist() { return CHECK_DEFAULT.map(([id, texto]) => ({ id, texto, hecho: false })); }
function syncChecklist(e) {
  (e.checklist || []).forEach((c) => { if (c.id === 'anticipo') c.hecho = !!e.anticipo_recibido; if (c.id === 'saldo') c.hecho = !!e.saldo_recibido; });
}
function normE(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const e = Object.assign({}, raw);
  for (const f of E_FIELDS) e[f] = raw[f] == null ? '' : String(raw[f]).trim();
  if (!e.titulo) e.titulo = e.cliente_nombre;
  if (!e.titulo) return null;
  e.estado = matchEnum(e.estado, ESTADOS_E) || 'Confirmado';
  e.fecha = toDay(e.fecha); e.contrato_fecha = toDay(e.contrato_fecha); e.anticipo_fecha = toDay(e.anticipo_fecha); e.saldo_fecha = toDay(e.saldo_fecha);
  ['hora_montaje', 'hora_inicio', 'hora_fin', 'hora_desmontaje'].forEach((k) => { e[k] = normHora(e[k]); });
  e.codigo_fuente = normCode(e.codigo_fuente);
  e.tipo_evento = matchEnum(e.tipo_evento, TIPOS_EVENTO) || (e.tipo_evento ? 'Otro' : '');
  e.valor = parseCOP(raw.valor); e.anticipo_monto = parseCOP(raw.anticipo_monto);
  e.contrato_firmado = asBool(raw.contrato_firmado); e.anticipo_recibido = asBool(raw.anticipo_recibido); e.saldo_recibido = asBool(raw.saldo_recibido);
  e.comision_estado = COM_ESTADOS.some((c) => c[0] === e.comision_estado) ? e.comision_estado : 'pendiente';
  e.artistas = strList(raw.artistas);
  e.etiquetas = strList(raw.etiquetas);
  const eqKeys = EQUIPOS.map((x) => x[0]);
  e.equipos = (Array.isArray(raw.equipos) ? raw.equipos : strList(raw.equipos)).map((x) => { const f = flat(x); const hit = EQUIPOS.find(([k, l]) => k === f || flat(l) === f); return hit ? hit[0] : ''; }).filter((x, i, a) => x && eqKeys.includes(x) && a.indexOf(x) === i);
  e.crew = (Array.isArray(raw.crew) ? raw.crew : []).filter((c) => c && (c.nombre || c.rol)).map((c) => ({ id: c.id || uid('cr'), nombre: String(c.nombre || '').trim(), rol: String(c.rol || '').trim(), telefono: String(c.telefono || '').trim() }));
  e.cronograma = (Array.isArray(raw.cronograma) ? raw.cronograma : []).filter((c) => c && (c.actividad || c.hora)).map((c) => ({ id: c.id || uid('cg'), hora: normHora(c.hora), actividad: String(c.actividad || '').trim() }));
  e.checklist = Array.isArray(raw.checklist) ? raw.checklist.filter((c) => c && c.texto).map((c) => ({ id: String(c.id || uid('ck')), texto: String(c.texto).trim(), hecho: !!c.hecho })) : defChecklist();
  e.actividades = normActs(raw.actividades);
  e.creado = raw.creado || nowISO();
  e.actualizado = raw.actualizado || e.creado;
  if (raw.demo) e.demo = true;
  e.comision = calcComE(e);
  syncChecklist(e);
  return e;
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
  if (out.estado !== undefined && out.checklist !== undefined) { out.comision = calcComE(out); syncChecklist(out); }
  return JSON.stringify(out) === JSON.stringify(ex) ? null : out;
}
function mergeInto(kind, rawList) {
  const list = listOf(kind); const normFn = kind === 'p' ? normP : kind === 'e' ? normE : normO;
  const map = new Map(list.map((r) => [r.id, r])); const taken = new Set(map.keys());
  const byName = new Map(list.map((r) => [flat(r.nombre || r.titulo), r.id]));
  const changed = []; let nuevos = 0, act = 0, igual = 0, invalidos = 0;
  for (const raw of rawList || []) {
    const r = normFn(raw); if (!r) { invalidos++; continue; }
    if (!r.id) {
      const sameName = kind === 'e' ? '' : byName.get(flat(r.nombre || r.titulo));
      r.id = sameName || uniqueId(kind === 'p' ? `${ID_PREFIX[r.tipo] || 'ali'}-${slug(r.nombre)}` : uid(kind === 'e' ? 'ev' : 'op'), taken);
    }
    const ex = map.get(r.id);
    if (!ex) { map.set(r.id, r); taken.add(r.id); byName.set(flat(r.nombre || r.titulo), r.id); changed.push(r); nuevos++; }
    else { const m = mergeOne(ex, r, new Set(Object.keys(raw).filter((k) => !isBlank(raw[k])))); if (m) { map.set(r.id, m); changed.push(m); act++; } else igual++; }
  }
  if (kind === 'p') S.prospectos = [...map.values()]; else if (kind === 'e') S.eventos = [...map.values()]; else S.oportunidades = [...map.values()];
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
const NAV = [['hoy', 'Hoy', 'hoy'], ['prospectos', 'Prospectos', 'users'], ['oportunidades', 'Oportunidades', 'ticket'], ['eventos', 'Eventos', 'cal'], ['plantillas', 'Plantillas', 'msg'], ['ajustes', 'Datos y ajustes', 'gear']];
const ROUTES = { hoy: renderHoy, prospectos: renderProspectos, oportunidades: renderOportunidades, eventos: renderEventos, plantillas: renderPlantillas, ajustes: renderAjustes };
function route() { const h = location.hash.replace(/^#\/?/, ''); let [name, qs] = h.split('?'); if (name === 'calendario') { name = 'eventos'; UI.eView = 'calendario'; } return { name: ROUTES[name] ? name : 'hoy', params: new URLSearchParams(qs || '') }; }
function renderNav(active) {
  const t0 = today(); const counts = { hoy: dueItems(t0).length, eventos: S.eventos.filter((e) => isActiveE(e) && e.fecha >= t0 && e.fecha <= addDays(t0, 7)).length };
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
    if (r.name === 'eventos') Object.keys(FE).forEach((k) => { FE[k] = r.params.get(k) || (k === 'cuando' ? 'proximos' : ''); });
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
  else if (r === 'eventos') updateEventos();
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
  if (!P.length && !O.length && !S.eventos.length) { $('#main').innerHTML = pageHead(eyebrow, 'Hoy') + emptyState(); return; }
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

  ${hoyEventos()}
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
  const wa = kind === 'p' && waOf(rec) ? waUrl(waOf(rec)) : '';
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
      <label><span class="sr-only">Zona</span><select data-filter="p:zona">${opts(ZONAS, FP.zona, 'Todas las zonas')}</select></label>
      <label><span class="sr-only">Municipio</span><select data-filter="p:municipio">${opts(munis, FP.municipio, 'Todos los municipios')}</select></label>
      <label><span class="sr-only">Prioridad</span><select data-filter="p:prioridad">${opts(PRIORIDADES.map((x) => [x, `Prioridad ${x}`]), FP.prioridad, 'Toda prioridad')}</select></label>
      <label><span class="sr-only">Etapa</span><select data-filter="p:etapa">${opts(ETAPAS_P, FP.etapa, 'Todas las etapas')}</select></label>
      <label><span class="sr-only">Canal</span><select data-filter="p:canal">${opts(CANALES, FP.canal, 'Todos los canales')}</select></label>
      <label><span class="sr-only">Confianza</span><select data-filter="p:confianza">${opts(CONFIANZA.map((x) => [x, 'Confianza ' + x]), FP.confianza, 'Cualquier confianza')}</select></label>
      ${FP.tipo === 'artista' || FP.formato || FP.nivel ? `<label><span class="sr-only">Formato</span><select data-filter="p:formato">${opts(FORMATOS, FP.formato, 'Todo formato')}</select></label>
      <label><span class="sr-only">Nivel</span><select data-filter="p:nivel">${opts(NIVELES.map((x) => [x, 'Nivel ' + x]), FP.nivel, 'Todo nivel')}</select></label>` : ''}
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
    && (!FP.zona || p.zona === FP.zona) && (!FP.confianza || p.confianza === FP.confianza)
    && (!FP.formato || p.formato === FP.formato) && (!FP.nivel || p.nivel === FP.nivel)
    && (!FP.contacto || (FP.contacto === 'tel' ? !!(p.telefono || p.whatsapp) : FP.contacto === 'email' ? !!p.email : FP.contacto === 'ig' ? !!p.instagram : !(p.telefono || p.whatsapp || p.email || p.instagram)))
    && (!q || norm([p.nombre, p.municipio, p.contacto_nombre, p.codigo_ref, p.instagram, p.descripcion, p.notas, p.email, p.telefono, TIPOS[p.tipo], p.proxima_accion, p.barrio, p.zona, p.contacto_cargo, p.eventos_tipo, p.genero, p.formato, p.encaje, p.booking_contacto].join(' ')).includes(q)));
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

// ============ Eventos confirmados: utilidades ============
const fmtHora = (h) => { h = normHora(h); if (!h) return ''; let [H, M] = h.split(':').map(Number); const ap = H < 12 ? 'a. m.' : 'p. m.'; H = H % 12 || 12; return `${H}:${pad(M)} ${ap}`; };
const fmtDayLong = (iso) => { if (!validDay(iso)) return ''; const d = parseDay(iso); const y = d.getFullYear() !== new Date().getFullYear() ? ` de ${d.getFullYear()}` : ''; return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES_L[d.getMonth()]}${y}`; };
const minsOf = (h) => { const [H, M] = normHora(h).split(':').map(Number); return H * 60 + M; };
const estadoStyle = (e) => { const c = COL_E[Math.max(0, ESTADOS_E.indexOf(e))]; return `--bg:${c[0]};--fg:${c[1]}`; };
const estadoPill = (e) => `<span class="stage${e === 'Cancelado' ? ' stage--off' : ''}" style="${estadoStyle(e)}">${esc(e)}</span>`;
const isActiveE = (e) => ACTIVOS_E.includes(e.estado);
const mapsOf = (e) => (e.maps_url ? webUrl(e.maps_url) : (e.direccion || e.lugar) ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([e.lugar, e.direccion, e.municipio].filter(Boolean).join(', '))}` : '');
const checkProg = (e) => { const l = e.checklist || []; return { done: l.filter((c) => c.hecho).length, total: l.length }; };
const evHoras = (e) => [e.hora_inicio && fmtHora(e.hora_inicio), e.hora_fin && fmtHora(e.hora_fin)].filter(Boolean).join(' a ');
const PAQ_EQUIPOS = { 'Kasa Técnica Esencial': ['sonido', 'iluminacion'], 'DJ Experience': ['sonido', 'iluminacion', 'dj'], 'Live Experience': ['sonido', 'iluminacion', 'backline', 'tarima'], 'Producción Integral': ['sonido', 'iluminacion', 'backline', 'video', 'tarima', 'dj'] };
function artistCatalog() {
  const map = new Map();
  const add = (n, src, id) => { const k = flat(n); if (!k) return; if (!map.has(k)) map.set(k, { nombre: String(n).trim(), fuentes: new Set(), id: id || '' }); const r = map.get(k); r.fuentes.add(src); if (id && !r.id) r.id = id; };
  (S.ajustes.artistas || []).forEach((n) => add(n, 'Catálogo'));
  S.prospectos.filter((p) => p.tipo === 'artista').forEach((p) => add(p.nombre, 'Prospecto', p.id));
  S.eventos.forEach((e) => e.artistas.forEach((n) => add(n, 'En eventos')));
  return [...map.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}
function evRange(e) {
  const st = e.hora_montaje || e.hora_inicio; if (!st) return null;
  const en = e.hora_desmontaje || e.hora_fin; const a = minsOf(st); let b = en ? minsOf(en) : a + 360;
  if (b <= a) b += 1440; return [a, b];
}
function conflictsOf(e) {
  if (!validDay(e.fecha) || e.estado === 'Cancelado') return [];
  const out = []; const myA = e.artistas.map(flat); const myC = e.crew.map((c) => flat(c.nombre)).filter(Boolean);
  for (const o of S.eventos) {
    if (o.id === e.id || o.fecha !== e.fecha || o.estado === 'Cancelado') continue;
    const sharedA = o.artistas.filter((a) => myA.includes(flat(a)));
    const sharedC = o.crew.filter((c) => c.nombre && myC.includes(flat(c.nombre))).map((c) => c.nombre);
    const ra = evRange(e), rb = evRange(o); const overlap = ra && rb ? ra[0] < rb[1] && rb[0] < ra[1] : null;
    if (sharedA.length) out.push({ nivel: 'alto', otro: o, texto: `${sharedA.join(', ')} también ${sharedA.length > 1 ? 'están' : 'está'} en "${o.titulo}" ese día${overlap === false ? ' (en otro horario: revisa traslados)' : ''}.` });
    if (sharedC.length) out.push({ nivel: 'alto', otro: o, texto: `Del crew, ${sharedC.join(', ')} también ${sharedC.length > 1 ? 'están' : 'está'} en "${o.titulo}".` });
    if (overlap) out.push({ nivel: 'medio', otro: o, texto: `Se cruza en horario con "${o.titulo}"${evHoras(o) ? ` (${evHoras(o)})` : ''}. Revisa equipos y personal.` });
    else if (overlap === null && !sharedA.length && !sharedC.length) out.push({ nivel: 'bajo', otro: o, texto: `Mismo día que "${o.titulo}". Agrega horarios para revisar si se cruzan equipos o personal.` });
  }
  return out;
}
function upcomingConflicts() {
  const t = today(); const res = [];
  S.eventos.filter((e) => e.fecha >= t && isActiveE(e)).forEach((e) => { const c = conflictsOf(e).filter((x) => x.nivel !== 'bajo'); if (c.length) res.push({ e, c }); });
  return res;
}
function paymentAlerts(horizon = 7) {
  const t = today(); const lim = addDays(t, horizon); const out = [];
  S.eventos.filter((e) => e.estado !== 'Cancelado' && e.estado !== 'Cerrado y pagado').forEach((e) => {
    if (e.anticipo_monto > 0 && !e.anticipo_recibido) { const d = e.anticipo_fecha || e.contrato_fecha || ''; if (!d || d <= lim) out.push({ e, tipo: 'Anticipo', monto: e.anticipo_monto, fecha: d, late: !!d && d < t }); }
    const s = saldoOf(e); const d = saldoDue(e);
    if (s > 0 && !e.saldo_recibido && d && d <= lim) out.push({ e, tipo: 'Saldo', monto: s, fecha: d, late: d < t });
  });
  return out.sort((a, b) => (a.fecha || '0') < (b.fecha || '0') ? -1 : 1);
}
function missingItems() {
  const t = today(); const out = [];
  S.eventos.forEach((e) => {
    if (isActiveE(e) && e.fecha >= t) {
      const m = []; if (!e.contrato_firmado) m.push('contrato'); if (e.valor > 0 && !e.anticipo_recibido) m.push('anticipo'); if (!e.fecha) m.push('fecha');
      if (m.length) out.push({ e, texto: `Falta ${m.join(' y ')}` });
    } else if (isActiveE(e) && validDay(e.fecha) && e.fecha < t) out.push({ e, texto: 'Ya pasó: márcalo como Realizado' });
  });
  return out.sort((a, b) => (a.e.fecha || '9') < (b.e.fecha || '9') ? -1 : 1);
}
function comPendiente() { const l = S.eventos.filter((e) => e.comision > 0 && e.comision_estado !== 'pagada'); return { n: l.length, v: sum(l, 'comision'), fact: sum(l.filter((e) => e.comision_estado === 'facturada'), 'comision') }; }

// ============ Vista: Eventos ============
function viewToggle3(name, cur, items) {
  return `<div class="seg" role="group" aria-label="Vista">${items.map(([v, l, i]) => `<button type="button" data-action="view" data-v="${name}" data-val="${v}" aria-pressed="${cur === v}">${ic(i)}<span>${l}</span></button>`).join('')}</div>`;
}
function renderEventos() {
  $('#main').innerHTML = `
  ${pageHead('Eventos confirmados · agenda de producción', 'Eventos', '', `${viewToggle3('eView', UI.eView, [['calendario', 'Calendario', 'hoy'], ['lista', 'Lista', 'list'], ['artistas', 'Artistas', 'users']])}<button type="button" class="btn btn-ghost" data-action="ics-all">${ic('down')}<span>.ics próximos</span></button><button type="button" class="btn" data-action="new-e">${ic('plus')}Nuevo evento</button>`)}
  <div id="e-summary"></div>
  <div id="e-body"></div>`;
  updateEventos();
}
function updateEventos() {
  const box = $('#e-body'); if (!box) return;
  const t = today(); const E = S.eventos;
  const prox = E.filter((e) => isActiveE(e) && e.fecha >= t && e.fecha <= addDays(t, 30));
  const pagos = paymentAlerts(3650); const cp = comPendiente(); const conf = upcomingConflicts();
  $('#e-summary').innerHTML = `<div class="strip">
    <div><span>Próximos 30 días</span><b>${prox.length}</b><small>${plural(E.filter((e) => isActiveE(e) && e.fecha >= t).length, 'evento activo', 'eventos activos')}</small></div>
    <div><span>Por cobrar</span><b class="mono">${fmtCOP(pagos.reduce((a, x) => a + x.monto, 0))}</b><small>${pagos.filter((x) => x.late).length ? `${pagos.filter((x) => x.late).length} vencido(s)` : 'Anticipos y saldos pendientes'}</small></div>
    <div class="strip-accent"><span>Comisión We Rock por pagar</span><b class="mono">${fmtCOP(cp.v)}</b><small>${plural(cp.n, 'evento')}${cp.fact ? ` · ${fmtCOP(cp.fact)} facturada` : ''}</small></div>
    <div><span>Conflictos de agenda</span><b>${conf.length}</b><small>${conf.length ? 'Revisa artistas y horarios' : 'Sin cruces'}</small></div>
  </div>`;
  if (UI.eView === 'lista') box.innerHTML = eventosLista();
  else if (UI.eView === 'artistas') box.innerHTML = artistasView();
  else box.innerHTML = calendarView();
}
function eventosEmpty() {
  return `<div class="mini-empty mini-empty--box">${ic('hoy')}<p><b>Aún no hay eventos confirmados.</b> Cuando una oportunidad pase a Ganado, el CRM te ofrece crear el evento. También puedes crearlo a mano.</p><button type="button" class="btn btn-sm" data-action="new-e">${ic('plus')}Nuevo evento</button></div>`;
}
// ---- Calendario
function dayItems(from, to) {
  const m = {}; const get = (d) => m[d] || (m[d] = { ev: [], seg: [], ops: [] });
  S.eventos.forEach((e) => { if (validDay(e.fecha) && e.fecha >= from && e.fecha <= to) get(e.fecha).ev.push(e); });
  if (UI.calSeg) {
    S.prospectos.forEach((p) => { if (validDay(p.proxima_fecha) && p.proxima_fecha >= from && p.proxima_fecha <= to && p.etapa !== 'No interesado') get(p.proxima_fecha).seg.push({ kind: 'p', rec: p }); });
    S.oportunidades.forEach((o) => { if (validDay(o.proxima_fecha) && o.proxima_fecha >= from && o.proxima_fecha <= to && !CERRADAS_O.includes(o.etapa)) get(o.proxima_fecha).seg.push({ kind: 'o', rec: o }); });
  }
  if (UI.calOps) S.oportunidades.forEach((o) => { if (!CERRADAS_O.includes(o.etapa) && validDay(o.fecha_evento) && o.fecha_evento >= from && o.fecha_evento <= to) get(o.fecha_evento).ops.push(o); });
  Object.values(m).forEach((x) => x.ev.sort((a, b) => (a.hora_inicio || a.hora_montaje || '99') < (b.hora_inicio || b.hora_montaje || '99') ? -1 : 1));
  return m;
}
function calendarView() {
  const t = today(); const ym = /^\d{4}-\d{2}$/.test(UI.calMes) ? UI.calMes : t.slice(0, 7);
  const first = `${ym}-01`; const fd = parseDay(first); const dim = new Date(fd.getFullYear(), fd.getMonth() + 1, 0).getDate();
  const offset = (fd.getDay() + 6) % 7; const weeks = Math.ceil((offset + dim) / 7); const start = addDays(first, -offset); const end = addDays(start, weeks * 7 - 1);
  const items = dayItems(start, end > addDays(t, 60) ? end : addDays(t, 60));
  const conflictDays = new Set(); S.eventos.forEach((e) => { if (conflictsOf(e).some((c) => c.nivel !== 'bajo')) conflictDays.add(e.fecha); });
  const sel = validDay(UI.calSel) ? UI.calSel : (t.slice(0, 7) === ym ? t : '');
  let cells = '';
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i); const it = items[d] || { ev: [], seg: [], ops: [] }; const out = d.slice(0, 7) !== ym; const dd = parseDay(d);
    const n = it.ev.length; const label = `${fmtDayLong(d)}${n ? `, ${plural(n, 'evento')}` : ''}${conflictDays.has(d) ? ', con conflicto' : ''}`;
    cells += `<div class="cal-d${out ? ' cal-d--out' : ''}${d === t ? ' cal-d--today' : ''}${d === sel ? ' cal-d--sel' : ''}${conflictDays.has(d) ? ' cal-d--conf' : ''}" data-cal-day="${d}">
      <button type="button" class="cal-num" data-action="cal-day" data-day="${d}" aria-label="${esc(label)}" aria-pressed="${d === sel}">${dd.getDate()}${conflictDays.has(d) ? ic('alert') : ''}</button>
      <div class="cal-items">
        ${it.ev.map((e) => `<button type="button" class="cal-ev${e.estado === 'Cancelado' ? ' cal-ev--off' : ''}" style="${estadoStyle(e.estado)}" data-action="open" data-kind="e" data-id="${esc(e.id)}" title="${esc(`${e.titulo} · ${e.estado}`)}"><span>${e.hora_inicio ? `<b>${esc(e.hora_inicio)}</b> ` : ''}${esc(e.titulo)}</span></button>`).join('')}
        ${it.ops.map((o) => `<button type="button" class="cal-op" data-action="open" data-kind="o" data-id="${esc(o.id)}" title="Fecha tentativa: ${esc(o.titulo)}"><span>${esc(o.titulo)}</span></button>`).join('')}
        ${it.seg.length ? `<span class="cal-seg">${plural(it.seg.length, 'seguimiento')}</span>` : ''}
      </div>
    </div>`;
  }
  const prev = isoDay(new Date(fd.getFullYear(), fd.getMonth() - 1, 1)).slice(0, 7); const next = isoDay(new Date(fd.getFullYear(), fd.getMonth() + 1, 1)).slice(0, 7);
  return `
  <section class="card cal" aria-labelledby="cal-h">
    <header class="cal-top">
      <div class="cal-nav">
        <button type="button" class="icon-btn" data-action="cal-mes" data-mes="${prev}" aria-label="Mes anterior"><svg class="ic" aria-hidden="true" style="transform:rotate(180deg)"><use href="#i-arrow"/></svg></button>
        <h2 id="cal-h" aria-live="polite">${esc(fmtMonth(ym))}</h2>
        <button type="button" class="icon-btn" data-action="cal-mes" data-mes="${next}" aria-label="Mes siguiente">${ic('arrow')}</button>
        ${ym !== t.slice(0, 7) ? `<button type="button" class="btn btn-sm btn-ghost" data-action="cal-mes" data-mes="${t.slice(0, 7)}">Hoy</button>` : ''}
      </div>
      <fieldset class="checks cal-toggles"><legend class="sr-only">Mostrar en el calendario</legend>
        <label><input type="checkbox" data-cal-opt="calSeg"${UI.calSeg ? ' checked' : ''}> Seguimientos de prospectos y oportunidades</label>
        <label><input type="checkbox" data-cal-opt="calOps"${UI.calOps ? ' checked' : ''}> Fechas tentativas de oportunidades abiertas</label>
      </fieldset>
    </header>
    <ul class="cal-legend" aria-label="Colores por estado">${ESTADOS_E.map((e) => `<li><i style="${estadoStyle(e)}" class="${e === 'Cancelado' ? 'off' : ''}"></i>${esc(e)}</li>`).join('')}<li><i class="tent"></i>Tentativa (oportunidad)</li></ul>
    <div class="cal-grid">
      <div class="cal-row cal-head" aria-hidden="true">${['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((x) => `<span>${x}</span>`).join('')}</div>
      <div class="cal-body">${cells}</div>
    </div>
    ${sel ? dayPanel(sel, items[sel] || dayItems(sel, sel)[sel] || { ev: [], seg: [], ops: [] }) : ''}
  </section>
  ${agendaView(items)}`;
}
function evLine(e) {
  const pr = checkProg(e); const conf = conflictsOf(e).filter((c) => c.nivel !== 'bajo').length;
  const flags = [];
  if (isActiveE(e) && !e.contrato_firmado) flags.push('<span class="warn-chip">Sin contrato</span>');
  if (isActiveE(e) && e.valor > 0 && !e.anticipo_recibido) flags.push('<span class="warn-chip">Sin anticipo</span>');
  if (conf) flags.push(`<span class="warn-chip">${ic('alert')}Conflicto</span>`);
  return `<li class="ag-ev"><button type="button" data-action="open" data-kind="e" data-id="${esc(e.id)}">
    <span class="ag-time mono">${esc(e.hora_inicio ? fmtHora(e.hora_inicio) : 'Hora por definir')}</span>
    <span class="ag-main"><b>${esc(e.titulo)}</b><small>${esc([e.lugar, e.municipio].filter(Boolean).join(', ') || 'Lugar por definir')}${e.artistas.length ? ' · ' + esc(e.artistas.join(', ')) : ''}</small>${flags.length ? `<span class="ag-flags">${flags.join('')}</span>` : ''}</span>
    <span class="ag-side">${estadoPill(e.estado)}<small class="mono">Checklist ${pr.done}/${pr.total}</small></span>
  </button></li>`;
}
function dayPanel(d, it) {
  const segs = it.seg || []; const ops = it.ops || [];
  return `<div class="cal-day" aria-live="polite">
    <header class="card-h"><h3 class="h-sm">${esc(fmtDayLong(d))}</h3><button type="button" class="btn btn-sm" data-action="new-e" data-day="${d}">${ic('plus')}Evento este día</button></header>
    ${it.ev.length ? `<ul class="agenda">${it.ev.map(evLine).join('')}</ul>` : '<p class="muted small">Sin eventos confirmados este día.</p>'}
    ${it.ev.map((e) => conflictsOf(e).map((c) => `<p class="conf conf--${c.nivel}">${ic('alert')}<span><b>${esc(e.titulo)}:</b> ${esc(c.texto)}</span></p>`).join('')).join('')}
    ${ops.length ? `<p class="h-xs">Fechas tentativas</p><ul class="linked">${ops.map((o) => `<li><button type="button" data-action="open" data-kind="o" data-id="${esc(o.id)}"><b>${esc(o.titulo)}</b>${stagePill('o', o.etapa)}<span class="mono">${o.valor ? fmtCOP(o.valor) : ''}</span></button></li>`).join('')}</ul>` : ''}
    ${segs.length ? `<p class="h-xs">Seguimientos</p><ul class="linked">${segs.map(({ kind, rec }) => `<li><button type="button" data-action="open" data-kind="${kind}" data-id="${esc(rec.id)}"><b>${esc(kind === 'p' ? rec.nombre : rec.titulo)}</b><span class="muted small">${esc(rec.proxima_accion || '')}</span></button></li>`).join('')}</ul>` : ''}
  </div>`;
}
function agendaView(items) {
  const t = today(); const lim = addDays(t, 60);
  const days = Object.keys(items).filter((d) => d >= t && d <= lim && (items[d].ev.length || items[d].ops.length || items[d].seg.length)).sort();
  const nEv = days.reduce((a, d) => a + items[d].ev.length, 0);
  return `<section class="card agenda-card" aria-labelledby="ag-h">
    <header class="card-h"><h2 id="ag-h">Agenda de los próximos 60 días</h2><span class="count-pill">${nEv}</span></header>
    ${!S.eventos.length ? eventosEmpty() : days.length ? days.map((d) => `<div class="ag-day"><h3 class="ag-date"><span>${esc(fmtDayLong(d))}</span><small>${esc(relDay(d))}</small></h3>
      ${items[d].ev.length ? `<ul class="agenda">${items[d].ev.map(evLine).join('')}</ul>` : ''}
      ${items[d].ops.map((o) => `<p class="ag-mini"><button type="button" class="link-sm" data-action="open" data-kind="o" data-id="${esc(o.id)}">Tentativa: ${esc(o.titulo)}</button></p>`).join('')}
      ${items[d].seg.length ? `<p class="ag-mini muted small">${plural(items[d].seg.length, 'seguimiento')}: ${items[d].seg.slice(0, 4).map(({ kind, rec }) => esc(kind === 'p' ? rec.nombre : rec.titulo)).join(', ')}${items[d].seg.length > 4 ? '…' : ''}</p>` : ''}
    </div>`).join('') : '<p class="muted pad">Nada agendado en los próximos 60 días.</p>'}
  </section>`;
}
// ---- Lista
function filteredE() {
  const q = norm(FE.q); const t = today();
  return S.eventos.filter((e) => (!FE.estado || e.estado === FE.estado)
    && (FE.cuando !== 'proximos' || !validDay(e.fecha) || e.fecha >= t) && (FE.cuando !== 'pasados' || (validDay(e.fecha) && e.fecha < t))
    && (!q || norm([e.titulo, e.cliente_nombre, e.lugar, e.municipio, e.codigo_fuente, e.paquete, e.artistas.join(' '), e.etiquetas.join(' '), e.crew.map((c) => c.nombre).join(' '), e.notas].join(' ')).includes(q)))
    .sort((a, b) => { const fa = a.fecha || '9999', fb = b.fecha || '9999'; const c = fa < fb ? -1 : fa > fb ? 1 : 0; return FE.cuando === 'pasados' ? -c : c; });
}
function eventosLista() {
  const filters = `<div class="toolbar" role="search">
    <label class="search">${ic('search')}<span class="sr-only">Buscar eventos</span><input type="search" data-filter="e:q" value="${esc(FE.q)}" placeholder="Buscar evento, cliente, artista, etiqueta…" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>
    <div class="filters">
      <label><span class="sr-only">Cuándo</span><select data-filter="e:cuando">${opts([['proximos', 'Próximos'], ['pasados', 'Pasados'], ['todos', 'Todos']], FE.cuando)}</select></label>
      <label><span class="sr-only">Estado</span><select data-filter="e:estado">${opts(ESTADOS_E, FE.estado, 'Todos los estados')}</select></label>
      <button type="button" class="btn btn-sm btn-ghost" data-action="export-csv-e">${ic('down')}CSV</button>
    </div>
  </div>`;
  if (!S.eventos.length) return filters + eventosEmpty();
  const list = filteredE();
  return filters + `<div class="rbar"><p><b>${fmtNum(list.length)}</b> de ${plural(S.eventos.length, 'evento')}</p></div>` + (!list.length ? `<div class="mini-empty mini-empty--box">${ic('search')}<p>Ningún evento coincide.</p></div>` : `<div class="tablewrap"><table class="tbl" data-kind="e">
    <thead><tr><th scope="col">Fecha</th><th scope="col">Evento</th><th scope="col">Estado</th><th scope="col">Artistas</th><th scope="col">Pagos</th><th scope="col">Checklist</th><th scope="col" class="r">Valor</th><th scope="col" class="r">Comisión 10%</th></tr></thead>
    <tbody>${list.map((e) => { const pr = checkProg(e); const s = saldoOf(e); const conf = conflictsOf(e).filter((c) => c.nivel !== 'bajo').length; return `<tr data-open="e:${esc(e.id)}" tabindex="0" aria-label="Abrir ${esc(e.titulo)}">
      <td data-l="Fecha"><b>${esc(e.fecha ? fmtDayShort(e.fecha) : 'Por definir')}</b><small class="next">${esc(e.hora_inicio ? fmtHora(e.hora_inicio) : '')}</small></td>
      <td data-l="Evento" class="td-name"><b>${esc(e.titulo)}${conf ? ` <span class="warn-chip">${ic('alert')}Conflicto</span>` : ''}</b><small>${esc([e.cliente_nombre, e.lugar, e.municipio].filter(Boolean).join(' · '))}</small>${e.etiquetas.length ? `<span class="tags">${e.etiquetas.map((x) => `<i>${esc(x)}</i>`).join('')}</span>` : ''}</td>
      <td data-l="Estado">${estadoPill(e.estado)}</td>
      <td data-l="Artistas">${e.artistas.length ? esc(e.artistas.join(', ')) : '<span class="muted">Sin artistas</span>'}</td>
      <td data-l="Pagos" class="small">${e.valor ? `${e.contrato_firmado ? 'Contrato' : '<span class="warn-chip">Sin contrato</span>'}<br>${e.anticipo_recibido ? 'Anticipo recibido' : e.anticipo_monto ? `Anticipo ${fmtCOP(e.anticipo_monto)} pendiente` : 'Sin anticipo definido'}<br>${e.saldo_recibido || !s ? 'Saldo al día' : `Saldo ${fmtCOP(s)}${saldoDue(e) ? ' · ' + fmtDayShort(saldoDue(e)) : ''}`}` : '<span class="muted">Sin valor</span>'}</td>
      <td data-l="Checklist"><span class="prog" role="img" aria-label="${pr.done} de ${pr.total}"><i style="width:${pr.total ? Math.round(pr.done / pr.total * 100) : 0}%"></i></span><small class="mono">${pr.done}/${pr.total}</small></td>
      <td data-l="Valor" class="r mono">${e.valor ? fmtCOP(e.valor) : '<span class="muted">Sin valor</span>'}</td>
      <td data-l="Comisión" class="r mono">${e.comision ? `<b>${fmtCOP(e.comision)}</b><small class="next">${esc((COM_ESTADOS.find((c) => c[0] === e.comision_estado) || [])[1] || '')}</small>` : `<span class="muted">${e.codigo_fuente ? 'Sin valor' : 'No aplica'}</span>`}</td>
    </tr>`; }).join('')}</tbody></table></div>`);
}
// ---- Artistas
function artistasView() {
  const d = validDay(UI.artDate) ? UI.artDate : today(); const t = today();
  const cat = artistCatalog();
  const rows = cat.map((a) => {
    const k = flat(a.nombre);
    const evs = S.eventos.filter((e) => e.estado !== 'Cancelado' && e.artistas.some((x) => flat(x) === k));
    const ese = evs.filter((e) => e.fecha === d); const prox = evs.filter((e) => e.fecha >= t).sort((x, y) => (x.fecha < y.fecha ? -1 : 1));
    const p = a.id ? findP(a.id) : null;
    return `<tr>
      <td data-l="Artista" class="td-name"><b>${p ? `<button type="button" class="link-sm" data-action="open" data-kind="p" data-id="${esc(p.id)}">${esc(a.nombre)}</button>` : esc(a.nombre)}</b><small>${esc([...a.fuentes].join(' · '))}${p && p.formato ? ' · ' + esc(p.formato) : ''}</small></td>
      <td data-l="${esc(fmtDayShort(d))}">${ese.length ? ese.map((e) => `<button type="button" class="avail avail--busy" data-action="open" data-kind="e" data-id="${esc(e.id)}">Ocupado: ${esc(e.titulo)}${e.hora_inicio ? ' · ' + esc(fmtHora(e.hora_inicio)) : ''}</button>`).join('') : '<span class="avail">Libre</span>'}</td>
      <td data-l="Próximas fechas">${prox.length ? `<span class="tags">${prox.slice(0, 6).map((e) => `<button type="button" data-action="open" data-kind="e" data-id="${esc(e.id)}" title="${esc(e.titulo)}">${esc(fmtDayShort(e.fecha))}</button>`).join('')}${prox.length > 6 ? `<i>+${prox.length - 6}</i>` : ''}</span>` : '<span class="muted">Sin fechas</span>'}</td>
    </tr>`;
  }).join('');
  return `<section class="card">
    <header class="card-h"><h2>Disponibilidad de artistas</h2>
      <div class="fld fld--inline"><label for="art-date">¿Quién está libre el</label><input id="art-date" type="date" data-art-date value="${esc(d)}"></div></header>
    <p class="hint">Incluye el catálogo de Ajustes, los prospectos tipo Artista y los nombres usados en eventos. Los eventos cancelados no ocupan fecha.</p>
    ${cat.length ? `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Artista</th><th scope="col">${esc(fmtDayLong(d))}</th><th scope="col">Próximas fechas</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="muted pad">Agrega artistas en Datos y ajustes o como prospectos tipo Artista.</p>'}
    <p class="hint"><a href="#/ajustes" class="link-sm">Editar catálogo de artistas ${ic('arrow')}</a></p>
  </section>`;
}

// ---- Hoy: bloque de eventos
function hoyEventos() {
  const t = today(); const E = S.eventos;
  if (!E.length) return `<section class="card card--tip ev-tip"><p>${ic('hoy')}<span><b>Eventos confirmados.</b> Cuando una oportunidad pase a Ganado, créala como evento para tenerla en el calendario con pagos, checklist, crew y cronograma.</span></p><a class="btn btn-sm btn-ghost" href="#/eventos">Ir a Eventos</a></section>`;
  const prox = E.filter((e) => isActiveE(e) && e.fecha >= t && e.fecha <= addDays(t, 7)).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  const pagos = paymentAlerts(7); const falta = missingItems(); const cp = comPendiente(); const conf = upcomingConflicts();
  return `${conf.length ? `<div class="banner banner--conf" role="alert">${ic('alert')}<p><b>${plural(conf.length, 'evento con conflicto', 'eventos con conflicto')} de agenda.</b> ${esc(conf.slice(0, 2).map((x) => `${x.e.titulo}: ${x.c[0].texto}`).join(' '))}</p><a class="btn btn-sm" href="#/eventos">Revisar</a></div>` : ''}
  <section class="ev-hoy" aria-label="Eventos confirmados">
    <div class="card"><header class="card-h"><h2>Eventos próximos 7 días</h2><a class="link-sm" href="#/eventos">Calendario ${ic('arrow')}</a></header>
      ${prox.length ? `<ul class="agenda agenda--compact">${prox.map((e) => evLine(e).replace('<span class="ag-time mono">', `<span class="ag-time mono"><b>${esc(relDay(e.fecha))}</b> `)).join('')}</ul>` : '<p class="muted small">Sin eventos esta semana.</p>'}</div>
    <div class="card"><header class="card-h"><h2>Pagos por cobrar</h2><span class="count-pill">${pagos.length}</span></header>
      ${pagos.length ? `<ul class="mini-list">${pagos.map((x) => `<li><button type="button" data-action="open" data-kind="e" data-id="${esc(x.e.id)}"><span><b>${esc(x.tipo)} · ${esc(x.e.titulo)}</b><small>${x.fecha ? esc(fmtDayShort(x.fecha)) : 'Sin fecha'}</small></span><span class="mono">${fmtCOP(x.monto)}</span>${x.late ? '<span class="due due--late">Vencido</span>' : x.fecha ? `<span class="due${x.fecha === t ? ' due--today' : ''}">${esc(relDay(x.fecha))}</span>` : ''}</button></li>`).join('')}</ul>` : '<p class="muted small">Nada vencido ni por vencer en 7 días.</p>'}</div>
    <div class="card"><header class="card-h"><h2>Pendientes de eventos</h2><span class="count-pill">${falta.length}</span></header>
      ${falta.length ? `<ul class="mini-list">${falta.slice(0, 8).map((x) => `<li><button type="button" data-action="open" data-kind="e" data-id="${esc(x.e.id)}"><span><b>${esc(x.e.titulo)}</b><small>${esc(x.e.fecha ? fmtDayShort(x.e.fecha) : 'Sin fecha')}</small></span><span class="warn-chip">${esc(x.texto)}</span></button></li>`).join('')}</ul>` : '<p class="muted small">Todos los eventos activos tienen contrato y anticipo.</p>'}
      <div class="com-mini"><span>Comisión We Rock 10% por pagar</span><b class="mono">${fmtCOP(cp.v)}</b><small>${plural(cp.n, 'evento')}${cp.fact ? ` · ${fmtCOP(cp.fact)} ya facturada` : ''}</small></div></div>
  </section>`;
}

// ============ Ficha de evento ============
const E_SEC = {
  donde: [
    { k: 'hora_montaje', l: 'Montaje', t: 'time' }, { k: 'hora_inicio', l: 'Inicio', t: 'time' },
    { k: 'hora_fin', l: 'Fin', t: 'time' }, { k: 'hora_desmontaje', l: 'Desmontaje', t: 'time' },
    { k: 'lugar', l: 'Lugar', ph: 'Hacienda, salón, empresa…' }, { k: 'municipio', l: 'Municipio', list: 'dl-muni' },
    { k: 'direccion', l: 'Dirección', full: 1 }, { k: 'maps_url', l: 'Link de Google Maps', full: 1, ph: 'https://maps.app.goo.gl/…' },
    { k: 'invitados', l: 'Invitados', im: 'numeric' }
  ],
  cliente: [
    { k: 'cliente_nombre', l: 'Nombre del cliente' }, { k: 'cliente_telefono', l: 'Teléfono / WhatsApp', t: 'tel' },
    { k: 'cliente_correo', l: 'Correo', t: 'email', full: 1 }
  ],
  show: [
    { k: 'tipo_evento', l: 'Tipo de evento', t: 'select', o: () => TIPOS_EVENTO, empty: 'Sin definir' },
    { k: 'paquete', l: 'Paquete', t: 'select', o: () => PAQUETES, empty: 'Sin paquete' }
  ],
  pagos: [
    { k: 'valor', l: 'Valor total (COP antes de IVA)', t: 'cop' },
    { k: 'contrato_firmado', l: 'Contrato firmado', t: 'check' }, { k: 'contrato_fecha', l: 'Fecha de firma', t: 'date' },
    { k: 'anticipo_monto', l: 'Anticipo', t: 'cop' }, { k: 'anticipo_fecha', l: 'Fecha del anticipo', t: 'date' }, { k: 'anticipo_recibido', l: 'Anticipo recibido', t: 'check' },
    { k: 'saldo_fecha', l: 'Fecha límite del saldo', t: 'date', hint: 'Si la dejas vacía, se toma la fecha del evento.' }, { k: 'saldo_recibido', l: 'Saldo recibido', t: 'check' }
  ],
  cierre: [
    { k: 'proveedores', l: 'Proveedores aliados', t: 'textarea', full: 1, ph: 'Planta eléctrica, carpa, catering, fotógrafo…' },
    { k: 'etiquetas', l: 'Etiquetas', full: 1, ph: 'Separadas por coma: boda, exterior, VIP…' },
    { k: 'notas', l: 'Notas', t: 'textarea', full: 1 },
    { k: 'resultado', l: 'Resultado del evento', t: 'textarea', full: 1, ph: 'Cómo salió, qué mejorar, próximos negocios' }
  ]
};
function eventDrawerHTML(rec) {
  const roles = [...new Set([...ROLES_CREW, ...S.eventos.flatMap((e) => e.crew.map((c) => c.rol)).filter(Boolean)])];
  const crewNames = [...new Set(S.eventos.flatMap((e) => e.crew.map((c) => c.nombre)).filter(Boolean))];
  const fv = Object.assign({}, rec, { etiquetas: rec.etiquetas.join(', ') });
  return `<div class="scrim" data-action="close-drawer"></div>
  <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="dw-title">
    <header class="dw-head" id="dw-head"></header>
    <div class="dw-body">
      <div class="dw-actions" id="dw-actions"></div>
      <div class="dw-stage">
        <div class="fld"><label for="dw-estado">Estado</label><select id="dw-estado" data-f="estado">${opts(ESTADOS_E, rec.estado)}</select></div>
        <div class="fld"><label for="f-fecha">Fecha del evento</label><input id="f-fecha" type="date" data-f="fecha" value="${esc(rec.fecha)}"></div>
      </div>
      <div id="ev-alerts"></div>
      <div id="ev-money"></div>
      <section class="dw-sec" aria-labelledby="ev-h1"><h3 id="ev-h1">Cuándo y dónde</h3><div class="fgrid fgrid--4">${E_SEC.donde.map((f) => field(f, fv)).join('')}</div></section>
      <section class="dw-sec" aria-labelledby="ev-h2"><h3 id="ev-h2">Cliente</h3><div class="fgrid">${E_SEC.cliente.map((f) => field(f, fv)).join('')}</div></section>
      <section class="dw-sec" aria-labelledby="ev-h3"><h3 id="ev-h3">Show y producción</h3>
        <div class="fgrid">${E_SEC.show.map((f) => field(f, fv)).join('')}</div>
        <p class="lbl">Artistas</p><div id="ev-art"></div>
        <p class="lbl">Equipos y servicios</p>
        <div class="eq" role="group" aria-label="Equipos y servicios">${EQUIPOS.map(([k, l]) => `<label class="eq-i"><input type="checkbox" data-eq="${k}"${rec.equipos.includes(k) ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>
      </section>
      <section class="dw-sec" aria-labelledby="ev-h4"><h3 id="ev-h4">Crew</h3><div id="ev-crew"></div></section>
      <section class="dw-sec" aria-labelledby="ev-h5"><h3 id="ev-h5">Pagos, contrato y comisión</h3>
        <div class="fgrid">${E_SEC.pagos.map((f) => field(f, fv)).join('')}
          <div class="fld"><span class="lbl lbl--f">Saldo</span><b class="mono saldo" id="ev-saldo"></b></div>
          ${rec.codigo_fuente ? `<div class="fld"><span class="lbl lbl--f">Código de fuente</span><span class="code">${esc(rec.codigo_fuente)}</span><p class="hint">Heredado. No se edita: es la prueba del 10%.</p></div>` : field({ k: 'codigo_fuente', l: 'Código de fuente', mono: 1, list: 'dl-cod', hint: 'Solo si el evento llegó por We Rock (WR-…). Una vez puesto no se edita.' }, fv)}
          <div class="fld"><label for="f-comision_estado">Comisión We Rock</label><select id="f-comision_estado" data-f="comision_estado">${opts(COM_ESTADOS, rec.comision_estado)}</select></div>
        </div>
      </section>
      <section class="dw-sec" aria-labelledby="ev-h6"><h3 id="ev-h6">Checklist de producción <span class="count-pill" id="ev-ck-n"></span></h3><div id="ev-check"></div></section>
      <section class="dw-sec" aria-labelledby="ev-h7"><h3 id="ev-h7">Cronograma del evento</h3><div id="ev-cron"></div></section>
      <section class="dw-sec" aria-labelledby="ev-h8"><h3 id="ev-h8">Notas y cierre</h3><div class="fgrid">${E_SEC.cierre.map((f) => field(f, fv)).join('')}</div></section>
      <section class="dw-sec" aria-labelledby="dw-act-h">
        <h3 id="dw-act-h">Actividad</h3>
        <form class="addact" id="dw-addact">
          <div class="addact-row">
            <label class="sr-only" for="dw-at">Tipo de actividad</label>
            <select id="dw-at">${opts(Object.entries(ACT_TIPOS), 'nota')}</select>
            <label class="sr-only" for="dw-ad">Fecha de la actividad</label>
            <input id="dw-ad" type="date" value="${today()}" max="${addDays(today(), 1)}">
          </div>
          <label class="sr-only" for="dw-ax">Detalle</label>
          <textarea id="dw-ax" rows="2" placeholder="Qué pasó: visita técnica hecha, el cliente envió el rider…"></textarea>
          <div class="addact-f"><span class="hint">Ctrl + Enter para guardar</span><button type="submit" class="btn btn-sm">${ic('plus')}Registrar</button></div>
        </form>
        <ol class="timeline" id="dw-timeline"></ol>
      </section>
      <footer class="dw-foot">
        <p class="mono small">ID ${esc(rec.id)} · Creado ${esc(fmtDay(isoDay(new Date(rec.creado))))}${rec.demo ? ' · Demo' : ''}</p>
        <button type="button" class="btn btn-sm btn-danger-ghost" data-action="del-rec">${ic('trash')}Eliminar evento</button>
      </footer>
    </div>
    ${datalists()}
    <datalist id="dl-roles">${roles.map((r) => `<option value="${esc(r)}">`).join('')}</datalist>
    <datalist id="dl-crew">${crewNames.map((r) => `<option value="${esc(r)}">`).join('')}</datalist>
    <datalist id="dl-art">${artistCatalog().map((a) => `<option value="${esc(a.nombre)}">`).join('')}</datalist>
  </aside>`;
}
function renderEventChrome() {
  if (!DR || DR.kind !== 'e') return; const e = findE(DR.id); if (!e) return;
  const conf = conflictsOf(e); const o = findO(e.oportunidad_id); const p = findP(e.prospecto_id); const s = saldoOf(e);
  $('#dw-head').innerHTML = `<div class="dw-title">
      <p class="eyebrow">Evento confirmado${e.tipo_evento ? ' · ' + esc(e.tipo_evento) : ''}${e.fecha ? ' · ' + esc(fmtDayLong(e.fecha)) : ''}</p>
      <h2 id="dw-title">${esc(e.titulo)}</h2>
      <div class="dw-tags">${estadoPill(e.estado)}<span class="code">${esc(e.codigo_fuente || 'SIN CÓDIGO')}</span>${conf.some((c) => c.nivel !== 'bajo') ? `<span class="warn-chip">${ic('alert')}Conflicto</span>` : ''}${e.demo ? '<span class="code">DEMO</span>' : ''}</div>
    </div>
    <button type="button" class="icon-btn icon-btn--lg" id="dw-close" data-action="close-drawer" aria-label="Cerrar ficha">${ic('x')}</button>`;
  const tel = waNumber(e.cliente_telefono); const maps = mapsOf(e);
  let a = `<button type="button" class="qa qa--wa" data-action="ev-tpl" data-tpl="EV1">${ic('wa')}<span>Recordatorio al cliente</span></button>`;
  a += `<button type="button" class="qa" data-action="ev-tpl" data-tpl="EV2">${ic('users')}<span>Llamado al crew</span></button>`;
  if (s > 0 && !e.saldo_recibido) a += `<button type="button" class="qa" data-action="ev-tpl" data-tpl="EV3">${ic('msg')}<span>Cobrar saldo</span></button>`;
  if (['Realizado', 'Cerrado y pagado'].includes(e.estado)) a += `<button type="button" class="qa" data-action="ev-tpl" data-tpl="EV4">${ic('spark')}<span>Pedir reseña</span></button>`;
  a += `<button type="button" class="qa" data-action="ev-resumen">${ic('copy')}<span>Copiar resumen</span></button>`;
  a += `<button type="button" class="qa" data-action="ev-ics">${ic('down')}<span>Google Calendar (.ics)</span></button>`;
  if (maps) a += `<a class="qa" href="${esc(maps)}" target="_blank" rel="noopener">${ic('globe')}<span>Mapa</span></a>`;
  if (tel) a += `<a class="qa" href="tel:${esc(String(e.cliente_telefono).replace(/[^\d+]/g, ''))}">${ic('phone')}<span>Llamar</span></a>`;
  if (o) a += `<button type="button" class="qa" data-action="open" data-kind="o" data-id="${esc(o.id)}">${ic('ticket')}<span>Oportunidad</span></button>`;
  if (p) a += `<button type="button" class="qa" data-action="open" data-kind="p" data-id="${esc(p.id)}">${ic('users')}<span>Aliado: ${esc(p.nombre)}</span></button>`;
  $('#dw-actions').innerHTML = a;
  $('#ev-alerts').innerHTML = conf.map((c) => `<p class="conf conf--${c.nivel}" role="${c.nivel === 'bajo' ? 'note' : 'alert'}">${ic('alert')}<span>${esc(c.texto)}</span><button type="button" class="link-sm" data-action="open" data-kind="e" data-id="${esc(c.otro.id)}">Ver</button></p>`).join('')
    + (isActiveE(e) && validDay(e.fecha) && e.fecha < today() ? `<p class="conf conf--medio">${ic('clock')}<span>La fecha ya pasó. Cambia el estado a Realizado para pedir la reseña y registrar el resultado.</span></p>` : '');
  $('#ev-money').innerHTML = `<div class="money">
    <div><span>Valor</span><b class="mono">${fmtCOP(e.valor)}</b></div>
    <div><span>Anticipo</span><b class="mono">${fmtCOP(e.anticipo_monto)}</b><small>${e.anticipo_recibido ? 'Recibido' : e.anticipo_monto ? 'Pendiente' : 'Sin definir'}</small></div>
    <div><span>Saldo</span><b class="mono">${fmtCOP(s)}</b><small>${e.saldo_recibido ? 'Recibido' : s ? (saldoDue(e) ? `Vence ${esc(fmtDayShort(saldoDue(e)))}` : 'Sin fecha') : 'Al día'}</small></div>
    <div class="money-acc"><span>Comisión We Rock 10%</span><b class="mono">${e.codigo_fuente ? fmtCOP(e.comision) : 'No aplica'}</b><small>${e.codigo_fuente ? esc((COM_ESTADOS.find((c) => c[0] === e.comision_estado) || [])[1] || '') : 'Sin código de fuente'}</small></div>
  </div>`;
  const sl = $('#ev-saldo'); if (sl) sl.textContent = fmtCOP(s);
  renderEvCheck(); renderEvArt();
}
function renderEvArt() {
  const box = $('#ev-art'); const e = DR && findE(DR.id); if (!box || !e) return;
  const cat = artistCatalog(); const chosen = new Set(e.artistas.map(flat));
  box.innerHTML = `<div class="pick" role="group" aria-label="Elegir artistas">${cat.map((a) => `<button type="button" class="chip${chosen.has(flat(a.nombre)) ? ' chip--on' : ''}" data-action="ev-art" data-name="${esc(a.nombre)}" aria-pressed="${chosen.has(flat(a.nombre))}">${esc(a.nombre)}</button>`).join('')}</div>
    <div class="inline-add"><label class="sr-only" for="ev-art-new">Agregar otro artista</label><input id="ev-art-new" list="dl-art" placeholder="Otro artista" autocomplete="off"><button type="button" class="btn btn-sm btn-ghost" data-action="ev-art-add">${ic('plus')}Agregar</button></div>`;
}
function renderEvCheck() {
  const box = $('#ev-check'); const e = DR && findE(DR.id); if (!box || !e) return;
  const pr = checkProg(e); const n = $('#ev-ck-n'); if (n) n.textContent = `${pr.done}/${pr.total}`;
  const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.ck : null;
  box.innerHTML = `<ul class="cklist">${e.checklist.map((c) => `<li><label><input type="checkbox" data-ck="${esc(c.id)}"${c.hecho ? ' checked' : ''}><span>${esc(c.texto)}</span></label>${['anticipo', 'saldo'].includes(c.id) ? '<small class="muted">Se marca con el pago</small>' : `<button type="button" class="icon-btn icon-btn--sm" data-action="ev-ck-del" data-ck-id="${esc(c.id)}" aria-label="Quitar ${esc(c.texto)}">${ic('x')}</button>`}</li>`).join('')}</ul>
    <div class="inline-add"><label class="sr-only" for="ev-ck-new">Nueva tarea</label><input id="ev-ck-new" placeholder="Nueva tarea: planta eléctrica, permiso de ruido…" autocomplete="off"><button type="button" class="btn btn-sm btn-ghost" data-action="ev-ck-add">${ic('plus')}Agregar</button></div>`;
  if (focused) { const f = box.querySelector(`[data-ck="${CSS.escape(focused)}"]`); if (f) f.focus(); }
}
function renderEvCrew() {
  const box = $('#ev-crew'); const e = DR && findE(DR.id); if (!box || !e) return;
  box.innerHTML = `${e.crew.length ? `<ul class="rows">${e.crew.map((c, i) => `<li class="row3">
      <label class="sr-only" for="cr-n-${i}">Nombre</label><input id="cr-n-${i}" data-crew="${i}" data-k="nombre" value="${esc(c.nombre)}" list="dl-crew" placeholder="Nombre" autocomplete="off">
      <label class="sr-only" for="cr-r-${i}">Rol</label><input id="cr-r-${i}" data-crew="${i}" data-k="rol" value="${esc(c.rol)}" list="dl-roles" placeholder="Rol" autocomplete="off">
      <label class="sr-only" for="cr-t-${i}">Teléfono</label><input id="cr-t-${i}" data-crew="${i}" data-k="telefono" value="${esc(c.telefono)}" type="tel" placeholder="Teléfono" autocomplete="off">
      ${waNumber(c.telefono) ? `<a class="icon-btn icon-btn--sm" href="${esc(waUrl(c.telefono))}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(c.nombre || 'crew')}">${ic('wa')}</a>` : '<span></span>'}
      <button type="button" class="icon-btn icon-btn--sm" data-action="ev-crew-del" data-i="${i}" aria-label="Quitar a ${esc(c.nombre || 'esta persona')}">${ic('x')}</button>
    </li>`).join('')}</ul>` : '<p class="muted small">Sin crew asignado.</p>'}
    <button type="button" class="btn btn-sm btn-ghost" data-action="ev-crew-add">${ic('plus')}Agregar persona</button>`;
}
function renderEvCron() {
  const box = $('#ev-cron'); const e = DR && findE(DR.id); if (!box || !e) return;
  box.innerHTML = `${e.cronograma.length ? `<ul class="rows">${e.cronograma.map((c, i) => `<li class="row2">
      <label class="sr-only" for="cg-h-${i}">Hora</label><input id="cg-h-${i}" type="time" data-cron="${i}" data-k="hora" value="${esc(c.hora)}">
      <label class="sr-only" for="cg-a-${i}">Actividad</label><input id="cg-a-${i}" data-cron="${i}" data-k="actividad" value="${esc(c.actividad)}" placeholder="Actividad" autocomplete="off">
      <button type="button" class="icon-btn icon-btn--sm" data-action="ev-cron-del" data-i="${i}" aria-label="Quitar ${esc(c.actividad || 'fila')}">${ic('x')}</button>
    </li>`).join('')}</ul>` : '<p class="muted small">Sin cronograma. Arma el minuto a minuto: llegada, prueba de sonido, entrada, show, cierre.</p>'}
    <div class="btn-row"><button type="button" class="btn btn-sm btn-ghost" data-action="ev-cron-add">${ic('plus')}Agregar fila</button>${!e.cronograma.length ? `<button type="button" class="btn btn-sm btn-ghost" data-action="ev-cron-base">Usar cronograma base</button>` : ''}</div>`;
}
function saveEv(e, msg) { saveRec('e', e); renderEventChrome(); refresh(); if (msg) toast(msg); }
function setEstadoE(e, estado) {
  const old = e.estado; if (old === estado) return;
  e.estado = estado; e.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', auto: true, etapa: estado, texto: `${old} → ${estado}`, por: S.ajustes.registrado_por });
  saveRec('e', e);
  if (DR && DR.kind === 'e' && DR.id === e.id) { const sel = $('#dw-estado'); if (sel) sel.value = estado; renderEventChrome(); renderTimeline(); }
  toast(`${e.titulo}: ${estado}`); refresh();
  if (estado === 'Realizado') setTimeout(() => openRealizado(e), 80);
  if (estado === 'Cerrado y pagado') setTimeout(() => openCerrado(e), 80);
  if (estado === 'Cancelado') toast('Evento cancelado. Avisa al crew y a los artistas para liberar la fecha.', 'warn', 6000);
}
function createEventFromOpp(o, extra = {}) {
  const ev = normE(Object.assign({
    titulo: o.titulo, cliente_nombre: o.cliente, oportunidad_id: o.id, prospecto_id: o.prospecto_id, codigo_fuente: o.codigo_fuente,
    tipo_evento: o.tipo_evento, paquete: o.paquete, fecha: validDay(o.fecha_evento) ? o.fecha_evento : '', municipio: o.municipio, invitados: o.invitados,
    valor: o.valor, estado: 'Confirmado', equipos: PAQ_EQUIPOS[o.paquete] || [], demo: o.demo
  }, extra));
  ev.id = uniqueId(uid('ev'), new Set(S.eventos.map((x) => x.id)));
  if (!ev.equipos.length && PAQ_EQUIPOS[ev.paquete]) ev.equipos = PAQ_EQUIPOS[ev.paquete].slice();
  ev.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', texto: `Evento creado desde la oportunidad "${o.titulo}" (${o.codigo_fuente || 'sin código'})`, por: S.ajustes.registrado_por });
  S.eventos.push(ev); saveRec('e', ev, false);
  o.actividades = o.actividades || []; o.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', texto: 'Evento confirmado creado en la agenda', por: S.ajustes.registrado_por }); saveRec('o', o);
  return ev;
}
async function promptEventFromOpp(o) {
  if (S.eventos.some((e) => e.oportunidad_id === o.id)) return;
  const ok = await confirmDialog(`<b>${esc(o.titulo)}</b> quedó como Ganado. ¿Lo pasamos a la agenda como evento confirmado, con calendario, pagos, checklist de producción, crew y cronograma? Hereda el código de fuente <span class="mono">${esc(o.codigo_fuente || 'sin código')}</span>.`, { title: '¿Crear evento confirmado?', ok: 'Crear evento' });
  if (!ok) return;
  const ev = createEventFromOpp(o); toast('Evento confirmado creado.'); refresh(); openDrawer('e', ev.id);
}
function newEvent(day) {
  const ops = S.oportunidades.filter((o) => o.etapa !== 'Perdido' && !S.eventos.some((e) => e.oportunidad_id === o.id)).sort((a, b) => (a.etapa === 'Ganado' ? -1 : 1) - (b.etapa === 'Ganado' ? -1 : 1) || a.titulo.localeCompare(b.titulo, 'es'));
  modal({
    title: 'Nuevo evento confirmado',
    body: `<div class="fgrid">
      <div class="fld fld--full"><label for="ne-o">Desde una oportunidad</label><select id="ne-o" name="oportunidad_id">${opts(ops.map((o) => [o.id, `${o.titulo} · ${o.etapa}`]), '', 'Sin oportunidad (evento directo)')}</select><p class="hint">Si eliges una, hereda cliente, código de fuente, valor y fecha, y la oportunidad pasa a Ganado.</p></div>
      <div class="fld fld--full"><label for="ne-t">Título</label><input id="ne-t" name="titulo" placeholder="Boda García · Hacienda X" autocomplete="off" autofocus></div>
      <div class="fld"><label for="ne-f">Fecha</label><input id="ne-f" name="fecha" type="date" value="${esc(day || '')}"></div>
      <div class="fld"><label for="ne-h">Hora de inicio</label><input id="ne-h" name="hora_inicio" type="time"></div>
      <div class="fld"><label for="ne-c">Cliente</label><input id="ne-c" name="cliente_nombre" autocomplete="off"></div>
      <div class="fld"><label for="ne-tel">Teléfono del cliente</label><input id="ne-tel" name="cliente_telefono" type="tel" autocomplete="off"></div>
      <div class="fld"><label for="ne-l">Lugar</label><input id="ne-l" name="lugar" autocomplete="off"></div>
      <div class="fld"><label for="ne-m">Municipio</label><input id="ne-m" name="municipio" list="ne-dl" autocomplete="off"><datalist id="ne-dl">${MUNICIPIOS.map((m) => `<option value="${m}">`).join('')}</datalist></div>
      <div class="fld"><label for="ne-p">Paquete</label><select id="ne-p" name="paquete">${opts(PAQUETES, '', 'Sin paquete')}</select></div>
      <div class="fld"><label for="ne-v">Valor (COP antes de IVA)</label><input id="ne-v" name="valor" inputmode="numeric" class="mono" placeholder="$0" autocomplete="off"></div>
      <div class="fld fld--full"><label for="ne-cod">Código de fuente</label><input id="ne-cod" name="codigo_fuente" class="mono" list="ne-dlc" placeholder="Solo si llegó por We Rock: WR-…" autocomplete="off"><datalist id="ne-dlc">${[...new Set([...CODIGOS.map((c) => c[0]), ...S.prospectos.map((p) => p.codigo_ref)])].map((c) => `<option value="${esc(c)}">`).join('')}</datalist><p class="hint">Si tiene código, el 10% de We Rock se calcula solo.</p></div>
    </div>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn">${ic('plus')}Crear evento</button>`,
    onMount: (form) => {
      $('#ne-v', form).addEventListener('blur', (e) => { const n = parseCOP(e.target.value); e.target.value = n ? fmtCOP(n) : ''; });
      $('#ne-o', form).addEventListener('change', (e) => { const o = findO(e.target.value); if (!o) return; const set = (id, v) => { const el = $(id, form); if (el && v && !el.value) el.value = v; }; set('#ne-t', o.titulo); set('#ne-c', o.cliente); set('#ne-m', o.municipio); set('#ne-f', validDay(o.fecha_evento) ? o.fecha_evento : ''); set('#ne-v', o.valor ? fmtCOP(o.valor) : ''); set('#ne-cod', o.codigo_fuente); if (o.paquete) $('#ne-p', form).value = o.paquete; });
    },
    onSubmit: (form) => {
      const fd = Object.fromEntries(new FormData(form)); const o = findO(fd.oportunidad_id);
      if (!fd.titulo.trim() && !o) { toast('Escribe un título para el evento.', 'error'); $('#ne-t').focus(); return; }
      const extra = {}; Object.entries(fd).forEach(([k, v]) => { if (k !== 'oportunidad_id' && String(v).trim()) extra[k] = String(v).trim(); });
      if (o && o.codigo_fuente) extra.codigo_fuente = o.codigo_fuente;
      let ev;
      if (o) { ev = createEventFromOpp(o, extra); if (o.etapa !== 'Ganado') setEtapa('o', o, 'Ganado', { silent: true }); }
      else {
        ev = normE(Object.assign({ estado: 'Confirmado', equipos: PAQ_EQUIPOS[fd.paquete] || [] }, extra));
        ev.id = uniqueId(uid('ev'), new Set(S.eventos.map((x) => x.id)));
        ev.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', texto: `Evento registrado${ev.codigo_fuente ? ` con código ${ev.codigo_fuente}` : ' sin código de fuente'}`, por: S.ajustes.registrado_por });
        S.eventos.push(ev); saveRec('e', ev, false);
      }
      closeModal(); toast('Evento creado.'); refresh(); openDrawer('e', ev.id);
    }
  });
}
// ---- Plantillas y textos de evento
function fillEventTpl(text, e) {
  const first = (e.cliente_nombre || '').trim().split(/\s+/)[0];
  const s = saldoOf(e); const pc = '[por confirmar]';
  const map = {
    cliente: first || 'hola', evento: e.titulo, fecha: e.fecha ? fmtDayLong(e.fecha) : pc, hora: fmtHora(e.hora_inicio) || pc, montaje: fmtHora(e.hora_montaje) || pc,
    lugar: [e.lugar, e.municipio].filter(Boolean).join(', ') || pc, direccion: e.direccion || pc, maps: mapsOf(e) || pc,
    saldo: fmtCOP(s), saldo_fecha: saldoDue(e) ? fmtDayLong(saldoDue(e)) : pc, artistas: e.artistas.join(', ') || pc,
    cronograma: e.cronograma.length ? [...e.cronograma].sort((a, b) => (a.hora || '99') < (b.hora || '99') ? -1 : 1).map((c) => `${fmtHora(c.hora) || 'Por definir'}: ${c.actividad}`).join('\n') : '[por definir]',
    crew: e.crew.length ? e.crew.map((c) => `- ${c.nombre || 'Por asignar'}${c.rol ? ` (${c.rol})` : ''}`).join('\n') : '[por asignar]',
    firma: (S.ajustes.firma || '').trim() || '[tu nombre]', link_resena: (S.ajustes.link_resena || '').trim() || '[link de reseña]'
  };
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
}
function openEventTpl(e, tplId) {
  const tpls = getTemplates(TPL_EVENTO); const t0 = tpls.find((t) => t.id === tplId) || tpls[0];
  const isCrew = t0.id === 'EV2'; const tel = waNumber(e.cliente_telefono);
  const crewTel = e.crew.filter((c) => waNumber(c.telefono));
  modal({
    title: `${esc(t0.titulo)}: ${esc(e.titulo)}`, wide: true,
    body: `<div class="fld"><label for="et-sel">Plantilla</label><select id="et-sel">${tpls.map((t) => `<option value="${t.id}"${t.id === t0.id ? ' selected' : ''}>${esc(t.titulo)}</option>`).join('')}</select></div>
      <div class="fld"><label for="et-txt">Mensaje (ajústalo antes de enviar)</label><textarea id="et-txt" rows="12" class="tpl-text">${esc(fillEventTpl(t0.texto, e))}</textarea><p class="hint" id="et-pend"></p></div>
      <div id="et-crew">${isCrew ? crewLinks(e, crewTel) : ''}</div>
      <label class="checks"><input type="checkbox" id="et-log" checked> Registrar en la actividad del evento</label>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn ${tel ? 'btn-ghost' : ''}" value="copy">${ic('copy')}Copiar</button>${tel ? `<button type="submit" class="btn" value="wa" id="et-wa">${ic('wa')}WhatsApp del cliente</button>` : ''}`,
    onMount: (form) => {
      const pend = () => { const m = $('#et-txt', form).value.match(/\[[^\]]+\]/g); $('#et-pend', form).innerHTML = m ? `${ic('alert')} Completa antes de enviar: ${[...new Set(m)].map((x) => `<code>${esc(x)}</code>`).join(' ')}` : ''; };
      const upd = () => { const t = tpls.find((x) => x.id === $('#et-sel', form).value); $('#et-txt', form).value = fillEventTpl(t.texto, e); $('#et-crew', form).innerHTML = t.id === 'EV2' ? crewLinks(e, crewTel) : ''; pend(); };
      $('#et-sel', form).addEventListener('change', upd);
      $('#et-txt', form).addEventListener('input', () => { pend(); const c = $('#et-crew', form); if (c.innerHTML) c.innerHTML = crewLinks(e, crewTel, $('#et-txt', form).value); });
      form.addEventListener('click', (ev) => { const a = ev.target.closest('[data-crew-wa]'); if (a) { a.href = waUrl(a.dataset.crewWa, $('#et-txt', form).value); logEv(e, `Llamado enviado por WhatsApp a ${a.dataset.name}`); } });
      pend();
    },
    onSubmit: (form, btn) => {
      const text = $('#et-txt', form).value; const how = btn ? btn.value : 'copy'; const t = tpls.find((x) => x.id === $('#et-sel', form).value);
      if (how === 'wa') window.open(waUrl(e.cliente_telefono, text), '_blank', 'noopener'); else copyText(text, 'Mensaje copiado.');
      if ($('#et-log', form).checked) e.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'mensaje', texto: `${t.titulo} ${how === 'wa' ? 'enviado por WhatsApp' : 'copiado'}`, por: S.ajustes.registrado_por });
      if (t.id === 'EV4') { const c = e.checklist.find((x) => x.id === 'resena'); if (c) c.hecho = true; }
      if (t.id === 'EV2') { const c = e.checklist.find((x) => x.id === 'cronograma'); if (c && e.cronograma.length) c.hecho = true; }
      saveRec('e', e); closeModal(); if (DR && DR.id === e.id) { renderEventChrome(); renderTimeline(); } refresh();
    }
  });
}
function crewLinks(e, crewTel) {
  if (!e.crew.length) return '<p class="hint">Agrega el crew con teléfono en la ficha para enviar el llamado a cada persona. También puedes copiarlo y pegarlo en el grupo.</p>';
  return `<p class="lbl">Enviar a cada persona</p><div class="chips">${crewTel.map((c) => `<a class="chip" href="#" data-crew-wa="${esc(c.telefono)}" data-name="${esc(c.nombre)}" target="_blank" rel="noopener">${ic('wa')} ${esc(c.nombre || c.telefono)}</a>`).join('')}${e.crew.length > crewTel.length ? `<span class="hint">${e.crew.length - crewTel.length} sin teléfono</span>` : ''}</div>`;
}
function logEv(e, texto) { e.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'mensaje', texto, por: S.ajustes.registrado_por }); saveRec('e', e); }
function eventSummary(e) {
  const eq = e.equipos.map((k) => (EQUIPOS.find((x) => x[0] === k) || [])[1]).filter(Boolean);
  const lines = [
    `${e.titulo}`, `La Kasa Crea · resumen del evento`, '',
    `Fecha: ${e.fecha ? fmtDayLong(e.fecha) : 'por confirmar'}${e.hora_inicio ? `, ${fmtHora(e.hora_inicio)}${e.hora_fin ? ` a ${fmtHora(e.hora_fin)}` : ''}` : ''}`,
    `Lugar: ${[e.lugar, e.direccion, e.municipio].filter(Boolean).join(', ') || 'por confirmar'}`,
    e.invitados ? `Invitados: ${e.invitados}` : '',
    e.paquete ? `Paquete: ${e.paquete}` : '',
    eq.length ? `Incluye: ${eq.join(', ')}` : '',
    e.artistas.length ? `Artistas: ${e.artistas.join(', ')}` : '',
    e.hora_montaje ? `Montaje: desde las ${fmtHora(e.hora_montaje)}` : '', '',
    `Valor: ${fmtCOP(e.valor)} antes de IVA`,
    e.anticipo_monto ? `Anticipo: ${fmtCOP(e.anticipo_monto)}${e.anticipo_fecha ? ` (${fmtDay(e.anticipo_fecha)})` : ''}${e.anticipo_recibido ? ', recibido' : ''}` : '',
    saldoOf(e) ? `Saldo: ${fmtCOP(saldoOf(e))}${saldoDue(e) ? ` a más tardar el ${fmtDay(saldoDue(e))}` : ''}${e.saldo_recibido ? ', recibido' : ''}` : '',
    e.cronograma.length ? '\nCronograma:\n' + [...e.cronograma].sort((a, b) => (a.hora || '99') < (b.hora || '99') ? -1 : 1).map((c) => `${fmtHora(c.hora) || 'Por definir'}: ${c.actividad}`).join('\n') : ''
  ];
  return lines.filter((l, i) => l !== '' || (lines[i - 1] !== '' && i > 0)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function openRealizado(e) {
  const tel = waNumber(e.cliente_telefono);
  modal({
    title: `Evento realizado: ${esc(e.titulo)}`,
    body: `<div class="fld"><label for="rz-r">¿Cómo salió? Resultado del evento</label><textarea id="rz-r" rows="3" autofocus placeholder="Todo a tiempo, el cliente quedó feliz, pidió cotización para diciembre…">${esc(e.resultado)}</textarea></div>
      <p class="m-text">Las reseñas en Google traen clientes nuevos. Pide la reseña entre 24 y 72 horas después del evento.</p>
      <div class="fld"><label for="rz-t">Mensaje de reseña</label><textarea id="rz-t" rows="7" class="tpl-text">${esc(fillEventTpl(getTemplates(TPL_EVENTO).find((t) => t.id === 'EV4').texto, e))}</textarea>${S.ajustes.link_resena ? '' : '<p class="hint">Guarda tu link de reseñas de Google en Datos y ajustes para que se llene solo.</p>'}</div>`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Después</button><button type="submit" class="btn btn-ghost" value="save">Guardar resultado</button><button type="submit" class="btn ${tel ? 'btn-ghost' : ''}" value="copy">${ic('copy')}Guardar y copiar reseña</button>${tel ? `<button type="submit" class="btn" value="wa">${ic('wa')}Guardar y pedir reseña</button>` : ''}`,
    onSubmit: (form, btn) => {
      const how = btn ? btn.value : 'save'; const r = $('#rz-r', form).value.trim(); const txt = $('#rz-t', form).value;
      if (r && r !== e.resultado) { e.resultado = r; e.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', texto: `Resultado: ${r}`, por: S.ajustes.registrado_por }); }
      if (how === 'wa' || how === 'copy') {
        if (how === 'wa') window.open(waUrl(e.cliente_telefono, txt), '_blank', 'noopener'); else copyText(txt, 'Mensaje de reseña copiado.');
        const c = e.checklist.find((x) => x.id === 'resena'); if (c) c.hecho = true;
        e.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'mensaje', texto: 'Solicitud de reseña enviada', por: S.ajustes.registrado_por });
      }
      saveRec('e', e); closeModal(); toast('Resultado guardado.');
      if (DR && DR.id === e.id) openDrawer('e', e.id, true); refresh();
    }
  });
}
function openCerrado(e) {
  const pend = !e.anticipo_recibido || !e.saldo_recibido;
  modal({
    title: `Cerrado y pagado: ${esc(e.titulo)}`,
    body: `${pend ? `<label class="checks"><input type="checkbox" id="cz-pay" checked> Marcar anticipo y saldo como recibidos</label>` : '<p class="m-text">Anticipo y saldo recibidos.</p>'}
      ${e.comision > 0 ? `<div class="com-box"><span>Comisión We Rock 10%</span><b class="mono">${fmtCOP(e.comision)}</b><small>${fmtCOP(e.valor)} × 10% · código ${esc(e.codigo_fuente)}</small></div>
      <div class="fld" style="margin-top:14px"><label for="cz-com">Estado de la comisión</label><select id="cz-com">${opts(COM_ESTADOS, e.comision_estado)}</select><p class="hint">Recordatorio: factura y paga la comisión a We Rock cuando el cliente termine de pagar.</p></div>`
      : `<p class="m-text">${e.codigo_fuente ? 'Sin valor registrado: no hay comisión calculada.' : 'Este evento no tiene código de fuente de We Rock: no genera comisión.'}</p>`}`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Después</button><button type="submit" class="btn">${ic('check')}Guardar</button>`,
    onSubmit: (form) => {
      const pay = $('#cz-pay', form); if (pay && pay.checked) { e.anticipo_recibido = !!e.anticipo_monto || e.anticipo_recibido; e.saldo_recibido = true; if (!e.anticipo_monto) e.anticipo_recibido = true; }
      const c = $('#cz-com', form); if (c && c.value !== e.comision_estado) { e.comision_estado = c.value; e.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', texto: `Comisión We Rock: ${c.value}`, por: S.ajustes.registrado_por }); }
      saveRec('e', e); closeModal(); toast(e.comision > 0 && e.comision_estado !== 'pagada' ? `Comisión We Rock ${fmtCOP(e.comision)}: ${e.comision_estado}. Queda en el radar de "Hoy".` : 'Evento cerrado.');
      if (DR && DR.id === e.id) openDrawer('e', e.id, true); refresh();
    }
  });
}
// ---- .ics
function icsEsc(s) { return String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
function icsFold(line) {
  const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
  const out = []; let cur = ''; let len = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (len + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; len = 0; } cur += ch; len += b; }
  out.push(cur); return out.join('\r\n ');
}
const icsDate = (iso) => iso.replace(/-/g, '');
function icsEvent(e) {
  const st = e.hora_montaje || e.hora_inicio; const en = e.hora_desmontaje || e.hora_fin;
  const L = ['BEGIN:VEVENT', `UID:${e.id}@lakasacrea-crm`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`];
  if (st) {
    let endDay = e.fecha; let endH = en || '';
    if (!endH) { const m = minsOf(st) + 360; endH = `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`; if (m >= 1440) endDay = addDays(e.fecha, 1); }
    else if (minsOf(endH) <= minsOf(st)) endDay = addDays(e.fecha, 1);
    L.push(`DTSTART;TZID=America/Bogota:${icsDate(e.fecha)}T${st.replace(':', '')}00`, `DTEND;TZID=America/Bogota:${icsDate(endDay)}T${endH.replace(':', '')}00`);
  } else L.push(`DTSTART;VALUE=DATE:${icsDate(e.fecha)}`, `DTEND;VALUE=DATE:${icsDate(addDays(e.fecha, 1))}`);
  const desc = [
    `Estado: ${e.estado}`, e.cliente_nombre ? `Cliente: ${e.cliente_nombre}${e.cliente_telefono ? ' · ' + e.cliente_telefono : ''}` : '',
    e.hora_montaje ? `Montaje: ${fmtHora(e.hora_montaje)}` : '', e.hora_inicio ? `Inicio: ${fmtHora(e.hora_inicio)}` : '', e.hora_fin ? `Fin: ${fmtHora(e.hora_fin)}` : '', e.hora_desmontaje ? `Desmontaje: ${fmtHora(e.hora_desmontaje)}` : '',
    e.artistas.length ? `Artistas: ${e.artistas.join(', ')}` : '', e.crew.length ? `Crew: ${e.crew.map((c) => `${c.nombre}${c.rol ? ' (' + c.rol + ')' : ''}`).join(', ')}` : '',
    e.paquete ? `Paquete: ${e.paquete}` : '', mapsOf(e) ? `Mapa: ${mapsOf(e)}` : '',
    e.cronograma.length ? 'Cronograma:\n' + e.cronograma.map((c) => `${fmtHora(c.hora) || '-'} ${c.actividad}`).join('\n') : ''
  ].filter(Boolean).join('\n');
  L.push(`SUMMARY:${icsEsc(e.titulo)}`);
  const loc = [e.lugar, e.direccion, e.municipio].filter(Boolean).join(', '); if (loc) L.push(`LOCATION:${icsEsc(loc)}`);
  L.push(`DESCRIPTION:${icsEsc(desc)}`, `STATUS:${e.estado === 'Cancelado' ? 'CANCELLED' : 'CONFIRMED'}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(e.titulo)}`, 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT');
  return L;
}
function buildICS(list) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//La Kasa Crea//CRM//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:La Kasa Crea · Eventos', 'X-WR-TIMEZONE:America/Bogota',
    'BEGIN:VTIMEZONE', 'TZID:America/Bogota', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0500', 'TZNAME:-05', 'END:STANDARD', 'END:VTIMEZONE'];
  list.forEach((e) => L.push(...icsEvent(e)));
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n') + '\r\n';
}
function exportICS(list, name) {
  list = list.filter((e) => validDay(e.fecha));
  if (!list.length) { toast('No hay eventos con fecha para exportar.', 'warn'); return; }
  download(name, buildICS(list), 'text/calendar;charset=utf-8');
  toast(`Calendario descargado (${plural(list.length, 'evento')}). Ábrelo o impórtalo en Google Calendar.`, 'ok', 5000);
}
function exportCSVE() {
  if (!S.eventos.length) { toast('No hay eventos para exportar.', 'warn'); return; }
  const si = (b) => (b ? 'Sí' : 'No');
  const cols = [['id', (e) => e.id], ['titulo', (e) => e.titulo], ['estado', (e) => e.estado], ['fecha', (e) => e.fecha], ['hora_montaje', (e) => e.hora_montaje], ['hora_inicio', (e) => e.hora_inicio], ['hora_fin', (e) => e.hora_fin], ['hora_desmontaje', (e) => e.hora_desmontaje],
    ['lugar', (e) => e.lugar], ['municipio', (e) => e.municipio], ['direccion', (e) => e.direccion], ['maps_url', (e) => e.maps_url], ['invitados', (e) => e.invitados], ['cliente_nombre', (e) => e.cliente_nombre], ['cliente_telefono', (e) => e.cliente_telefono], ['cliente_correo', (e) => e.cliente_correo],
    ['tipo_evento', (e) => e.tipo_evento], ['paquete', (e) => e.paquete], ['artistas', (e) => e.artistas.join(', ')], ['equipos', (e) => e.equipos.map((k) => (EQUIPOS.find((x) => x[0] === k) || [])[1]).join(', ')], ['crew', (e) => e.crew.map((c) => `${c.nombre}${c.rol ? ' (' + c.rol + ')' : ''}`).join(', ')], ['proveedores', (e) => e.proveedores],
    ['contrato_firmado', (e) => si(e.contrato_firmado)], ['contrato_fecha', (e) => e.contrato_fecha], ['valor', (e) => e.valor], ['anticipo_monto', (e) => e.anticipo_monto], ['anticipo_fecha', (e) => e.anticipo_fecha], ['anticipo_recibido', (e) => si(e.anticipo_recibido)],
    ['saldo', (e) => saldoOf(e)], ['saldo_fecha', (e) => saldoDue(e)], ['saldo_recibido', (e) => si(e.saldo_recibido)], ['codigo_fuente', (e) => e.codigo_fuente], ['comision_10', (e) => e.comision], ['comision_estado', (e) => e.comision_estado],
    ['checklist', (e) => { const p = checkProg(e); return `${p.done}/${p.total}`; }], ['etiquetas', (e) => e.etiquetas.join(', ')], ['oportunidad', (e) => (findO(e.oportunidad_id) || {}).titulo || ''], ['aliado', (e) => (findP(e.prospecto_id) || {}).nombre || ''], ['notas', (e) => e.notas], ['resultado', (e) => e.resultado]];
  const list = [...S.eventos].sort((a, b) => ((a.fecha || '9') < (b.fecha || '9') ? -1 : 1));
  download(`lakasa-crm-eventos-${today()}.csv`, '\ufeff' + [cols.map((c) => c[0]).join(';'), ...list.map((e) => cols.map((c) => csvCell(c[1](e))).join(';'))].join('\r\n'), 'text/csv;charset=utf-8');
  toast('CSV de eventos descargado.');
}

function cronBase(e) {
  const r = []; const add = (h, a) => r.push({ id: uid('cg'), hora: h, actividad: a });
  const ini = e.hora_inicio; const m = (h, d) => { const x = (minsOf(h) + d + 1440) % 1440; return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };
  add(e.hora_montaje || (ini ? m(ini, -240) : ''), 'Llegada del crew y montaje');
  add(ini ? m(ini, -90) : '', 'Prueba de sonido y luces');
  add(ini ? m(ini, -30) : '', 'Equipo listo y vestuario');
  add(ini || '', 'Inicio del evento');
  e.artistas.forEach((a) => add('', `Show: ${a}`));
  add(e.hora_fin || '', 'Cierre');
  add(e.hora_desmontaje || '', 'Desmontaje y salida');
  return r;
}

// ============ Vista: Plantillas ============
function getTemplates(list = TPL_DEFAULT) { const ov = (S.ajustes && S.ajustes.plantillas) || {}; return list.map((t) => ({ ...t, original: t.texto, texto: ov[t.id] ?? t.texto, editada: ov[t.id] != null && ov[t.id] !== t.texto })); }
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
      <li><code>{cliente}</code> <code>{evento}</code> <code>{fecha}</code> <code>{hora}</code> <code>{montaje}</code> <code>{lugar}</code> <code>{direccion}</code> <code>{maps}</code> <code>{saldo}</code> <code>{saldo_fecha}</code> <code>{artistas}</code> <code>{cronograma}</code> <code>{crew}</code> <code>{link_resena}</code> En las plantillas de eventos, se llenan desde la ficha del evento</li>
    </ul>
    <p class="hint">Lo que va entre [corchetes] se completa a mano antes de enviar.</p>
  </section>
  <div class="tpl-grid">${[...getTemplates(), ...getTemplates(TPL_EVENTO).map((t) => ({ ...t, titulo: `Evento · ${t.titulo}` }))].map((t) => `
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
        <div><b>${plural(S.prospectos.length, 'prospecto')} · ${plural(S.oportunidades.length, 'oportunidad', 'oportunidades')} · ${plural(S.eventos.length, 'evento')}</b>
        <p>Guardados solo en este navegador (${Store.mode === 'idb' ? 'IndexedDB' : 'localStorage, modo alterno'}). No se envían a ningún servidor. Última copia de seguridad: <b>${esc(a.ultima_copia ? fmtDateTime(a.ultima_copia) : 'nunca')}</b>.</p></div>
      </div>
      <h3 class="h-xs">Exportar</h3>
      <div class="btn-row">
        <button type="button" class="btn btn-lime" data-action="export-json">${ic('down')}Copia completa (JSON)</button>
        <button type="button" class="btn btn-ghost" data-action="export-csv-p">${ic('down')}Prospectos (CSV)</button>
        <button type="button" class="btn btn-ghost" data-action="export-csv-o">${ic('down')}Oportunidades (CSV)</button>
        <button type="button" class="btn btn-ghost" data-action="export-csv-e">${ic('down')}Eventos (CSV)</button>
        <button type="button" class="btn btn-ghost" data-action="ics-all">${ic('down')}Eventos próximos (.ics)</button>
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
        <div class="fld fld--full"><label for="aj-art">Catálogo de artistas (uno por línea)</label><textarea id="aj-art" rows="5" data-aj="artistas">${esc((a.artistas || []).join('\n'))}</textarea><p class="hint">Se sugieren al armar cada evento, junto con los prospectos tipo Artista.</p></div>
        <div class="fld fld--full"><label for="aj-res">Link de reseñas de Google</label><input id="aj-res" type="url" data-aj="link_resena" value="${esc(a.link_resena || '')}" placeholder="https://g.page/r/…/review" autocomplete="off"><p class="hint">Reemplaza <code>{link_resena}</code> en la plantilla de reseña.</p></div>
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
  { k: 'zona', l: 'Zona', t: 'select', o: () => ZONAS, empty: 'Sin zona' },
  { k: 'barrio', l: 'Barrio o vereda' },
  { k: 'canal_sugerido', l: 'Canal sugerido', t: 'select', o: () => CANALES, empty: 'Sin definir' },
  { k: 'contacto_nombre', l: 'Contacto' },
  { k: 'contacto_cargo', l: 'Cargo' },
  { k: 'telefono', l: 'Teléfono / WhatsApp', t: 'tel' },
  { k: 'email', l: 'Email', t: 'email' },
  { k: 'whatsapp', l: 'WhatsApp', t: 'tel' },
  { k: 'linkedin', l: 'LinkedIn', ph: 'URL' },
  { k: 'facebook', l: 'Facebook', ph: 'URL' },
  { k: 'google_maps', l: 'Google Maps', ph: 'URL' },
  { k: 'instagram', l: 'Instagram', ph: '@usuario o URL' },
  { k: 'web', l: 'Web', ph: 'sitio.com' },
  { k: 'direccion', l: 'Dirección', full: 1 },
  { k: 'capacidad', l: 'Capacidad / aforo' },
  { k: 'eventos_tipo', l: 'Eventos que hacen', full: 1 },
  { k: 'servicios_externos', l: 'Proveedores externos', full: 1, ph: '¿Permiten sonido y música externos?' },
  { k: 'confianza', l: 'Confianza del dato', t: 'select', o: () => CONFIANZA, empty: 'Sin evaluar' },
  { k: 'verificado', l: 'Verificado', t: 'select', o: () => [['si', 'Sí'], ['parcial', 'Parcial'], ['no', 'No']], empty: 'Sin verificar' },
  { k: 'codigo_ref', l: 'Código de referido', mono: 1, hint: 'Formato WR-VEN-…, WR-WP-…, WR-FOT-…' },
  { k: 'descripcion', l: 'Descripción', t: 'textarea', full: 1, ph: 'Qué hacen y por qué encaja' },
  { k: 'fuente_url', l: 'Fuente del dato', full: 1, ph: 'De dónde salió la información' },
  { k: 'notas', l: 'Notas', t: 'textarea', full: 1 }
];
const A_FORM = [
  { k: 'genero', l: 'Género musical', full: 1, ph: 'Son cubano, salsa, house…' },
  { k: 'formato', l: 'Formato', t: 'select', o: () => FORMATOS, empty: 'Sin definir' },
  { k: 'integrantes', l: 'Integrantes', im: 'numeric' },
  { k: 'nivel', l: 'Nivel', t: 'select', o: () => NIVELES, empty: 'Sin evaluar' },
  { k: 'encaje', l: 'Encaje', ph: 'Bodas, corporativo, festivales…' },
  { k: 'booking_contacto', l: 'Contacto de booking' },
  { k: 'booking_email', l: 'Correo de booking', t: 'email' },
  { k: 'spotify', l: 'Spotify', ph: 'URL' },
  { k: 'youtube', l: 'YouTube', ph: 'URL' },
  { k: 'soundcloud', l: 'SoundCloud', ph: 'URL', full: 1 }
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
  else if (f.t === 'check') return `<div class="fld fld--check"><label class="ck" for="${id}"><input id="${id}" data-f="${f.k}" type="checkbox"${v ? ' checked' : ''}> ${esc(f.l)}</label></div>`;
  else input = `<input ${common} type="${f.t === 'time' ? 'time' : f.t === 'date' ? 'date' : f.t === 'email' ? 'email' : f.t === 'tel' ? 'tel' : 'text'}"${f.im ? ` inputmode="${f.im}"` : ''}${f.list ? ` list="${f.list}"` : ''}${f.mono ? ' class="mono"' : ''} value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''} autocomplete="off">`;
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
  if (kind === 'e') {
    root.innerHTML = eventDrawerHTML(rec);
    renderEventChrome(); renderEvCrew(); renderEvCron(); renderTimeline();
    document.body.classList.add('locked');
    requestAnimationFrame(() => { if (!DR) return; root.classList.add('open'); const c = $('#dw-close'); if (c) c.focus(); });
    return;
  }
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
      ${isP && rec.tipo === 'artista' ? `<section class="dw-sec" aria-labelledby="dw-art-h"><h3 id="dw-art-h">Artista</h3><div class="fgrid">${A_FORM.map((f) => field(f, rec)).join('')}</div></section>` : ''}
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
  if (!DR) return; if (DR.kind === 'e') { renderEventChrome(); return; } const rec = getRec(DR.kind, DR.id); if (!rec) return;
  const isP = DR.kind === 'p';
  $('#dw-head').innerHTML = `<div class="dw-title">
      <p class="eyebrow">${isP ? `${esc(TIPOS[rec.tipo])}${rec.municipio ? ' · ' + esc(rec.municipio) : ''}` : `Oportunidad${rec.tipo_evento ? ' · ' + esc(rec.tipo_evento) : ''}`}</p>
      <h2 id="dw-title">${esc(isP ? rec.nombre : rec.titulo)}</h2>
      <div class="dw-tags">${stagePill(DR.kind, rec.etapa)}${isP ? prioPill(rec.prioridad) : ''}<span class="code">${esc((isP ? rec.codigo_ref : rec.codigo_fuente) || 'SIN CÓDIGO')}</span></div>
    </div>
    <button type="button" class="icon-btn icon-btn--lg" id="dw-close" data-action="close-drawer" aria-label="Cerrar ficha">${ic('x')}</button>`;
  let a = '';
  if (isP) {
    const wa = waUrl(waOf(rec));
    a += wa ? `<a class="qa qa--wa" href="${esc(wa)}" target="_blank" rel="noopener">${ic('wa')}<span>WhatsApp</span></a>` : `<span class="qa qa--off" title="Agrega un teléfono para usar WhatsApp">${ic('wa')}<span>WhatsApp</span></span>`;
    a += `<button type="button" class="qa qa--main" data-action="use-tpl">${ic('msg')}<span>Usar plantilla</span></button>`;
    if (rec.instagram) a += `<a class="qa" href="${esc(igUrl(rec.instagram))}" target="_blank" rel="noopener">${ic('ig')}<span>Instagram</span></a>`;
    if (rec.spotify) a += `<a class="qa" href="${esc(webUrl(rec.spotify))}" target="_blank" rel="noopener">${ic('spark')}<span>Spotify</span></a>`;
    if (rec.youtube) a += `<a class="qa" href="${esc(webUrl(rec.youtube))}" target="_blank" rel="noopener">${ic('spark')}<span>YouTube</span></a>`;
    if (rec.soundcloud) a += `<a class="qa" href="${esc(webUrl(rec.soundcloud))}" target="_blank" rel="noopener">${ic('spark')}<span>SoundCloud</span></a>`;
    if (rec.booking_email) a += `<a class="qa" href="mailto:${esc(rec.booking_email)}">${ic('mail')}<span>Booking</span></a>`;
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
    const evl = S.eventos.find((x) => x.oportunidad_id === rec.id);
    if (evl) a += `<button type="button" class="qa qa--main" data-action="open" data-kind="e" data-id="${esc(evl.id)}">${ic('cal')}<span>Ver evento confirmado</span></button>`;
    else if (rec.etapa === 'Ganado') a += `<button type="button" class="qa qa--main" data-action="ev-from-o">${ic('cal')}<span>Crear evento confirmado</span></button>`;
    if (p && waOf(p)) a += `<a class="qa" href="${esc(waUrl(waOf(p)))}" target="_blank" rel="noopener">${ic('wa')}<span>WhatsApp del aliado</span></a>`;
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
  const pr0 = findP(DR.id); const evs = S.eventos.filter((e) => e.prospecto_id === DR.id || (pr0 && pr0.tipo === 'artista' && e.artistas.some((a) => flat(a) === flat(pr0.nombre))));
  setTimeout(() => { const b = $('#dw-linked'); if (b && evs.length && !$('#dw-linked-ev')) b.insertAdjacentHTML('beforeend', `<h3 id="dw-linked-ev" style="margin-top:16px">Eventos <span class="count-pill">${evs.length}</span></h3><ul class="linked">${evs.map((e) => `<li><button type="button" data-action="open" data-kind="e" data-id="${esc(e.id)}"><b>${esc(e.titulo)}</b>${estadoPill(e.estado)}<span class="mono">${esc(e.fecha ? fmtDayShort(e.fecha) : '')}</span></button></li>`).join('')}</ul>`); }, 0);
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
  const k = el.dataset.f; let v = el.type === 'checkbox' ? el.checked : el.value;
  if (k === 'valor' || k === 'anticipo_monto') { v = parseCOP(v); el.value = v ? fmtCOP(v) : ''; } else if (typeof v === 'string') v = v.trim();
  if (kind === 'e' && k === 'etiquetas') { v = strList(v); if (v.join('|') === (rec.etiquetas || []).join('|')) return; }
  if (kind === 'e' && /^hora_/.test(k)) v = normHora(v);
  if ((k === 'nombre' || k === 'titulo') && !v) { el.value = rec[k]; if (!quiet) toast('Este campo es obligatorio.', 'error'); return; }
  if (k === 'codigo_ref' || k === 'codigo_fuente') {
    v = normCode(v);
    if (k === 'codigo_fuente' && !v && kind !== 'e') { el.value = rec[k]; if (!quiet) toast('El código de fuente es obligatorio: es la prueba del 10%.', 'error'); return; }
    el.value = v;
  }
  if (rec[k] === v) return;
  if (k === 'etapa') { setEtapa(kind, rec, v); return; }
  if (kind === 'e' && k === 'estado') { setEstadoE(rec, v); return; }
  rec[k] = v;
  if (kind === 'o' && k === 'prospecto_id' && v) {
    const p = findP(v);
    if (p && !rec.codigo_fuente) { rec.codigo_fuente = p.codigo_ref; const c = $('#f-codigo_fuente'); if (c) c.value = p.codigo_ref; }
    else if (p && rec.codigo_fuente !== p.codigo_ref && !quiet) toast(`Ojo: el código del aliado es ${p.codigo_ref}. Si este lead vino por él, actualiza el código de fuente.`, 'warn');
  }
  saveRec(kind, rec);
  if (kind === 'e') {
    const o = findO(rec.oportunidad_id);
    if (o && k === 'valor' && o.valor !== v) { o.valor = v; saveRec('o', o); if (!quiet) toast('También se actualizó el valor de la oportunidad vinculada.'); }
    if (o && k === 'fecha' && o.fecha_evento !== v) { o.fecha_evento = v; saveRec('o', o); }
  }
  if (!quiet && ((kind === 'e' && k === 'codigo_fuente') || (kind === 'p' && k === 'tipo'))) { openDrawer(kind, rec.id, true); refresh(); return; }
  if (!quiet) { renderDrawerChrome(); flashSaved(el); refresh(); }
}
function flashSaved(el) { const f = el.closest('.fld'); if (!f) return; f.classList.remove('saved'); void f.offsetWidth; f.classList.add('saved'); }
function setEtapa(kind, rec, etapa, opts2 = {}) {
  const old = rec.etapa; if (old === etapa) return;
  rec.etapa = etapa;
  rec.actividades = rec.actividades || [];
  rec.actividades.push({ id: uid('a'), fecha: nowISO(), tipo: 'nota', auto: true, etapa, texto: `${old} → ${etapa}`, por: S.ajustes.registrado_por });
  saveRec(kind, rec);
  if (kind === 'o' && etapa === 'Ganado' && !S.eventos.some((e) => e.oportunidad_id === rec.id)) setTimeout(() => promptEventFromOpp(rec), 120);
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
  const wa = !!waNumber(waOf(p));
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
      if (how === 'wa') window.open(waUrl(waOf(p), text), '_blank', 'noopener');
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
  const data = { version: 2, app: 'lakasa-crm', exportado: nowISO(), prospectos: S.prospectos, oportunidades: S.oportunidades, eventos: S.eventos, ajustes: { meta_semanal: a.meta_semanal, registrado_por: a.registrado_por, firma: a.firma, plantillas: a.plantillas, artistas: a.artistas, link_resena: a.link_resena } };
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
  if (!data || (!Array.isArray(data.prospectos) && !Array.isArray(data.oportunidades) && !Array.isArray(data.eventos))) { toast('El archivo no tiene "prospectos", "oportunidades" ni "eventos".', 'error'); return; }
  confirmImport(data, file.name);
}
function confirmImport(data, label) {
  const np = (data.prospectos || []).length, no = (data.oportunidades || []).length, ne = (Array.isArray(data.eventos) ? data.eventos : []).length;
  const backup = data.app === 'lakasa-crm' && data.ajustes;
  modal({
    title: 'Importar base',
    body: `<div class="imp-sum"><p class="mono small">${esc(label)}</p><ul><li><span><b>${fmtNum(np)}</b> prospectos</span></li><li><span><b>${fmtNum(no)}</b> oportunidades</span></li><li><span><b>${fmtNum(ne)}</b> eventos</span></li></ul></div>
      <p class="m-text">Se combinan con lo que ya tienes, sin duplicar: los registros con el mismo <span class="mono">id</span> conservan la versión editada más reciente y suman sus actividades.</p>
      ${backup ? '<label class="checks"><input type="checkbox" id="imp-aj" checked> Restaurar también ajustes y plantillas de la copia</label>' : ''}`,
    foot: `<button type="button" class="btn btn-ghost" data-mclose>Cancelar</button><button type="submit" class="btn btn-lime">${ic('up')}Importar</button>`,
    onSubmit: async () => {
      const withAj = backup && $('#imp-aj') && $('#imp-aj').checked;
      const rp = mergeInto('p', data.prospectos || []); const ro = mergeInto('o', data.oportunidades || []); const re = mergeInto('e', Array.isArray(data.eventos) ? data.eventos : []);
      if (withAj) { const a = data.ajustes; Object.assign(S.ajustes, { meta_semanal: Number(a.meta_semanal) || S.ajustes.meta_semanal, registrado_por: a.registrado_por || S.ajustes.registrado_por, firma: a.firma ?? S.ajustes.firma, plantillas: a.plantillas || S.ajustes.plantillas }); if (Array.isArray(a.artistas)) S.ajustes.artistas = strList(a.artistas); if (typeof a.link_resena === 'string') S.ajustes.link_resena = a.link_resena; }
      await persistAll(rp.changed, ro.changed, withAj, re.changed);
      closeModal();
      const parts = [];
      if (np) parts.push(`${rp.nuevos} prospectos nuevos, ${rp.act} actualizados`);
      if (no) parts.push(`${ro.nuevos} oportunidades nuevas, ${ro.act} actualizadas`);
      if (ne) parts.push(`${re.nuevos} eventos nuevos, ${re.act} actualizados`);
      const skip = rp.igual + ro.igual + re.igual; const bad = rp.invalidos + ro.invalidos + re.invalidos;
      toast(`Importado: ${parts.join(' · ')}${skip ? `. ${skip} sin cambios` : ''}${bad ? `. ${bad} sin nombre, omitidos` : ''}.`, 'ok', 6000);
      render();
    }
  });
}
async function persistAll(ps, os, aj, es = []) {
  if (Store.mode === 'local') return Store.saveLocal();
  if (ps.length) await Store.put('prospectos', ps);
  if (os.length) await Store.put('oportunidades', os);
  if (es.length) await Store.put('eventos', es);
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
    case 'export-csv-e': exportCSVE(); break;
    case 'new-e': newEvent(btn.dataset.day || ''); break;
    case 'ev-from-o': if (rec && DR.kind === 'o') { const ev = createEventFromOpp(rec); toast('Evento confirmado creado.'); refresh(); openDrawer('e', ev.id); } break;
    case 'ics-all': exportICS(S.eventos.filter((x) => x.fecha >= today() && x.estado !== 'Cancelado').sort((x, y) => (x.fecha < y.fecha ? -1 : 1)), `lakasa-eventos-${today()}.ics`); break;
    case 'ev-ics': if (rec && DR.kind === 'e') { commitDrawer(); exportICS([rec], `evento-${slug(rec.titulo) || 'lakasa'}.ics`); } break;
    case 'ev-tpl': if (rec && DR.kind === 'e') { commitDrawer(); openEventTpl(rec, btn.dataset.tpl); } break;
    case 'ev-resumen': if (rec && DR.kind === 'e') { commitDrawer(); copyText(eventSummary(rec), 'Resumen copiado. Pégalo en WhatsApp o en la propuesta.'); } break;
    case 'cal-mes': UI.calMes = btn.dataset.mes; UI.calSel = ''; saveUI(); updateEventos(); { const h = $(`[data-action="cal-mes"][data-mes="${btn.dataset.mes}"]`) || $('#cal-h'); if (h && h.focus) h.focus(); } break;
    case 'cal-day': UI.calSel = btn.dataset.day; saveUI(); updateEventos(); { const b = $(`[data-action="cal-day"][data-day="${btn.dataset.day}"]`); if (b) b.focus(); } break;
    case 'ev-art': if (rec && DR.kind === 'e') { const n = btn.dataset.name; const has = rec.artistas.some((x) => flat(x) === flat(n)); rec.artistas = has ? rec.artistas.filter((x) => flat(x) !== flat(n)) : [...rec.artistas, n]; saveEv(rec); const b = $(`#ev-art [data-name="${CSS.escape(n)}"]`); if (b) b.focus(); } break;
    case 'ev-art-add': if (rec && DR.kind === 'e') { const inp = $('#ev-art-new'); const n = inp.value.trim(); if (!n) { inp.focus(); break; } if (!rec.artistas.some((x) => flat(x) === flat(n))) rec.artistas.push(n); saveEv(rec); const ni = $('#ev-art-new'); if (ni) ni.focus(); } break;
    case 'ev-ck-add': if (rec && DR.kind === 'e') { const inp = $('#ev-ck-new'); const t = inp.value.trim(); if (!t) { inp.focus(); break; } rec.checklist.push({ id: uid('ck'), texto: t, hecho: false }); saveEv(rec); const ni = $('#ev-ck-new'); if (ni) ni.focus(); } break;
    case 'ev-ck-del': if (rec && DR.kind === 'e') { rec.checklist = rec.checklist.filter((c) => c.id !== btn.dataset.ckId); saveEv(rec); } break;
    case 'ev-crew-add': if (rec && DR.kind === 'e') { rec.crew.push({ id: uid('cr'), nombre: '', rol: '', telefono: '' }); saveRec('e', rec); renderEvCrew(); const ins = $$('#ev-crew [data-k="nombre"]'); if (ins.length) ins[ins.length - 1].focus(); } break;
    case 'ev-crew-del': if (rec && DR.kind === 'e') { rec.crew.splice(Number(btn.dataset.i), 1); saveEv(rec); renderEvCrew(); } break;
    case 'ev-cron-add': if (rec && DR.kind === 'e') { rec.cronograma.push({ id: uid('cg'), hora: '', actividad: '' }); saveRec('e', rec); renderEvCron(); const ins = $$('#ev-cron [data-k="hora"]'); if (ins.length) ins[ins.length - 1].focus(); } break;
    case 'ev-cron-del': if (rec && DR.kind === 'e') { rec.cronograma.splice(Number(btn.dataset.i), 1); saveRec('e', rec); renderEvCron(); } break;
    case 'ev-cron-base': if (rec && DR.kind === 'e') { rec.cronograma = cronBase(rec); saveRec('e', rec); renderEvCron(); } break;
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
      else if (k === 'e') S.eventos = S.eventos.filter((x) => x.id !== rec.id);
      else S.oportunidades = S.oportunidades.filter((o) => o.id !== rec.id);
      const evc = k === 'e' ? [] : S.eventos.filter((x) => (k === 'p' && x.prospecto_id === rec.id) || (k === 'o' && x.oportunidad_id === rec.id));
      evc.forEach((x) => { if (k === 'p') x.prospecto_id = ''; else x.oportunidad_id = ''; }); if (evc.length) Store.put('eventos', evc);
      await Store.del(storeOf(k), rec.id); toast(`Eliminado: ${name}`); refresh(); $('#main').focus({ preventScroll: true });
      break;
    }
    case 'tpl-copy': copyText($(`#tpl-${id}`).value, 'Plantilla copiada.'); break;
    case 'tpl-reset': delete S.ajustes.plantillas[id]; saveAjustes(); renderPlantillas(); toast('Plantilla restaurada.'); break;
    case 'reset-all': {
      if (!(await confirmDialog('Se borran <b>todos</b> los prospectos, oportunidades y ajustes de este navegador. Te recomendamos exportar una copia antes.', { title: 'Borrar todos los datos', ok: 'Sí, continuar', danger: true }))) break;
      if (!(await confirmDialog('Última confirmación. Esta acción no se puede deshacer.', { title: 'Confirmar borrado', ok: 'Borrar todo', danger: true, word: 'BORRAR' }))) break;
      await Store.clearAll(); S.prospectos = []; S.oportunidades = []; S.eventos = []; S.ajustes = defAjustes(); await saveAjustes();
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
    const cday = e.target.closest('[data-cal-day]');
    if (cday) { UI.calSel = cday.dataset.calDay; saveUI(); updateEventos(); return; }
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
  const onFilter = (el) => { const [kind, k] = el.dataset.filter.split(':'); (kind === 'p' ? FP : kind === 'e' ? FE : FO)[k] = el.value; if (kind === 'p' && k === 'tipo') return render();
    if (kind === 'e') { const pos = el.selectionStart; updateEventos(); const n = $(`[data-filter="${el.dataset.filter}"]`); if (n) { n.focus(); if (n.type === 'search' && pos != null) n.setSelectionRange(pos, pos); } return; } if (kind === 'p') updateProspectos(); else updateOportunidades(); };
  const debFilter = debounce(onFilter, 120);
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('[data-filter]') && el.type === 'search') debFilter(el);
    if (el.matches('[data-tpl-edit]')) saveTpl(el);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-filter]')) onFilter(el);
    else if (el.matches('[data-cal-opt]')) { UI[el.dataset.calOpt] = el.checked; saveUI(); updateEventos(); const n = $(`[data-cal-opt="${el.dataset.calOpt}"]`); if (n) n.focus(); }
    else if (el.matches('[data-art-date]')) { UI.artDate = el.value; saveUI(); updateEventos(); const n = $('#art-date'); if (n) n.focus(); }
    else if (DR && DR.kind === 'e' && el.matches('[data-eq]')) { const r = findE(DR.id); const k = el.dataset.eq; r.equipos = el.checked ? [...new Set([...r.equipos, k])] : r.equipos.filter((x) => x !== k); saveRec('e', r); refresh(); }
    else if (DR && DR.kind === 'e' && el.matches('[data-ck]')) { const r = findE(DR.id); const c = r.checklist.find((x) => x.id === el.dataset.ck); if (c) { c.hecho = el.checked; if (c.id === 'anticipo') { r.anticipo_recibido = el.checked; const f = $('#f-anticipo_recibido'); if (f) f.checked = el.checked; } if (c.id === 'saldo') { r.saldo_recibido = el.checked; const f = $('#f-saldo_recibido'); if (f) f.checked = el.checked; } } saveEv(r); }
    else if (DR && DR.kind === 'e' && (el.matches('[data-crew]') || el.matches('[data-cron]'))) { const r = findE(DR.id); const isC = el.matches('[data-crew]'); const row = (isC ? r.crew : r.cronograma)[Number(isC ? el.dataset.crew : el.dataset.cron)]; if (row) { row[el.dataset.k] = el.dataset.k === 'hora' ? normHora(el.value) : el.value.trim(); saveRec('e', r); if (isC) { renderEventChrome(); if (el.dataset.k === 'telefono') renderEvCrew(); } refresh(); } }
    else if (el.matches('[data-move]')) { const [k] = el.dataset.move.split(':'); const id = el.dataset.move.slice(2); const r = getRec(k, id); if (r) setEtapa(k, r, el.value); }
    else if (el.closest('#drawer-root') && el.matches('[data-f]')) commitField(el);
    else if (el.matches('[data-aj]')) {
      const k = el.dataset.aj; let v = el.value;
      if (k === 'artistas') { v = strList(v); el.value = v.join('\n'); }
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
  const id = el.dataset.tplEdit; const t = [...TPL_DEFAULT, ...TPL_EVENTO].find((x) => x.id === id);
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
    S.eventos = (d.eventos || []).map(normE).filter((e) => e && e.id);
    S.ajustes = Object.assign(defAjustes(), d.ajustes || {});
  } catch (e) {
    console.warn(e); S.ajustes = defAjustes(); toast('No se pudieron leer los datos guardados.', 'error');
  }
  if (!S.ajustes.plantillas) S.ajustes.plantillas = {};
  if (!Array.isArray(S.ajustes.artistas)) S.ajustes.artistas = ARTISTAS_DEFAULT.slice();
  render();
  if (!S.prospectos.length) probeSeed();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
