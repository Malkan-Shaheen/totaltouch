// Turns the PHP pages (which only use include) into static HTML in dist/ for Vercel.
const fs = require('fs');

const pages = ['index', 'aboutus', 'servicespage', 'contact-us'];
const render = (file) =>
  fs.readFileSync(file, 'utf8').replace(/<\?php\s+include\s+'([\w-]+\.php)'\s*;?\s*\?>/g, (_, f) => render(f));

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
for (const page of pages) {
  const html = render(`${page}.php`).replace(/href="([\w-]+)\.php"/g, 'href="$1.html"');
  if (/<\?|\.php\b/.test(html)) throw new Error(`${page}.php: PHP left over that a static page cannot run`);
  fs.writeFileSync(`dist/${page}.html`, html);
}
for (const asset of ['images', 'style.css', 'totaltouch.js']) fs.cpSync(asset, `dist/${asset}`, { recursive: true });
