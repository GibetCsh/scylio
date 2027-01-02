# Vérification du planificateur

`deco.js` est une copie du moteur Bühlmann ZH-L16C + GF intégré à `index.html` (à garder identique).

Comparaison avec DecoTengu 0.14.1 (planificateur Bühlmann GF open source, compartiment 1 remis en variante 1b),
mêmes paramètres : surface 1,01325 bar, 0,09985 bar/m, descente 20 m/min, remontée 10 m/min (une seule vitesse, `ascStops` non renseigné).

    python -m venv v && v/bin/pip install decotengu
    v/bin/python -O dt.py > dt3.json && v/bin/python -O dt.py 6 > dt6.json
    node cmp.js      # dernier palier 3 m : 10 cas sur 10 identiques
    node cmp.js 6    # dernier palier 6 m : 9 sur 10 (le 10e : un palier à 6 m au lieu de 3 m, plus prudent)

Eau douce (0,0980665 bar/m au lieu de 0,09985, des deux côtés), dernier palier 3 m :

    v/bin/python -O dt.py douce > dt3_douce.json
    node cmp.js douce      # 10 cas sur 10 identiques

Plongées multi-niveaux : les tissus de DecoTengu sont chargés niveau par niveau (`dt_multi.py`), puis son propre calcul de
remontée donne les paliers. Un niveau situé au-dessus de son premier palier doit être refusé par Scylio.

    v/bin/python -O dt_multi.py > dtm.json
    node cmp_multi.js      # 10 cas sur 10 identiques (dont un refus)

Même comparaison sur 400 profils tirés au hasard (2 à 5 niveaux, air, nitrox, trimix, 0 à 2 gaz de déco) le 22/12/2026 :
399 identiques, dont 60 refus ; le dernier n'est pas calculable par DecoTengu. Fichiers non conservés
(`dt_multi.py cas.json`, `cmp_multi.js cas.json reference.json` pour refaire l'essai).

Gaz de transit : DecoTengu le respire de la surface à la profondeur de passage (`travel=True`), puis prend le mélange fond.
Quand aucun gaz de déco ne prend le relais plus bas, il est ajouté comme gaz de remontée à la même profondeur (`retake`).

    v/bin/python -O dt_transit.py > dt_transit.json
    node cmp_transit.js    # 10 cas sur 10 identiques (dont 2 où le transit est perdu au fond, `lost`)

Même comparaison sur 300 plongées tirées au hasard (40 à 100 m, 10 à 16 % d'O2) le 02/01/2027 : 300 identiques. Sans gaz de
transit, le moteur donne exactement les mêmes plans qu'avant son ajout (3 000 plongées au hasard). Sur 4 745 autres plans au
hasard avec transit (simples, multi-niveaux, sans palier, dernier palier à 6 m), aucun gaz n'est respiré sous 0,18 bar d'O2.
Fichiers de ces essais non conservés (`dt_transit.py cas.json`, `cmp_transit.js cas.json reference.json` pour refaire le premier).

Plongées successives : DecoTengu calcule chaque plongée en entier, ses tissus passent l'intervalle à l'air en surface, puis
servent de départ à la suivante. De son côté, Scylio passe par `satur` (tissus après une suite de segments) et `start`.

    v/bin/python -O dt_successives.py > dt_successives.json
    node cmp_successives.js    # 8 cas sur 8 identiques (dont une suite de 3 plongées)

Même comparaison sur 300 suites de 2 ou 3 plongées tirées au hasard (24 à 62 m, air, nitrox, trimix, 0 à 2 gaz de déco, 10 min à
12 h d'intervalle) le 02/01/2027 : 299 identiques, la dernière n'est pas calculable par DecoTengu. Sans plongée précédente, le
moteur donne exactement les mêmes plans qu'avant (3 000 plongées au hasard). Fichiers non conservés
(`dt_successives.py cas.json`, `cmp_successives.js cas.json reference.json` pour refaire l'essai).

GF de sortie (`gfSurf`) : avec les tissus de fin de plongée de DecoTengu, on cherche par dichotomie le plus petit GF pour lequel
son propre plafond autorise la surface.

    v/bin/python -O dt_gf_sortie.py > dt_gf_sortie.json
    node cmp_gf_sortie.js    # 10 cas sur 10 identiques

Même comparaison sur 150 plongées tirées au hasard (15 à 65 m, air, nitrox, trimix, 0 à 2 gaz de déco) le 02/01/2027 : 150
identiques. Sur environ 4 000 autres plans au hasard (simples, multi-niveaux, successives, eau douce, altitude), le GF de sortie ne
dépasse jamais le GF haut. Fichiers non conservés (`dt_gf_sortie.py cas.json`, `cmp_gf_sortie.js cas.json reference.json`).

Palier de sécurité (option `safety`) : 1 500 plongées tirées au hasard (simples et multi-niveaux, 0 à 2 gaz de déco, transit,
dernier palier à 3, 4,5 ou 6 m), chacune avec 3 puis 5 min. Les paliers obligatoires ne changent pas, le palier de sécurité vient
après eux, à la même profondeur et sur le même gaz que le dernier, DTR et durée augmentent d'autant.

    node securite.js 1500    # 0 écart, le GF de sortie ne monte jamais

Dernier palier à 4,5 m : DecoTengu ne connaît que 3 et 6 m. Le même script contrôle donc chaque palier avec `gfSurf` (vérifié plus
haut avec DecoTengu) : à la fin du palier, le GF à la profondeur suivante est permis ; une minute plus tôt, il ne l'était pas.
0 palier faux sur 1 080 plongées avec déco, dont 371 avec un dernier palier à 4,5 m.

Plans de secours (« Et si… ») : sur 220 plongées tirées au hasard le 02/01/2027 (simples et multi-niveaux, 0 à 2 gaz de déco, eau
salée et douce), chaque colonne du tableau est comparée au planificateur réglé à la main sur la même variante (3 m de plus, 5 min de
plus, gaz de déco retiré) : paliers, DTR, durée et pressions restantes identiques dans les 808 comparaisons.

Contrôle supplémentaire contre le test de référence de Subsurface (79 m, 30 min, Tx 15/45, EAN36 + O2, GF 100/100,
dernier palier 6 m) : 111 min de durée totale ici contre 109 min attendues par Subsurface.

Toxicité de l'oxygène (fonction `oxTox` de `index.html`), contrôles :
- PPO2 1,4 bar pendant 30 min : CNS 20 % (limite NOAA 150 min), OTU 48,9 (1,63 OTU/min).
- PPO2 1,6 bar pendant 20 min : CNS 44,4 % (limite 45 min), OTU 38,5 (1,92 OTU/min).
- Rampe de 0,5 à 1,5 bar en 10 min : OTU 9,714 contre 9,719 avec la formule fermée de Baker.
