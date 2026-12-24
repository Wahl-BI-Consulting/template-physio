// Figure humaine sculptée par le code : un champ de distance (os, muscles, volumes) converti une seule fois en maillage,
// puis articulé par un squelette de dix-sept os. Unité : le mètre. x > 0 : côté gauche de la personne, z > 0 : devant.

export const OS = { bassin: 0, lombes: 1, thorax: 2, cou: 3, tete: 4, bras: 5, avant: 6, main: 7, cuisse: 8, jambe: 9, pied: 10 }; // le côté droit suit, six rangs plus loin
const B = OS;
// [os, forme, …, fondu] : c = capsule (a, b, rayon a, rayon b, renflement), e = ellipsoïde (centre, rayons)
const VOLUMES = [
  [B.thorax, "e", [0, 1.265, -.008], [.144, .2, .104], .01], [B.thorax, "c", [0, 1.4, -.018], [.142, 1.418, -.02], .058, .046, 0, .06],
  [B.lombes, "e", [0, 1.085, 0], [.123, .19, .088], .09], [B.bassin, "e", [0, .965, -.004], [.133, .152, .097], .08], [B.bassin, "e", [.07, .912, -.058], [.079, .088, .072], .035],
  [B.thorax, "e", [.066, 1.325, .056], [.078, .064, .036], .06], [B.thorax, "c", [.122, 1.335, -.04], [.09, 1.13, -.034], .044, .026, .004, .05], [B.thorax, "e", [.08, 1.33, -.088], [.046, .072, .022], .03],
  [B.thorax, "c", [.014, 1.522, -.03], [.15, 1.428, -.022], .034, .031, 0, .05], [B.thorax, "c", [.018, 1.428, .046], [.156, 1.443, .004], .009, .009, 0, .024], [B.lombes, "c", [.03, .99, -.066], [.036, 1.25, -.082], .02, .02, .004, .04],
  [B.cou, "c", [0, 1.43, -.018], [0, 1.58, .002], .056, .05, 0, .035], [B.cou, "c", [.016, 1.432, .036], [.05, 1.565, -.006], .012, .014, 0, .022],
  [B.tete, "e", [0, 1.67, -.012], [.075, .097, .097], .03], [B.tete, "e", [0, 1.62, .022], [.058, .068, .06], .045], [B.tete, "c", [.04, 1.602, .002], [.013, 1.56, .061], .017, .016, 0, .035], [B.tete, "e", [.028, 1.61, .042], [.02, .034, .028], .04], [B.tete, "e", [0, 1.552, .067], [.019, .014, .016], .03],
  [B.tete, "c", [.012, 1.674, .078], [.044, 1.67, .058], .007, .005, 0, .03], [B.tete, "e", [.031, 1.6505, .0735], [.0135, .0095, .0125], .012], [B.tete, "c", [0, 1.662, .086], [0, 1.625, .102], .006, .0095, 0, .018], [B.tete, "e", [.01, 1.621, .092], [.007, .006, .008], .01], [B.tete, "e", [0, 1.588, .079], [.019, .009, .0085], .018],
  [B.tete, "e", [.0765, 1.644, -.013], [.007, .027, .017], .01], [B.tete, "e", [0, 1.686, -.02], [.081, .09, .1], .012], [B.tete, "e", [0, 1.722, -.118], [.036, .034, .036], .014],
  [B.bras, "e", [.181, 1.386, -.008], [.052, .08, .056], .04], [B.bras, "c", [.183, 1.41, -.008], [.246, 1.125, -.012], .04, .032, .005, .025], [B.bras, "c", [.2, 1.34, .014], [.236, 1.18, .012], .025, .02, .009, .02], [B.bras, "c", [.196, 1.34, -.03], [.238, 1.19, -.03], .024, .018, .007, .02],
  [B.avant, "e", [.247, 1.124, -.034], [.017, .024, .016], .024], [B.avant, "c", [.246, 1.128, -.008], [.29, .873, .022], .034, .021, .006, .025], [B.avant, "c", [.254, 1.155, .008], [.28, .98, .02], .017, .013, .013, .03], [B.avant, "c", [.238, 1.11, -.004], [.27, .96, .01], .017, .013, .01, .03],
  [B.main, "c", [.29, .872, .022], [.294, .84, .028], .021, .022, 0, .015], [B.main, "e", [.297, .812, .032], [.015, .046, .037], .016], [B.main, "c", [.288, .838, .05], [.279, .785, .08], .012, .0085, 0, .012],
  ...[0, 1, 2, 3].map((i) => [B.main, "c", [.299, .78, .006 + i * .0178], [.296 + i * .001, .706 - (i === 1 || i === 2 ? .012 : 0) + (i === 0 ? .016 : 0), .012 + i * .0165], .0098, .0076, 0, .006]),
  [B.bassin, "e", [.122, .885, -.008], [.032, .1, .052], .07], [B.cuisse, "c", [.086, .9, -.004], [.098, .505, .002], .078, .046, .01, .035], [B.cuisse, "c", [.104, .82, .03], [.103, .585, .034], .04, .024, .012, .03], [B.cuisse, "c", [.088, .82, -.034], [.095, .58, -.022], .042, .024, .008, .03],
  [B.cuisse, "e", [.077, .572, .02], [.022, .046, .024], .035], [B.jambe, "e", [.098, .508, .03], [.024, .03, .018], .03], [B.jambe, "c", [.099, .478, .03], [.1, .43, .026], .012, .013, 0, .03],
  [B.jambe, "c", [.098, .5, -.004], [.105, .09, -.012], .044, .029, -.002, .045], [B.jambe, "c", [.081, .465, -.026], [.095, .22, -.028], .02, .011, .023, .035], [B.jambe, "c", [.115, .46, -.026], [.11, .25, -.027], .02, .011, .018, .035], [B.jambe, "c", [.101, .45, .018], [.106, .15, .004], .02, .014, 0, .035],
  [B.jambe, "c", [.105, .21, -.032], [.104, .06, -.056], .011, .014, 0, .04], [B.jambe, "e", [.08, .098, -.006], [.008, .02, .012], .016], [B.jambe, "e", [.128, .088, -.014], [.008, .022, .012], .016],
  [B.pied, "e", [.104, .036, -.044], [.029, .038, .034], .04], [B.pied, "c", [.104, .07, -.002], [.114, .026, .125], .027, .019, .002, .032], [B.pied, "e", [.108, .024, .1], [.042, .022, .05], .03], ...[0, 1, 2, 3, 4].map((i) => [B.pied, "e", [.09 + i * .0145, .013, .162 - i * i * .0028 - (i ? .002 : 0)], [i ? .0085 : .013, i ? .0095 : .0125, .021], .009]),
];
const SILLONS = [["c", [0, 1.45, -.128], [0, 1.0, -.106], .013, .013, 0, .034], ["c", [0, 1.36, .118], [0, 1.05, .108], .004, .003, 0, .04], ["c", [.024, 1.653, .1], [.04, 1.652, .092], .007, .006, 0, .024]];

const cap = (x, y, z, [ax, ay, az], [bx, by, bz], r1, r2, m) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az; let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz); h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r1 + (r2 - r1) * h + 4 * m * h * (1 - h)); };
const ell = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.sqrt(a * a + b * b + d * d), q = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return q ? k * (k - 1) / q : -r[0]; };
const V = VOLUMES.map((v) => v[1] === "c" ? { os: v[0], f: (x, y, z) => cap(x, y, z, v[2], v[3], v[4], v[5], v[6]), k: v[7], bas: Math.min(v[2][1], v[3][1]) - .06, haut: Math.max(v[2][1], v[3][1]) + .06 } : { os: v[0], f: (x, y, z) => ell(x, y, z, v[2], v[3]), k: v[4], bas: v[2][1] - v[3][1], haut: v[2][1] + v[3][1] });
const tranches = Array.from({ length: 200 }, (_, i) => V.filter((v) => i / 100 > v.bas - .08 && i / 100 < v.haut + .08)); // seuls les volumes proches comptent
function distance(x, y, z) {
  x = Math.abs(x); let d = 1; const l = tranches[y < 0 ? 0 : y > 1.98 ? 198 : Math.round(y * 100)];
  for (let i = 0; i < l.length; i++) { const v = l[i], e = v.f(x, y, z), h = Math.max(v.k - Math.abs(d - e), 0) / v.k; d = Math.min(d, e) - h * h * v.k * .25; }
  for (const s of SILLONS) { const e = -cap(x, y, z, s[1], s[2], s[3], s[4], s[5]), k = s[6], h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; }
  return Math.max(d, .002 - y);
}

/* Surface : un sommet par cellule traversée, sur la moitié gauche ; l'autre moitié est son miroir */
export function sculpter(pas = .0068) {
  const X = Math.ceil(.36 / pas) + 1, Y = Math.ceil(1.82 / pas), Z = Math.ceil(.42 / pas), y0 = -.02, z0 = -.18, G = 4, val = new Float32Array(X * Y * Z).fill(1), at = (i, j, k) => i + X * (j + Y * k), px = (i) => (i - .5) * pas;
  for (let k = 0; k < Z; k += G) for (let j = 0; j < Y; j += G) for (let i = 0; i < X; i += G) { // passe grossière, puis détail près de la peau
    const m = (G - 1) / 2, c = distance(px(i + m), y0 + (j + m) * pas, z0 + (k + m) * pas), pres = Math.abs(c) < pas * G * 1.5;
    for (let c2 = k; c2 < Math.min(k + G, Z); c2++) for (let b = j; b < Math.min(j + G, Y); b++) for (let a = i; a < Math.min(i + G, X); a++) val[at(a, b, c2)] = pres ? distance(px(a), y0 + b * pas, z0 + c2 * pas) : c;
  }
  const no = new Int32Array(X * Y * Z).fill(-1), P = [], I = [];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0; const e = (a, b) => { const u = val[at(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))], v = val[at(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2))]; if (u < 0 !== v < 0) { const t = u / (u - v); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } };
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) e(a, a | b);
    if (n) { no[at(i, j, k)] = P.length / 3; P.push(i ? px(i + sx / n) : 0, y0 + (j + sy / n) * pas, z0 + (k + sz / n) * pas); }
  }
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const s = val[at(i, j, k)] < 0, q = (a, b, c, d, r) => { if (r) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
    if (s !== val[at(i + 1, j, k)] < 0) q(no[at(i, j - 1, k - 1)], no[at(i, j, k - 1)], no[at(i, j, k)], no[at(i, j - 1, k)], s);
    if (s !== val[at(i, j + 1, k)] < 0) q(no[at(i - 1, j, k - 1)], no[at(i - 1, j, k)], no[at(i, j, k)], no[at(i, j, k - 1)], s);
    if (s !== val[at(i, j, k + 1)] < 0) q(no[at(i - 1, j - 1, k)], no[at(i, j - 1, k)], no[at(i, j, k)], no[at(i - 1, j, k)], s);
  }
  // Par sommet : position, normale, ouverture au ciel, quatre os et leurs poids
  const n = P.length / 3, T = 15, S = new Float32Array(n * 2 * T), e = .004;
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; let nx = distance(x + e, y, z) - distance(x - e, y, z), ny = distance(x, y + e, z) - distance(x, y - e, z), nz = distance(x, y, z + e) - distance(x, y, z - e); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let o = 0; for (let q = 1; q < 6; q++) { const t = .011 * q * q * .7 + .006; o += Math.max(0, t - distance(x + nx * t, y + ny * t, z + nz * t)) / t * [0, .3, .26, .22, .16, .12][q]; }
    const d = new Map(); for (const v of V) if (y > v.bas - .25 && y < v.haut + .25) { const f = v.f(x, y, z); if (f < (d.get(v.os) ?? 9)) d.set(v.os, f); }
    const min = Math.min(...d.values()), w = [...d].map(([os, f]) => [os, Math.max(0, 1 - (f - min) / .055) ** 2]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, b) => a + b[1], 0); while (w.length < 4) w.push([0, 0]);
    for (const g of [0, 1]) { const u = (i + g * n) * T; S.set([g ? -x : x, y, z, g ? -nx : nx, ny, nz, Math.max(0, 1 - o), ...w.map(([os]) => g && os > 4 ? os + 6 : os), ...w.map((q) => q[1] / s)], u); }
  }
  const J = new Uint32Array(I.length * 2); for (let i = 0; i < I.length; i += 3) { J.set([I[i], I[i + 1], I[i + 2]], i); J.set([I[i] + n, I[i + 2] + n, I[i + 1] + n], I.length + i); }
  return { S, J, n: n * 2 };
}

/* ---------- Squelette ---------- */
const PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 0, 8, 9, 2, 11, 12, 0, 14, 15], g = (x) => [x, [-x[0], x[1], x[2]]];
const cote = [[.178, 1.415, -.008], [.246, 1.126, -.012], [.29, .873, .022], [.09, .9, 0], [.098, .5, 0], [.105, .085, -.012]].map(g);
const PIVOT = [[0, .95, 0], [0, 1.02, -.02], [0, 1.16, -.03], [0, 1.45, -.02], [0, 1.57, 0], ...cote.map((c) => c[0]), ...cote.map((c) => c[1])];
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) o[c * 4 + l] = a[l] * b[c * 4] + a[l + 4] * b[c * 4 + 1] + a[l + 8] * b[c * 4 + 2] + a[l + 12] * b[c * 4 + 3]; return o; };
const tourne = ([x, y, z], [a, b, c], [tx, ty, tz] = [0, 0, 0]) => { // rotation x puis z puis y autour d'un pivot
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c), R = mul(mul([cb, 0, -sb, 0, 0, 1, 0, 0, sb, 0, cb, 0, 0, 0, 0, 1], [cc, sc, 0, 0, -sc, cc, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), [1, 0, 0, 0, 0, ca, sa, 0, 0, -sa, ca, 0, 0, 0, 0, 1]);
  R[12] = x + tx - (R[0] * x + R[4] * y + R[8] * z); R[13] = y + ty - (R[1] * x + R[5] * y + R[9] * z); R[14] = z + tz - (R[2] * x + R[6] * y + R[10] * z); return R;
};
export function squelette(pose) { // pose : { os: [x, y, z] en degrés, sol: déplacement du bassin, place et tour : position et orientation dans la scène } ; les os du côté droit portent le suffixe D
  const o = [], r = Math.PI / 180, nom = Object.keys(OS), M = new Float32Array(17 * 16);
  for (let i = 0; i < 17; i++) { const n = i < 11 ? nom[i] + (i > 4 ? "G" : "") : nom[i - 6] + "D", a = (pose[n] || [0, 0, 0]).map((v) => v * r), m = i ? tourne(PIVOT[i], a) : mul(tourne([0, 0, 0], [0, (pose.tour || 0) * r, 0], pose.place), tourne(PIVOT[0], a, pose.sol)); o[i] = i ? mul(o[PARENT[i]], m) : m; M.set(o[i], i * 16); } return M;
}

/* ---------- Mobilier : une seule forme, le bloc aux arêtes rondes, de la boule à la planche ---------- */
export function mobilier(blocs) { // bloc : [centre, tailles, rayon d'arête, couleur]
  const S = [], J = [];
  for (const [c, t, r, col] of blocs) {
    const m = r > .1 ? 14 : 5;
    const base = S.length / 15, e = t.map((v) => Math.max(0, v / 2 - r)), rgb = [1, 3, 5].map((k) => parseInt(col.slice(k, k + 2), 16) / 255), pt = (n, s) => S.push(c[0] + s[0] * e[0] + n[0] * r, c[1] + s[1] * e[1] + n[1] * r, c[2] + s[2] * e[2] + n[2] * r, ...n, 1, 0, 0, 0, 0, ...rgb, 1), W = 4 * (m + 1);
    for (const h of [0, 1]) for (let i = 0; i <= m; i++) for (let q = 0; q < 4; q++) for (let k = 0; k <= m; k++) { const a = (h - 1 + i / m) * Math.PI / 2, b = (q + k / m) * Math.PI / 2; pt([Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)], [q === 0 || q === 3 ? 1 : -1, h ? 1 : -1, q < 2 ? 1 : -1]); }
    const R = 2 * (m + 1); for (let i = 0; i < R - 1; i++) for (let k = 0; k < W; k++) { const a = base + i * W + k, b = base + i * W + (k + 1) % W; J.push(a, a + W, b, b, a + W, b + W); }
    for (const [i, f] of [[0, 1], [R - 1, 0]]) { const a = [0, 1, 2, 3].map((q) => base + i * W + q * (m + 1)); J.push(...(f ? [a[0], a[1], a[2], a[0], a[2], a[3]] : [a[0], a[2], a[1], a[0], a[3], a[2]])); }
  } return { S: new Float32Array(S), J: new Uint32Array(J) };
}

/* ---------- Rendu ---------- */
const VS = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float o;layout(location=3)in vec4 j;layout(location=4)in vec4 w;uniform mat4 uOs[17],uVP,uL;uniform int uGenre;out vec3 P,N,R,C;out vec4 Q;out float A;
void main(){mat4 m=mat4(1.);if(uGenre==0)m=uOs[int(j.x)]*w.x+uOs[int(j.y)]*w.y+uOs[int(j.z)]*w.z+uOs[int(j.w)]*w.w;vec4 q=m*vec4(p,1.);P=q.xyz;N=mat3(m)*n;R=p;A=o;C=w.xyz;Q=uL*vec4(P+normalize(N)*.004,1.);gl_Position=uVP*q;}`;
// uGenre : 0 personne, 1 mobilier, 2 sol nu qui ne reçoit que les ombres
const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;in vec3 P,N,R,C;in vec4 Q;in float A;out vec4 F;uniform sampler2DShadow uOmbre;uniform vec3 uS,uCam;uniform vec4 uZone[4];uniform vec3 uForme[4];uniform float uChoix,uSurvol,uFlou,uAmbiance;uniform int uGenre,uPointer,uTenue;uniform vec4 uVise,uPose[4];uniform vec3 uViseF;
float ombre(){vec3 q=Q.xyz*.5+.5;float s=0.;for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*uFlou,t=float(i)*2.4;s+=texture(uOmbre,vec3(q.xy+vec2(cos(t),sin(t))*r,q.z-.0014));}return s/20.;}
float dedans(vec4 z,vec3 f){if(z.w==0.)return 9.;return length((R-z.xyz)/f);}
float S(float a,float b,float x){return smoothstep(a,b,x);}
float bord(float d){return clamp(.5+d/max(fwidth(d),1e-5),0.,1.);}
float pose(){float c=0.;for(int i=0;i<4;i++)if(uPose[i].w>0.)c=max(c,S(1.,.1,length((P.xz-uPose[i].xy)/uPose[i].zw)));return c;}
void main(){float s=ombre();
if(uGenre==2){float d=0.;for(int i=0;i<4;i++)if(uPose[i].w>0.)d=max(d,S(3.6,1.4,length((P.xz-uPose[i].xy)/uPose[i].zw)));F=vec4(.2,.21,.5,1.)*max((1.-s)*.3*d,pose()*.2);return;}
float vis=uGenre==0?S(1.5,1.56,R.y):0.;s=mix(s,1.,vis*.55);vec3 n=normalize(N),v=normalize(uCam-P);float l=dot(n,uS),j=S(-.1,.95,l),k=min(j,mix(.16,1.,s)*j+.03),ao=uGenre==0?mix(.4,1.,A):1.;
if(uGenre==1&&n.y>.9&&P.y<.05)ao-=pose()*.35;
float t=k*.84*ao+uAmbiance*ao*(n.y*.35+.65+n.z*.12);
float b=.3*S(.13,.33,t)+.36*S(.36,.58,t)+.34*S(.64,.9,t);b=mix(b,clamp(t,0.,1.),mix(.5,.85,vis));
if(uGenre==1){F=vec4(b<.5?mix(C*vec3(.36,.37,.62),C*vec3(.66,.68,.87),b*2.):mix(C*vec3(.66,.68,.87),C,b*2.-1.),1.);return;}
vec3 c=b<.5?mix(vec3(.3,.31,.64),vec3(.6,.62,.89),b*2.):mix(vec3(.6,.62,.89),vec3(.915,.92,.995),b*2.-1.);
vec3 h=b<.5?mix(vec3(.17,.17,.42),vec3(.32,.33,.66),b*2.):mix(vec3(.32,.33,.66),vec3(.5,.52,.86),b*2.-1.),e=b<.5?mix(vec3(.075,.08,.19),vec3(.13,.14,.32),b*2.):mix(vec3(.13,.14,.32),vec3(.27,.29,.55),b*2.-1.);
// Débardeur, short et cheveux : coutures définies sur le corps au repos
float x=abs(R.x),y=R.y,av=S(-.03,.03,R.z),bras=y>1.3?.166-.058*S(1.28,1.42,y):.166+(1.3-y)*.2,col=mix(1.435,1.36,av)+pow(min(x/.08,1.3),2.)*mix(.05,.115,av);
if(uTenue==1){bras=mix(bras,.42,S(1.2,1.25,y));col+=.022;vec3 g=h;h=e;e=g;}
float haut=min(min(y-(uTenue==1?.93:1.)-R.z*.12,bras-x),col-y),bas=min(min(y-(uTenue==1?.12:.69),(uTenue==1?.93:1.)+R.z*.12-y),bras-x);c=mix(c,h,bord(haut));c=mix(c,e,bord(bas));if(uTenue==1){c=mix(c,e*.5+vec3(.03,.03,.1),bord(min(.098-y+R.z*.12,y-.016)));c=mix(c,vec3(.93,.93,1.),bord(.016-y));e=h;}
float q=mix(1.578,mix(1.65,1.73-3.8*x*x,S(-.002,.052,R.z)),S(-.058,-.01,R.z));if(uTenue==2)e=mix(vec3(.43,.45,.68),vec3(.84,.85,.95),b);c=mix(c,e,bord(min(y-q,(length((R.yz-vec2(1.644,-.011))/vec2(.03,.021))-1.)*.02+step(x,.066)))*step(1.5,y));
float z=9.;for(int i=0;i<4;i++)z=min(z,dedans(uZone[i],uForme[i]));vec3 a=b<.5?mix(vec3(.78,.3,.14),vec3(.98,.55,.3),b*2.):mix(vec3(.98,.55,.3),vec3(1.,.85,.68),b*2.-1.);
c=mix(c,a,bord(1.-z)*uChoix);c=mix(c,vec3(1.,.94,.87),bord(.022-abs(z-1.09))*uChoix);c=mix(c,a,bord(1.-dedans(uVise,uViseF))*uSurvol*.5);
c+=vec3(.42,.44,.8)*pow(1.-max(dot(n,v),0.),3.)*.35*S(-.2,.5,.3-l);F=vec4(c,1.);if(uPointer==1)F=vec4(R.x+.5,R.y*.5,R.z+.5,1.);}`;

export class Figure {
  constructor(canvas, maille) {
    const gl = this.gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false }); if (!gl) throw new Error("WebGL 2 indisponible");
    this.canvas = canvas; const compile = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const lie = (f) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" ")); return { p, u: (n) => p[n] ??= gl.getUniformLocation(p, n) }; };
    this.peau = lie(FS); this.nu = lie("#version 300 es\nprecision mediump float;in vec3 P,N,R,C;in vec4 Q;in float A;void main(){}");
    this.corps = this.charger(maille); this.sol = this.charger({ S: new Float32Array([[-4, -4], [-4, 4], [4, -4], [4, 4]].flatMap(([x, z]) => [x, 0, z, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0])), J: new Uint32Array([0, 1, 2, 2, 1, 3]) });
    const T = this.T = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)), x = this.ombre = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, T, T); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, x, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.enable(gl.DEPTH_TEST);
  }
  charger({ S, J }) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW); let o = 0;[3, 3, 1, 4, 4].forEach((n, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 60, o); o += n * 4; }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, J, gl.STATIC_DRAW); return { a, n: J.length }; }
  // angle : tour de la scène en degrés (0 de face, 180 de dos) ; zones : { c, r } dans le repère du corps au repos ; cadre : hauteur visible en mètres
  peindre({ corps, pose, angle = 0, zones = [], force = 1, vise = null, cadre = 1.98, cible = [0, .9, 0], plonge = .088, loin = 6.4, soleil = [-.52, .62, .6], fixe = false, etendue = 1.25, flou = .004, ambiance = .24, decor, contacts, sol = true, viser, l = this.canvas.width, h: ht = this.canvas.height }) {
    const gl = this.gl, L = l, H = ht, a = angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), d = loin, f = 2 * d / cadre, n = d * .3, z = d * 2.5, cp = Math.cos(plonge), sp = Math.sin(plonge); corps ??= [pose || {}];
    const P = [f * H / L, 0, 0, 0, 0, f, 0, 0, 0, 0, -(z + n) / (z - n), -1, 0, 0, -2 * z * n / (z - n), 0], V = mul([1, 0, 0, 0, 0, cp, sp, 0, 0, -sp, cp, 0, 0, 0, -d, 1], mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cible[0], -cible[1], -cible[2], 1])), VP = this.VP = mul(P, V);
    const monde = ([x, y, w]) => [x * c + w * s, y, -x * s + w * c], lu = fixe ? soleil : monde(soleil), k = Math.hypot(...lu), S = lu.map((v) => v / k), oe = monde([0, d * sp, d * cp]), cam = oe.map((v, i) => v + cible[i]);
    const h = Math.hypot(S[0], S[2]), U = [S[2] / h, 0, -S[0] / h], W = [S[1] * U[2], S[2] * U[0] - S[0] * U[2], -S[1] * U[0]], r = etendue, O = [cible[0], cible[1] - .05, cible[2]], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], pr = r * 2.6;
    const lum = [U[0] / r, W[0] / r, -S[0] / pr, 0, U[1] / r, W[1] / r, -S[1] / pr, 0, U[2] / r, W[2] / r, -S[2] / pr, 0, -dot(O, U) / r, -dot(O, W) / r, dot(O, S) / pr, 1], M = corps.map(squelette);
    const trace = (g, m, ombre) => { const u = g.u; gl.useProgram(g.p); gl.uniformMatrix4fv(u("uVP"), false, m); gl.uniformMatrix4fv(u("uL"), false, lum); const va = (o) => { gl.bindVertexArray(o.a); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_INT, 0); }; gl.uniform1i(u("uGenre"), 0); M.forEach((q, i) => { gl.uniformMatrix4fv(u("uOs"), false, q); gl.uniform1i(u("uTenue"), corps[i].tenue || 0); va(this.corps); }); if (decor) { gl.uniform1i(u("uGenre"), 1); va(decor); } if (!ombre && sol && !viser) { gl.uniform1i(u("uGenre"), 2); va(this.sol); } };
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.T, this.T); gl.clear(gl.DEPTH_BUFFER_BIT); trace(this.nu, lum, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, L, H); if (viser) { gl.enable(gl.SCISSOR_TEST); gl.scissor(viser[0] - 1, H - viser[1] - 1, 3, 3); } gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = this.peau.u; gl.useProgram(this.peau.p); gl.bindTexture(gl.TEXTURE_2D, this.ombre); gl.uniform3fv(u("uS"), S); gl.uniform3fv(u("uCam"), cam); gl.uniform1f(u("uChoix"), force); gl.uniform1f(u("uSurvol"), vise ? 1 : 0); gl.uniform1i(u("uPointer"), viser ? 1 : 0); gl.uniform1f(u("uFlou"), flou / etendue * 1.25); gl.uniform1f(u("uAmbiance"), ambiance);
    const Zc = new Float32Array(16), Zr = new Float32Array(12).fill(1), Co = new Float32Array(16); zones.slice(0, 4).forEach((q, i) => { Zc.set([...q.c, 1], i * 4); Zr.set(q.r, i * 3); }); (contacts || [[0, 0, .3, .24]]).slice(0, 4).forEach((q, i) => Co.set(q, i * 4)); gl.uniform4fv(u("uZone"), Zc); gl.uniform3fv(u("uForme"), Zr); gl.uniform4fv(u("uPose"), Co); gl.uniform4fv(u("uVise"), vise ? [...vise.c, 1] : [0, 0, 0, 0]); gl.uniform3fv(u("uViseF"), vise ? vise.r : [1, 1, 1]);
    trace(this.peau, VP);
    if (viser) { const o = new Uint8Array(4); gl.readPixels(viser[0], H - viser[1], 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, o); return o[3] ? [o[0] / 255 - .5, o[1] / 127.5, o[2] / 255 - .5] : null; }
  }
  // Point du monde → fraction de l'image, après peindre()
  projeter([x, y, z]) { const m = this.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5, .5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5]; }
}

// Le même fichier sert d'atelier : la sculpture se calcule hors du fil principal.
if (typeof document === "undefined") self.onmessage = ({ data }) => { const m = sculpter(data); self.postMessage(m, [m.S.buffer, m.J.buffer]); };
