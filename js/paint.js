/* Car colour. Every picture of the car was rendered twice, in black and in white paint.
   The difference between the two is the share of the paint, so black + difference x colour gives the car in any colour. */
(() => {
const BLUE = '#1c4fb4', root = document.documentElement, subs = [], cache = {};
const SET = [[BLUE, 'Blue'], ['#58a8ee', 'Sky blue'], ['#10b8b0', 'Turquoise'], ['#1d9a48', 'Green'], ['#ffc90e', 'Yellow'], ['#ff7410', 'Orange'], ['#d80f1c', 'Red'], ['#f4549f', 'Pink'], ['#7b34d8', 'Violet'], ['#ffffff', 'White'], ['#8f99a8', 'Silver'], ['#0b0d12', 'Black']];
let hex = BLUE; try { const s = localStorage.getItem('paint'); if (/^#[0-9a-f]{6}$/i.test(s)) hex = s } catch {}
const rgb = () => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const load = f => cache[f] ||= new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => { delete cache[f]; no(new Error(f)) }; i.src = 'pics/' + f + '.webp' });
/* full pictures, without transparent parts: done by the canvas itself, fast enough for every frame */
const mix = (c, k, d, x = 0, y = 0) => { const g = c.getContext('2d'), w = k.naturalWidth, h = k.naturalHeight; g.globalCompositeOperation = 'source-over'; g.drawImage(d, x, y); g.globalCompositeOperation = 'multiply'; g.fillStyle = hex; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'lighter'; g.drawImage(k, x, y); return c };
/* sheets with the car from above, cut out: pixel by pixel, only when the colour changes */
const sheet = async (name, size) => { const [k, d] = await Promise.all([load(name + '-k'), load(name + '-d')]), [c, b] = [k, d].map(i => { const e = document.createElement('canvas'); e.width = e.height = size; e.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0, size, size); return e });
  const g = c.getContext('2d'), o = g.getImageData(0, 0, size, size), p = o.data, q = b.getContext('2d').getImageData(0, 0, size, size).data, [R, G, B] = rgb();
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { p[i] += q[i] * R; p[i + 1] += q[i + 1] * G; p[i + 2] += q[i + 2] * B } g.putImageData(o, 0, 0); return c };
const url = c => new Promise(ok => c.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', .9));

/* ---------- the buttons: the same row in the display and in the last scene ---------- */
const rows = [...document.querySelectorAll('[data-paints]')];
rows.forEach(r => r.insertAdjacentHTML('beforeend', SET.map(([c, n]) => `<button type="button" class="sw" data-c="${c}" aria-label="${n}" style="--c:${c}"></button>`).join('') + '<label class="sw any"><input type="color" aria-label="Own colour"></label>'));
const press = () => rows.forEach(r => { let hit = false; r.querySelectorAll('button').forEach(b => { const on = b.dataset.c === hex; hit ||= on; b.setAttribute('aria-pressed', on) }); const a = r.querySelector('.any'); a.classList.toggle('on', !hit); a.style.setProperty('--c', hit ? '#fff' : hex); a.firstChild.value = hex });
const set = (v, done = true) => { hex = v.toLowerCase(); press(); subs.forEach(f => f(done)); if (done) try { localStorage.setItem('paint', hex) } catch {} };
rows.forEach(r => { r.onclick = e => { const b = e.target.closest('button'); if (b) set(b.dataset.c) }; const i = r.querySelector('input'); i.oninput = () => set(i.value, false); i.onchange = () => set(i.value) }); press();
window.paint = { on: f => subs.push(f), plain: () => hex === BLUE, load, mix, sheet, url };

/* ---------- last scene: only the part with the car is exchanged ---------- */
const scene = document.querySelector('.dawn'), cv = scene.querySelector('canvas'), tall = matchMedia('(max-aspect-ratio: 1/1)'); let near = false, job = 0;
const draw = async () => { if (!near) return; const my = ++job; if (paint.plain()) { cv.hidden = true; return }
  const t = tall.matches, f = (root.dataset.theme === 'dark' ? 'dawn' : 'morning') + (t ? '-tall' : ''); try { const [k, d] = await Promise.all([load(f + '-k'), load(f + '-d')]); if (my !== job) return; const [w, h] = t ? [1080, 1770] : [2400, 1350]; if (cv.width !== w || cv.dataset.f !== f) { cv.width = w; cv.height = h; cv.dataset.f = f } mix(cv, k, d, w - k.naturalWidth, h - k.naturalHeight); cv.hidden = false } catch { cv.hidden = true } };
subs.push(draw); addEventListener('theme', draw); tall.addEventListener('change', draw);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { near = true; o.disconnect(); draw() } }, { rootMargin: '900px' }).observe(scene);
})();
