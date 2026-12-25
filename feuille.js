// Ce que le patient emporte : la feuille A4 à apporter à la séance et le rendez-vous en fichier d'agenda.
// Tout est fabriqué dans la page. Les saisies passent toujours par textContent.
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const el = (n, a = {}, ...e) => { const x = document.createElement(n); for (const [k, v] of Object.entries(a)) k === "texte" ? x.textContent = v : x.setAttribute(k, v); x.append(...e); return x; };
const NB = "\u00a0", majuscule = (s) => s[0].toUpperCase() + s.slice(1);

const TENUE = { nuque: "Un débardeur ou un t-shirt ample", epaule: "Un débardeur", coude: "Un t-shirt à manches courtes", dos: "Un débardeur ou un t-shirt ample", hanche: "Un short", genou: "Un short", cheville: "Un short" };
const URGENCE = $("#f-medecin").textContent; // la ligne du 144, écrite dans la page
const coche = (nom, oui) => el("li", { class: oui ? "oui" : "" }, ...(oui ? [el("span", { class: "sr", texte: "Coché : " })] : []), nom);
const vide = (s) => s ? [s] : [el("span", { class: "ligne" }, el("span", { class: "sr", texte: "à remplir" }))];

/* lire() donne l'état du site : { ou, zone, medecin, nom, rdv, ordonnance } ; dire(date) écrit une date en toutes lettres */
export function installer(lire, dire, heure) {
  const form = $("#form-feuille"), groupes = $$("[data-vers]", form);
  function remplir() {
    const e = lire(), choisi = (v) => !!$(`input[value="${v}"]:checked`, form);
    $("#f-nom").replaceChildren(...vide(e.nom));
    $("#f-rdv").replaceChildren(...vide(e.rdv && `${majuscule(dire(e.rdv.jour))}, de ${heure(e.rdv.debut)} à ${heure(e.rdv.fin)}`));
    $("#f-ordonnance").replaceChildren(...vide(e.ordonnance && dire(e.ordonnance.date)));
    $("#f-delai").textContent = e.ordonnance ? (e.ordonnance.reste < 0 ? "Délai de cinq semaines dépassé, nouvelle ordonnance à demander" : `Première séance au plus tard ${dire(e.ordonnance.fin)}`) : "";
    $("#f-ou").textContent = majuscule(e.ou);
    for (const g of groupes) $("#" + g.dataset.vers).replaceChildren(...$$("input", g).map((i) => coche(i.nextElementSibling.textContent, i.checked)));
    // Questions : celles qui sont choisies, puis des lignes à remplir, trois au moins
    const q = [...$$("[name=question]:checked", form).map((i) => i.nextElementSibling.textContent), $("#question").value.replace(/\s+/g, " ").trim()].filter(Boolean);
    $(".a4").classList.toggle("serre", q.length > 3); // au-delà, les lignes de réponse laissent la place
    $("#f-questions").replaceChildren(...q.map((t) => el("li", {}, t, el("span", { class: "ligne", "aria-hidden": "true" }))), ...Array.from({ length: Math.max(0, 3 - q.length) }, () => el("li", { "aria-hidden": "true" }, el("span", { class: "ligne" }))));
    $("#f-apporter").replaceChildren(...["L’ordonnance du médecin", "La carte d’assurance", "Les radiographies, IRM et rapports déjà faits", "La liste des médicaments", TENUE[e.zone], ...(choisi("accident") ? ["Le numéro de sinistre de l’assurance-accidents"] : []), ...(choisi("operation") ? ["Les consignes du chirurgien"] : [])].map((t) => coche(t, false)));
    $("#f-medecin").replaceChildren(...[...e.medecin, ...(/144/.test(e.medecin.join()) ? [] : [URGENCE])].map((t) => el("li", { texte: t })));
  }
  form.addEventListener("input", remplir); form.addEventListener("submit", (e) => e.preventDefault());
  $("#imprimer").addEventListener("click", () => print());
  const titre = document.title; addEventListener("beforeprint", () => { document.title = "Feuille à apporter, Cabinet Équilibre"; }); addEventListener("afterprint", () => { document.title = titre; });
  return remplir;
}

/* ---------- Fichier d'agenda (RFC 5545) ---------- */
const deux = (n) => String(n).padStart(2, "0"), protege = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const instant = (d, h) => `${d.getFullYear()}${deux(d.getMonth() + 1)}${deux(d.getDate())}T${deux(Math.floor(h))}${deux(Math.round(h % 1 * 60))}00`;
function plier(l) { // 75 octets au plus par ligne, la suite commence par une espace
  const o = new TextEncoder(); let r = "", n = 0; for (const c of l) { const t = o.encode(c).length; if (n + t > 74) { r += "\r\n "; n = 1; } r += c; n += t; } return r;
}
export function agenda({ jour, debut, fin }, titre, note) { // l'heure est celle de Lausanne, quel que soit le réglage de l'appareil
  const passage = (nom, mois, de, a, sigle) => [`BEGIN:${nom}`, `DTSTART:1970${mois}T0${nom === "DAYLIGHT" ? 2 : 3}0000`, `RRULE:FREQ=YEARLY;BYMONTH=${+mois.slice(0, 2)};BYDAY=-1SU`, `TZOFFSETFROM:${de}`, `TZOFFSETTO:${a}`, `TZNAME:${sigle}`, `END:${nom}`];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cabinet Equilibre//Demonstration//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:Europe/Zurich", ...passage("DAYLIGHT", "0329", "+0100", "+0200", "CEST"), ...passage("STANDARD", "1025", "+0200", "+0100", "CET"), "END:VTIMEZONE",
    "BEGIN:VEVENT", `UID:${instant(jour, debut)}@cabinet-equilibre.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;TZID=Europe/Zurich:${instant(jour, debut)}`, `DTEND;TZID=Europe/Zurich:${instant(jour, fin)}`,
    `SUMMARY:${protege(titre)}`, `LOCATION:${protege("Cabinet Équilibre, Chemin des Saules-Bleus 14, 1007 Lausanne")}`, `DESCRIPTION:${protege(note)}`, "STATUS:TENTATIVE",
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P1D", `DESCRIPTION:${protege(titre)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].map(plier).join("\r\n").replaceAll(NB, " ");
}
