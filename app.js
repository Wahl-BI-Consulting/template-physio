import { Figure, mobilier } from "./corps.js";
import { MOUVEMENTS } from "./poses.js";
import { installer, agenda as fichierAgenda } from "./feuille.js";

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], NB = "\u00a0";
const calme = matchMedia("(prefers-reduced-motion: reduce)"), borne = (v, a, b) => Math.min(b, Math.max(a, v));
const texte = (s) => s.replace(/'/g, "’").replace(/ ([:;?!»])/g, NB + "$1").replace(/« /g, "«" + NB).replace(/(\d) (h|min|minutes|séances|jours)\b/g, `$1${NB}$2`);
const el = (n, a = {}, ...e) => { const x = document.createElement(n); for (const [k, v] of Object.entries(a)) k === "texte" ? x.textContent = v : x.setAttribute(k, v); x.append(...e); return x; };

/* ---------- Ce que dit chaque zone ---------- */
// c, r : centre et demi-axes du marquage sur le corps au repos, côté gauche ; vue : angle qui montre le mieux le côté droit ; ecran : bord et hauteur de l'étiquette
const ZONES = {
  nuque: { nom: "Nuque", de: "la nuque", marques: [[[0, 1.487, -.03], [.075, .07, .09]]], vue: 146, ecran: ["d", 13],
    motifs: "Raideur au réveil, tension après des heures d'écran, douleur qui descend vers l'omoplate, suites d'un coup du lapin.",
    seance: "La rotation et l'inclinaison de la tête sont mesurées, puis la force des bras. Le soin commence par des mobilisations lentes, couché sur le dos.",
    geste: ["Tourner la tête", "Assis, vous tournez la tête d'un côté, puis de l'autre. L'angle atteint se note à droite et à gauche, avec l'endroit où la douleur commence.", "Personne assise qui tourne lentement la tête d'un côté puis de l'autre"],
    medecin: ["Fièvre et nuque raide, ou mal de tête brutal : appeler le 144", "Vertige avec trouble de la parole ou de la vue : appeler le 144", "Perte de force ou fourmillements dans un bras", "Douleur apparue après une chute ou un choc"] },
  epaule: { nom: "Épaule", de: "l'épaule", paire: "f", marques: [[[.185, 1.41, -.008], [.085, .085, .085]]], vue: -32, ecran: ["g", 21],
    motifs: "Douleur en levant le bras ou la nuit sur le côté, tendon irrité, épaule qui se raidit, suites d'une opération.",
    seance: "Le bras est levé de face, de côté et dans le dos pour repérer l'angle qui fait mal. La force se teste ensuite contre la main du physiothérapeute.",
    geste: ["Lever les bras", "Debout, vous levez les deux bras devant vous. Le physiothérapeute note la hauteur où la douleur commence et l'écart entre les deux côtés.", "Personne debout qui lève les deux bras devant elle"],
    medecin: ["Douleur avec oppression dans la poitrine ou souffle court : appeler le 144", "Épaule déformée, ou bras impossible à lever après une chute", "Articulation rouge et chaude, avec de la fièvre"] },
  coude: { nom: "Coude et poignet", de: "le coude ou le poignet", paire: "m", marques: [[[.246, 1.122, -.012], [.06, .062, .062]], [[.29, .862, .022], [.045, .045, .045]]], vue: -40, ecran: ["g", 42],
    motifs: "Coude douloureux en portant un sac, poignet irrité par la souris, pouce sensible en tournant une clé, suites d'une fracture ou d'un plâtre.",
    seance: "La force de préhension et la rotation de l'avant-bras sont comparées des deux côtés. Les gestes du travail sont refaits sur place pour trouver celui qui irrite.",
    geste: ["Plier le poignet", "Assis, l'avant-bras à l'horizontale, vous levez puis baissez la main. L'amplitude se compare d'un poignet à l'autre.", "Personne assise, avant-bras à l'horizontale, qui monte et descend la main"],
    medecin: ["Déformation ou forte enflure après une chute", "Main froide, pâle ou insensible", "Articulation rouge et chaude, avec de la fièvre"] },
  dos: { nom: "Dos", de: "le dos", marques: [[[0, 1.16, -.1], [.115, .23, .09]]], vue: 156, ecran: ["d", 33],
    motifs: "Bas du dos bloqué après un effort, raideur du matin, douleur qui descend dans une jambe, fatigue en position assise.",
    seance: "Le dos se penche dans chaque direction, puis les réflexes et la force des jambes sont vérifiés. Les gestes qui soulagent sont retenus pour la suite.",
    geste: ["Ramener un genou", "Couché sur le dos, vous ramenez un genou vers la poitrine. Le physiothérapeute regarde comment le bassin et le bas du dos suivent.", "Personne couchée sur le dos qui ramène un genou vers la poitrine"],
    medecin: ["Difficulté à uriner ou perte de sensation entre les jambes : aux urgences, tout de suite", "Jambe qui perd soudain sa force", "Fièvre ou perte de poids inexpliquée", "Douleur vive après une chute ou un accident"] },
  hanche: { nom: "Hanche", de: "la hanche", paire: "f", marques: [[[.135, .925, 0], [.075, .1, .115]]], vue: -46, ecran: ["d", 51],
    motifs: "Douleur à l'aine en se levant, gêne sur le côté en marchant, raideur pour lacer une chaussure, suites d'une prothèse.",
    seance: "La marche est observée sur quelques mètres. La hanche est ensuite mobilisée couché, puis la force des fessiers se teste de chaque côté.",
    geste: ["Écarter la jambe", "Debout, une main sur un dossier, vous écartez la jambe sur le côté. Le physiothérapeute regarde si le bassin reste droit.", "Personne debout, une main sur une chaise, qui écarte une jambe sur le côté"],
    medecin: ["Appui impossible après une chute", "Jambe raccourcie ou tournée vers l'extérieur après une chute : appeler le 144", "Douleur vive avec de la fièvre"] },
  genou: { nom: "Genou", de: "le genou", paire: "m", marques: [[[.098, .505, .01], [.072, .085, .085]]], vue: -28, ecran: ["g", 68],
    motifs: "Douleur dans les escaliers, genou qui gonfle après la marche, entorse, suites d'une opération du ménisque ou d'un ligament.",
    seance: "Le genou est plié et tendu, puis sa stabilité se teste. Une flexion lente devant le miroir montre comment la charge se répartit.",
    geste: ["Tendre la jambe", "Assis, vous tendez la jambe devant vous. Le physiothérapeute note l'angle atteint et compare avec l'autre genou.", "Personne assise qui tend une jambe devant elle"],
    medecin: ["Mollet gonflé, chaud et douloureux : consulter le jour même", "Gonflement rapide après un choc ou une torsion", "Genou bloqué, ou appui impossible"] },
  cheville: { nom: "Cheville", de: "la cheville", paire: "f", marques: [[[.106, .088, -.006], [.056, .07, .06]]], vue: -52, ecran: ["d", 86],
    motifs: "Entorse récente ou qui se répète, tendon d'Achille douloureux, raideur après un plâtre, talon sensible aux premiers pas du matin.",
    seance: "L'équilibre sur une jambe est chronométré des deux côtés. La cheville est mobilisée à la main, puis le tendon travaille en charge légère.",
    geste: ["Monter sur la pointe des pieds", "Debout, les mains sur un dossier, vous montez sur la pointe des pieds, puis redescendez. Le physiothérapeute regarde l'appui et la hauteur atteinte.", "Personne debout, les mains sur un dossier, qui monte sur la pointe des pieds"],
    medecin: ["Quatre pas impossibles après une entorse", "Pied déformé, froid ou insensible", "Mollet gonflé et douloureux : consulter le jour même"] },
};
const TORSE = "Une douleur dans la poitrine ou le ventre se montre à un médecin. Oppression ou souffle court : appeler le 144.";
const etat = { zone: "epaule", cote: "d", angle: -32, vise: null };
const marques = (id, cote) => ZONES[id].marques.flatMap(([c, r]) => !ZONES[id].paire ? [{ c, r }] : (cote === "2" ? [1, -1] : [cote === "g" ? 1 : -1]).map((s) => ({ c: [c[0] * s, c[1], c[2]], r })));
const precis = () => { const z = ZONES[etat.zone], f = z.paire === "f"; return !z.paire ? z.de : etat.cote === "2" ? { epaule: "les deux épaules", coude: "les deux bras", hanche: "les deux hanches", genou: "les deux genoux", cheville: "les deux chevilles" }[etat.zone] : etat.zone === "coude" ? `le bras ${etat.cote === "g" ? "gauche" : "droit"}` : `${z.de} ${etat.cote === "g" ? "gauche" : f ? "droite" : "droit"}`; };
// D'un point touché sur la peau à la zone correspondante
function zoneEn([x, y, z]) {
  const a = Math.abs(x), bras = y > 1.3 ? .16 - .055 * borne((y - 1.28) / .14, 0, 1) : .166 + (1.3 - y) * .2;
  if (y > 1.44 && a < .1) return "nuque"; if (a > bras) return y > 1.26 ? "epaule" : "coude"; if (y > 1.4) return z < 0 ? "nuque" : "epaule";
  if (y > .98) return z < .0 ? "dos" : "torse"; return y > .74 ? "hanche" : y > .28 ? "genou" : "cheville";
}

/* ---------- Silhouette ---------- */
const plateau = $("#plateau"), toile = $("#silhouette"), geste = $("#geste"), curseur = $("#angle"), traits = $("#traits"), alerte = $("#alerte");
let figure = null, surface = null, attendu = false, tour = null, lecture = false, debut = 0, visible = true;
const taille = (c) => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); return [Math.round(r.width * d), Math.round(r.height * d)]; };
function peindre(c, vue) {
  const [l, h] = taille(c); if (!l || !h) return; if (surface.width < l || surface.height < h) { surface.width = Math.max(surface.width, l); surface.height = Math.max(surface.height, h); }
  figure.peindre({ ...vue, l, h }); if (c.width !== l) c.width = l; if (c.height !== h) c.height = h; const x = c.getContext("2d"); x.clearRect(0, 0, l, h); x.drawImage(surface, 0, surface.height - h, l, h, 0, 0, l, h);
}
const vueCorps = () => ({ angle: etat.angle, zones: marques(etat.zone, etat.cote), vise: etat.vise && etat.vise[0] !== etat.zone ? marques(...etat.vise)[0] : null });
function dessiner() {
  attendu = false; if (!figure) return; peindre(toile, vueCorps()); toile.classList.add("pret"); $("#attente").classList.add("passe"); tracer();
}
const redessiner = () => { if (!attendu) { attendu = true; requestAnimationFrame(dessiner); } };
function projeter(p, angle = etat.angle, w = plateau.clientWidth, h = plateau.clientHeight) { // même caméra que la figure, utilisable avant elle
  const a = angle * Math.PI / 180, x = p[0] * Math.cos(a) + p[2] * Math.sin(a), y = p[1] - .9, z = -p[0] * Math.sin(a) + p[2] * Math.cos(a), s = Math.sin(.088), c = Math.cos(.088), prof = 6.4 - (y * s + z * c), f = 6.4 / 1.98 * (figure || w === 400 && h === 960 ? h : Math.min(h, w * 1200 / 880)) / prof; return [w / 2 + x * f, h / 2 - (y * c - z * s) * f, f];
}
function tracer() {
  const w = plateau.clientWidth, boite = plateau.getBoundingClientRect(); let s = "";
  if (!figure) { // sans volume, la marque se pose sur l'image, découpée au bord de la peau
    s = `<mask id="peau" style="mask-type:alpha"><image href="${$("#attente").getAttribute("src")}" width="${w}" height="${plateau.clientHeight}"/></mask><g mask="url(#peau)">`;
    for (const m of marques(etat.zone, etat.cote)) { const [x, y, f] = projeter(m.c); s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(m.r[0] * f).toFixed(1)}" ry="${(m.r[1] * f).toFixed(1)}"/>`; } s += "</g>";
  }
  for (const b of $$("#zones button")) {
    const id = b.dataset.zone, z = ZONES[id], gauche = z.ecran[0] === "g", choisi = id === etat.zone, pts = (z.paire ? marques(id, choisi ? etat.cote : "2") : marques(id)).map((m) => projeter(m.c)).sort((p, q) => gauche ? p[0] - q[0] : q[0] - p[0]), p = pts[0], r = b.getBoundingClientRect(), x = gauche ? r.right - boite.left + 2 : r.left - boite.left - 2, y = r.top + r.height / 2 - boite.top;
    if (gauche ? p[0] < x + 6 : p[0] > x - 6) continue; const k = gauche ? Math.min(x + 22, p[0]) : Math.max(x - 22, p[0]);
    s += `<g class="${choisi ? "choisi" : ""}"><path d="M${x.toFixed(1)} ${y.toFixed(1)}H${k.toFixed(1)}L${p[0].toFixed(1)} ${p[1].toFixed(1)}"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${choisi ? 6 : 3.5}"/></g>`;
  } traits.setAttribute("viewBox", `0 0 ${w} ${plateau.clientHeight}`); traits.innerHTML = s;
}
const norme = (a) => ((a + 180) % 360 + 360) % 360 - 180, face = (a) => { const v = Math.abs(norme(a)); return v < 62 ? "De face" : v < 118 ? "De profil" : "De dos"; };
function poserAngle(a) { etat.angle = norme(a); curseur.value = Math.round(etat.angle); $("#angle-lu").textContent = face(etat.angle); curseur.setAttribute("aria-valuetext", face(etat.angle)); figure ? redessiner() : tracer(); }
function tournerVers(a) {
  if (!figure) { const dos = Math.abs(norme(a)) > 90, i = $("#attente"); a = dos ? 156 : -32; if (dos !== i.src.endsWith("dos.webp")) { i.src = dos ? "corps-dos.webp" : "corps.webp"; i.alt = dos ? "Silhouette debout, vue de dos" : "Silhouette debout, vue de trois quarts"; } }
  cancelAnimationFrame(tour); const de = etat.angle, d = norme(a - de), t0 = performance.now(); if (calme.matches || !figure || Math.abs(d) < 2) return poserAngle(a);
  const pas = (t) => { const k = borne((t - t0) / 750, 0, 1), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; poserAngle(de + d * e); if (k < 1) tour = requestAnimationFrame(pas); }; tour = requestAnimationFrame(pas);
}

/* ---------- Geste de l'examen ---------- */
let meuble = null;
function dessinerGeste(t) { if (!figure) return; const m = MOUVEMENTS[etat.zone]; if (meuble?.zone !== etat.zone) meuble = { zone: etat.zone, d: m.blocs && figure.charger(mobilier(m.blocs)) }; peindre(geste, { ...m, pose: m.pose(t), decor: meuble.d }); }
let prochaine = 0; const animer = () => { if (lecture && visible && !document.hidden && !prochaine) prochaine = requestAnimationFrame(image); }; // rien ne tourne hors écran
function image(t) { prochaine = 0; if (!lecture || !visible) return; dessinerGeste((t - debut) / 1000 / MOUVEMENTS[etat.zone].s % 1); animer(); }
function lire(oui) { const avant = lecture; lecture = oui; $("#lire").setAttribute("aria-pressed", oui); $("#lire").textContent = oui ? "Mettre en pause" : "Voir le mouvement"; if (oui && !avant) { debut = performance.now(); animer(); } }
$("#lire").addEventListener("click", () => lire(!lecture));
new IntersectionObserver(([e]) => { visible = e.isIntersecting; animer(); }).observe(geste); document.addEventListener("visibilitychange", animer);

/* ---------- Face et dos, sur la feuille à apporter ---------- */
let feuilleVue = false, feuilleVieille = true;
function peindreFeuille() {
  if (!feuilleVieille) return; feuilleVieille = false; const l = 400, h = 960, zones = marques(etat.zone, etat.cote);
  for (const [id, angle, image, repli] of [["#f-face", 0, "corps.webp", -32], ["#f-dos", 180, "corps-dos.webp", 156]]) {
    const x = $(id).getContext("2d"); x.clearRect(0, 0, l, h);
    if (figure) { if (surface.width < l) surface.width = l; if (surface.height < h) surface.height = h; figure.peindre({ angle, zones, sol: false, l, h }); x.drawImage(surface, 0, surface.height - h, l, h, 0, 0, l, h); continue; }
    const i = new Image(), w = h * 880 / 1200; i.onload = () => { x.drawImage(i, (l - w) / 2, 0, w, h); if (/^(nuque|dos)$/.test(etat.zone) !== (repli > 90)) return; x.fillStyle = "#F39A63C8"; x.globalCompositeOperation = "source-atop"; for (const m of zones) { const [a, b, f] = projeter(m.c, repli, l, h); x.beginPath(); x.ellipse(a, b, m.r[0] * f, m.r[1] * f, 0, 0, 7); x.fill(); } x.globalCompositeOperation = "source-over"; }; i.src = image;
  }
}
new IntersectionObserver(([e]) => { feuilleVue = e.isIntersecting; if (feuilleVue) peindreFeuille(); }, { rootMargin: "400px" }).observe($(".a4"));
addEventListener("beforeprint", peindreFeuille);

/* ---------- Choix d'une zone ---------- */
function choisir(id, cote, { descendre = false, angle } = {}) {
  const z = ZONES[id], change = id !== etat.zone; etat.zone = id; if (cote) etat.cote = cote; else if (change) etat.cote = "d"; etat.vise = null; alerte.textContent = "";
  for (const b of $$("#zones button")) b.setAttribute("aria-pressed", b.dataset.zone === id);
  $("#zone-nom").textContent = z.nom; $("#zone-motifs").textContent = texte(z.motifs); $("#zone-seance").textContent = texte(z.seance); $("#geste-nom").textContent = texte(`Geste de l'examen : ${z.geste[0].toLowerCase()}`); $("#geste-texte").textContent = texte(z.geste[1] + " Ce geste se fait au cabinet."); geste.setAttribute("aria-label", z.geste[2]);
  $("#zone-medecin").replaceChildren(...z.medecin.map((m) => el("li", { texte: texte(m) })));
  $("#cote").hidden = !z.paire; for (const r of $$("[name=cote]")) { r.checked = r.value === etat.cote; r.nextElementSibling.textContent = { d: z.paire === "m" ? "Droit" : "Droite", g: "Gauche", 2: "Les deux" }[r.value]; }
  $("#vers-rdv").textContent = texte(`Choisir une heure pour ${precis()}`); $("#motif").value = id; aideMotif(true); $("#recap").replaceChildren();
  majFeuille(true); if (change) lire(false); dessinerGeste(.42); tournerVers(angle ?? (z.paire && etat.cote === "g" ? -z.vue : z.paire && etat.cote === "2" ? z.vue / 3 : z.vue)); if (!figure) tracer();
  if (descendre && matchMedia("(max-width:760px)").matches) $("#zone").scrollIntoView({ behavior: calme.matches ? "auto" : "smooth", block: "start" });
}
for (const [id, z] of Object.entries(ZONES)) { const b = el("button", { type: "button", "data-zone": id, class: z.ecran[0], style: `--y:${z.ecran[1]}%`, "aria-pressed": id === etat.zone, texte: z.nom }); b.addEventListener("click", () => choisir(id, null, { descendre: true })); b.addEventListener("pointerenter", () => { if (id !== etat.zone) { etat.vise = [id, etat.angle > 0 ? "g" : "d"]; redessiner(); } }); b.addEventListener("pointerleave", () => { etat.vise = null; redessiner(); }); $("#zones").append(b); }
$("#cote").addEventListener("change", (e) => choisir(etat.zone, e.target.value));
curseur.addEventListener("input", () => { cancelAnimationFrame(tour); poserAngle(+curseur.value); });

/* Toucher, viser, faire tourner */
let prise = null, attenteVise = false;
const point = (e) => { const r = toile.getBoundingClientRect(), k = toile.width / r.width; return figure.peindre({ ...vueCorps(), l: toile.width, h: toile.height, viser: [Math.round((e.clientX - r.left) * k), Math.round((e.clientY - r.top) * k)] }); };
toile.addEventListener("pointerdown", (e) => { if (e.button || !figure) return; cancelAnimationFrame(tour); prise = { x: e.clientX, y: e.clientY, a: etat.angle, tourne: false }; if (e.pointerType === "mouse") toile.setPointerCapture(e.pointerId); });
toile.addEventListener("pointermove", (e) => {
  if (!figure) return;
  if (prise) { const d = e.clientX - prise.x; if (Math.abs(d) > 6) prise.tourne = true; if (prise.tourne) { toile.classList.add("tourne"); poserAngle(prise.a + d * .55); } return; }
  if (e.pointerType !== "mouse" || attenteVise) return; attenteVise = true; requestAnimationFrame(() => { attenteVise = false; if (prise) return; const p = point(e), id = p && zoneEn(p); toile.classList.toggle("vise", !!id); const v = id && id !== "torse" ? [id, p[0] > 0 ? "g" : "d"] : null; if (String(v) !== String(etat.vise)) { etat.vise = v; redessiner(); } });
});
addEventListener("pointerup", (e) => { const p0 = prise; prise = null; toile.classList.remove("tourne"); if (!p0 || p0.tourne || e.target !== toile) return; const p = point(e); redessiner(); if (!p) return; const id = zoneEn(p); if (id === "torse") alerte.textContent = texte(TORSE); else choisir(id, ZONES[id].paire ? (p[0] > 0 ? "g" : "d") : null, { descendre: true, angle: etat.angle }); });
addEventListener("pointercancel", () => { prise = null; toile.classList.remove("tourne"); });
toile.addEventListener("pointerleave", () => { if (etat.vise) { etat.vise = null; redessiner(); } });

function naitre(maille) { try { surface = document.createElement("canvas"); surface.width = 4; surface.height = 4; figure = new Figure(surface, maille); } catch { return sansVolume(); } surface.addEventListener("webglcontextlost", () => { figure = null; toile.classList.remove("pret"); $("#attente").classList.remove("passe"); }); dessiner(); dessinerGeste(.42); poserAngle(etat.angle); majFeuille(true); }
function sansVolume() { document.documentElement.classList.add("sans-volume"); geste.hidden = $("#lire").hidden = $(".tourner").hidden = true; }
{ const finesse = innerWidth < 760 ? .0082 : .0068; let fait = false; const local = () => { if (!fait) { fait = true; import("./corps.js").then((m) => naitre(m.sculpter(finesse))); } };
  if (!document.createElement("canvas").getContext("webgl2")) sansVolume(); else try { const w = new Worker("corps.js", { type: "module" }); w.onmessage = ({ data }) => { fait = true; w.terminate(); naitre(data); }; w.onerror = local; w.postMessage(finesse); } catch { local(); } }
new ResizeObserver(() => { figure ? (redessiner(), lecture || dessinerGeste(.42)) : tracer(); }).observe(plateau);

/* ---------- Jours ouverts ---------- */
const HEURES = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 20], 5: [8, 18], 6: [9, 13] }; // les mêmes que dans la page
const jourPlus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function feries(a) { // canton de Vaud
  const g = a % 19, c = Math.floor(a / 100), h = (c - (c >> 2) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + (a >> 2) + i + 2 - c + (c >> 2)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44), p = new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)), s = new Date(a, 8, 1), jeune = jourPlus(s, (7 - s.getDay()) % 7 + 15);
  return [new Date(a, 0, 1), new Date(a, 0, 2), jourPlus(p, -2), jourPlus(p, 1), jourPlus(p, 39), jourPlus(p, 50), new Date(a, 7, 1), jeune, new Date(a, 11, 25)].map(cle);
}
const ferme = (d) => !HEURES[d.getDay()] || feries(d.getFullYear()).includes(cle(d)), dit = (d, o) => d.toLocaleDateString("fr-CH", o).replace(/ /g, NB), longue = (d) => dit(d, { weekday: "long", day: "numeric", month: "long" }).replace(/\b1\b/, "1er");
const heure = (h) => `${Math.floor(h)}${NB}h${h % 1 ? NB + String(Math.round(h % 1 * 60)).padStart(2, "0") : ""}`;
let auj; const JOURS = [], compter = () => { auj = new Date(); JOURS.length = 0; for (let i = 1; JOURS.length < 10; i++) { const d = jourPlus(auj, i); if (!ferme(d)) JOURS.push(d); } }; compter();

/* Exemple d'occupation : tiré de la date, donc stable d'une visite à l'autre */
function occupe(d) { const [o, f] = HEURES[d.getDay()], l = []; let g = +cle(d).replace(/-/g, "") * 2654435761 >>> 0; for (let t = o; t + .75 <= f; t += .75) { g = Math.imul(g ^ g >>> 15, 2246822519) + 374761393 >>> 0; if ((g >>> 8) % 100 < 27) l.push(t); } return l; }
const libres = (d, duree) => { const [o, f] = HEURES[d.getDay()], pris = occupe(d), l = []; for (let t = o; t + duree <= f + 1e-9; t += duree) if (!pris.some((p) => p < t + duree - 1e-9 && p + .75 > t + 1e-9)) l.push(t); return l; };

/* ---------- Agenda ---------- */
const agenda = $("#agenda"), onglets = $("#onglets"); let choix = null, limite = null, ordonnance = null, actif = 0;
const duree = () => +$("[name=type]:checked").value / 60;
function agencer() {
  const d = duree(), garde = choix && libres(JOURS[choix.j], d).includes(choix.t) ? choix : null; choix = garde;
  const g = el("div", { class: "graduation", "aria-hidden": "true" }); for (let t = 8; t <= 20; t += 2) g.append(el("span", { style: `--t:${t - 8}`, texte: heure(t) }));
  agenda.replaceChildren(g, ...JOURS.map((x, j) => {
    const [o, f] = HEURES[x.getDay()], tard = d === 1 && limite && cle(x) > cle(limite), p = el("div", { class: "plage", style: `--o:${o - 8};--f:${f - 8}` });
    for (const t of libres(x, d)) { const i = el("input", { type: "radio", name: "creneau", value: `${j}/${t}`, "aria-label": `${longue(x)}, ${heure(t)}` }); i.checked = choix?.j === j && choix.t === t; p.append(el("label", { class: "creneau", style: `--t:${t - 8};--d:${d}` }, i, el("span", { "aria-hidden": "true", texte: heure(t) }))); }
    const h = el("p", { class: "date", "aria-hidden": "true" }, el("i", { texte: dit(x, { weekday: "short" }).replace(".", "") }), el("b", { texte: x.getDate() }), el("span", { texte: longue(x) }));
    return el("div", { class: `jour${j === actif ? " actif" : ""}${tard ? " tard" : ""}`, role: "group", "aria-label": longue(x) }, h, p);
  }));
  onglets.replaceChildren(...JOURS.map((x, j) => { const b = el("button", { type: "button", "aria-pressed": j === actif, class: choix?.j === j && j !== actif ? "pris" : "" }, dit(x, { weekday: "short" }).replace(".", "") + " ", el("b", { texte: x.getDate() })); b.addEventListener("click", () => { actif = j; agencer(); onglets.children[j].focus(); }); return b; }));
  proposer(); const apres = d === 1 && limite && JOURS.some((x) => cle(x) > cle(limite));
  $("#legende").replaceChildren(...(apres ? [texte(`Heures à fond violet : après le ${dit(limite, { day: "numeric", month: "long" })}, délai de l'ordonnance pour la première séance. `)] : []), el("span", { class: "bureau", texte: texte("Les plages vides sont occupées, à titre d'exemple.") }));
}
/* Trois heures proposées : peu de gestes pour qui souffre. Aucune ne dépasse le délai de l'ordonnance. */
function proposer() {
  const d = duree(), l = JOURS.flatMap((x, j) => d === 1 && limite && cle(x) > cle(limite) ? [] : libres(x, d).map((t) => ({ j, t }))), pris = [];
  const trouver = (nom, si) => { const c = l.find((c) => si(c) && !pris.some((p) => p.c.j === c.j)) || l.find((c) => si(c) && !pris.some((p) => p.c === c)); if (c) pris.push({ nom, c }); };
  trouver("Au plus tôt", () => true); trouver("Un matin", (c) => c.t < 11.5); trouver("En fin de journée", (c) => c.t >= 17);
  $("#vite").replaceChildren(...pris.map(({ nom, c }) => { const b = el("button", { type: "button", "data-creneau": `${c.j}/${c.t}`, "aria-pressed": choix?.j === c.j && choix.t === c.t }, nom + " ", el("b", { texte: `${longue(JOURS[c.j])}, ${heure(c.t)}` })); b.addEventListener("click", () => { choix = c; actif = c.j; agencer(); $("#creneau-erreur").hidden = true; $("#recap").replaceChildren(); majFeuille(); $("#nom").focus(); }); return b; }));
}
agenda.addEventListener("change", (e) => { const [j, t] = e.target.value.split("/").map(Number); choix = { j, t }; proposer(); $("#creneau-erreur").hidden = true; $("#recap").replaceChildren(); majFeuille(); });
agenda.addEventListener("keydown", (e) => { // gauche et droite changent de jour, haut et bas d'heure
  if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.name !== "creneau" || matchMedia("(max-width:960px)").matches) return; e.preventDefault(); const [j, t] = e.target.value.split("/").map(Number), s = e.key === "ArrowRight" ? 1 : -1;
  for (let k = j + s; k >= 0 && k < JOURS.length; k += s) { const l = libres(JOURS[k], duree()); if (!l.length) continue; const v = l.reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a), i = $(`[value="${k}/${v}"]`, agenda); i.focus(); i.click(); return; }
});
$(".type").addEventListener("change", () => { const avant = choix; agencer(); $("#recap").replaceChildren(); majFeuille(); if (avant && !choix) montrer("creneau", "Cette heure n'est pas libre pour cette durée. Choisir une autre heure."); });

/* Motif repris de la silhouette */
const motif = $("#motif"); motif.append(...Object.entries(ZONES).map(([id, z]) => el("option", { value: id, texte: z.nom })), el("option", { value: "operation", texte: "Suites d’une opération" }), el("option", { value: "autre", texte: "Autre motif" })); let repris = false;
function aideMotif(oui) { repris = oui; $("#motif-aide").textContent = oui ? texte(`Comme sur la silhouette : ${precis()}.`) : ""; }
motif.addEventListener("change", () => { if (ZONES[motif.value] && motif.value !== etat.zone) choisir(motif.value); else aideMotif(motif.value === etat.zone); $("#recap").replaceChildren(); }); // la silhouette et la feuille suivent

/* ---------- Ordonnance ---------- */
const datee = $("#datee"), borner = () => { datee.max = cle(auj); datee.min = cle(jourPlus(auj, -365)); }; borner();
function delai() {
  const v = datee.value, out = $("#delai"), err = $("#datee-erreur"); const [a, m, j] = v.split("-").map(Number), d = v && new Date(a, m - 1, j), futur = d && cle(d) > cle(auj); limite = ordonnance = null; $("#recap").replaceChildren();
  err.hidden = !futur; err.textContent = futur ? texte("Cette date est à venir. Indiquer celle qui figure sur l'ordonnance.") : ""; datee.toggleAttribute("aria-invalid", !!futur); if (futur) datee.setAttribute("aria-invalid", "true");
  if (!d || futur || a < 2000) out.textContent = texte("La première séance a lieu au plus tard 35 jours après la date de l'ordonnance.");
  else { const f = jourPlus(d, 35), reste = Math.round((Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) - Date.UTC(auj.getFullYear(), auj.getMonth(), auj.getDate())) / 864e5); limite = f; ordonnance = { date: d, fin: f, reste };
    out.replaceChildren(...(reste < 0 ? [texte("Le délai s'est terminé le "), el("b", { texte: longue(f) }), texte(". Il faut demander une nouvelle ordonnance au médecin.")] : ["Première séance au plus tard ", el("b", { texte: longue(f) }), texte(reste === 0 ? ", c'est-à-dire aujourd'hui. " : `, dans ${reste} jour${reste > 1 ? "s" : ""}. `), cle(JOURS[0]) > cle(f) ? texte("Aucun jour ouvert d'ici là : appeler le cabinet ou le médecin.") : el("a", { href: "#rendez-vous", texte: "Choisir une heure" })])); if (reste < 0) limite = null; }
  agencer(); majFeuille();
}
datee.addEventListener("change", delai);

/* ---------- Feuille à apporter ---------- */
const rendezVous = () => choix && { jour: JOURS[choix.j], debut: choix.t, fin: choix.t + duree() }, sansArticle = () => precis().replace(/^(la |le |les |l['’])/, "");
const remplir = installer(() => ({ ou: sansArticle(), zone: etat.zone, medecin: ZONES[etat.zone].medecin.map(texte), nom: $("#nom").value.trim(), rdv: rendezVous(), ordonnance }), (d) => dit(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "").replace(/\b1\b/, "1er"), heure);
function majFeuille(dessin) { if (dessin) feuilleVieille = true; remplir(); if (feuilleVue) peindreFeuille(); }

/* ---------- Demande ---------- */
function montrer(id, m) { const p = $(`#${id}-erreur`), c = $(`#${id}`); p.textContent = m ? texte(m) : ""; p.hidden = !m; if (c) m ? c.setAttribute("aria-invalid", "true") : c.removeAttribute("aria-invalid"); return !m; }
let adresse = null; // un seul fichier d'agenda gardé en mémoire
function emporter(d) {
  if (adresse) URL.revokeObjectURL(adresse); // le motif n'y figure pas : un agenda se partage souvent
  adresse = URL.createObjectURL(new Blob([fichierAgenda(rendezVous(), d === 1 ? "Physiothérapie, première séance" : "Physiothérapie, séance de suivi", "À apporter : ordonnance, carte d’assurance, radiographies et rapports.\nTéléphone : 021 000 00 00\nDémonstration : le cabinet est fictif, ce rendez-vous n’est pas réservé.")], { type: "text/calendar;charset=utf-8" }));
  return el("p", { class: "emporter" }, el("a", { class: "bouton", href: adresse, download: "rendez-vous-physiotherapie.ics", texte: "Ajouter à l’agenda" }), el("a", { href: "#feuille", texte: "Préparer la feuille à apporter" }));
}
const joignable = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^(\+|00)?[\d\s().\/-]{9,20}$/.test(v) && v.replace(/\D/g, "").length >= 9;
for (const id of ["nom", "joindre"]) $("#" + id).addEventListener("input", () => { montrer(id, ""); $("#recap").replaceChildren(); majFeuille(); });
$("#form-rdv").addEventListener("submit", (e) => {
  e.preventDefault(); const nom = $("#nom").value.trim(), joindre = $("#joindre").value.trim();
  const ok = [montrer("creneau", choix ? "" : "Choisir une heure dans l'agenda."), montrer("nom", nom.length > 1 ? "" : "Indiquer un nom."), montrer("joindre", joignable(joindre) ? "" : "Indiquer un numéro complet ou une adresse, par exemple nom@domaine.ch.")];
  if (ok.includes(false)) { $("#recap").replaceChildren(); (!ok[0] ? $(".jour.actif input", agenda)?.offsetParent ? $(".jour.actif input", agenda) : $("input", agenda) : $(!ok[1] ? "#nom" : "#joindre")).focus(); return; }
  const d = duree(), x = JOURS[choix.j], fin = choix.t + d, sujet = repris ? precis().replace(/^(la|le) /, "") : motif.selectedOptions[0].textContent.toLowerCase(), lignes = [`${d === 1 ? "Première séance, 60 minutes" : "Suivi, 45 minutes"}. Motif : ${sujet.replace(/^l['’]/, "")}.`, `${nom}, à joindre au ${joindre}.`.replace(/au (?=\S+@)/, "à ")];
  if (limite) lignes.push(cle(x) > cle(limite) && d === 1 ? `Attention, cette date dépasse le délai de l'ordonnance, fixé au ${longue(limite)}.` : `Ordonnance à apporter, valable pour commencer jusqu'au ${longue(limite)}.`);
  lignes.push("Démonstration : rien n'est envoyé."); const de = `${longue(x)}, de ${heure(choix.t)} à ${heure(fin)}`;
  $("#recap").replaceChildren(el("div", {}, el("h3", { texte: de[0].toUpperCase() + de.slice(1) }), ...lignes.map((t) => el("p", { texte: texte(t) })), emporter(d))); $("#recap").scrollIntoView({ behavior: calme.matches ? "auto" : "smooth", block: "nearest" });
});

/* ---------- Horaires du jour, menu ---------- */
function direHoraires() { const l = $$("#jours tr"), n = auj.getDay(); l.forEach((x, i) => x.classList.toggle("ce-jour", i === (n + 6) % 7)); const h = auj.getHours() + auj.getMinutes() / 60, H = HEURES[n]; let m;
  if (!ferme(auj) && h >= H[0] && h < H[1]) m = `Ouvert aujourd'hui jusqu'à ${heure(H[1])}`; else if (!ferme(auj) && h < H[0]) m = `Ouvre aujourd'hui à ${heure(H[0])}`; else { const d = JOURS[0]; m = `Fermé, réouverture ${longue(d)} à ${heure(HEURES[d.getDay()][0])}`; } for (const o of $$(".ouvert")) o.textContent = texte(m); }
{ const b = $(".menu"), nav = $("#liens"), ouvrir = (o) => { b.setAttribute("aria-expanded", o); nav.classList.toggle("ouvert", o); }; b.addEventListener("click", () => ouvrir(b.getAttribute("aria-expanded") !== "true")); nav.addEventListener("click", (e) => e.target.closest("a") && ouvrir(false)); addEventListener("keydown", (e) => { if (e.key === "Escape" && b.getAttribute("aria-expanded") === "true") { ouvrir(false); b.focus(); } }); addEventListener("pointerdown", (e) => { if (!e.target.closest(".tete")) ouvrir(false); }); }

// Page laissée ouverte : l'heure d'ouverture suit l'horloge, l'agenda avance au changement de jour et garde l'heure choisie si elle reste possible
function veiller() {
  const avant = cle(auj), garde = choix && cle(JOURS[choix.j]); compter(); direHoraires(); if (cle(auj) === avant) return;
  borner(); const j = JOURS.findIndex((x) => cle(x) === garde); if (choix) choix = j < 0 ? null : { j, t: choix.t }; actif = Math.max(0, j); delai();
}
direHoraires(); setInterval(veiller, 60000); document.addEventListener("visibilitychange", veiller);
agencer(); choisir("epaule", "d"); if (datee.value) delai();
