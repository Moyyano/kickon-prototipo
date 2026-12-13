(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const icon = (id, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

  /* ---------- Datos de ejemplo ---------- */
  const FIELDS = [
    { id: 'norte', name: 'Campo Norte Las Tablas', price: 70, meta: ['1,2 km', 'Césped artificial', 'Vestuarios', '21:00'] },
    { id: 'monte', name: 'Club Montecarmelo', price: 76, meta: ['2,8 km', 'Césped artificial', '21:30'] },
    { id: 'sanchi', name: 'Polideportivo Sanchinarro', price: 52, meta: ['3,1 km', 'Municipal', '22:00'] },
  ];
  const FEE = 0.5, PLAYERS = 14, MAX_BENCH = 3, COMMISSION = 0.08;
  const PAID0 = ['Jorge M.', 'Nacho F.', 'Marcos', 'Alberto', 'Manu', 'Dani', 'Sergio', 'Pablo'];
  const PAID_MORE = ['Gabriel', 'Hugo', 'Raúl', 'Óscar', 'Rubén', 'Adrián'];
  const BENCH = [
    { id: 'ivan', n: 'Iván R.', ini: 'IR', pos: 'Portero', cls: 'por', lvl: 'Nivel medio', games: 32, rt: '4,8', link: 'Juega con Pablo' },
    { id: 'luis', n: 'Luis G.', ini: 'LG', pos: 'Defensa', cls: 'def', lvl: 'Nivel medio-alto', games: 18, rt: '4,6', link: '2 amigos en común' },
    { id: 'carlos', n: 'Carlos T.', ini: 'CT', pos: 'Mediocentro', cls: 'med', lvl: 'Nivel medio', games: 9, rt: '4,3', link: '1 amigo en común' },
    { id: 'diego', n: 'Diego P.', ini: 'DP', pos: 'Delantero', cls: 'del', lvl: 'Nivel alto', games: 41, rt: '4,9', link: 'Juega con Marcos' },
  ];
  const CAPTIONS = [
    ['Crear partido', 'El organizador dice cuándo, dónde y cuántos. Sin registrarse.'],
    ['Elegir campo', 'Los campos los publican las instalaciones. El precio por jugador se ve antes de reservar.'],
    ['Compartir en WhatsApp', 'Un enlace para el grupo. Cada uno confirma y paga su parte.'],
    ['Semáforo del partido', 'El organizador ve quién ha pagado sin tener que perseguir a nadie.'],
    ['Banquillo de confianza', 'Si faltan jugadores, el organizador decide quién entra.'],
    ['Partido garantizado', 'El campo lo pagan los catorce. El organizador no adelanta nada.'],
    ['Valorar y repetir', 'La valoración alimenta el banquillo y el partido fijo crea el hábito.'],
  ];
  const DAYS = [['Lun', 14, 'lunes'], ['Mar', 15, 'martes'], ['Mié', 16, 'miércoles'], ['Jue', 17, 'jueves'], ['Vie', 18, 'viernes'], ['Sáb', 19, 'sábado'], ['Dom', 20, 'domingo']];
  const HOURS = [18, 19, 20, 21, 22];
  const OTHER_TEAM = (org) => [org, 'Rodrigo V.', 'Javi C.', 'Mario L.', 'Andrés P.', 'Quique S.', 'Bruno H.', 'Iker M.', 'Samu T.', 'Fer G.', 'Toni R.', 'Leo D.', 'Pau N.', 'Hugo B.'];

  /* ---------- Estado compartido ---------- */
  const S = {
    view: 'org', step: 1, field: 'norte', paid: PAID0.length,
    accepted: [], rejected: [], favs: [], rating: 0, thumbs: {}, fixed: false,
    cells: {}, selected: null,
  };
  const KICK = { 'Lun-20': 'Álvaro G.', 'Mié-19': 'Sergio L.', 'Jue-21': 'Jorge M.' };
  const BLOCKED = ['Lun-18', 'Lun-19', 'Mar-19', 'Mar-20', 'Mié-18', 'Jue-18', 'Vie-19', 'Vie-20', 'Sáb-18', 'Dom-19'];
  DAYS.forEach(([d]) => HOURS.forEach((h) => {
    const k = `${d}-${h}`;
    S.cells[k] = KICK[k] ? 'kick' : BLOCKED.includes(k) ? 'blk' : 'free';
  }));

  const field = () => FIELDS.find((f) => f.id === S.field);
  const perPlayer = (f) => Math.round((f.price / PLAYERS) * 100) / 100;
  const paidNames = () => PAID0.concat(PAID_MORE).slice(0, S.paid);
  const needed = () => Math.max(0, PLAYERS - S.paid);

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  /* ---------- Contador animado ---------- */
  function countTo(el, to) {
    cancelAnimationFrame(el._raf);
    const from = parseInt(el.textContent, 10) || 0;
    if (reduce || from === to) { el.textContent = to; return; }
    const t0 = performance.now(), d = 520;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(tick);
    };
    el._raf = requestAnimationFrame(tick);
  }

  /* ---------- Navegación ---------- */
  function setHash() {
    const h = S.view === 'panel' ? '#instalacion' : `#organizador-${S.step}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  function showView(v) {
    S.view = v;
    $$('.view').forEach((el) => el.classList.toggle('is-on', el.id === (v === 'org' ? 'view-org' : 'view-panel')));
    $$('.views__btn').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    if (v === 'panel') renderPanel();
    syncSteps();
    setHash();
  }
  function syncSteps() {
    $$('.steps__btn').forEach((b) => {
      if (S.view === 'org' && +b.dataset.step === S.step) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  }
  function go(n) {
    S.step = Math.min(7, Math.max(1, n));
    if (S.view !== 'org') showView('org');
    $$('.screen').forEach((el) => el.classList.toggle('is-on', +el.dataset.screen === S.step));
    $('#cap-n').textContent = S.step;
    $('#cap-t').textContent = CAPTIONS[S.step - 1][0];
    $('#cap-d').textContent = CAPTIONS[S.step - 1][1];
    $('#prev').disabled = S.step === 1;
    $('#next').disabled = S.step === 7;
    ({ 2: enter2, 3: render3, 4: render4, 5: render5, 6: render6, 7: render7 })[S.step]?.();
    syncSteps();
    setHash();
    const sc = $(`.screen[data-screen="${S.step}"] .scroll`);
    if (sc) sc.scrollTop = 0;
  }

  /* ---------- 2 · Campos ---------- */
  function render2() {
    const fs = $('#pitches');
    fs.innerHTML = '<legend class="visually-hidden">Elige campo</legend>' + FIELDS.map((f) => {
      const pp = perPlayer(f);
      return `<label class="pitch">
        <input type="radio" name="pitch" value="${f.id}" ${f.id === S.field ? 'checked' : ''}>
        <span class="pitch__top"><span class="pitch__n">${f.name}</span><span class="pitch__p">${f.price} €</span></span>
        <ul class="meta">${f.meta.map((m) => `<li>${m}</li>`).join('')}</ul>
        <p class="split">${eur(pp)} de pista + ${eur(FEE)} de gestión = <strong>${eur(pp + FEE)} por jugador</strong></p>
        <span class="badge badge--ok badge--s">${icon('i-shield')}Garantía de partido incluida</span>
      </label>`;
    }).join('');
    $$('input', fs).forEach((i) => i.addEventListener('change', () => { S.field = i.value; }));
  }
  let loaded2 = false;
  function enter2() {
    const sc = $('.screen[data-screen="2"] .scroll');
    render2();
    if (loaded2 || reduce) { sc.classList.remove('is-loading'); return; }
    sc.classList.add('is-loading');
    setTimeout(() => { sc.classList.remove('is-loading'); loaded2 = true; }, 700);
  }

  /* ---------- 3 · Compartir ---------- */
  const link = () => `kickon.app/p/J17-${S.field === 'norte' ? 'TABLAS' : S.field === 'monte' ? 'MONTE' : 'SANCHI'}`;
  function render3() {
    const f = field();
    $('#chat-msg').innerHTML = `Partido el jueves 17 de diciembre, de 21:00 a 23:00, en ${f.name}. Somos 14 y sale a <strong>${eur(perPlayer(f) + FEE)}</strong> cada uno. Confirma y paga aquí:<br><a href="#organizador-4">${link()}</a>`;
    const b = $('#copy');
    b.classList.remove('is-done');
    $('span', b).textContent = 'Copiar enlace para WhatsApp';
    $('use', b).setAttribute('href', '#i-copy');
  }
  $('#copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText('https://' + link()); } catch (_) { /* el prototipo sigue igual */ }
    b.classList.add('is-done');
    $('span', b).textContent = '¡Enlace copiado!';
    $('use', b).setAttribute('href', '#i-check');
    toast('Enlace copiado. Pégalo en el grupo de WhatsApp.');
  });

  /* ---------- 4 · Semáforo ---------- */
  function lightState(n) { return n >= PLAYERS ? 'green' : n >= 10 ? 'amber' : 'red'; }
  function render4(animate) {
    const n = S.paid, st = lightState(n);
    $$('#light4 i').forEach((i) => i.classList.toggle('on', i.dataset.c === st));
    $('#light4').setAttribute('aria-label', `Semáforo en ${st === 'red' ? 'rojo' : st === 'amber' ? 'ámbar' : 'verde'}`);
    animate ? countTo($('#paid4'), n) : ($('#paid4').textContent = n);
    $('#state4').textContent = n >= PLAYERS ? 'Plantilla completa' : `Faltan ${PLAYERS - n} por pagar`;
    $('#segs4').innerHTML = Array.from({ length: PLAYERS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    $('#chips4').innerHTML = paidNames().map((p) => `<li>${p}${icon('i-check')}</li>`).join('');
    const sim = $('#sim');
    sim.disabled = n >= 11;
    sim.textContent = n >= 11 ? 'Ya han pagado 11' : 'Simular pagos de amigos';
    $('#remind').disabled = n >= PLAYERS;
  }
  $('#sim').addEventListener('click', () => {
    const target = 11;
    const stepUp = () => {
      if (S.paid >= target) return;
      S.paid++;
      render4(true);
      setTimeout(stepUp, reduce ? 0 : 420);
    };
    stepUp();
  });
  $('#remind').addEventListener('click', () => toast(`Recordatorio enviado a los ${needed()} que faltan por pagar.`));

  /* ---------- 5 · Banquillo ---------- */
  function render5() {
    const need = needed();
    const over = need > MAX_BENCH;
    const alert = $('#alert5');
    $('#lede5').textContent = need === 0
      ? 'Ya estáis los catorce. No hace falta el banquillo.'
      : `Faltan ${need} ${need === 1 ? 'jugador' : 'jugadores'}. Tú eliges quién entra, con un máximo de ${MAX_BENCH} externos.`;
    alert.hidden = !over;
    if (over) {
      alert.innerHTML = `Faltan ${need} y el banquillo cubre como máximo ${MAX_BENCH}. Pide a tu grupo que pague o el partido se cancela y nadie paga.<br><button class="btn btn--line" data-go="4">Volver al semáforo</button>`;
    }
    const want = Math.min(need, MAX_BENCH);
    S.accepted = S.accepted.slice(0, want);
    const full = S.accepted.length >= want;
    $('#pick5').textContent = `${S.accepted.length} de ${want} elegidos`;
    $('#bench').innerHTML = BENCH.map((c) => {
      const inn = S.accepted.includes(c.id), out = S.rejected.includes(c.id), fav = S.favs.includes(c.id);
      const act = inn || out
        ? `<p class="cand__state"><span>${inn ? 'Entra en el partido' : 'Descartado'}</span><button data-undo="${c.id}">Deshacer</button></p>`
        : `<div class="cand__act"><button class="btn btn--line" data-rej="${c.id}">Rechazar</button><button class="btn btn--ok" data-acc="${c.id}" ${full || over ? 'disabled' : ''}>Aceptar</button></div>`;
      return `<li class="cand ${inn ? 'is-in' : ''} ${out ? 'is-out' : ''}">
        <div class="cand__top">
          <span class="ava" aria-hidden="true">${c.ini}</span>
          <div class="cand__who">
            <p class="cand__n">${c.n} <span class="pos pos--${c.cls}">${c.pos}</span></p>
            <p class="cand__facts"><span>${c.lvl}</span><span>${c.games} partidos</span><span class="rt">${icon('i-star')}${c.rt}</span></p>
          </div>
          <button class="fav" data-fav="${c.id}" aria-pressed="${fav}" aria-label="${fav ? 'Quitar de favoritos' : 'Marcar como favorito para próximos partidos'}">${icon(fav ? 'i-star' : 'i-star-line')}</button>
        </div>
        <span class="link">${c.link}</span>
        ${act}
      </li>`;
    }).join('');
    const cta = $('#confirm5');
    cta.disabled = over || !full;
    cta.textContent = over ? 'Faltan demasiados jugadores' : full ? 'Confirmar plantilla (14/14)' : `Elige ${want - S.accepted.length} más`;
  }
  $('#bench').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { acc, rej, undo, fav } = b.dataset;
    if (acc) S.accepted.push(acc);
    if (rej) S.rejected.push(rej);
    if (undo) { S.accepted = S.accepted.filter((x) => x !== undo); S.rejected = S.rejected.filter((x) => x !== undo); }
    if (fav) {
      const on = S.favs.includes(fav);
      S.favs = on ? S.favs.filter((x) => x !== fav) : S.favs.concat(fav);
      toast(on ? 'Quitado de favoritos.' : 'Guardado en favoritos para próximos partidos.');
    }
    render5();
    const again = $(`[data-${acc ? 'acc' : rej ? 'rej' : undo ? 'undo' : 'fav'}="${acc || rej || undo || fav}"]`) || $(`[data-undo="${acc || rej}"]`);
    again?.focus();
  });

  /* ---------- 6 y 7 ---------- */
  function render6() { $('#pista6').textContent = eur(field().price); }
  function benchPlayed() {
    const ids = S.accepted.length ? S.accepted : ['ivan', 'luis', 'diego'];
    return BENCH.filter((c) => ids.includes(c.id));
  }
  function render7() {
    const fs = $('#stars');
    fs.innerHTML = '<legend>Valora el partido</legend>' + [1, 2, 3, 4, 5].map((n) =>
      `<label class="${n <= S.rating ? 'on' : ''}"><input type="radio" name="rating" value="${n}" ${n === S.rating ? 'checked' : ''}><span class="visually-hidden">${n} de 5</span>${icon('i-star')}</label>`).join('');
    $('#rate7').innerHTML = benchPlayed().map((c) => {
      const v = S.thumbs[c.id];
      return `<li><span class="ava" aria-hidden="true">${c.ini}</span><span class="rate__n">${c.n}</span>
        <button class="thumb" data-v="up" data-p="${c.id}" aria-pressed="${v === 'up'}" aria-label="Buena actitud y puntualidad de ${c.n}">${icon('i-up')}</button>
        <button class="thumb" data-v="down" data-p="${c.id}" aria-pressed="${v === 'down'}" aria-label="Mala actitud o impuntualidad de ${c.n}">${icon('i-down')}</button></li>`;
    }).join('');
    $('#fixed').checked = S.fixed;
  }
  $('#stars').addEventListener('change', (e) => {
    S.rating = +e.target.value;
    $$('#stars label').forEach((l, i) => l.classList.toggle('on', i < S.rating));
  });
  $('#rate7').addEventListener('click', (e) => {
    const b = e.target.closest('.thumb');
    if (!b) return;
    S.thumbs[b.dataset.p] = S.thumbs[b.dataset.p] === b.dataset.v ? undefined : b.dataset.v;
    $$(`.thumb[data-p="${b.dataset.p}"]`).forEach((t) => t.setAttribute('aria-pressed', String(S.thumbs[b.dataset.p] === t.dataset.v)));
  });
  $('#fixed').addEventListener('change', (e) => {
    S.fixed = e.target.checked;
    toast(S.fixed ? 'Partido fijo: cada jueves a las 21:00 te lo dejamos montado.' : 'Partido fijo desactivado.');
  });
  $('#again').addEventListener('click', () => {
    Object.assign(S, { paid: PAID0.length, accepted: [], rejected: [], rating: 0, thumbs: {} });
    loaded2 = false;
    go(1);
    toast(S.fixed ? 'Listo. El jueves que viene ya está en marcha.' : 'Nuevo partido.');
  });

  /* ---------- Panel de la instalación ---------- */
  function counts() {
    const v = Object.values(S.cells);
    const kick = v.filter((x) => x === 'kick').length, blk = v.filter((x) => x === 'blk').length, free = v.filter((x) => x === 'free').length;
    return { kick, blk, free, occ: Math.round(((kick + blk) / v.length) * 100) };
  }
  function renderKpis() {
    const c = counts();
    countTo($('#k-res'), c.kick);
    countTo($('#k-eur'), c.kick * FIELDS[0].price);
    countTo($('#k-free'), c.free);
    countTo($('#k-blk'), c.blk);
    countTo($('#k-occ'), c.occ);
  }
  function renderGrid() {
    const head = `<thead><tr><td></td>${DAYS.map(([d, n]) => `<th scope="col">${d}<span class="num">${n} dic</span></th>`).join('')}</tr></thead>`;
    const body = HOURS.map((h) => `<tr><th scope="row">${h}:00</th>${DAYS.map(([d, n, long]) => {
      const k = `${d}-${h}`, st = S.cells[k];
      const label = st === 'kick' ? 'KickOn' : st === 'blk' ? 'Bloqueado' : 'Libre';
      const aria = st === 'kick'
        ? `Reserva KickOn, ${long} ${n} a las ${h}:00. Ver detalle`
        : st === 'blk' ? `Bloqueado, ${long} ${n} a las ${h}:00. Pulsa para liberar` : `Libre, ${long} ${n} a las ${h}:00. Pulsa para bloquear`;
      const pressed = st === 'kick' ? ` aria-pressed="${S.selected === k}"` : '';
      return `<td><button class="cell cell--${st}" data-k="${k}" aria-label="${aria}"${pressed}>${label}</button></td>`;
    }).join('')}</tr>`).join('');
    $('#grid').innerHTML = '<caption class="visually-hidden">Franjas de 18:00 a 22:00, de lunes a domingo</caption>' + head + `<tbody>${body}</tbody>`;
  }
  function renderSide() {
    const card = $('#side-card'), empty = $('#side-empty');
    if (!S.selected) { card.hidden = true; empty.hidden = false; return; }
    const k = S.selected, [d, h] = k.split('-'), day = DAYS.find((x) => x[0] === d);
    const org = KICK[k], ours = k === 'Jue-21';
    const price = FIELDS[0].price, fee = price * COMMISSION;
    const team = ours ? paidNames().concat(PAID_MORE.slice(S.paid - PAID0.length)).concat(benchPlayed().map((c) => c.n)).slice(0, PLAYERS) : OTHER_TEAM(org);
    const paid = ours ? (S.step >= 6 ? PLAYERS : S.paid) : PLAYERS;
    const rosterNames = ours ? paidNames().concat(S.step >= 6 ? benchPlayed().map((c) => c.n) : []).concat(Array(PLAYERS).fill('Pendiente')).slice(0, PLAYERS) : team;
    const done = paid >= PLAYERS;
    card.innerHTML = `
      <div class="side__h"><p>Reserva KickOn</p><h3>${day[2][0].toUpperCase() + day[2].slice(1)} ${day[1]}, ${h}:00 a ${+h + 2}:00</h3></div>
      <div class="side__b">
        <dl>
          <div class="side__row"><dt>Organizador</dt><dd>${org}</dd></div>
          <div class="side__row"><dt>Jugadores que han pagado</dt><dd>${paid} de ${PLAYERS}</dd></div>
          <div class="side__row"><dt>Precio publicado</dt><dd>${eur(price)}</dd></div>
          <div class="side__row"><dt>Comisión KickOn (8 %)</dt><dd>−${eur(fee)}</dd></div>
        </dl>
        <div class="side__net ${done ? '' : 'side__net--wait'}">
          <p>${done ? 'Ya pagado, se te abona' : 'Se te abona cuando paguen los 14'}</p>
          <p class="num">${eur(price - fee)}</p>
        </div>
        <div class="side__pl"><p>Plantilla</p><ul>${rosterNames.map((p) => `<li class="${p === 'Pendiente' ? '' : 'paid'}">${p}</li>`).join('')}</ul></div>
        <button class="btn btn--ghost side__close" id="side-close">Cerrar detalle</button>
      </div>`;
    card.hidden = false; empty.hidden = true;
    $('#side-close').addEventListener('click', () => { const k0 = S.selected; S.selected = null; renderGrid(); renderSide(); $(`[data-k="${k0}"]`)?.focus(); });
  }
  function renderPanel() { renderGrid(); renderKpis(); renderSide(); }
  $('#grid').addEventListener('click', (e) => {
    const b = e.target.closest('.cell');
    if (!b) return;
    const k = b.dataset.k, st = S.cells[k], [d, h] = k.split('-');
    const day = DAYS.find((x) => x[0] === d);
    if (st === 'kick') { S.selected = S.selected === k ? null : k; }
    else {
      S.cells[k] = st === 'free' ? 'blk' : 'free';
      toast(st === 'free' ? `Bloqueado el ${day[2]} ${day[1]} a las ${h}:00.` : `Liberado el ${day[2]} ${day[1]} a las ${h}:00.`);
      renderKpis();
    }
    renderGrid(); renderSide();
    $(`[data-k="${k}"]`)?.focus();
  });
  $('#publish').addEventListener('click', () => toast(`Publicados ${counts().free} huecos libres de la semana del 14 al 20 de diciembre.`));

  /* ---------- Eventos generales ---------- */
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g && !g.disabled) { e.preventDefault(); go(+g.dataset.go); }
    const st = e.target.closest('.steps__btn');
    if (st) go(+st.dataset.step);
    const v = e.target.closest('.views__btn');
    if (v) showView(v.dataset.view);
  });
  $('#prev').addEventListener('click', () => go(S.step - 1));
  $('#next').addEventListener('click', () => go(S.step + 1));
  $('.views').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const next = S.view === 'org' ? 'panel' : 'org';
    showView(next);
    $(`.views__btn[data-view="${next}"]`).focus();
  });

  /* ---------- Arranque ---------- */
  function route(h = location.hash) {
    if (h === '#instalacion') { if (S.view !== 'panel') showView('panel'); return; }
    const n = parseInt((h.match(/^#organizador-(\d)$/) || [])[1], 10) || 1;
    if (S.view !== 'org' || n !== S.step) { showView('org'); go(n); }
  }
  const startHash = location.hash;
  showView('org');
  go(1);
  route(startHash);
  addEventListener('hashchange', () => route());
})();
