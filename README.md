# Scylio

Boîte à outils de plongée, en français, pour iPhone, Android et ordinateur. Appli web : ouvrir https://gibetcsh.github.io/scylio/
dans Safari, puis Partager > « Sur l'écran d'accueil » (sur Android : Chrome, menu ⋮ > « Ajouter à l'écran d'accueil »). Version affichée en bas de l'appli, historique dans
[CHANGELOG.md](CHANGELOG.md).

## Affichage

- Principes : ce qu'on saisit est dans un panneau sombre (`--well`), ce qui est calculé est posé directement sur le fond ;
  le turquoise (`--acc`) est réservé aux actions, à la sélection et aux courbes ; deux rayons seulement (`--r` pour les
  panneaux, `--r2` pour les commandes) ; un trait uniquement sous les titres de tableau ; textes de 15 px et plus,
  13 px au minimum dans les graphiques.
- Téléphone : une colonne, barre du haut fine qui reprend le titre au défilement ; zones de l'encoche et de la Dynamic
  Island respectées (la roussette de l'accueil reste en dessous). Planificateur : le bandeau de résultats (`.dock`) reste
  en bas de l'écran pendant les réglages, avec les alertes repliées, puis reprend sa place au-dessus du profil.
- Tablette (600 à 899 px) : check lists sur deux colonnes.
- Ordinateur (à partir de 900 px) : menu des outils en haut et contenu sur plusieurs colonnes ; les réglages du
  planificateur restent à gauche. À partir de 1100 px, la liste du carnet et la fiche de la plongée choisie sont côte à côte.
- Tuiles de l'accueil : dernier état de chaque outil (dernier plan et son profil, Dalton, SAC, dernière plongée du carnet,
  lieu, avancement de la check list).
- Couleurs et tailles : variables CSS en tête d'`index.html` (`:root`). Graphiques dessinés en SVG à la largeur réelle.
- Planificateur : une couleur = un seul sens. Turquoise : ce qui se touche ou est sélectionné. Orange (`--warn`, triangle) : à
  surveiller. Rouge (`--bad`, octogone) : ça ne passe pas. Une couleur fixe par gaz (fond bleu, déco 1 vert, déco 2 rose, bloc de
  transit gris clair : constante `GCOL`), lisible par les daltoniens et jamais reprise ailleurs. Le reste est en blanc ou gris.

## Outils du menu d'accueil

- **Planificateur déco** : Bühlmann ZH-L16C avec gradient factors (70/85 par défaut, n'importe quel couple saisi
  librement ou raccourcis 70/80, 70/85, 80/80, 85/85), nitrox ou trimix, jusqu'à deux gaz
  de déco, gaz de transit si le mélange fond l'exige, plongée simple ou multi-niveaux, profil de la plongée (une couleur par gaz, valeurs au toucher), gestion du gaz (turn pressure, minimum gas, temps fond max), plans de secours, GF de sortie, CNS et OTU. Aide à la planification seulement :
  ne remplace ni un ordinateur ni une formation.
  - **Alertes** (encart repliable sous les chiffres du bandeau, fonction `alBox`) : une alerte = `[résumé, texte entier]`, dans
    `v.crit` si elle est grave, dans `warns` si elle est à surveiller. Grave : gaz manquant, minimum gas entamé, PPO2 au-dessus
    de 1,6 bar, CNS à 100 %, niveau ignoré ou refusé, plongée précédente introuvable. À surveiller : PPO2 au-dessus de l'alerte
    réglée, END, densité, tiers de réserve d'un bloc de déco, CNS à 80 %, OTU, ordre des niveaux. Replié, l'encart montre leur
    nombre et le résumé des graves (deux au plus). Un chiffre en rouge ou en orange a toujours son alerte de la même couleur.
  - **Rangement** : réglages en trois panneaux (plongée, gaz, réglages) ; résultats dans l'ordre chiffres et alertes, profil,
    paliers rangés par gaz, gaz ; puis un panneau repliable avec GF de sortie, oxygène et narcose, « Et si… » et les formules.
  - **Temps fond max selon le gaz** : plus long temps fond, descente comprise, pour lequel le bloc fond contient encore le minimum
    gas en quittant le fond (et en surface, paliers compris, sans gaz de déco). Avec un gaz de déco, la remontée peut ensuite
    l'entamer : la pression au changement de gaz est donnée à part. Pressions restantes arrondies au bar inférieur, à
    l'affichage comme dans les comparaisons (`barLeft`).
  - **GF de sortie** (bandeau de résultats et encart « GF de sortie, oxygène et narcose », fonctions `gfSurf` et `gfSec`) : GF réellement atteint en
    arrivant en surface par le compartiment le plus chargé, soit (tension − pression de surface) / (M-value − pression de
    surface). À ne pas confondre avec le GF haut, qui est la limite réglée : il est en général un peu en dessous, car les paliers
    sont arrondis à la minute supérieure et la désaturation continue pendant la fin de la remontée. L'encart donne aussi sa
    valeur avec 3, 5 ou 10 min de plus au dernier palier (sans palier obligatoire : avec un palier de sécurité de 3 ou 5 min) ;
    en rouge si un bloc est trop petit pour rester aussi longtemps.
  - **Palier de sécurité** (réglages, aucun par défaut, 3 ou 5 min) : en plus de la déco obligatoire, sur le même gaz, ou seul si
    aucun palier n'est obligatoire. Toujours à la profondeur réglée pour le dernier palier (3, 4,5 ou 6 m). Option `safety` de
    `planDive`, palier marqué `safety:true` dans `stops`. Il compte partout sauf dans les minutes de paliers obligatoires
    (`palMin`), la limite sans palier et le minimum gas, calculé sans paliers.
  - **Dernier palier** (réglages, 3 m par défaut, 4,5 ou 6 m ; option `last` de `planDive`) : les paliers vont de 3 m en 3 m jusqu'à
    lui. À 4,5 m, on passe de 6 m à 4,5 m puis en surface. Plus il est profond, plus la déco est longue à l'air.
  - **Eau salée ou douce** (sous le temps fond, salée par défaut) : constante `EAU` d'`index.html`, 0,1 bar/m en mer (1 bar
    pour 10 m, soit 1,02 kg/L comme la norme EN 13319) et 0,0980665 bar/m en eau douce (1 kg/L). Le choix s'applique à tous
    les calculs du planificateur, MOD des gaz de déco comprise. L'ordinateur de plongée doit être réglé sur la même eau : réglé
    en eau salée, ses mètres correspondent au calcul « Salée », même en lac. Dalton, SAC et carnet restent à 1 bar pour 10 m.
  - **Gaz de transit** (panneau visible seulement si le mélange fond donne moins de 0,18 bar d'O2 en surface) : gaz respiré de
    la surface à la profondeur de passage, puis mélange fond. Par défaut, le gaz de déco embarqué le moins riche dont la PPO2
    au passage reste sous l'alerte fond ; sinon un bloc à part (mélange, volume et pression à saisir). Passage automatique au
    premier multiple de 3 m où le mélange fond donne au moins 0,21 bar d'O2 (6 m pour un Tx 15/55, 12 m pour un Tx 10/70),
    modifiable mais jamais au-dessus de la profondeur où il donne 0,18 bar. À la remontée, le transit est repris à la même
    profondeur si aucun gaz de déco n'a pris le relais plus bas ; il compte alors comme premier changement de gaz pour le
    minimum gas. Changements instantanés. Constantes `HYPO` et `NORMO`, option `travel` de `planDive`.
  - **Plans de secours** (encart repliable « Et si… » sous les tableaux, fonction `whatIf`) : le plan complet est recalculé avec
    3 m de plus, avec 5 min de plus, puis sans chacun des gaz utilisés à la remontée (perdu au fond, paliers refaits avec les
    gaz qui restent). Une colonne par variante : durée et heure de sortie de chaque palier, DTR, durée totale, pression restante.
    En multi-niveaux, les 3 m et les 5 min s'ajoutent au niveau le plus profond. Rouge : bloc vide avant la fin, niveau au-dessus
    du plafond de déco, ou plus rien de respirable près de la surface (transit perdu, option `travel.back` de `planDive`).
    Orange : fond quitté sous le minimum gas de la variante (rouge si le plan l'est déjà), ou PPO2 au-dessus de l'alerte à 3 m de
    plus (rouge au-dessus de 1,6 bar). Replié, l'encart montre
    l'alerte la plus grave. Un gaz perdu en même temps qu'une panne d'air du binôme n'est pas calculé.
  - **Multi niveaux** (interrupteur au-dessus de la profondeur) : jusqu'à 8 niveaux (profondeur + durée). Durée du
    niveau 1 descente incluse ; pour les suivants, le trajet est calculé et ajouté. Paliers, gaz, CNS et OTU sont
    calculés sur tout le profil, au mélange fond jusqu'à la remontée finale. Un niveau au-dessus du plafond de déco (GF
    bas) est refusé et le plan s'arrête au niveau précédent ; un niveau incomplet est ignoré. C'est signalé en tête des résultats. PPO2, END et densité au niveau le plus profond. Minimum gas donné au niveau le
    plus profond et pour chaque niveau (tableau reste / minimum gas / marge dans Gaz). La durée max selon le gaz et la limite
    sans palier portent sur le dernier niveau.
  - **Plongée successive** (interrupteur sous l'eau) : tient compte de la plongée précédente et de l'intervalle en surface (5 min à
    48 h). Deux sources : **Mon carnet** (la dernière plongée, ou une autre ; profil réel et changements de gaz, avec les
    plongées des 48 h d'avant) ou **Un plan** (bouton « Planifier la plongée suivante » sous chaque plan, autant de fois que
    voulu ; « Changer » rouvre les réglages de la plongée précédente). Les résultats disent ce que la plongée précédente coûte en
    paliers, ou de combien elle réduit la limite sans palier, et la part de CNS et d'OTU qui reste. Le modèle ne compte que le
    gaz dissous, pas les bulles : l'effet devient presque nul après 3 ou 4 h, contrairement aux tables MN90.
- **Triangle de Dalton** : MOD, best mix (nitrox ou trimix selon l'END) et PPO2.
- **Calculateur de SAC** : consommation en surface à partir des pressions, du bloc, du temps et de la profondeur
  moyenne ; le résultat peut alimenter le planificateur.
- **Carnet de plongée** : chacun relie son propre cloud Subsurface et consulte ses plongées en lecture seule.
  - **Liste** : n°, date, lieu, durée, profondeur max, SAC ; recherche et tri par colonne.
  - **Carte** : toutes les plongées géolocalisées, regroupées par site.
  - **Stats** : nombre de plongées et temps cumulé, plongées par an et par mois, profondeur, durée et SAC (moyenne et
    max), tranches de profondeur (0-20, 20-30, 30-40, 40-60 m), avec ou sans paliers, température de l'eau, records,
    sites les plus plongés.
  - **Filtres** communs aux trois onglets : année, lieu, profondeur max, durée.
  - **Fiche de plongée** : profil, mini-carte de la position, blocs et gaz, SAC, binôme, notes, lien vers Plans,
    calcul de SAC en un geste.
  - **Graphique plein écran**, en paysage (tourné automatiquement si le téléphone est tenu droit) : profil avec plafond
    de déco et changements de gaz ; courbes au choix, chacune dans sa bande sous le profil (température, SAC
    instantanée, vitesse verticale, NDL / TTS, paliers restants au total), aucune par défaut ; toucher ou glisser affiche la
    profondeur et les infos choisies à ce moment de la plongée.
- **Organisation de plongée** : prévisions sur 7 jours pour un lieu au choix : port (recherche par nom), point au
  large (touché sur la carte), site du carnet (ceux qui ont des coordonnées) ou lieu récent.
  - Sous chaque jour, vagues et vent moyen les plus forts prévus (tous modèles choisis confondus) ; résumé de la
    journée choisie et heure actuelle repérée sur les courbes.
  - Hauteur des vagues par modèle, au choix : ECMWF WAM, GFS Wave (NOAA), Météo-France MFWAM, DWD EWAM et GWAM.
  - Vent moyen et rafales par modèle : ECMWF IFS, GFS, Météo-France (Arome/Arpege), ICON (DWD).
  - Marée : hauteur d'eau prévue (modèle global, approchée près des côtes) et heures des pleines et basses mers,
    avec lien vers les horaires officiels du SHOM (maree.shom.fr, pas d'API gratuite).
  - Tableau toutes les 3 heures : vagues, houle, vent, air, pluie, température de l'eau.
  - Source : API Open-Meteo (marine, forecast, geocoding), gratuite pour un usage non commercial, sans clé, données
    CC BY 4.0. Lieu, lieux récents et modèles choisis restent sur le téléphone (`scylio-sortie-v1`).
- **Check lists** du matériel : plusieurs listes modifiables (groupes, éléments, duplication, réorganisation).

Les réglages, listes et le carnet restent enregistrés sur le téléphone (localStorage).

## Sans réseau

- À la première ouverture avec du réseau, `sw.js` (service worker) garde l'appli sur l'appareil : elle s'ouvre ensuite en
  mode avion ou au large. La note en bas de l'accueil dit « Scylio s'ouvre même sans réseau » quand tout est enregistré.
  Sur iPhone, l'icône de l'écran d'accueil et Safari peuvent avoir des copies séparées : ouvrir une fois l'icône avec du réseau.
- Marchent hors ligne : planificateur, Dalton, SAC, check lists, carnet déjà synchronisé (graphique plein écran compris).
  Demandent internet : prévisions, fonds de carte, synchro du carnet.
- Mises à jour : avec du réseau, la version en ligne passe toujours en premier et remplace la copie. La copie sert si le
  réseau manque, si GitHub est en panne ou si la réponse met plus de 3 s. Rien à changer dans `sw.js` quand `index.html` change.
- **Tout nouveau fichier chargé par `index.html` doit être ajouté à la liste `FICHIERS` de `sw.js`**, sinon il manquera hors ligne.

**Sauvegarde** (en bas de l'accueil) : exporte dans un fichier JSON les check lists (cases cochées comprises), les
réglages des outils, les lieux et l'e-mail du carnet, et les réimporte. Le mot de passe Subsurface, les plongées et une
adresse de relais personnalisée n'y sont pas : le carnet est à relier après un import. L'import remplace les listes et
réglages du téléphone, mais garde un carnet déjà relié.

## Carnet Subsurface : fonctionnement

- Le carnet du cloud Subsurface est un dépôt git (`https://ssrf-cloud-eu.subsurface-divelog.org/git/<e-mail>`,
  branche = e-mail en minuscules ; serveurs de secours e2, us, u2, comme l'appli Subsurface). Scylio le clone dans le navigateur avec isomorphic-git (`lib/scylio-git.min.js`) et lit le format
  Subsurface en JavaScript (fonction `ssDives` d'`index.html`).
- Le cloud Subsurface n'autorise pas les appels directs depuis une page web (CORS) : les requêtes passent par un relais
  Cloudflare Worker (`relais/worker.js`), en lecture seule, limité aux hôtes Subsurface et à l'origine
  https://gibetcsh.github.io. Les identifiants y transitent en HTTPS sans y être stockés. Déploiement : voir
  [relais/README.md](relais/README.md). Adresse par défaut : constante `RELAIS` d'`index.html`.
- E-mail et mot de passe Subsurface restent sur le téléphone ; rien n'est publié sur ce dépôt. Mise à jour automatique
  à l'ouverture si la dernière date de plus de 6 h, ou bouton « Mettre à jour ».
- Liste, carte et stats utilisent un résumé de chaque plongée (localStorage). Le graphique plein écran relit les mesures
  complètes de l'ordinateur dans la copie git locale (IndexedDB, via lightning-fs ; deux bases utilisées à tour de rôle,
  pour qu'une synchro interrompue n'efface pas la précédente) ; Subsurface n'écrivant une valeur
  que quand elle change, chaque mesure est reportée d'un échantillon à l'autre. PPO2 en circuit ouvert : gaz courant
  (bloc 1 puis changements de gaz) × pression absolue, ou consigne / capteur si l'ordinateur les enregistre.
  SAC instantanée : baisse de pression de chaque bloc équipé d'un capteur × son volume, sur une fenêtre de 2 min, divisée
  par la pression absolue moyenne. Vitesse verticale : variation de profondeur sur 20 s (positive = remontée).
  Paliers restants (total) : TTS de l'ordinateur moins la remontée à 10 m/min, ou à défaut le palier en cours.
- SAC d'une plongée : gaz consommé dans les blocs dont Subsurface connaît volume et pressions, divisé par durée ×
  (1 + profondeur moyenne / 10). Paliers : d'après le passage en déco enregistré par l'ordinateur.

## Dépannage du carnet

- « Le cloud Subsurface refuse cet e-mail ou ce mot de passe (401) » : les identifiants sont faux. Les vérifier dans
  Subsurface (Préférences > Cloud) ; l'e-mail est toujours utilisé en minuscules.
- « Le compte existe mais le cloud ne contient encore aucune plongée » : enregistrer le carnet dans le cloud depuis
  Subsurface, puis réessayer.
- « Le relais a refusé la requête (403…) » : l'adresse du relais ou son code est en cause (voir `relais/README.md`).
- Journaux du relais : tableau de bord Cloudflare > Workers & Pages > `scylio-relais` > **Logs** (activer, puis suivre
  en direct). Chaque requête y apparaît avec son code de réponse ; le mot de passe n'y figure pas.

## Organisation du dépôt

| Chemin | Contenu |
|---|---|
| `index.html` | toute l'appli (HTML, CSS, JS), constante `VERSION` |
| `CHANGELOG.md` | historique des versions et règle de numérotation |
| `manifest.webmanifest` | nom, icônes et affichage de l'appli installée (Android) ; chemins relatifs, indépendants du nom du dépôt |
| `sw.js` | copie de l'appli sur l'appareil, pour l'ouvrir sans réseau |
| `fonts/` | polices Barlow et Barlow Condensed (licence OFL) |
| `icons/` | icônes iPhone et Android (`icon-maskable-512.png` : roussette réduite pour les masques ronds d'Android), favicon |
| `lib/` | bibliothèques embarquées (isomorphic-git, Leaflet), licences et reconstruction dans `lib/README.md` |
| `relais/` | relais Cloudflare du carnet et son guide de déploiement |
| `verification/` | comparaison du moteur de déco avec DecoTengu (plongée simple, multi-niveaux et gaz de transit) et Subsurface |
