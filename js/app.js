(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const datos = window.THE_HOUSE || {};
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;

  /* ---------- WhatsApp ---------- */
  const enlaceWa = (texto) => `https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(texto)}`;
  if (datos.whatsapp) $$('[data-wa]').forEach((a) => (a.href = enlaceWa(a.dataset.wa || datos.mensaje)));

  const form = $('#reserva');
  const btnForm = $('#wa-form');
  const { llegada, salida, personas } = form.elements;
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const bonita = (v) =>
    new Date(v + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
  llegada.min = salida.min = iso(new Date());

  const armar = () => {
    if (llegada.value) {
      const sig = new Date(llegada.value + 'T12:00');
      sig.setDate(sig.getDate() + 1);
      salida.min = iso(sig);
      if (salida.value && salida.value < salida.min) salida.value = '';
    }
    const extra = [
      llegada.value && `Llegada: ${bonita(llegada.value)}.`,
      salida.value && `Salida: ${bonita(salida.value)}.`,
      personas.value && `Huéspedes: ${personas.value}.`,
    ].filter(Boolean);
    btnForm.href = enlaceWa([datos.mensaje, ...extra].join(' '));
  };
  form.addEventListener('input', armar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    btnForm.click();
  });
  armar();

  /* ---------- Contenido editable ---------- */
  Object.entries(datos.precios || {}).forEach(([id, precio]) => {
    const p = $(`[data-hab="${id}"] .precio`);
    if (p && precio) {
      p.textContent = precio;
      p.hidden = false;
    }
  });
  const caja = $('#resenas');
  (datos.resenas || []).forEach((r) => {
    const q = document.createElement('figure');
    const t = document.createElement('blockquote');
    const f = document.createElement('figcaption');
    t.textContent = r.texto;
    f.textContent = [r.nombre, r.origen].filter(Boolean).join(', ');
    q.append(t, f);
    caja.append(q);
    caja.hidden = false;
  });
  const redes = $('#redes');
  Object.entries(datos.redes || {}).forEach(([nombre, url]) => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = nombre;
    redes.append(a, ' ');
    redes.hidden = false;
  });
  $('#anio').textContent = new Date().getFullYear();

  /* ---------- Encabezado y menú ---------- */
  const cab = $('#cab');
  const hero = $('.hero');
  const movil = $('.movil');
  new IntersectionObserver(([e]) => cab.classList.toggle('solida', !e.isIntersecting), {
    rootMargin: '-90px 0px 0px 0px',
    threshold: 0.12,
  }).observe(hero);

  const vistos = new Map();
  const verMovil = new IntersectionObserver((es) => {
    es.forEach((e) => vistos.set(e.target, e.isIntersecting));
    const on = ![...vistos.values()].some(Boolean);
    movil.classList.toggle('on', on);
    raiz.classList.toggle('barra-on', on);
  });
  [hero, $('#contacto'), $('.pie')].forEach((s) => verMovil.observe(s));

  const hamb = $('.hamb');
  const menu = (abrir) => {
    raiz.classList.toggle('menu-on', abrir);
    hamb.setAttribute('aria-expanded', abrir);
    hamb.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  };
  hamb.addEventListener('click', () => menu(!raiz.classList.contains('menu-on')));
  $$('.menu a').forEach((a) => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && raiz.classList.contains('menu-on')) {
      menu(false);
      hamb.focus();
    }
  });
  matchMedia('(min-width: 1001px)').addEventListener('change', () => menu(false));

  const enlaces = new Map($$('.menu > a').map((a) => [a.hash.slice(1), a]));
  const activo = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        const a = enlaces.get(e.target.id);
        if (e.isIntersecting) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }),
    { rootMargin: '-45% 0px -54% 0px' }
  );
  enlaces.forEach((_, id) => activo.observe(document.getElementById(id)));

  /* ---------- Apariciones ---------- */
  const ap = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        ap.unobserve(e.target);
      }),
    { rootMargin: '0px 0px 12% 0px', threshold: 0 }
  );
  $$('.rv, .rv-img, .g').forEach((el) => ap.observe(el));

  /* ---------- Video ---------- */
  const video = $('#video');
  const vb = $('.vid-btn');
  let pausaManual = quieto;
  const pinta = () => {
    const on = !video.paused;
    vb.dataset.estado = on ? 'activo' : 'pausa';
    $('span', vb).textContent = on ? 'Pausar' : 'Ver el recorrido';
  };
  video.addEventListener('play', pinta);
  video.addEventListener('pause', pinta);
  const toca = () => video.play().catch(() => {});
  vb.addEventListener('click', () => {
    pausaManual = !video.paused;
    video.paused ? toca() : video.pause();
  });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !pausaManual) toca();
    else if (!e.isIntersecting) video.pause();
  }, { threshold: 0.3 }).observe(video);

  /* ---------- Entrada: clic, tecla o rueda para saltarla ---------- */
  const entrada = $('.entrada');
  if (entrada && !raiz.classList.contains('sin-entrada')) {
    const salta = () => {
      if (entrada.classList.contains('fin')) return;
      entrada.classList.add('fin');
      raiz.classList.add('sin-entrada');
    };
    entrada.addEventListener('click', salta);
    addEventListener('keydown', salta, { once: true });
    addEventListener('wheel', () => setTimeout(salta, 400), { once: true, passive: true });
    setTimeout(() => entrada.classList.add('fin'), 3900);
  }

  /* ---------- Escalonado de apariciones dentro de cada bloque ---------- */
  $$('section, article, .espacios').forEach((s) =>
    $$('.rv', s).forEach((el, i) => el.style.setProperty('--d', Math.min(i, 5)))
  );

  /* ---------- Escena: la habitación se abre por la ventana y gira ---------- */
  const giro = $('#giro');
  const stage = $('.giro-stage');
  const gFoto = $('.giro-foto');
  const gImg = $('img', gFoto);
  const gTit = $('.giro-tit');
  const lim = (v) => Math.min(1, Math.max(0, v));
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const estatico = quieto;
  if (estatico) raiz.classList.add('estatico');
  let gTop = 0;
  let gAlto = 1;
  const medir = () => {
    gTop = giro.getBoundingClientRect().top + scrollY;
    gAlto = Math.max(1, giro.offsetHeight - innerHeight);
    stage.style.setProperty('--dx', Math.max(0, gImg.offsetWidth - innerWidth) + 'px');
  };
  const pintaGiro = () => {
    if (estatico) return;
    const p = lim((scrollY - gTop) / gAlto);
    const p1 = io(lim(p / 0.36));
    const p2 = io(lim((p - 0.4) / 0.56));
    const p3 = lim((p - 0.34) / 0.08);
    gFoto.style.setProperty('--p1', p1.toFixed(4));
    stage.style.setProperty('--p2', p2.toFixed(4));
    stage.style.setProperty('--p3', p3.toFixed(3));
    const t = lim(p / 0.09);
    gTit.style.opacity = (1 - t).toFixed(3);
    gTit.style.transform = `scale(${(1 + t * 0.06).toFixed(4)})`;
  };
  if (!estatico) {
    gImg.addEventListener('load', () => {
      medir();
      pintaGiro();
    });
    new ResizeObserver(() => {
      medir();
      pintaGiro();
    }).observe(document.body);
    medir();
  }

  /* ---------- Parallax suave de la terraza ---------- */
  const expF = $('.exp-foto');
  const pintaPar = () => {
    if (quieto) return;
    const r = expF.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    expF.style.setProperty('--py', lim((innerHeight - r.top) / (innerHeight + r.height)).toFixed(4));
  };
  let pend = false;
  addEventListener(
    'scroll',
    () => {
      if (pend) return;
      pend = true;
      requestAnimationFrame(() => {
        pend = false;
        pintaGiro();
        pintaPar();
      });
    },
    { passive: true }
  );
  pintaGiro();
  pintaPar();

  /* ---------- Espacios de la casa ---------- */
  const esp = $$('.esp');
  const abre = (el) =>
    esp.forEach((x) => {
      const on = x === el;
      x.classList.toggle('on', on);
      $('button', x).setAttribute('aria-expanded', on);
    });
  esp.forEach((el) => {
    $('button', el).addEventListener('click', () => abre(el));
    $('button', el).addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abre(el));
  });

  /* ---------- Visor de la galería ---------- */
  const visor = $('#visor');
  const fotos = $$('.collage .g');
  const vImg = $('img', visor);
  const vTxt = $('figcaption', visor);
  let n = 0;
  const muestra = (i) => {
    n = (i + fotos.length) % fotos.length;
    const alt = $('img', fotos[n]).alt;
    vImg.src = fotos[n].href;
    vImg.alt = alt;
    vTxt.textContent = alt;
    vImg.getAnimations().forEach((a) => a.cancel());
    if (!quieto) vImg.animate({ opacity: [0, 1], scale: [0.985, 1] }, { duration: 320, easing: 'ease-out' });
  };
  fotos.forEach((a, i) =>
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      muestra(i);
      visor.showModal();
      raiz.classList.add('fijo');
    })
  );
  visor.addEventListener('close', () => {
    raiz.classList.remove('fijo');
    fotos[n].focus({ preventScroll: true });
  });
  $('.v-x').addEventListener('click', () => visor.close());
  $('.v-a').addEventListener('click', () => muestra(n - 1));
  $('.v-s').addEventListener('click', () => muestra(n + 1));
  visor.addEventListener('click', (e) => (e.target === visor || e.target.tagName === 'FIGURE') && visor.close());
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') muestra(n - 1);
    if (e.key === 'ArrowRight') muestra(n + 1);
  });
  let tx;
  visor.addEventListener('touchstart', (e) => (tx = e.touches[0].clientX), { passive: true });
  visor.addEventListener('touchend', (e) => {
    const d = e.changedTouches[0].clientX - tx;
    if (Math.abs(d) > 50) muestra(n + (d < 0 ? 1 : -1));
  });
})();
