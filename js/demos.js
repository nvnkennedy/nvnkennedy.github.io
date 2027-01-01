/* Working displays for the projects. All values are made up for the demonstration.
   Each entry builds its own content and returns tick(dt); it runs only while it can be seen. */
(() => {
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const t = (en, de) => en === de || de === undefined ? en : `<span lang="en">${en}</span><span lang="de">${de}</span>`;
const say = (en, de) => root.lang === 'de' ? de : en;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };
const num = (x, n = 1) => x.toLocaleString(root.lang === 'de' ? 'de-DE' : 'en-GB', { minimumFractionDigits: n, maximumFractionDigits: n });
const top = (en, de) => `<div class="d-top"><span>${t(en, de)}</span><span>${t('Example data', 'Beispieldaten')}</span></div>`;
const set = (e, h) => { if (e.textContent !== h) e.textContent = h };
/* a canvas that always has the size of its box; draw(c, width, height) */
const sheet = (cv, draw) => () => {
  const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
  if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q) }
  const c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round'; draw(c, w, h);
};
const font = (c, s, w = 500) => c.font = `${w} ${s}px Archivo, "Segoe UI", sans-serif`;
const D = {};

/* 1. one application runs the whole bench */
D.platform = el => {
  const S = [['#ffb545', 'Power on', 'Strom an', 2.4], ['#3f95ff', 'Flash', 'Flashen', 5], ['#b98aff', 'Code ECU', 'Codieren', 2.6], ['#35d98f', 'Run tests', 'Tests starten', 4.5], ['#2fd3e0', 'Report', 'Bericht', 3.4]];
  el.innerHTML = top('Infotainment test platform', 'Testplattform für Infotainment') + `<div class="plat d-main"><svg aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(() => '<g><path/><path class="go"/></g>').join('')}</svg>
   <div class="hub"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle class="pr" cx="40" cy="40" r="35" pathLength="100"/><text x="40" y="48" class="num">0</text></svg><strong></strong></div>
   <div class="dev" style="--c:#ffb545;grid-area:a">${t('Power supply', 'Stromversorgung')}<b class="num">0.0 V</b></div>
   <div class="dev" style="--c:#3f95ff;grid-area:b">${t('Flashing', 'Flashen')}<b class="num">0:00</b><span class="bar0"><i></i></span></div>
   <div class="dev" style="--c:#b98aff;grid-area:c">${t('ECU coding', 'Codierung')}<b class="num">-- -- --</b></div>
   <div class="dev" style="--c:#ffb545;grid-area:d"><img class="mini" src="pics/map.webp" alt="" width="900" height="640" loading="lazy"><span>Head unit</span><b>${t('Off', 'Aus')}</b></div>
   <div class="dev" style="--c:#35d98f;grid-area:e">${t('Automated tests', 'Automatische Tests')}<b class="num">0 / 300</b><span class="dots">${'<i></i>'.repeat(60)}</span></div>
   <div class="dev" style="--c:#2fd3e0;grid-area:f">CI<b>${t('Waiting', 'Wartet')}</b></div></div>
   <div class="d-bar">${S.map(([, e, d], i) => `<button type="button" data-i="${i}">${t(e, d)}</button>`).join('')}</div>`;
  const q = s => el.querySelector(s), dev = [...el.querySelectorAll('.dev')], box = q('.plat'), G = [...el.querySelectorAll('.plat g')], B = [...el.querySelectorAll('.d-bar button')], dots = [...el.querySelectorAll('.dots i')];
  const use = [[0, 3], [1, 3], [2, 3], [4, 3], [5]]; let k = 0, x = 0;
  B.forEach((b, i) => b.onclick = () => { k = i; x = 0 });
  const wire = () => { const r = box.getBoundingClientRect(), h = q('.hub').getBoundingClientRect(); dev.forEach((d, i) => { const e = d.getBoundingClientRect(), left = i < 3, x0 = (left ? e.right : e.left) - r.left, y0 = e.top + e.height / 2 - r.top, x1 = (left ? h.left : h.right) - r.left, y1 = h.top + h.height * (.3 + .2 * (i % 3)) - r.top, m = (x0 + x1) / 2, p = `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`, [a, b] = G[i].children; G[i].style.setProperty('--c', getComputedStyle(d).getPropertyValue('--c')); a.setAttribute('d', p); b.setAttribute('d', p) }) };
  return { size: wire, tick(dt) {
    x += dt / S[k][3]; if (x >= 1) { x = 0; k = (k + 1) % 5 }
    const p = i => k > i ? 1 : k === i ? ease(clamp(x * 1.12)) : 0, c = S[k][0];
    q('.hub').style.setProperty('--c', c); q('.pr').style.setProperty('--p', p(k) * 100); set(q('.hub text'), Math.round(p(k) * 100) + '%');
    const nm = S[k][root.lang === 'de' ? 2 : 1]; set(q('.hub strong'), nm);
    set(dev[0].querySelector('b'), num(13.8 * clamp(p(0) * 1.6)) + ' V'); const min = 37.6 * p(1); set(dev[1].querySelector('b'), Math.floor(min) + ':' + String(Math.floor(min % 1 * 60)).padStart(2, 0) + ' min'); q('.bar0').style.setProperty('--p', p(1) * 100 + '%');
    set(dev[2].querySelector('b'), p(2) ? p(2) === 1 ? '3F A2 0C' : [1, 2, 3].map(i => Math.floor(rnd(i + Math.floor(x * 24)) * 256).toString(16).toUpperCase().padStart(2, 0)).join(' ') : '-- -- --');
    dev[3].classList.toggle('up', p(0) > .5); set(dev[3].querySelector('b'), p(0) < .5 ? say('Off', 'Aus') : k === 1 ? say('Flashing', 'Flasht') : k === 2 ? say('Coding', 'Codiert') : say('Ready', 'Bereit'));
    set(dev[4].querySelector('b'), Math.round(300 * p(3)) + ' / 300'); dots.forEach((e, i) => e.classList.toggle('k', i < 60 * p(3))); set(dev[5].querySelector('b'), p(4) > .55 ? say('All passed', 'Alle bestanden') : p(4) ? say('Sending', 'Sendet') : say('Waiting', 'Wartet'));
    dev.forEach((d, i) => { const on = use[k].includes(i); d.classList.toggle('lit', on); G[i].classList.toggle('lit', on) }); B.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  } };
};

/* 2. which process eats the memory */
D.performance = el => {
  const N = 220, names = ['Navigation', 'Media', 'Phone', 'Radio', 'Climate', 'Speech'];
  el.innerHTML = top('Memory and CPU in a continuous test', 'Speicher und CPU im Dauertest') + `<div class="perf d-main"><canvas aria-label="Memory and CPU curves"></canvas><ul class="procs">${names.map(n => `<li><span>${n}</span><b class="num"></b></li>`).join('')}<li style="all:unset"><p></p></li></ul></div><div class="d-bar"><button type="button" class="hot">${t('Find the cause', 'Ursache suchen')}</button><span class="d-note">${t('Move over the curve to read values', 'Über die Kurve fahren zeigt Werte')}</span></div>`;
  const cv = el.querySelector('canvas'), L = [...el.querySelectorAll('.procs li')].slice(0, 6), note = el.querySelector('.procs p'); let head = 60, at = null, found = 0, hunt = -1; const leak = 84;
  const mem = i => 34 + 5 * rnd(i * 3) * .6 + 2 * Math.sin(i / 9) + (i > leak ? (i - leak) * .36 : 0), cpu = (i, k) => clamp(.34 + .16 * Math.sin(i / (7 + k * 2.2) + k * 2) + .2 * (rnd(i * 7 + k * 31) - .5) + (k === 2 ? .08 : 0), .04, .96);
  const pick = e => { const r = cv.getBoundingClientRect(); at = clamp((e.clientX - r.left - 46) / (r.width - 62)) }; cv.onpointermove = pick; cv.onpointerdown = pick; cv.onpointerleave = () => at = null;
  el.querySelector('button').onclick = () => { head = Math.max(head, 170); hunt = 0; found = 0 };
  const draw = sheet(cv, (c, w, h) => {
    const l = 46, r = w - 16, H1 = h * .6, T0 = 34, B2 = h - 26, T2 = H1 + 30, X = i => l + (r - l) * i / (N - 1), Y = v => H1 - (H1 - T0) * v / 100; font(c, 13); c.fillStyle = '#aab6da'; c.fillText(say('Memory', 'Speicher'), l, 20); c.fillText('CPU', l, T2 - 8);
    c.strokeStyle = '#222c4d'; c.lineWidth = 1; for (const v of [0, 25, 50, 75, 100]) { c.beginPath(); c.moveTo(l, Y(v)); c.lineTo(r, Y(v)); c.stroke(); c.textAlign = 'right'; c.fillText(v + '%', l - 7, Y(v) + 4); c.textAlign = 'left' } for (let i = 0; i <= 10; i += 2) c.fillText(i + ' h', l + (r - l) * i / 10 - (i === 10 ? 22 : 0), h - 7);
    const n = Math.floor(head), g = c.createLinearGradient(0, T0, 0, H1); g.addColorStop(0, '#ff5f7dcc'); g.addColorStop(1, '#ff5f7d08');
    c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(X(i), Y(mem(i))); c.strokeStyle = '#ff7b93'; c.lineWidth = 2.6; c.stroke(); c.lineTo(X(n - 1), H1); c.lineTo(l, H1); c.fillStyle = g; c.fill();
    ['#3f95ff', '#35d98f', '#ffb545', '#b98aff'].forEach((k, j) => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(X(i), B2 - (B2 - T2) * cpu(i, j)); c.strokeStyle = k; c.lineWidth = 1.5; c.globalAlpha = .85; c.stroke(); c.globalAlpha = 1 });
    if (n > leak + 6) { const x = X(leak), y = Y(mem(leak)); c.setLineDash([4, 5]); c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, T0 - 6); c.lineTo(x, B2); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); font(c, 14, 650); c.textAlign = 'right'; c.fillText(say('It starts here', 'Hier beginnt es'), x - 10, T0 + 6); c.textAlign = 'left' }
    const s = hunt >= 0 && hunt < 1 ? mix(N - 1, leak, ease(hunt)) : at !== null ? at * (N - 1) : -1;
    if (s >= 0) { const i = Math.min(n - 1, Math.round(s)), x = X(i), y = Y(mem(i)); c.strokeStyle = '#ffffffaa'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, T0); c.lineTo(x, B2); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); const s1 = num(i / N * 10) + ' h   ' + Math.round(mem(i)) + ' %'; font(c, 14, 650); const b = c.measureText(s1).width + 18, bx = clamp(x + 10, l, r - b); c.fillStyle = '#05070fee'; c.beginPath(); c.roundRect(bx, y - 38, b, 28, 7); c.fill(); c.fillStyle = '#fff'; c.fillText(s1, bx + 9, y - 19) }
    const j = at !== null ? Math.min(n - 1, Math.round(at * (N - 1))) : n - 1; L.forEach((e, k) => { const v = [96, 71, 44, 38, 22, 57][k] + Math.round(3 * rnd(j + k)) + (k === 0 && j > leak ? Math.round((j - leak) * 3.1) : 0); set(e.lastChild, v + ' MB'); e.classList.toggle('bad', k === 0 && (found > 0 || n > leak + 40)) });
    note.innerHTML = found ? t('Navigation grows with every route and never frees it.', 'Navigation wächst mit jeder Route und gibt nichts frei.') : '';
  });
  return { size: draw, tick(dt) { if (hunt >= 0) { hunt += dt * .7; if (hunt >= 1) { hunt = -1; found = 9 } } else if (found > 0) found -= dt; else { head += dt * 20; if (head > N + 50) head = 40 } head = Math.min(head, N + 51); const k = head; head = Math.min(N, head); draw(); head = k } };
};

/* 3. restart again and again, keep the data of every crash */
D['stress-test'] = el => {
  const N = 280, bad = { 57: 1, 131: 2, 168: 3, 246: 1 };
  el.innerHTML = top('Reboot stress test', 'Reboot-Stresstest') + `<div class="boot-t d-main"><div class="cells">${Array.from({ length: N }, (_, i) => bad[i] ? `<button type="button" disabled aria-label="${say('Crash at restart ', 'Absturz bei Neustart ') + (i + 1)}"></button>` : '<i></i>').join('')}</div><div class="log" aria-live="off"></div></div><div class="d-bar"><button type="button" data-o="QNX" aria-pressed="true">QNX</button><button type="button" data-o="Linux" aria-pressed="false">Linux</button><span class="num" style="margin-left:8px"><b class="num n">0</b> ${t('restarts', 'Neustarts')}, <b class="num c">0</b> <span class="many">${t('crashes', 'Abstürze')}</span><span class="one" hidden>${t('crash', 'Absturz')}</span></span><span class="d-note">${t('Select a red field', 'Rotes Feld auswählen')}</span></div>`;
  const C = [...el.querySelector('.cells').children], log = el.querySelector('.log'), O = [...el.querySelectorAll('[data-o]')]; let n = 0, acc = 0, os = 'QNX', hold = 0, show = -1;
  const line = (h, k = '') => { const d = document.createElement('div'); d.className = k; d.innerHTML = h; log.append(d); while (log.children.length > 24) log.firstChild.remove() }, no = i => String(i + 1).padStart(4, 0);
  const clear = () => { n = 0; log.textContent = ''; C.forEach(e => { e.className = ''; if (e.matches('button')) { e.disabled = true; e.removeAttribute('aria-pressed') } }) };
  O.forEach(b => b.onclick = () => { os = b.dataset.o; O.forEach(x => x.setAttribute('aria-pressed', x === b)); hold = show = -1; clear() });
  C.forEach((b, i) => bad[i] && (b.onclick = () => { const same = show === i; C.forEach(x => x.classList.contains('bad') && x.setAttribute('aria-pressed', x === b && !same)); show = same ? -1 : i; if (same) return hold = .5; hold = 9; line(''); line(`${t('Restart', 'Neustart')} ${no(i)}, ${t('saved data', 'gesicherte Daten')}:`, 'w'); line(os === 'QNX' ? 'slog2.txt' : 'journal.txt'); line(os === 'QNX' ? 'display.core' : 'coredump.zst'); line('serial-last-60s.log'); line(`${t('Cause', 'Ursache')}: ${[t('display driver', 'Displaytreiber'), t('file system', 'Dateisystem'), t('display driver', 'Displaytreiber')][bad[i] - 1]}`, 'g') }));
  return { tick(dt) {
    if (hold > 0) { hold -= dt; if (hold <= 0 && n >= N) clear(); return } acc += dt * 11; while (acc > 1) { acc--; const e = C[n]; if (!e) { hold = 5; break } const b = bad[n]; e.className = b ? 'bad' : 'ok';
      if (b) { e.disabled = false; e.setAttribute('aria-label', say('Crash at restart ', 'Absturz bei Neustart ') + (n + 1)); e.setAttribute('aria-pressed', false); line(`${no(n)}  ${t('crash', 'Absturz')}`, 'r'); line(`      ${t('data saved', 'Daten gesichert')}`, 'g'); hold = 1.3 } else if (n % 2 === 0) line(`${no(n)}  ${os}  ok  ${num(11 + 2 * rnd(n))} s`);
      n++; if (C[n]) C[n].className = 'run'; if (b) break }
    set(el.querySelector('.n'), String(n)); const k = Object.keys(bad).filter(i => i < n).length; set(el.querySelector('.c'), String(k)); el.querySelector('.one').hidden = k !== 1; el.querySelector('.many').hidden = k === 1;
  } };
};

/* 4. a tuner that can be tuned */
D['radio-tuner'] = el => {
  const A = 87.5, B = 108, st = [[89.4, .62], [92.4, .8], [95.8, .55], [98.2, 1], [100.8, .72], [104.1, .86], [106.6, .5]];
  el.innerHTML = top('Radio tuner', 'Radiotuner') + `<div class="radio d-main"><div class="fq"><strong class="num">98.2<small>MHz</small></strong><ul class="chk"><li>${t('Station found', 'Sender gefunden')}</li><li>${t('Stereo', 'Stereo')}</li><li>${t('Signal stable', 'Signal stabil')}</li></ul></div><canvas role="slider" tabindex="0" aria-label="Frequency" aria-valuemin="87.5" aria-valuemax="108"></canvas></div><div class="d-bar"><button type="button" data-s="-1" aria-label="Previous station">&#8249;</button><button type="button" data-s="1" aria-label="Next station">&#8250;</button><button type="button" class="hot">${t('Test all stations', 'Alle Sender testen')}</button><span class="d-note">${t('Drag the scale', 'Skala ziehen')}</span></div>`;
  const cv = el.querySelector('canvas'), big = el.querySelector('strong').firstChild, K = [...el.querySelectorAll('.chk li')]; let f = 98.2, to = 98.2, time = 0, drag = false, ok = 0, scan = -1, idle = 0; const done = new Set;
  const near = () => st.reduce((a, s) => Math.abs(s[0] - f) < Math.abs(a[0] - f) ? s : a), xf = e => { const r = cv.getBoundingClientRect(); to = clamp(A + (B - A) * clamp((e.clientX - r.left - 24) / (r.width - 48)), A, B); idle = 0; scan = -1 };
  cv.onpointerdown = e => { drag = true; cv.setPointerCapture(e.pointerId); xf(e) }; cv.onpointermove = e => drag && xf(e); cv.onpointerup = cv.onpointercancel = () => { drag = false; const s = near(); if (Math.abs(s[0] - to) < .8) to = s[0] };
  const step = d => { const L = st.map(s => s[0]), i = d > 0 ? L.find(x => x > to + .05) : L.filter(x => x < to - .05).pop(); to = i || (d > 0 ? L[0] : L[6]); idle = 0 };
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { scan = -1; step(+b.dataset.s) }); el.querySelector('.hot').onclick = () => { done.clear(); scan = 0; to = st[0][0]; ok = 0 };
  cv.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); scan = -1; step(d) } };
  const draw = sheet(cv, (c, w, h) => {
    const X = x => 24 + (w - 48) * (x - A) / (B - A), base = h - 34, n = Math.round(w / 6); for (let i = 0; i < n; i++) { const x = A + (B - A) * i / (n - 1); let v = .05 + .05 * rnd(i + Math.floor(time * 9) * .37); for (const [s, p] of st) v += p * Math.exp(-(((x - s) / .36) ** 2)) * (.86 + .14 * Math.sin(time * 7 + s * 9 + i)); const on = Math.abs(x - f) < .55, H = (base - 16) * clamp(v); c.fillStyle = on ? '#ffb545' : `hsl(${214 - v * 14} 92% ${38 + v * 24}%)`; c.beginPath(); c.roundRect(X(x) - 2, base - H, 4, H, 2); c.fill() }
    c.strokeStyle = '#3b4a78'; c.lineWidth = 1.5; for (let m = 88; m <= 108; m++) { const b = m % 4 === 0; c.beginPath(); c.moveTo(X(m), base + 5); c.lineTo(X(m), base + (b ? 14 : 9)); c.stroke(); if (b) { font(c, 13); c.fillStyle = '#aab6da'; c.textAlign = 'center'; c.fillText(m, X(m), h - 4) } }
    for (const s of done) { c.fillStyle = '#35d98f'; c.beginPath(); c.arc(X(s), 9, 5, 0, 7); c.fill() } c.shadowColor = '#ff8a2f'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(X(f) - 1.5, 0, 3, base + 8, 2); c.fill(); c.beginPath(); c.arc(X(f), base + 8, 7, 0, 7); c.fill(); c.shadowBlur = 0
  });
  return { size: draw, tick(dt) { time += dt; f += (to - f) * Math.min(1, dt * (drag ? 20 : 6)); const s = near(), q = Math.abs(s[0] - f) < .16; ok = q ? ok + dt : 0; idle += dt; K.forEach((e, i) => e.classList.toggle('k', ok > .15 + i * .32)); const v = num(f); if (big.data !== v) { big.data = v; cv.setAttribute('aria-valuenow', f.toFixed(1)) }
    if (ok > 1.05) done.add(s[0]); if (scan >= 0 && ok > 1.15) { scan++; if (scan > 6) scan = -1; else { to = st[scan][0]; ok = 0 } } else if (scan < 0 && !drag && idle > 7) { idle = 3; step(1) } draw() } };
};

/* 5. a tap at home reaches the head unit in the lab */
D['remote-testing'] = el => {
  const V = [['Navigation', 'Navigation', 'Navigation', 'Route started', 'Route gestartet'], ['Media', 'Media', 'Medien', 'Song playing', 'Titel läuft'], ['Phone', 'Phone', 'Telefon', 'Call connected', 'Anruf verbunden'], ['Climate', 'Climate', 'Klima', '21 °C set', '21 °C eingestellt']];
  el.innerHTML = top('Remote UI testing', 'UI-Tests aus der Ferne') + `<div class="far d-main"><svg aria-hidden="true"><path/><circle r="8"/></svg><div><h4>${t('Tester at home', 'Tester zu Hause')}</h4><div class="lap">${V.map(([, e, d], i) => `<button type="button" data-i="${i}">${t(e, d)}</button>`).join('')}</div></div><div><h4>${t('Head unit in the lab', 'Head Unit im Labor')}</h4><div class="hu"><i class="tap"></i>${V.map((v, i) => `<div>${i ? '' : '<img src="pics/map.webp" alt="" width="900" height="640" loading="lazy">'}<strong>${t(v[1], v[2])}</strong><span>${t(v[3], v[4])}</span></div>`).join('')}</div></div></div><div class="d-bar"><span class="res">${t('Select a button on the left', 'Links eine Taste auswählen')}</span></div>`;
  const B = [...el.querySelectorAll('.lap button')], H = [...el.querySelectorAll('.hu > div')], box = el.querySelector('.far'), path = el.querySelector('path'), dot = el.querySelector('circle'), tap = el.querySelector('.tap'), bg = ['', 'linear-gradient(135deg,#4b1d63,#c0335f)', 'linear-gradient(135deg,#0c4a37,#1d9d62)', 'linear-gradient(135deg,#15366f,#2e86d6)']; H.forEach((e, i) => e.style.background = bg[i]);
  let k = 0, x = 0, shown = -1, wait = 0; const go = i => { k = i; x = 0; wait = 0; wire(); B.forEach((b, j) => b.setAttribute('aria-pressed', j === i)) };
  const wire = () => { const r = box.getBoundingClientRect(), a = B[k].getBoundingClientRect(), h = H[0].parentNode.getBoundingClientRect(), down = h.top > a.bottom, x0 = (down ? a.left + a.width / 2 : a.right) - r.left, y0 = (down ? a.bottom : a.top + a.height / 2) - r.top, x1 = (down ? h.left + h.width / 2 : h.left) - r.left, y1 = (down ? h.top : h.top + h.height / 2) - r.top; path.setAttribute('d', down ? `M${x0} ${y0}C${x0} ${y0 + 40} ${x1} ${y1 - 40} ${x1} ${y1}` : `M${x0} ${y0}C${x0 + 70} ${y0} ${x1 - 70} ${y1} ${x1} ${y1}`) };
  B.forEach((b, i) => b.onclick = () => go(i)); go(0);
  return { size: wire, tick(dt) { x += dt * 1.5; if (x < 1) { const L = path.getTotalLength(); if (L) { const p = path.getPointAtLength(L * ease(x)); dot.style.opacity = 1; dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y) } } else { dot.style.opacity = 0; if (shown !== k) { shown = k; H.forEach((e, i) => e.classList.toggle('on', i === k)); tap.style.left = 24 + k * 17 + '%'; tap.style.top = '76%'; if (tap.animate && !calm) tap.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 650); el.querySelector('.res').innerHTML = t(`${V[k][1]}: passed on the real device`, `${V[k][2]}: auf dem echten Gerät bestanden`) } wait += dt; if (wait > 3) go((k + 1) % 4) } } };
};

/* 6. three features, from the defect to the release */
D['component-owner'] = el => {
  const F = [['Navigation', 'Navigation', '#3f95ff'], ['Fuel', 'Tanken', '#ffb545'], ['Weather', 'Wetter', '#2fd3e0']], S = [['Defect', 'Fehler'], ['Hotfix', 'Hotfix'], ['Retest', 'Nachtest'], ['Released', 'Freigabe']];
  el.innerHTML = top('Three features, one owner', 'Drei Funktionen, ein Verantwortlicher') + `<div class="own0 d-main"><span></span>${S.map(s => `<span class="h">${t(...s)}</span>`).join('')}${F.map(f => `<div class="ln"><span class="ft">${t(f[0], f[1])}</span><i></i><i></i><i></i><i></i><span class="tk" style="--c:${f[2]};--x:.125"></span></div>`).join('')}</div><div class="d-bar"><span class="rep">${t('Report:', 'Melden:')}</span>${F.map((f, i) => `<button type="button" data-i="${i}"><span class="pre">${t('Report:', 'Melden:')}</span> ${t(f[0], f[1])}</button>`).join('')}</div>`;
  const T = [...el.querySelectorAll('.tk')], P = [.9, 1.9, 0], sp = [.42, .36, .5]; el.querySelectorAll('button').forEach((b, i) => b.onclick = () => P[i] = 0);
  return { tick(dt) { P.forEach((p, i) => { p += dt * sp[i]; if (p > 5.2) p = 0; P[i] = p; const k = Math.min(3, Math.floor(p)), u = Math.min(3, k + ease(clamp((p % 1 - .62) / .38))); T[i].style.setProperty('--x', .125 + Math.min(u, 3) * .25); T[i].style.background = k === 3 ? '#35d98f' : ''; set(T[i], [say('Found', 'Gefunden'), say('Fixing', 'In Arbeit'), say('Testing', 'Im Test'), say('Accepted', 'Abgenommen')][k]) }) } };
};

/* 7. a test case everyone can read */
D['bdd-framework'] = el => {
  const G = [['Given', 'the map is open'], ['When', 'I search for "Torstraße"'], ['And', 'I start the route'], ['Then', 'the route is shown'], ['And', 'the arrival time is shown']];
  el.innerHTML = top('navigation.feature') + `<div class="bdd d-main"><div class="gk">${G.map(([a, b]) => `<div><em>${a}</em> ${b}</div>`).join('')}</div><div class="hu"><div class="on"><img src="pics/map.webp" alt="" width="900" height="640" loading="lazy"><strong></strong><span></span></div></div></div><div class="d-bar"><button type="button" class="hot">${t('Run again', 'Nochmal starten')}</button><span class="d-note">${t('The same steps serve several projects', 'Dieselben Schritte für mehrere Projekte')}</span></div>`;
  const L = [...el.querySelectorAll('.gk div')], a = el.querySelector('.hu strong'), b = el.querySelector('.hu div span'), im = el.querySelector('.hu img'); let x = 0; el.querySelector('button').onclick = () => x = 0;
  return { tick(dt) { x += dt * .72; if (x > 8) x = 0; const k = Math.floor(x); L.forEach((e, i) => { e.classList.toggle('on', i === k); e.classList.toggle('k', i < k) }); im.style.opacity = k < 2 ? .35 : .85; set(a, k < 1 ? say('Map', 'Karte') : k < 2 ? 'Torstraße'.slice(0, Math.ceil(x % 1 * 12)) : k < 4 ? 'Torstraße' : '20:54'); set(b, k < 1 ? '' : k < 2 ? say('Search', 'Suche') : k < 3 ? say('Starting the route', 'Route wird gestartet') : k < 4 ? '4.6 km' : say('Arrival', 'Ankunft')) } };
};

/* 8. lab PCs, locked while in use */
D['lab-access'] = el => {
  const N = 105, lock = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  el.innerHTML = top('Lab PCs', 'Laborrechner') + `<div class="lab d-main">${Array.from({ length: N }, (_, i) => `<button type="button" tabindex="${i ? -1 : 0}" aria-label="PC ${i + 1}">${lock}</button>`).join('')}</div><div class="d-bar"><span class="num"><b class="f"></b> ${t('free', 'frei')}, <b class="u"></b> ${t('in use', 'belegt')}</span><span class="d-note st"></span></div>`;
  const C = [...el.querySelectorAll('.lab button')], st = el.querySelector('.st'); C.forEach((b, i) => rnd(i * 1.7) < .42 && b.classList.add('used')); let x = 0, n = 0;
  const tell = h => { st.style.display = 'block'; st.innerHTML = h }; tell(t('Select a free PC', 'Freien PC auswählen'));
  C.forEach((b, i) => { b.onclick = () => { if (b.classList.contains('used')) return tell(t(`PC ${i + 1} is locked, a test is running`, `PC ${i + 1} ist gesperrt, ein Test läuft`)); const m = b.classList.toggle('mine'); tell(m ? t(`PC ${i + 1} is yours, others are locked out`, `PC ${i + 1} gehört dir, für andere gesperrt`) : t(`PC ${i + 1} is free again`, `PC ${i + 1} ist wieder frei`)) }; b.onkeydown = e => { const c = getComputedStyle(b.parentNode).gridTemplateColumns.split(' ').length, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: c, ArrowUp: -c }[e.key]; if (d && C[i + d]) { e.preventDefault(); b.tabIndex = -1; C[i + d].tabIndex = 0; C[i + d].focus() } } });
  return { tick(dt) { x += dt; if (x > .7) { x = 0; const b = C[Math.floor(rnd(++n * 3.3) * N)]; if (!b.classList.contains('mine')) b.classList.toggle('used') } const u = C.filter(b => b.className).length; set(el.querySelector('.f'), String(N - u)); set(el.querySelector('.u'), String(u)) } };
};

/* 9. a screen that no longer changes */
D['freeze-detection'] = el => {
  el.innerHTML = top('Freeze detection', 'Erkennung von Einfrieren') + `<div class="fz d-main"><div class="film">${'<canvas></canvas>'.repeat(7)}</div><canvas class="df"></canvas></div><div class="d-bar"><button type="button" class="hot"></button><span class="d-note st" style="display:block"></span></div>`;
  const F = [...el.querySelectorAll('.film canvas')], b = el.querySelector('button'), st = el.querySelector('.st'); let time = 0, ice = false, since = 0, next = 0, auto = 0; const pic = Array(7).fill(0), hist = Array(90).fill(.5);
  b.onclick = () => { ice = !ice; since = 0; auto = -12 };
  const P = F.map((cv, i) => sheet(cv, (c, w, h) => { const v = pic[i], a = Math.PI * (.8 + 1.4 * (.5 + .45 * Math.sin(v * .55))); c.fillStyle = '#0b1126'; c.fillRect(0, 0, w, h); c.lineWidth = h * .07; c.strokeStyle = '#26345f'; c.beginPath(); c.arc(w / 2, h * .58, h * .32, Math.PI * .8, Math.PI * 2.2); c.stroke(); c.strokeStyle = '#3f95ff'; c.beginPath(); c.arc(w / 2, h * .58, h * .32, Math.PI * .8, a); c.stroke(); font(c, h * .25, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(Math.round(50 + 40 * Math.sin(v * .55)), w / 2, h * .67) }));
  const graph = sheet(el.querySelector('.df'), (c, w, h) => { const l = 20, r = w - 20, B = h - 14, T0 = 34; font(c, 14); c.fillStyle = '#aab6da'; c.fillText(say('Change from picture to picture', 'Änderung von Bild zu Bild'), l, 20); const bw = (r - l) / 90; hist.forEach((v, i) => { const H = Math.max(3, (B - T0) * v); c.fillStyle = v < .02 ? '#ff5f6d' : '#35d98f'; c.beginPath(); c.roundRect(l + i * bw, B - H, bw * .68, H, 2); c.fill() }); c.setLineDash([5, 6]); c.strokeStyle = '#ffb545'; c.beginPath(); c.moveTo(l, B - (B - T0) * .1); c.lineTo(r, B - (B - T0) * .1); c.stroke(); c.setLineDash([]) });
  return { size() { P.forEach(p => p()); graph() }, tick(dt) { if (!ice) time += dt * 2.2; since += dt; auto += dt; if (auto > (ice ? 6 : 7)) { auto = 0; ice = !ice; since = 0 } next += dt; if (next > .11) { next = 0; hist.shift(); hist.push(ice ? 0 : .3 + .6 * rnd(time * 9)); if ((this.n = (this.n || 0) + 1) % 4 === 0) { pic.shift(); pic.push(time); P.forEach((p, i) => { p(); F[i].classList.toggle('same', i > 0 && pic[i] === pic[i - 1]) }) } graph() }
    const h = ice ? t('Let it run again', 'Wieder laufen lassen') : t('Freeze the screen', 'Bild einfrieren'); if (b.innerHTML !== h) b.innerHTML = h; const s = !ice ? t('The screen is running', 'Das Bild läuft') : since < 2 ? t('No change, waiting', 'Keine Änderung, warte') : `<b style="color:#ff9aa3">${t('Freeze found and logged', 'Einfrieren erkannt und gespeichert')}</b>`; if (st.dataset.h !== s) { st.dataset.h = s; st.innerHTML = s } } };
};

/* 10. the emergency call, step by step */
D['emergency-module'] = el => {
  const S = [['SOS pressed', 'SOS gedrückt'], ['Call connected', 'Anruf verbunden'], ['Position sent', 'Position gesendet'], ['Voice in both directions', 'Sprache in beide Richtungen'], ['Call ended', 'Anruf beendet']];
  el.innerHTML = top('Emergency call, automated test', 'Notruf, automatischer Test') + `<div class="sos d-main"><button type="button" class="sb" aria-label="SOS, start the test">SOS</button><ol>${S.map(s => `<li><span>${t(...s)}</span><small class="num"></small></li>`).join('')}</ol></div><div class="d-bar"><span class="st"></span></div>`;
  const L = [...el.querySelectorAll('li')], box = el.querySelector('.sos'); let x = 0; el.querySelector('.sb').onclick = () => x = 0;
  return { tick(dt) { x += dt * .8; if (x > 8.5) x = 0; const k = Math.floor(x); box.classList.toggle('call', k < 5); L.forEach((e, i) => { e.classList.toggle('on', i === k); e.classList.toggle('k', i < k); set(e.lastChild, i < k ? num([.2, 2.4, .8, 1.6, .3][i]) + ' s' : '') }); const h = k < 5 ? t('Test running', 'Test läuft') : t('All five steps passed', 'Alle fünf Schritte bestanden'), s = el.querySelector('.st'); if (s.dataset.h !== h) { s.dataset.h = h; s.innerHTML = h } } };
};

/* ---------- run what can be seen ---------- */
const live = new Map;
const io = new IntersectionObserver(E => E.forEach(e => { const d = live.get(e.target); if (d) { d.seen = e.isIntersecting; if (d.seen && !d.api) { d.api = D[e.target.dataset.demo](e.target); if (calm) for (let i = 0; i < 90; i++) d.api.tick(.05) } wake() } }), { rootMargin: '120px' });
const ro = new ResizeObserver(E => E.forEach(e => live.get(e.target)?.api?.size?.()));
let raf = 0, last = 0;
const loop = n => { raf = 0; const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; let any = false; for (const [e, d] of live) if (d.seen && d.api && e.offsetWidth && !(e.closest('.bench > .mon') && !e.classList.contains('on'))) { any = true; if (!d.sized) { d.sized = true; d.api.size?.() } if (!calm || d.busy > 0) { d.busy -= dt; d.api.tick(dt) } } if (any && !document.hidden) raf = requestAnimationFrame(loop) };
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } };
document.querySelectorAll('[data-demo]').forEach(e => { live.set(e, { seen: false, busy: 0 }); io.observe(e); ro.observe(e); e.addEventListener('click', () => { live.get(e).busy = 4; wake() }); e.addEventListener('pointermove', () => { live.get(e).busy = .3; wake() }) });
document.addEventListener('visibilitychange', wake); addEventListener('hashchange', () => setTimeout(wake, 60));
window.demos = { wake };
})();
