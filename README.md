# template-physio

Site de démonstration : Cabinet Équilibre, cabinet de physiothérapie fictif à Lausanne. Réalisé par [Wahl BI Consulting](https://wahl-bi-consulting.ch).

- Site statique sans construction ni dépendance, publié par GitHub Pages sur `physio.wahl-bi-consulting.ch`.
- Aucune photo, aucune requête externe, aucun cookie, rien n'est envoyé.

## Fichiers

- `corps.js` : la silhouette. Un champ de distance décrit les volumes du corps ; il devient un maillage (dans un atelier séparé du fil principal), articulé par 17 os et rendu en WebGL 2.
- `poses.js` : les sept gestes de l'examen et leur mobilier.
- `app.js` : choix de la zone, rotation, geste de l'examen, agenda, délai de l'ordonnance, demande de rendez-vous.
- `feuille.js` : la feuille A4 à apporter (aperçu et impression) et le rendez-vous en fichier `.ics`.
- `corps.webp`, `corps-dos.webp` (repli sans WebGL), `seance-1.webp` à `seance-4.webp`, `salle.webp` : images calculées par le même code. Pour les refaire après une modification : `node outils/images.mjs <adresse locale> .` (Playwright requis, scènes dans `outils/scenes.js`).
- `mentions-legales.html`, `404.html`, `style.css`, `polices/` (Atkinson Hyperlegible Next, licence SIL OFL).

## Règles de calcul

- Créneaux : horaires du site, première séance 60 minutes, suivi 45 minutes, dix prochains jours ouverts hors jours fériés vaudois. Les plages occupées sont un exemple tiré de la date.
- Ordonnance : première séance au plus tard 35 jours après la date indiquée (art. 5 OPAS, RS 832.112.31).
- Heures proposées : la première libre, un matin, une fin de journée ; jamais après le délai de l'ordonnance.
- Santé : aucun exercice chiffré, aucun diagnostic ; le geste animé est celui que le physiothérapeute regarde à l'examen.

Essai local : servir le dossier avec n'importe quel serveur statique (`npx serve .`).
