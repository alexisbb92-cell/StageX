# Stage X

Conception technique de spectacles en 3D : lumière, son, vidéo, structures, effets, plans, planning et camions.

- **Sur ordinateur Windows** : [télécharger StageX.exe](https://alexisbb92-cell.github.io/StageX/telecharger/StageX.exe)
- **Sur téléphone ou dans un navigateur** : https://alexisbb92-cell.github.io/StageX/

Le programme Windows marche sans réseau. Quand il est connecté, il cherche les nouvelles versions à l'ouverture, puis toutes les dix minutes, et les installe tout seul (ou les propose si vous êtes en train de travailler). Il n'est pas signé : au premier lancement, Windows peut afficher un avertissement.

## Version 2027.01.02.3, 2 janvier 2027

- **Nouvelle étape « Implantation »**, dans les douze salles : Scène, Crash barrières, Parterre de chaises, Zones public, Équipements techniques, Sécurité et circulations, Analyse des collisions, Capacités et statistiques.
- **Nouvelle implantation** : on part d'un parterre vide, et l'appli demande « Souhaitez-vous installer des crash barrières dans cette salle ? ».
- **Scène** : dans les stades et arénas, on la glisse, tourne et agrandit dans la 3D, et on règle sa hauteur. Partout : scènes mobiles carrées ou rondes, avancées, extensions et B-stage.
- **Crash barrières dessinées au sol** : lignes, angles, arcs, courbes, main levée, rectangles, cercles, formes fermées, passages. Le tracé devient des barrières 3D (concert, Vauban ou clôture), avec sections, raccords et longueur comptés.
- **Parterres de chaises** : zone dessinée puis remplie sans dépasser, ou bloc par nombre de rangées. Rangées droites, quinconce, arc, allées, cinq modèles, chaises modifiables une par une, places pour fauteuils roulants.
- **Moteur de collision commun à tous les objets**, en trois dimensions, avec cinq priorités (sécurité des personnes, architecture, technique, organisation, confort), contacts autorisés et correction proposée. Un placement interdit est décalé ou refusé ; la conception libre reporte le contrôle à la fin.
- **Capacités et surfaces en direct**, configurations gardées, dossier PDF, liste loueur, plan des places et plan d'implantation.
- Jauges et règles sont des repères : à valider avec la salle et la commission de sécurité.

## Version 2027.01.02.2, 2 janvier 2027

- **Show à l'américaine adapté à la scène** : il tient compte de la position, de la direction et de la taille de la scène. Au centre en 360°, écran LED cylindrique, bord de scène LED, ponts, son, lasers, effets et totems sont répartis sur les quatre côtés, et le nom de l'artiste se lit de partout.
- Quand on déplace la scène, un show non modifié se refait tout seul pour la nouvelle position. Annuler revient en arrière.
- Les projecteurs d'une scène centrale jouent le même tableau de chaque côté, calé sur la musique.
- Les flammes automatiques restent à plus de 3 m des artistes.

## Version 2027.01.02.1, 2 janvier 2027

- **Placer la scène où vous voulez** dans les stades et arénas (Stade de France, Parc des Princes, Accor Arena, Plenitude Arena, courts Chatrier et Lenglen) : Installer, Scène. On la glisse sur le plan ou on touche le terrain dans la 3D, on la tourne, on règle sa taille. Le matériel et les barrières suivent.
- **Scène à 360°** : au centre, carrée ou ronde, avec le public tout autour, pelouse et tribunes comprises.
- **Écrans LED en cercle ou en arc** : Installer, Vidéo. Diamètre, ouverture, hauteur, image vers l'extérieur ou l'intérieur, pont du même diamètre et moteurs. Nombre de dalles et angle entre elles calculés, avec alerte hors de la plage du fabricant.
- Les murs LED courbes ont maintenant leur vraie épaisseur.

## Version 2027.01.01.1, 1er janvier 2027

- **Panneau Outils** (premier bouton à côté de la 3D), six onglets :
  - **Placer** : répéter un élément en ligne, en grille, en cercle ou sur un pont avec aperçu, aligner au centimètre, répartir à intervalles égaux, centrer sur l'axe de scène.
  - **Choisir** : sélection par rectangle (Maj + glisser), par référence, famille ou pont, sélections gardées.
  - **Coter** : cotes accrochées aux bouts des ponts et aux angles, notes épinglées dans la 3D.
  - **Lux** : carte d'éclairement au sol ou à hauteur de visage, face et contre de chaque artiste. Calcul théorique en blanc, sans les ombres.
  - **Vues** : points de vue gardés et planche PDF pour présenter le projet.
  - **Blocs** : un ensemble (pont équipé, kit, décor) se garde et se réutilise dans tous les projets, avec export et import.
- **Tableau du matériel** : chercher, trier, corriger noms et positions, renuméroter, verrouiller, export CSV. Quantités par référence avec secours, liste PDF pour le loueur.
- **Conduite avec bouton GO** : état suivant et précédent, consigne par état, conduite PDF pour la régie.
- **Import MVR** : projecteurs, positions, rotations et adresses depuis un autre logiciel.
- **Raccourcis clavier au choix**, avec détection des doublons.
- Dossier réorganisé, barre d'outils du téléphone et alertes corrigées.

## Version 2026.12.31.12, 31 décembre 2026

- **Tout suit la forme de la scène** : dans les salles au bord arrondi (Grande Seine, auditorium de la Seine Musicale, Sartrouville, Athénée), les barrières longent la courbe, et les subs, front fills, effets et rampes posés au bord s'alignent et se tournent avec elle.
- Pour un projet déjà commencé : Installer, Décors, « Suivre la forme de la scène ».

## Version 2026.12.31.11, 31 décembre 2026

- **Moteur 3D allégé** : ce qui est hors champ n'est plus dessiné, les objets lointains passent en version légère, l'image s'affine dès que la vue se pose. Sur une scène d'essai de 2 000 éléments : 35,4 millions de triangles par image avant, 6,6 millions après ; annuler passe de 705 à 42 millisecondes.
- **Centre de réglages** (bouton en haut à droite) : textures, ombres, reflets, lissage, ombres de contact, distance, matériaux, effets, limite d'images par seconde, quatre modes, mémoire, animations, densité, taille et place des outils. Un bouton mesure l'appareil et choisit les meilleurs réglages.
- **Moniteur** : images par seconde, temps par image, processeur, carte graphique, mémoires, polygones, textures, temps de chargement, avec un diagnostic qui propose des corrections.
- **Travail protégé** : brouillon écrit à chaque modification, 12 copies de secours, reprise de la scène après un arrêt brutal ou une panne de la carte graphique.
- **Modèles lourds** : les gros fichiers OBJ se lisent sans bloquer le logiciel, et tout modèle trop lourd est allégé à l'import.
- Le moteur se met en veille quand rien ne bouge.

- **Atelier de décors** (Installer, Décors) : on décrit un décor avec ses mots, il se construit en 3D sur la scène, puis on le retouche en parlant (« Agrandis les arbres de 30 % », « Remplace le sol par du béton noir »). Arbres, rochers, maisons, châteaux, structures métalliques, néons, écrans, mobilier : chaque élément est un vrai volume aux cotes réelles, à déplacer, tourner, redimensionner, recolorer, dupliquer ou grouper. Image de référence, bibliothèque de décors à réutiliser, export et import.
- L'atelier marche sans réseau avec son interprète intégré. Pour décrire n'importe quel décor librement, on peut y relier Claude avec sa propre clé d'API Anthropic, gardée sur l'appareil.

- **Déplacement libre à la souris** : on attrape l'élément choisi et il suit dans tous les sens, la molette règle la profondeur.
- **Barrières de concert** autour de la scène et de l'avancée, avec un couloir de sécurité vide.
- **Rien au sol dans le public** : les rappels sont toujours en l'air, au plafond ou en haut de grands totems entourés de barrières.
- **Sur ordinateur** : tous les panneaux s'ouvrent sur le côté, la 3D garde toute la hauteur.
- **Salles** : plus aucun public derrière la scène, sauf à l'auditorium de La Seine Musicale, salle à 360°.
- **Propagation du son dans la vraie salle** : le son suit les gradins, les balcons, les murs et le plafond, avec les échos et les retards des rappels. Échogramme à la place choisie, carte des places avec écho, claquement à écouter.
- **Moteurs** : toujours attachés à leur pont, ils ne se dégroupent plus.
- **Artistes** : deux retours posés d'office devant chacun, qui le suivent.
- **Zoom** : plus de butée en s'approchant.

- **Bouton « Rechercher les mises à jour »** : dans Dossier, dans le menu d'affichage et dans la recherche.

- **Faisceaux synchronisés dans le Show à l’américaine** : éventails, cage de lumière, vagues, pas à pas, treillis, plein feu, en bleu profond, blanc et ambre. Choisis tout seuls quand la musique s’y prête, ou à la main dans Show, Musique, Effets.
- **Morceau d’essai inclus** pour voir ces effets sans importer de son.

- **À la place de l’artiste** : la scène vue par ses yeux, face à une salle remplie.

- **Rendu photoréaliste** : lumière, rebonds, reflets, verre, brume et profondeur de champ calculés rayon par rayon, image jusqu'à 3 840 points.
- **Simulation sonore complète** : phase, retards, polarité, subs cardioïdes, réflexions, réverbération, zones mortes et trop fortes, comparaison de fréquences, propagation en 3D, rapport PDF.
- **Assistant d'implantation** : une phrase en français, le matériel est placé et les choix expliqués.
- **Vidéo** : une image ou une vidéo différente sur chaque écran.
- **Lumière** : iris et température de couleur.
- **Manipulation** : rotation sur les trois axes, échelle des décors, positions en m, cm ou mm, calques, copier-coller, chevauchements et passages libres signalés.
- **Modèles 3D** : dos des dalles LED, praticables, escaliers et machines à effets redessinés.
- **Interface** : couleurs, taille du texte, place et largeur du panneau, rubriques au choix.

Modèles et matières de l'atelier de décors : [Poly Haven](https://polyhaven.com) et [ambientCG](https://ambientcg.com), licence CC0, allégés pour l'appli.
