// La Kasa Crea · build estático
// Cada página (src/pages/**.html) = una URL real = una página/plantilla de WordPress.
// Cada partial (src/partials) = un template-part del tema. Cada componente de datos = un loop de CPT.
// Uso: node build.mjs            (producción, base "/")
//      PREVIEW=1 BASE=/lakasacrea-web/ node build.mjs   (GitHub Pages, noindex)
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { components } from './src/components.mjs';

import { fileURLToPath } from 'url';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, process.env.OUT || 'docs');
const PREVIEW_ARG = process.argv.includes('--preview');
const BASE = process.env.BASE || (PREVIEW_ARG ? '/lakasacrea-web/' : '/');
const PREVIEW = !!process.env.PREVIEW || PREVIEW_ARG;
const read = (p) => fs.readFileSync(p, 'utf8');
const data = {};
for (const f of fs.readdirSync(path.join(SRC, 'data'))) data[f.replace('.json', '')] = JSON.parse(read(path.join(SRC, 'data', f)));
const site = data.site;

// ---------- imágenes: dimensiones para width/height (evita CLS) ----------
const imgDir = path.join(SRC, 'assets/img');
const imgMeta = {};
for (const f of fs.readdirSync(imgDir)) {
  if (/\.(webp|jpg|png)$/.test(f)) {
    const m = await sharp(path.join(imgDir, f)).metadata();
    imgMeta[f] = { w: m.width, h: m.height };
  }
}

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function waLink(code = 'WR-WEB', text) {
  const t = (text || site.waTemplate) + ` [${code}]`;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`;
}
export function img(name, alt, opts = {}) {
  const { sizes = '100vw', cls = '', eager = false, pos = '' } = opts;
  const big = imgMeta[`${name}-1600.webp`];
  const small = imgMeta[`${name}-800.webp`];
  if (!big) throw new Error('Imagen no encontrada: ' + name);
  return `<img src="${BASE}assets/img/${name}-1600.webp" srcset="${BASE}assets/img/${name}-800.webp ${small.w}w, ${BASE}assets/img/${name}-1600.webp ${big.w}w${imgMeta[name + '-2400.webp'] ? `, ${BASE}assets/img/${name}-2400.webp ${imgMeta[name + '-2400.webp'].w}w` : ''}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${pos ? ` style="object-position:${esc(pos)}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}
const ctx = { site, data, BASE, waLink, img, esc };

function render(tpl, page, depth = 0) {
  if (depth > 6) return tpl;
  return tpl
    .replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, n) => render(read(path.join(SRC, 'partials', n + '.html')), page, depth + 1))
    .replace(/\{\{component:([\w-]+)(?:\|([^}]*))?\}\}/g, (_, n, arg) => {
      if (!components[n]) throw new Error('Componente desconocido: ' + n);
      return render(components[n](ctx, arg, page), page, depth + 1);
    })
    .replace(/\{\{img:([\w-]+)\|([^|}]*)(?:\|([^|}]*))?(?:\|([^}]*))?\}\}/g, (_, n, alt, sizes, cls) =>
      img(n, alt, { sizes: sizes || '100vw', cls: (cls || '').replace('eager', '').trim(), eager: /eager/.test(cls || '') }))
    .replace(/\{\{wa:([\w-]+)(?:\|([^}]*))?\}\}/g, (_, code, text) => esc(waLink(code, text)))
    .replace(/\{\{base\}\}/g, BASE)
    .replace(/\{\{site\.(\w+)\}\}/g, (_, k) => site[k] ?? '')
    .replace(/\{\{page\.(\w+)\}\}/g, (_, k) => page[k] ?? '')
    .replace(/\{\{year\}\}/g, String(new Date().getFullYear()));
}

// ---------- páginas ----------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.html') ? [path.join(dir, d.name)] : []);
}
const pages = walk(path.join(SRC, 'pages')).map((file) => {
  const raw = read(file);
  const m = raw.match(/^---json\s*([\s\S]*?)\n---\s*\n/);
  if (!m) throw new Error('Falta front matter en ' + file);
  const front = JSON.parse(m[1]);
  return { ...front, file, body: raw.slice(m[0].length) };
});

const layout = read(path.join(SRC, 'layout.html'));
fs.rmSync(OUT, { recursive: true, force: true });

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': ['LocalBusiness', 'EntertainmentBusiness'],
  '@id': site.prodUrl + '/#negocio',
  name: site.name,
  slogan: site.slogan,
  description: 'Booking de artistas, producción técnica (sonido, iluminación, backline, video, tarimas) y alquiler de equipos para eventos en Bogotá y Cundinamarca.',
  url: site.prodUrl + '/',
  logo: site.prodUrl + '/assets/img/icon-512.png',
  image: site.prodUrl + '/assets/img/og-hero-laser.jpg',
  telephone: '+' + site.whatsapp,
  email: site.email,
  foundingDate: site.since,
  founder: { '@type': 'Person', name: site.founder, jobTitle: site.founderRole },
  address: { '@type': 'PostalAddress', addressLocality: 'Tabio', addressRegion: 'Cundinamarca', addressCountry: 'CO' },
  areaServed: site.areaServed.map((c) => ({ '@type': 'City', name: c })),
  sameAs: Object.values(site.social),
  priceRange: '$$',
};

const sitemap = [];
for (const p of pages) {
  const url = p.path; // ej. "/booking-artistas/"
  const prodUrl = site.prodUrl + url;
  const crumbs = [{ name: 'Inicio', path: '/' }, ...(p.crumbs || [])];
  if (url !== '/') crumbs.push({ name: p.crumb || p.h1 || p.title, path: url });
  const schemas = [orgSchema];
  if (url !== '/') schemas.push({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: site.prodUrl + c.path })),
  });
  const page = { ...p, prodUrl, schemaExtra: [] };
  const crumbsHtml = url === '/' ? '' : `<nav class="crumbs wrap" aria-label="Migas de pan"><ol>${crumbs.map((c, i) => i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${BASE}${c.path.slice(1)}">${esc(c.name)}</a></li>`).join('')}</ol></nav>`;
  let body = render(p.body, page);
  // Hero fotográfico interior: front matter "hero": { img, alt, pos, credit } (en WP: imagen destacada + campos ACF).
  // La foto, las migas y el crédito se inyectan en la primera <section class="page-hero">.
  let crumbsOut = crumbsHtml;
  if (p.hero && /<section class="page-hero"/.test(body)) {
    const h = p.hero;
    body = body.replace(/<section class="page-hero"([^>]*)>/, (_, rest) =>
      `<section class="page-hero page-hero--photo"${rest}>
  <div class="ph-media">${img(h.img, h.alt || '', { sizes: '100vw', eager: true, pos: h.pos })}</div>
  ${crumbsHtml}`);
    const end = body.indexOf('</section>');
    body = body.slice(0, end) + (h.credit ? `  <p class="ph-credit wrap"><span>${esc(h.credit)}</span></p>
` : '') + body.slice(end);
    // títulos largos (guías): escala menor
    body = body.replace(/<h1([^>]*)>([\s\S]*?)<\/h1>/, (m, at, inner) => inner.replace(/<[^>]+>/g, '').length > 46 ? (/class="/.test(at) ? m.replace('class="', 'class="h1--long ') : '<h1 class="h1--long"' + at + '>' + inner + '</h1>') : m);
    crumbsOut = '';
  }
  for (const s of p.schema || []) schemas.push({ '@context': 'https://schema.org', ...s });
  schemas.push(...page.schemaExtra);
  const ogImage = site.prodUrl + '/assets/img/og-' + (p.og || 'hero-laser') + '.jpg';
  let html = render(layout, page)
    .replace(/{{TITLE}}/g, esc(p.title))
    .replace(/{{DESCRIPTION}}/g, esc(p.description))
    .replace(/\{\{CANONICAL\}\}/g, prodUrl)
    .replace(/\{\{OGIMAGE\}\}/g, ogImage)
    .replace('{{ROBOTS}}', PREVIEW || p.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
    .replace('{{BODYCLASS}}', p.bodyClass || '')
    .replace('{{PREVIEWATTR}}', PREVIEW ? ' data-preview="1"' : '')
    .replace('{{CRUMBS}}', crumbsOut)
    .replace('{{JSONLD}}', schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n'))
    .replace('{{CONTENT}}', body);
  if (/\{\{[^}]+\}\}/.test(html)) console.warn('⚠ placeholder sin resolver en', p.path, html.match(/\{\{[^}]+\}\}/)[0]);
  const outFile = path.join(OUT, url, 'index.html');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  if (p.notFound) fs.writeFileSync(path.join(OUT, '404.html'), html);
  if (!p.noindex) sitemap.push({ loc: prodUrl, pri: p.priority || (url === '/' ? '1.0' : '0.7') });
}

// ---------- assets ----------
fs.cpSync(path.join(SRC, 'assets'), path.join(OUT, 'assets'), { recursive: true });
// apps estáticas (ej. /crm/): se copian tal cual; los datos privados (data/) nunca se publican
const STATIC = path.join(ROOT, 'static');
if (fs.existsSync(STATIC)) fs.cpSync(STATIC, OUT, { recursive: true, filter: (src) => !/(^|[\\/])data([\\/]|$)/.test(path.relative(STATIC, src)) });
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((s) => `  <url><loc>${s.loc}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><priority>${s.pri}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.prodUrl}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, 'llms.txt'), render(read(path.join(SRC, 'llms.txt')), {}));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`✓ ${pages.length} páginas → ${path.relative(ROOT, OUT)} (base ${BASE}${PREVIEW ? ', preview noindex' : ''})`);
