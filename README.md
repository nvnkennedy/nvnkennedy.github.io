# nvnkennedy.github.io

Personal website of Naveen Daniel Kennedy, test automation lead and architect for car infotainment in Berlin.

Live at https://nvnkennedy.github.io

Plain HTML, CSS and JavaScript, no build step. GitHub Pages serves the `main` branch as it is.

- `index.html`: all text, in English and German side by side (`<span lang="en">`, `<span lang="de">`)
- `css/site.css`: the page itself. `css/cockpit.css`: the car display at the top. `css/demos.css`: the project demos
- `js/site.js`: pages, language, theme, skills and road. `js/cockpit.js` and `js/music.js`: the car display. `js/demos.js`: the project demos
- `pics/`, `fonts/`, `cv/`: pictures, font and CV files. `pics/cv-en.webp` and `pics/cv-de.webp` show page 1 of the CVs, so renew them when a CV changes
- `pics/logo.svg` (start-up screen), `pics/logo-s.svg` (top bar) and `pics/icon.svg`/`icon.png` (browser tab, phone home screen): the panda badge, drawn for this site
- `js/paint.js`: the car colour. Each car picture exists twice, `-k` in black paint and `-d` with the share of the paint, and the page mixes them into any colour
- `pics/xray*.webp` (skills), `pics/dawn*.webp` and `pics/morning*.webp` (contact, dark and light) and `pics/car-*.webp` were rendered in Blender from the same 3D car. The `-tall` versions are for phones

To try changes, run `python -m http.server` in this folder and open http://localhost:8000

Third-party parts: Archivo font (SIL Open Font License, see `fonts/Archivo-OFL.txt`) and Lucide icons (ISC License).
