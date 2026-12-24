// Scènes fixes du site : elles donnent les images seance-*.webp et salle.webp (voir outils/images.mjs)
import { ASSIS, BLANC, BOIS, COUCHE, ENCRE, PECHE, TOILE, chaise } from "../poses.js";

export const tabouret = (x, z, h = .46) => [[[x, h - .04, z], [.36, .08, .36], .038, TOILE], [[x, h / 2 - .03, z], [.05, h - .06, .05], .024, ENCRE], [[x, .03, z], [.44, .035, .07], .017, ENCRE], [[x, .03, z], [.07, .035, .44], .017, ENCRE]];
export const table = (x, z, h = .68) => [[[x, h - .045, z], [1.98, .09, .66], .035, TOILE], [[x - .8, h + .035, z], [.3, .07, .44], .034, BLANC], [[x, h - .11, z], [1.7, .05, .5], .02, ENCRE], ...[-1, 1].flatMap((a) => [[[x + a * .62, h / 2 - .06, z], [.07, h - .14, .07], .02, ENCRE], [[x + a * .62, .03, z], [.09, .05, .62], .024, ENCRE]])];
export const espalier = (x, z, l = .9) => [...[-1, 1].map((a) => [[x + a * l / 2, 1.2, z], [.05, 2.4, .11], .012, BOIS]), ...Array.from({ length: 13 }, (_, i) => [[x, .16 + i * .175, z + .02], [l, .036, .036], .0175, BOIS])];
export const ballon = (x, z, r = .32) => [[[x, r, z], [2 * r, 2 * r, 2 * r], r, PECHE]];

/* ---------- Scènes de la première séance et de la salle ---------- */
// tenue : 1 pour le physiothérapeute, 2 pour le patient aux cheveux gris
const FLEXION = { tenue: 2, sol: [0, -.232, -.2], bassin: [26, 0, 0], thorax: [-6, 0, 0], tete: [-12, 0, 0], cuisseG: [-86, 0, 6], cuisseD: [-86, 0, -6], jambeG: [80, 0, 0], jambeD: [80, 0, 0], piedG: [-20, 0, 0], piedD: [-20, 0, 0], brasG: [-104, 0, 0], brasD: [-104, 0, 0], avantG: [-6, 0, 0], avantD: [-6, 0, 0] };
const PATIENT = { ...COUCHE, tenue: 2, place: [.35, 0, 0], sol: [0, -.17, 0], cuisseD: [-62, 0, -2], jambeD: [92, 0, 0], piedD: [-6, 0, 0], tete: [2, 0, 0], brasG: [2, 0, 10], brasD: [2, 0, -10] };
const SOIGNANT = { tenue: 1, place: [.02, 0, -.52], bassin: [6, 0, 0], thorax: [12, 0, 0], cou: [10, 0, 0], tete: [14, 0, 0], cuisseG: [-6, 0, 3], cuisseD: [-6, 0, -3], brasG: [-16, -34, -11], avantG: [-105, 5, 0], brasD: [-6, 28, 0], avantD: [-68, -8, 0] };
export const SEANCE = [
  { cadre: 2.08, cible: [0, .92, .02], angle: -52, etendue: 1.5, blocs: [...chaise(0, -.62), ...tabouret(0, .68, .44)], contacts: [[0, -.56, .36, .36], [0, .62, .36, .36]], corps: [{ ...ASSIS, tenue: 2, place: [0, 0, -.64] }, { ...ASSIS, tenue: 1, place: [0, 0, .66], tour: 180, thorax: [8, 0, 0], tete: [-4, 0, 0], brasD: [-20, -8, 0], avantD: [-62, 0, 0] }] },
  { cadre: 2.08, cible: [.24, .92, -.1], angle: 8, etendue: 1.5, contacts: [[0, 0, .3, .24], [.5, -.42, .3, .24]], corps: [{ tenue: 2, brasG: [0, 0, 80], avantG: [0, 0, 4], tete: [0, 8, 0] }, { tenue: 1, place: [.56, 0, -.4], tete: [8, -12, 0], brasD: [-25, 23, 10], avantD: [-105, -1, 0], brasG: [-35, -45, -11], avantG: [-106, 20, 0] }] },
  { cadre: 2.08, cible: [.12, .92, 0], angle: 8, etendue: 1.6, blocs: table(.1, 0), contacts: [[.1, 0, 1.1, .5]], corps: [PATIENT, SOIGNANT] },
  { cadre: 2.08, cible: [0, .92, .2], angle: -52, etendue: 1.5, contacts: [[0, 0, .3, .3]], corps: [FLEXION] },
];
// La salle, vue sans plafond ni quatrième mur
const MUR = "#D9DDF6", mur = (x0, x1, y0, y1, z0, z1, col = MUR) => [[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], .008, col], X = 2.75, Z = 1.75;
const fenetre = (a, b) => [mur(-X - .12, -X, 0, .75, a, b), mur(-X - .12, -X, 2.3, 2.6, a, b), mur(-X - .16, -X + .1, .73, .77, a - .04, b + .04, BLANC), mur(-X - .08, -X - .04, .75, 2.3, (a + b) / 2 - .02, (a + b) / 2 + .02, BLANC), mur(-X - .08, -X - .04, 1.7, 1.74, a, b, BLANC)];
export const SALLE = {
  cadre: 4.35, cible: [.05, .84, 0], angle: 24, plonge: .3, loin: 11, etendue: 3.7, flou: .0032, fixe: true, sol: false, soleil: [-.78, .5, .16], ambiance: .5, contacts: [[.1, .1, 1.15, .55], [1.95, .7, .4, .4], [.02, -.42, .3, .24], [-1.75, -1.2, .42, .4]],
  corps: [{ ...PATIENT, place: [.35, 0, .1] }, { ...SOIGNANT, place: [.02, 0, -.42] }],
  blocs: [mur(-X - .12, X + .1, -.12, 0, -Z - .12, Z, "#E6DCD6"), mur(-X - .12, X + .1, 0, 2.6, -Z - .12, -Z), mur(-X - .12, -X, 0, 2.6, -Z, -1.25), mur(-X - .12, -X, 0, 2.6, -.05, .3), mur(-X - .12, -X, 0, 2.6, 1.5, Z), ...fenetre(-1.25, -.05), ...fenetre(.3, 1.5), mur(-X, X + .1, 0, .09, -Z, -Z + .02, BLANC),
    ...table(.1, .1), ...espalier(1.35, -1.62), ...espalier(.4, -1.62), ...ballon(1.95, .7), ...chaise(-1.75, -1.2), ...tabouret(-1.05, .55), mur(-1.1, -.35, .35, 2.05, -Z, -Z + .035, "#C9D3F5"), [[2.32, .3, -1.45], [.62, .6, .4], .02, BOIS], ...[0, 1, 2].map((i) => [[2.32, .655 + i * .1, -1.45], [.5 - i * .04, .09, .3], .04, [TOILE, PECHE, BLANC][i]])],
};
