// Génère les PNG de l'app (dossier app/) à partir de app/favicon.svg,
// copie de l'icône Figma (fichier WATCHLIST, Frame 13). Rendu par Chromium pour garder le grain.
// Usage : node make-icons.cjs   (nécessite le paquet playwright)
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const dir = join(__dirname, 'app');
const svg = readFileSync(join(dir, 'favicon.svg'), 'utf8');
// Android « maskable » : W réduit à 80 % pour rester dans la zone sûre des icônes rondes
const maskable = svg.replace('<g>', '<g transform="translate(132.69 133.5) scale(0.8) translate(-132.69 -133.5)">');

const jobs = [
  ['icon-180.png', 180, svg],          // iPhone (écran d'accueil)
  ['icon-192.png', 192, svg],          // Android + notifications
  ['icon-512.png', 512, svg],          // Android (grande)
  ['icon-maskable-512.png', 512, maskable],
  ['favicon.png', 64, svg],            // onglet (navigateurs sans SVG)
  ['favicon-32.png', 32, svg],
];

(async () => {
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, src] of jobs) {
  const sized = src.replace(/width="268" height="268"/, `width="${size}" height="${size}"`);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${sized}</body></html>`);
  await page.locator('svg').screenshot({ path: join(dir, name), omitBackground: true });
  console.log(name);
}
await browser.close();
})();
