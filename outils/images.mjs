// Recalcule les images du site avec le code de la silhouette. Demande Playwright, et le dossier servi à l'adresse donnée :
//   node outils/images.mjs http://127.0.0.1:8080/ <dossier de sortie>
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const [, , base, sortie = "."] = process.argv;
const nav = await chromium.launch({ args: ["--use-angle=d3d11"] }), page = await (await nav.newContext({ bypassCSP: true })).newPage();
await page.goto(base + "robots.txt");
const images = await page.evaluate(async (base) => {
  const { sculpter, mobilier, Figure } = await import(base + "corps.js"), { SEANCE, SALLE } = await import(base + "outils/scenes.js");
  const epaule = [{ c: [-.185, 1.41, -.008], r: [.085, .085, .085] }], vues = [["corps", 880, 1200, .8, { angle: -32, zones: epaule }], ...SEANCE.map((s, i) => [`seance-${i + 1}`, [570, 570, 760, 380][i], 684, .82, s]), ["salle", 1760, 992, .8, SALLE]];
  const toile = document.createElement("canvas"); toile.width = 2200; toile.height = 1500; const figure = new Figure(toile, sculpter(.0062)), rendu = [];
  for (const [nom, l, h, q, vue] of vues) {
    figure.peindre({ ...vue, l, h, decor: vue.blocs && figure.charger(mobilier(vue.blocs)) });
    const c = document.createElement("canvas"); c.width = l; c.height = h; c.getContext("2d").drawImage(toile, 0, 1500 - h, l, h, 0, 0, l, h); rendu.push([nom, c.toDataURL("image/webp", q)]);
  } return rendu;
}, base);
for (const [nom, donnees] of images) { const o = Buffer.from(donnees.split(",")[1], "base64"); writeFileSync(`${sortie}/${nom}.webp`, o); console.log(nom, Math.round(o.length / 1024), "Ko"); }
await nav.close();
