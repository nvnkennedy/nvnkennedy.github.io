/* Pages, language, theme, and the scenes below the display */
(() => {
const $ = i => document.getElementById(i), all = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement;
const save = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* ---------- language: text is in the page twice, names for screen readers and pictures are here ---------- */
const DE = { 'Main': 'Hauptmenü', 'Switch between light and dark': 'Zwischen hell und dunkel wechseln', 'Interactive infotainment display': 'Interaktives Infotainment-Display', 'Map of a drawn city, the car follows its route': 'Karte einer gezeichneten Stadt, das Auto folgt der Route', 'Closer': 'Näher', 'Farther': 'Weiter weg', 'Position': 'Position im Titel', 'Previous': 'Zurück', 'Next': 'Weiter', 'Play': 'Abspielen', 'Volume': 'Lautstärke', 'Driving mode': 'Fahrmodus', 'Ambient light': 'Ambientelicht', 'Blue': 'Blau', 'Violet': 'Violett', 'Pink': 'Pink', 'Amber': 'Bernstein', 'Cyan': 'Türkis', 'Car colour': 'Wagenfarbe', 'Close': 'Schließen', 'Temperature left': 'Temperatur links', 'Temperature right': 'Temperatur rechts', 'Cooler': 'Kühler', 'Warmer': 'Wärmer', 'Pause the animation': 'Animation anhalten', 'SUV, own design': 'SUV, eigener Entwurf', 'Sky blue': 'Himmelblau', 'Turquoise': 'Türkis', 'Green': 'Grün', 'Yellow': 'Gelb', 'Orange': 'Orange', 'Red': 'Rot', 'White': 'Weiß', 'Silver': 'Silber', 'Black': 'Schwarz', 'Own colour': 'Eigene Farbe', 'Sound': 'Ton', 'Open the music player': 'Musik öffnen', 'Naveen Daniel Kennedy, start page': 'Naveen Daniel Kennedy, Startseite', 'Previous station': 'Voriger Sender', 'Next station': 'Nächster Sender', 'Frequency': 'Frequenz', 'Previous project': 'Voriges Projekt', 'Next project': 'Nächstes Projekt', 'Sections': 'Bereiche' };
const names = l => all('[aria-label],img[alt]').forEach(e => { const a = e.tagName === 'IMG' ? 'alt' : 'aria-label'; const en = e.dataset.en ?? (e.dataset.en = e.getAttribute(a)), de = e.dataset.de || DE[en]; if (de) e.setAttribute(a, l === 'de' ? de : en) });
const title = () => { const h = cur && cur !== 'home' && document.querySelector(`[data-view="${cur}"] h1 [lang="${root.lang}"]`); document.title = h ? h.textContent.replace(/\u00ad/g, '') + ', Naveen Daniel Kennedy' : 'Naveen Daniel Kennedy' };
const setLang = l => { root.lang = l; all('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l)); names(l); title(); dispatchEvent(new Event('lang')) };
all('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); save('lang', b.dataset.l) });
$('theme').onclick = () => { const n = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = n; save('theme', n); dispatchEvent(new Event('theme')) };

/* ---------- pages: one is shown, chosen by the address (#work, #platform ...) ---------- */
const views = all('[data-view]'), secs = all('[data-view=home]>section[id]'), pos = {}; let cur = '', link = false, from = null; history.scrollRestoration = 'manual';
const viewOf = () => { const h = location.hash.slice(1).replace('ci-framework', 'platform'); return views.some(x => x.dataset.view === h) ? h : 'home' };
const mark = n => all('.bar nav a,.dock a').forEach(a => a.hash === '#' + n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
const spy = () => { if (cur !== 'home') return; const end = innerHeight + scrollY > root.scrollHeight - 4; mark(end ? 'contact' : (secs.filter(x => x.getBoundingClientRect().top < innerHeight * .4).pop() || secs[0]).id) };
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { pos[cur] = scrollY; from = a.querySelector('img'); link = true; setTimeout(() => { link = false; spy() }, 400) } });
const swap = v => { const was = cur, s = secs.find(x => '#' + x.id === location.hash); cur = v;
  views.forEach(x => x.hidden = x.dataset.view !== v); root.dataset.page = v === 'home' || v === 'tools' ? v : 'project';
  if (v === 'home' && s && (link || !was)) s.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: link ? 0 : pos[v] || 0, behavior: 'instant' });
  v === 'home' ? spy() : mark(views.find(x => x.dataset.view === v).dataset.nav); title(); up() };
const show = () => { const v = viewOf(), s = secs.find(x => '#' + x.id === location.hash);
  if (v === cur) { if (s) s.scrollIntoView({ behavior: link && !calm ? 'smooth' : 'instant' }); return }
  const pic = from; from = null; if (!cur || !document.startViewTransition || calm) return swap(v);
  if (pic) pic.style.viewTransitionName = 'shot'; let big;
  const tr = document.startViewTransition(() => { if (pic) pic.style.viewTransitionName = ''; swap(v); big = pic && document.querySelector(`[data-view="${v}"] .ph>img`); if (big) big.style.viewTransitionName = 'shot' });
  tr.ready.catch(() => {}); tr.finished.finally(() => { if (big) big.style.viewTransitionName = '' }) };
const bar = all('.bar')[0], up = () => bar.classList.toggle('up', scrollY < 12), menu = on => { bar.classList.toggle('open', on); all('#menu,#menu2').forEach(b => b.setAttribute('aria-expanded', on)); root.style.overflow = on ? 'hidden' : '' };
addEventListener('hashchange', () => { menu(false); show() }); show();
document.fonts.ready.then(() => { if (cur === 'home' && location.hash.length > 1 && !pos.home) (cur = '', show()) });
all('#menu,#menu2').forEach(b => b.onclick = () => menu(!bar.classList.contains('open'))); all('.bar a,.dock a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); all('#menu,#menu2').find(b => b.offsetWidth)?.focus() } });
matchMedia('(min-width:1001px)').addEventListener('change', () => menu(false));

/* ---------- projects: the monitor shows the test of the project being read ---------- */
const bench = all('.bench')[0], mon = bench.querySelector('.mon'), scr = mon.querySelector('.scr'), pjs = all('.pj'), wide = matchMedia('(min-width:1001px)'), demo = pjs.map(p => p.querySelector('.demo')); let onP = -1;
const place = () => { demo.forEach((d, i) => (wide.matches ? scr : pjs[i].querySelector('.slot')).append(d)); window.demos?.wake() };
const project = () => { let b = 0, m = 1e9; pjs.forEach((p, i) => { const r = p.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - innerHeight * .52); if (q < m) { m = q; b = i } }); if (b === onP) return; onP = b; pjs.forEach((p, i) => p.classList.toggle('on', i === b)); demo.forEach((d, i) => d.classList.toggle('on', i === b)); mon.style.setProperty('--g', pjs[b].style.getPropertyValue('--g')); window.demos?.wake() };
place(); wide.addEventListener('change', place);
const reel = bench.querySelector('.reel'), turn = bench.querySelector('.turn'), dots = all('i', turn); let at = -1;
const page = () => { const k = Math.round(reel.scrollLeft / (reel.clientWidth || 1)); if (k === at) return; at = k; dots.forEach((d, i) => d.classList.toggle('on', i === k)); all('button', turn).forEach(b => b.disabled = +b.dataset.d < 0 ? k <= 0 : k >= pjs.length - 1) };
all('button', turn).forEach(b => b.onclick = () => reel.scrollTo({ left: clamp(at + +b.dataset.d, 0, pjs.length - 1) * (reel.clientWidth + 20), behavior: calm ? 'instant' : 'smooth' })); reel.addEventListener('scroll', page, { passive: true }); page();
const more = document.querySelector('.all-pj'); if (more) more.onclick = () => { more.previousElementSibling.classList.add('open'); more.setAttribute('aria-expanded', 'true'); more.previousElementSibling.querySelector('li:nth-child(3) a').focus({ preventScroll: true }) };

/* ---------- skills: each group has its place in the car ---------- */
const xray = all('.xray')[0], xcam = xray.querySelector('.xcam'), hgs = all('.hg'), pts = all('.pt'), tabs = matchMedia('(max-width:760px)');
const part = (k, near) => { hgs.forEach((g, i) => { g.classList.toggle('on', i === k); g.querySelector('button').setAttribute('aria-expanded', !tabs.matches || i === k) }); pts.forEach((b, i) => b.classList.toggle('on', i === k)); xray.classList.toggle('near', near && k >= 0);
  if (k >= 0) { xcam.style.setProperty('--x', pts[k].style.left); xcam.style.setProperty('--y', pts[k].style.top) } };
const pick0 = () => part(tabs.matches ? 0 : -1, false); pick0(); tabs.addEventListener('change', pick0);
hgs.forEach((g, i) => { g.querySelector('button').onclick = () => part(i, true); g.onpointerenter = e => e.pointerType === 'mouse' && !tabs.matches && part(i, true); g.onpointerleave = e => e.pointerType === 'mouse' && !tabs.matches && part(-1) });
pts.forEach((b, i) => { b.onclick = () => part(i, true); b.onpointerenter = e => e.pointerType === 'mouse' && !tabs.matches && !xray.matches('.near') && part(i, false) });

/* ---------- open source: three windows, one in front ---------- */
const win = all('.win'), pick = all('.picks button'), pane = all('.tpane'), full = $('full');
const zoom = b => { const i = all('img', b).find(x => x.offsetWidth); full.querySelector('img').src = i.src; full.querySelector('img').alt = i.alt; full.showModal() };
const front = k => { win.forEach((w, i) => { const d = (i - k + 4) % 3 - 1; w.dataset.p = d }); pick.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1 }); pane.forEach((p, i) => p.hidden = i !== k) };
win.forEach((w, i) => w.onclick = () => w.dataset.p === '0' ? zoom(w) : front(i)); pick.forEach((b, i) => { b.onclick = () => front(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { front((i + d) % 3); pick[(i + d) % 3].focus() } } }); front(0);
{ let x0 = null; const f = all('.flow')[0]; f.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); f.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 44) { const k = win.findIndex(w => w.dataset.p === '0'); front((k + (d < 0 ? 1 : 2)) % 3) } }) }
all('.zoom').forEach(b => b.onclick = () => zoom(b)); full.onclick = () => full.close();

/* ---------- career: a road through all stations, the car follows the page ---------- */
const route = all('.route')[0], rsvg = route.querySelector('svg'), car = route.querySelector('.car'), stops = all('.stop', route), signs = all('.sign', route); let tab = [], len = 0, s0 = 60, sNow = 0, sTo = 0, rides = [], frame = -1, rw = 0;
const road = () => { const r = route.getBoundingClientRect(); if (!r.width) return; const wideR = innerWidth > 900, W = parseFloat(getComputedStyle(route).getPropertyValue('--w')) || 96, lane = stops[0].children[0].getBoundingClientRect(), mid = wideR ? r.width / 2 : (lane.left - r.left) / 2 - 6, amp = wideR ? Math.min(120, r.width * .075) : 13;
  const P = [[mid, -70]]; stops.forEach((s, i) => { const y = s.getBoundingClientRect().top - r.top; P.push([mid + (i % 2 ? amp : -amp), y + (wideR ? 42 : 16 + parseFloat(getComputedStyle(s).paddingTop)), s]) }); P.push([mid + (stops.length % 2 ? amp : -amp) * .4, r.height - 20]);
  let d = `M${P[0][0]} ${P[0][1]}`; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [x, y] = P[i], k = (y - b) * .5; d += `C${a} ${b + k} ${x} ${y - k} ${x} ${y}` }
  const pools = [], posts = []; rsvg.innerHTML = ['k', 'a', 'e', 'a2', 'd'].map(c => `<path class="rd ${c}" d="${d}"/>`).join('') + `<g></g><path class="rd rg" d="${d}"/><path class="rd r" d="${d}"/>`;
  const path = rsvg.querySelector('.r'); len = path.getTotalLength(); tab = []; for (let s = 0; s <= len; s += 6) { const p = path.getPointAtLength(s); tab.push([p.x, p.y]) } s0 = tab.findIndex(t => t[1] >= P[1][1]) * 6; /* the car starts at the job of today */
  signs.forEach(e => { const i = +e.dataset.at, p = P[i + 1], q = wideR ? p[0] + (i % 2 ? -1 : 1) * 126 : Math.max(p[0], e.offsetWidth / 2 + 4 - r.left); e.style.left = q + 'px'; e.style.top = p[1] - (wideR ? 44 : 46) + 'px' });
  /* trees stand where there is no text and no sign */
  const taken = [...stops.map(s => s.children[0]), ...signs].map(e => { const b = e.getBoundingClientRect(), z = (e.lastElementChild || e).getBoundingClientRect().bottom + (e.matches('.sign') ? 50 : 0); return [b.left - r.left - 50, b.right - r.left + 50, b.top - r.top - 10, z - r.top + 84] });
  const tree = (s, side, off) => { for (const m of [0, 45, -45, 85]) { const a = tab[clamp(Math.round((s + m) / 6), 0, tab.length - 2)], x = a[0] + side * (off + 26), y = a[1] + 60; if (!taken.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3])) return [x, y] } };
  all('.tree', route).forEach(e => e.remove()); const off = wideR ? 66 : 44; for (let s = 150, i = 0; s < len - 60; s += wideR ? 170 : 210, i++) { const a = tab[Math.min(tab.length - 2, Math.round(s / 6))], side = i % 2 ? 1 : -1; { const lx = a[0] - side * (off - 8), ly = a[1] - 30; pools.push(`<ellipse class="pool" cx="${a[0] - side * off * .45}" cy="${a[1] + 20}" rx="${off * 1.9}" ry="${off * 1.25}"/>`); if (wideR) posts.push(`<path class="post" d="M${lx} ${ly + 58}V${ly}h${side * 20}"/><circle class="bulb" cx="${lx + side * 20}" cy="${ly + 3}" r="4.5"/>`) } const at = wideR && tree(s, side, off); if (at) { const e = document.createElement('i'); e.className = 'tree'; e.style.cssText = `left:${at[0]}px;top:${at[1]}px;background-position:${i * 3 % 4 * 33.333}% ${i % 2 * 100}%`; route.insertBefore(e, car) } }
  rsvg.querySelector('g').innerHTML = '<defs><radialGradient id="lamp"><stop stop-color="#ffb45c" stop-opacity=".5"/><stop offset=".45" stop-color="#ffa24a" stop-opacity=".17"/><stop offset="1" stop-color="#ff8f3a" stop-opacity="0"/></radialGradient></defs>' + pools.join('') + posts.join('') + stops.map((s, i) => `<circle cx="${P[i + 1][0]}" cy="${P[i + 1][1]}" r="${wideR ? 11 : 8}" fill="#fff" stroke="var(--route)" stroke-width="5"/>`).join('');
  aim(); sNow = sTo; put() };
const aim = () => { if (!tab.length) return; const y = innerHeight * .5 - route.getBoundingClientRect().top; let a = 0, b = tab.length - 1; while (a < b) { const m = a + b >> 1; tab[m][1] < y ? a = m + 1 : b = m } sTo = clamp(a * 6, s0, len - 40) };
const put = () => { const i = clamp(Math.round(sNow / 6), 1, tab.length - 5), p = tab[i], q = tab[Math.min(tab.length - 1, i + 4)], o = tab[Math.max(0, i - 3)], a = Math.atan2(q[0] - o[0], -(q[1] - o[1])), f = ((Math.round(a * 18 / Math.PI) % 36) + 36) % 36; car.style.transform = `translate(${p[0]}px,${p[1]}px)`; if (f !== frame) { frame = f; car.style.backgroundPosition = `${f % 6 * 20}% ${Math.floor(f / 6) * 20}%` }
  for (const e of all('.r,.rg', rsvg)) { e.style.strokeDasharray = len; e.style.strokeDashoffset = -sNow } };
let near = false; new ResizeObserver(() => near && road()).observe(route);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { near = true; o.disconnect(); road() } }, { rootMargin: '1500px' }).observe(route);

/* ---------- the car on the road moves only while it can be seen ---------- */
let raf = 0, rSeen = false; new IntersectionObserver(e => { rSeen = e[0].isIntersecting; run() }).observe(route);
const loop = () => { raf = 0; let on = false; if (rSeen && tab.length) { const d = sTo - sNow; if (Math.abs(d) > .4) { sNow += calm ? d : d * .11; put(); on = true } } if (on) run() };
const run = () => { if (!raf) raf = requestAnimationFrame(loop) };
addEventListener('scroll', () => { up(); spy(); if (cur === 'home') { project(); if (rSeen) aim() } if (viewOf() === cur) pos[cur] = scrollY; if (rSeen) run() }, { passive: true }); addEventListener('resize', project); up(); project();

/* ---------- copy ---------- */
all('[data-copy]').forEach(b => { const o = b.querySelector('.done') || b, was = o.innerHTML; b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(b.dataset.copy) } catch { const x = document.createElement('textarea'); x.value = b.dataset.copy; x.style.cssText = 'position:fixed;opacity:0'; document.body.append(x); x.select(); ok = document.execCommand('copy'); x.remove(); b.focus() }
  o.innerHTML = ok ? '<span lang="en">Copied</span><span lang="de">Kopiert</span>' : '<span lang="en">Please copy it by hand</span><span lang="de">Bitte von Hand kopieren</span>'; setTimeout(() => o.innerHTML = was, 2200) } });
/* the car on the road wears the chosen colour too */
let coat = ''; const dress = async done => { if (!done) return; const old = coat; try { coat = paint.plain() ? '' : await paint.url(await paint.sheet('cars', 1536)) } catch { coat = '' } car.style.backgroundImage = coat && `url(${coat})`; if (old) URL.revokeObjectURL(old) };
paint.on(dress); if (!paint.plain()) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); dress(true) } }, { rootMargin: '900px' }).observe(route);

setLang(root.lang);
})();
