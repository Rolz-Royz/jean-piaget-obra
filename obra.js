{
  const F = window.FUNCION, $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  if (/[?&]og(&|=|$)/.test(location.search)) document.documentElement.classList.add('og');

  /* número pseudoaleatorio con semilla: la ciudad sale igual siempre */
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- estrellas (destellos de 8 puntas, como la portada) ---------- */
  const STAR = '<svg viewBox="0 0 20 20"><path d="M10 0 L11.2 8.8 L20 10 L11.2 11.2 L10 20 L8.8 11.2 L0 10 L8.8 8.8z" fill="currentColor"/><path d="M10 4 L10.7 9.3 L16 10 L10.7 10.7 L10 16 L9.3 10.7 L4 10 L9.3 9.3z" fill="currentColor" transform="rotate(45 10 10)" opacity=".8"/></svg>';
  $('#estrellas').innerHTML = Array.from({ length: 34 }, () => {
    const s = 6 + rnd() * 16;
    return `<i class="estrella" style="left:${rnd() * 96}%;top:${rnd() * 100}%;width:${s}px;height:${s}px;--d:${2 + rnd() * 3}s;--o:${-rnd() * 4}s">${STAR}</i>`;
  }).join('');

  /* ---------- ciudad victoriana ---------- */
  const ciudad = $('#ciudad');
  const ANCHO = document.documentElement.classList.contains('og') ? 1000 : 400;
  ciudad.setAttribute('viewBox', `0 0 ${ANCHO} 170`);
  let svg = '';
  const fila = (y0, hMin, hMax, color, ventanas) => {
    for (let x = -10; x < ANCHO + 10;) {
      const w = 30 + rnd() * 34, h = hMin + rnd() * (hMax - hMin), top = 170 - h;
      const tipo = rnd();
      if (tipo < .45) svg += `<path d="M${x} 170 V${top} L${x + w / 2} ${top - 18 - rnd() * 14} L${x + w} ${top} V170z" fill="${color}"/>`;
      else svg += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${color}"/><rect x="${x - 2}" y="${top - 3}" width="${w + 4}" height="4" fill="${color}"/>`;
      if (rnd() < .65) {
        const cx = x + 6 + rnd() * (w - 16), ch = 12 + rnd() * 10;
        svg += `<rect x="${cx}" y="${top - ch}" width="7" height="${ch + 4}" fill="${color}"/><rect x="${cx - 1.5}" y="${top - ch - 2}" width="10" height="3" fill="${color}"/>`;
        if (ventanas && !reduce) svg += `<circle class="humo" cx="${cx + 3.5}" cy="${top - ch - 6}" r="5" fill="#cfd6cf" style="animation-delay:${-rnd() * 6}s"/>`;
      }
      if (ventanas) {
        for (let wy = top + 10; wy < 160; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 12) {
          if (rnd() < .5) continue;
          const lit = rnd() < .55;
          svg += `<rect ${lit ? `class="ventana" style="--d:${4 + rnd() * 6}s;--o:${-rnd() * 6}s"` : ''} x="${wx}" y="${wy}" width="5" height="8" rx="2" fill="${lit ? '#f4b860' : '#1e2f30'}"/>`;
        }
      }
      x += w + (rnd() < .3 ? 4 : -1);
    }
  };
  fila(0, 70, 120, '#1a3a3a', false);   // fondo, más claro
  fila(0, 40, 92, '#0b1a1c', true);     // frente, con ventanas y humo
  ciudad.innerHTML = svg;

  /* ---------- nieve ---------- */
  const cv = $('#nieve'), ctx = cv.getContext('2d');
  let W, H, copos = [];
  const nuevo = (y) => { const z = Math.random(); return { x: Math.random() * W, y: y ?? -8, r: .7 + z * 2.4, vy: .25 + z * .9, ph: Math.random() * 6.28, a: .3 + z * .6 }; };
  const medir = () => {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(110, W * H / 10000) * (reduce ? .25 : 1));
    copos = Array.from({ length: n }, () => nuevo(Math.random() * H));
  };
  addEventListener('resize', medir); medir();
  let t = 0;
  (function cuadro() {
    t += .016; ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#fff';
    for (const c of copos) {
      c.y += c.vy; c.x += Math.sin(t + c.ph) * .3;
      if (c.y > H + 8) Object.assign(c, nuevo());
      ctx.globalAlpha = c.a; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.28); ctx.fill();
    }
    requestAnimationFrame(cuadro);
  })();

  /* ---------- telón ---------- */
  const telon = $('#telon');
  const musica = $('#musica'), sonido = $('#sonido');
  musica.volume = .55;
  sonido.addEventListener('click', () => {
    musica.muted = !musica.muted;
    if (!musica.muted && musica.paused) musica.play().catch(() => {});
    sonido.classList.toggle('mudo', musica.muted);
    sonido.setAttribute('aria-label', musica.muted ? 'Activar la música' : 'Silenciar la música');
  });
  $('#abrir').addEventListener('click', () => {
    musica.play().catch(() => {});
    sonido.hidden = false;
    telon.classList.add('abierto');
    setTimeout(() => telon.remove(), reduce ? 100 : 1800);
  });

  /* ---------- cuenta regresiva ---------- */
  const [hh, mm] = F.inicio.split(':').map(Number);
  const funcion = new Date(2026, 11, 16, hh, mm);       // hora local del celular
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const dias = Math.round((new Date(2026, 11, 16) - hoy) / 864e5);
  $('#cuenta').textContent = dias > 1 ? `¡Faltan ${dias} días!` : dias === 1 ? '¡Es mañana!' : dias === 0 ? '¡Es hoy!' : '';

  /* ---------- agregar al calendario (.ics) ---------- */
  $('#cal').addEventListener('click', () => {
    const p = n => String(n).padStart(2, '0');
    const fin = new Date(funcion.getTime() + F.duracionMin * 6e4);
    const f = d => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Comunidad Educativa Jean Piaget//Obra//ES', 'BEGIN:VEVENT',
      `UID:obra-${F.id}-2026@jeanpiaget`, `DTSTAMP:${f(new Date())}`,
      `DTSTART;TZID=America/Mexico_City:${f(funcion)}`, `DTEND;TZID=America/Mexico_City:${f(fin)}`,
      `SUMMARY:Obra navideña “A Christmas Carol” (${F.nivel})`,
      'DESCRIPTION:Colegio Oli Jean Piaget de San Francisco. Boletos: $70 por persona.',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Mañana es la obra navideña', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `obra-navidena-${F.id}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* ---------- compartir ---------- */
  $('#compartir').addEventListener('click', async e => {
    const data = { title: 'A Christmas Carol · Obra navideña', text: `Obra navideña “A Christmas Carol” · ${F.nivel} · miércoles 16 de diciembre, ${F.hora}`, url: location.href };
    try { if (!navigator.share) throw 0; await navigator.share(data); }
    catch (err) {
      if (err && err.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(location.href); e.target.textContent = '¡Enlace copiado!'; } catch (_) {}
    }
  });

  /* ---------- aparición al hacer scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.rev').forEach(el => io.observe(el));
}
