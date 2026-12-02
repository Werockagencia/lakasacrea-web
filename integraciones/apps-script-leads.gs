/**
 * La Kasa Crea · Receptor de leads del sitio web → Google Sheet + correo
 * Base de la trazabilidad del 10% de We Rock: cada lead queda con fecha, código de fuente y UTM.
 *
 * Instalación (5 minutos):
 * 1. Crear Google Sheet "Leads La Kasa Crea" (cuenta de La Kasa, compartida con We Rock como editor).
 * 2. Extensiones → Apps Script → pegar este archivo → Guardar.
 * 3. Implementar → Nueva implementación → Tipo "Aplicación web":
 *      Ejecutar como: Yo · Quién tiene acceso: Cualquier persona.
 * 4. Copiar la URL /exec y pegarla en src/components.mjs → formulario → data-endpoint="URL".
 * 5. npm run build y publicar.
 */
const HOJA = 'Leads';
const AVISAR_A = 'contacto@lakasacrea.com';
const COLUMNAS = ['fecha', 'codigo', 'nombre', 'telefono', 'correo', 'tipo', 'fecha_evento', 'asistentes', 'servicio',
  'presupuesto', 'descripcion', 'origen', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'pagina',
  'estado', 'valor_cerrado', 'comision_10'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p._hp) return ContentService.createTextOutput('ok'); // anti-spam
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.insertSheet(HOJA);
    sh.appendRow(COLUMNAS);
    sh.setFrozenRows(1);
  }
  const fila = [new Date(), p.codigo || 'WR-WEB', p.nombre, p.telefono, p.correo, p.tipo, p.fecha, p.asistentes,
    p.servicio, p.presupuesto, p.descripcion, p.origen, p.utm_source, p.utm_medium, p.utm_campaign, p.utm_content,
    p.pagina, 'Nuevo', '', ''];
  sh.appendRow(fila);
  const n = sh.getLastRow();
  sh.getRange(n, COLUMNAS.indexOf('comision_10') + 1).setFormula(`=IF(S${n}="","",S${n}*0.1)`);
  MailApp.sendEmail({
    to: AVISAR_A,
    subject: `Nuevo lead web [${p.codigo || 'WR-WEB'}]: ${p.tipo || ''} · ${p.nombre || ''}`,
    body: COLUMNAS.slice(1, 17).map((c, i) => `${c}: ${fila[i + 1] || ''}`).join('\n'),
  });
  return ContentService.createTextOutput('ok');
}
