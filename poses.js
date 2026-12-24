// Postures (degrés), gestes de l'examen et mobilier. Un membre qui pend part vers l'avant avec un angle x négatif ; un buste se penche avec un angle x positif.
export const BOIS = "#E9D9C6", TOILE = "#A9AFE6", ENCRE = "#2B2E63", BLANC = "#F7F7FE", PECHE = "#F7B98C";
const entre = (a, b, k) => a + (b - a) * k;
const tenue = (t) => { const k = t % 1; return k < .3 ? .5 - .5 * Math.cos(k / .3 * Math.PI) : k < .55 ? 1 : k < .85 ? .5 + .5 * Math.cos((k - .55) / .3 * Math.PI) : 0; }; // monter, tenir, redescendre, attendre

export const chaise = (x = 0, z = 0, d = 1) => [[[x, .4, z + .02 * d], [.44, .05, .43], .02, BOIS], [[x, .7, z - .215 * d], [.42, .3, .034], .016, BOIS], ...[-1, 1].flatMap((a) => [[[x + a * .185, .19, z + .19 * d], [.034, .38, .034], .015, ENCRE], [[x + a * .185, .42, z - .205 * d], [.034, .84, .034], .015, ENCRE]])];
const tapis = [[[.38, .014, 0], [1.95, .028, .7], .012, TOILE]];

export const ASSIS = { sol: [0, -.4, 0], cuisseG: [-90, 0, 3], cuisseD: [-90, 0, -3], jambeG: [90, 0, 0], jambeD: [90, 0, 0], brasG: [2, -14, 3], brasD: [2, 14, -3], avantG: [-62, -21, 0], avantD: [-62, 21, 0] };
export const COUCHE = { bassin: [-90, 0, 0], place: [.32, 0, 0], tour: -90, tete: [6, 0, 0], brasG: [4, 0, 8], brasD: [4, 0, -8] };

// Chaque mouvement : durée d'un cycle, cadrage, mobilier, posture à l'instant t (0 à 1)
export const MOUVEMENTS = {
  nuque: { s: 9, angle: -24, cadre: 1.28, cible: [0, .95, 0], blocs: chaise(), pose: (t) => { const k = Math.sin(t * 2 * Math.PI); return { ...ASSIS, cou: [2, 26 * k, 0], tete: [0, 34 * k, 0] }; } },
  epaule: { s: 7, angle: -38, cadre: 2.32, cible: [0, 1.06, 0], pose: (t) => { const k = tenue(t); return { brasG: [-158 * k, 0, 4 - 8 * k], brasD: [-158 * k, 0, -4 + 8 * k], avantG: [-10, 0, 0], avantD: [-10, 0, 0], thorax: [-4 * k, 0, 0] }; } },
  coude: { s: 6, angle: -50, cadre: .98, cible: [0, .9, .12], blocs: chaise(), pose: (t) => { const k = Math.cos(t * 2 * Math.PI); return { ...ASSIS, brasG: [-14, 0, 4], avantG: [-84, 0, -4], mainG: [48 * k, 0, 0] }; } },
  dos: { s: 8, angle: 16, cadre: 1.66, cible: [.38, .3, 0], plonge: .24, blocs: tapis, contacts: [[.4, 0, .9, .34]], pose: (t) => { const k = tenue(t); return { ...COUCHE, sol: [0, -.822, 0], cuisseG: [entre(-52, -118, k), 0, 2], jambeG: [entre(100, 126, k), 0, 0], cuisseD: [-52, 0, -2], jambeD: [100, 0, 0], piedD: [-2, 0, 0], piedG: [entre(-2, 20, k), 0, 0] }; } },
  hanche: { s: 7, angle: -14, cadre: 1.98, cible: [.08, .9, 0], blocs: chaise(.56, .02), contacts: [[0, 0, .3, .24], [.56, 0, .3, .3]], pose: (t) => { const k = tenue(t); return { bassin: [0, 0, 2 * k], thorax: [0, 0, -2 * k], cuisseD: [0, 0, -30 * k], brasG: [11, 52, 17], avantG: [-27, -1, 0], brasD: [0, 0, -6], cuisseG: [0, 0, -2 * k], piedG: [0, 0, 0] }; } },
  genou: { s: 8, angle: -62, cadre: 1.5, cible: [0, .66, .18], blocs: chaise(), contacts: [[0, .1, .34, .4]], pose: (t) => { const k = tenue(t); return { ...ASSIS, jambeG: [entre(90, 6, k), 0, 0], piedG: [-10 * k, 0, 0] }; } },
  cheville: { s: 6, angle: -58, cadre: 1.98, cible: [.1, .92, 0], blocs: chaise(0, .43), contacts: [[0, 0, .26, .22], [0, .43, .3, .3]], pose: (t) => { const k = tenue(t), a = 30 * k, r = a * Math.PI / 180; return { sol: [0, .085 * Math.cos(r) + .13 * Math.sin(r) - .085, 0], piedG: [a, 0, 0], piedD: [a, 0, 0], brasG: [entre(1, -16, k), -20, -8], brasD: [entre(1, -16, k), 20, 8], avantG: [entre(-43, 0, k), 9, 0], avantD: [entre(-43, 0, k), -9, 0] }; } },
};
