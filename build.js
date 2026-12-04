// Genera las dos versiones de la invitación a partir de plantilla.html
//   node build.js            → primaria/index.html y jardin/index.html
// Para la vista previa de WhatsApp, pon BASE con la dirección pública final.
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || '';   // ej. https://rolz-royz.github.io/jean-piaget-obra/

const VERSIONES = {
  primaria: {
    nivel: 'Primaria', hora: '11:30 am', inicio: '11:30',
    logo: 'logo-primaria.webp', logoAlt: 'Colegio Jean Piaget de San Francisco, Educación Primaria',
    nota: 'Por disponibilidad del espacio se asignan <b>4 boletos como máximo por alumno</b>.'
  },
  jardin: {
    nivel: 'Preescolar', hora: '9:00 am', inicio: '09:00',
    logo: 'logo-jardin.webp', logoAlt: 'Oli Jean Piaget, Jardín de Niños',
    nota: ''
  }
};

const plantilla = fs.readFileSync(path.join(__dirname, 'plantilla.html'), 'utf8');
// Imagen de vista previa: usa assets/og-<id>-vertical.jpg si existe (con sus medidas), si no la horizontal 1200x630.
const ogImg = id => {
  const v = path.join(__dirname, 'assets', `og-${id}-vertical.jpg`);
  if (!fs.existsSync(v)) return { file: `og-${id}.jpg`, w: 1200, h: 630 };
  const buf = fs.readFileSync(v); let i = 2;
  while (i < buf.length) { const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xC0 && m <= 0xC2) return { file: `og-${id}-vertical.jpg`, h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len; }
  throw new Error('JPG sin medidas: ' + v);
};
for (const [id, v] of Object.entries(VERSIONES)) {
  const url = BASE && `${BASE}${id}/`;
  const img = ogImg(id);
  const og = BASE ? [
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="Obra Navideña “A Christmas Carol” · ${v.nivel}">`,
    `<meta property="og:description" content="Miércoles 16 de diciembre, ${v.hora}. ¡Los esperamos en esta gran puesta en escena!">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${BASE}assets/${img.file}">`,
    `<meta property="og:image:type" content="image/jpeg">`,
    `<meta property="og:image:width" content="${img.w}">`,
    `<meta property="og:image:height" content="${img.h}">`,
    `<meta property="og:locale" content="es_MX">`,
    `<meta name="twitter:card" content="summary_large_image">`
  ].join('\n') : '';
  const config = { id, nivel: v.nivel, hora: v.hora, inicio: v.inicio, duracionMin: 90 };
  const html = plantilla
    .replaceAll('{{NIVEL}}', v.nivel).replaceAll('{{HORA}}', v.hora)
    .replaceAll('{{LOGO}}', v.logo).replaceAll('{{LOGO_ALT}}', v.logoAlt)
    .replace('{{NOTA}}', v.nota ? `<p class="nota">${v.nota}</p>` : '')
    .replace('{{OG}}', og)
    .replace('{{CONFIG}}', JSON.stringify(config));
  fs.mkdirSync(path.join(__dirname, id), { recursive: true });
  fs.writeFileSync(path.join(__dirname, id, 'index.html'), html);
  console.log('✓', id);
}
