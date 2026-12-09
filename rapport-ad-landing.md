# Rapport : page d'atterrissage publicitaire et exclusion des visites internes

## 1. Fichiers modifiés

- `public/ad-session.js` — détecte les paramètres d'entrée, expire une session Facebook après cinq minutes sans activité, suit les interactions et applique `interne=1/0` aux stockages du navigateur.
- `src/routes/__root.tsx` — charge ce script externe avant les chargeurs de suivi.
- `src/lib/ad-session.ts` — fournit `useIsAdSession()` avec lecture client uniquement et accès au `sessionStorage` protégé.
- `src/components/pages/tools/resources/detail/Header.tsx` — masque « Toutes les ressources » pour les sessions publicitaires.
- `src/components/site/HelpMenu/Menu.tsx` — masque le menu d'aide sur le détail d'une ressource pour ces sessions; `/look` reste exclu de cette règle.
- `public/meta-pixel.js` — bloque le chargement de `fbevents.js` si la visite est interne. Les événements et leur configuration restent inchangés.
- `public/clarity.js` — bloque le chargement de Clarity si la visite est interne, avant d'initialiser son script distant.
- `src/components/pages/tools/resources/home/Card.tsx` — rend toute la carte cliquable, ajoute un état pressé, l'indicateur de navigation et `preload="intent"`.
- `rapport-ad-landing.md` — ce rapport.

`src/lib/pixel.ts`, `CheckoutModal.tsx`, `public/_headers` et la logique des événements Pixel ne sont pas modifiés.

## 2. Détection des sessions

Au chargement du document, `/ad-session.js` examine l'URL d'entrée. `utm_source=facebook` (valeur insensible à la casse) ou la présence de `fbclid` écrit l'horodatage de la dernière activité dans `sessionStorage`, sous `spc:ad-session`. Les interactions, défilements et navigations renouvellent cet horodatage. Sans activité pendant **5 minutes**, le marqueur expire; une activité ultérieure ne le réactive pas. Le hook retire les éléments publicitaires au terme du délai, même si la page reste ouverte.

`useIsAdSession()` attend son effet client pour lire ce marqueur et revérifie l'URL d'entrée au cas où le script externe n'aurait pas encore fini de s'exécuter. Si `sessionStorage` est inaccessible, l'accès est intercepté : une URL d'entrée Facebook est tout de même reconnue pour la page courante, mais le statut et son délai ne peuvent pas être conservés après une navigation SPA qui retire les paramètres. Dans ce cas, le site ne plante pas; les éléments de campagne peuvent réapparaître après la navigation.

`?interne=1` écrit `spc:internal = "1"` dans `localStorage` et, en secours pour l'onglet courant, dans `sessionStorage`. `?interne=0` supprime les deux valeurs. Les chargeurs Meta et Clarity vérifient également le paramètre directement avant tout chargement distant; si le stockage est illisible sans paramètre explicite de réactivation, ils échouent de manière prudente et ne chargent pas le fournisseur.

Il n'existe pas de commande dans l'interface ni d'endpoint public pour changer le drapeau : l'application ne le modifie qu'en réponse à `interne=1` ou `interne=0`. Comme tout stockage client, la valeur reste consultable ou modifiable depuis les outils de développement du navigateur.

## 3. Hydratation et absence de clignotement

Le hook renvoie `null` pendant le rendu serveur et le premier rendu client, puis lit `sessionStorage` dans `useEffect`. Le lien de retour et le menu d'aide restent donc temporairement absents jusqu'à cette lecture, au lieu d'apparaître puis de disparaître sur une arrivée publicitaire. Un espace invisible conserve la largeur du lien pendant cette vérification, pour que « Partager » reste aligné à droite. Le rendu SSR et le premier rendu client sont identiques.

Limite : les visiteurs non publicitaires voient aussi ces éléments apparaître après l'effet client. C'est un bref retard volontaire pour éviter un flash incorrect. Le menu est masqué uniquement sur `/tools/ressources/:slug`; `/tools/ressources/:slug/look` conserve le bouton d'aide.

## 4. Vérifications manuelles

À tester sur le site déployé. Pour les vérifications sans UTM, ouvrir un nouvel onglet ou supprimer le marqueur de session, car `sessionStorage` persiste dans le même onglet.

1. `https://stafprint.com/tools/ressources/maitriser-canva-en-1-heure?utm_source=facebook&utm_medium=paid`
   - Résultat : pas de lien « Toutes les ressources » ni de bouton d'aide sur le détail.
   - Le même résultat est attendu avec `?fbclid=test`.
2. Ouvrir le même détail dans un nouvel onglet sans UTM ni `fbclid`.
   - Résultat : le lien de retour et le menu d'aide restent visibles.
3. Depuis une session publicitaire, ouvrir `/tools/ressources/maitriser-canva-en-1-heure/look?status=failed`.
   - Résultat : le bouton d'aide reste visible pour obtenir de l'assistance au paiement.
4. Ouvrir le détail avec `?interne=1`, puis vérifier l'onglet **Network** avec les filtres `fbevents.js` et `clarity.ms`.
   - Résultat : aucune requête vers ces scripts fournisseurs. Les fichiers locaux `/meta-pixel.js` et `/clarity.js` peuvent apparaître : ils contrôlent le drapeau avant d'injecter le script distant.
   - Sur `stafprint.com`, le Pixel Meta est concerné; son garde-fou d'hôte existant empêche déjà son chargement sur les autres hôtes.
5. Ouvrir le même URL avec `?interne=0` et recharger.
   - Résultat : le drapeau est supprimé et les fournisseurs peuvent se charger à nouveau. Clarity ne se charge que si le consentement cookies est accepté; le Pixel conserve sa restriction au domaine de production.
6. Dans la liste des ressources, toucher une carte sur mobile.
   - Résultat : la carte s'enfonce visuellement, toute sa surface navigue, puis son action affiche « Chargement… » et un indicateur tournant tant que TanStack Router n'a pas résolu la navigation.
7. Depuis une arrivée publicitaire, laisser la page sans interaction pendant cinq minutes.
   - Résultat : le statut expire et le lien de retour ainsi que le bouton d'aide réapparaissent. Refaire le test en interagissant avant l'échéance : le délai doit repartir de cette dernière activité.

`preload="intent"` est actif sur la carte. Dans la version TanStack Router installée, l'intention déclenche le préchargement au survol, au focus **et au `touchstart`**; le toucher mobile est donc couvert.

Les scripts ont été vérifiés avec `node --check` et des tests Node isolés couvrant les paramètres Facebook, `interne=1/0` et les gardes Meta/Clarity. ESLint et les diagnostics ciblés des fichiers TypeScript modifiés ne signalent pas d'erreur. Le `tsc --noEmit` global reste bloqué par l'erreur préexistante de route `/tests/ressources` dans `src/routes/tests/index.tsx:53`.

## 5. Audit du formulaire de paiement (lecture seule)

Le formulaire audité est `src/components/pages/tools/resources/detail/CheckoutModal.tsx`; il n'a pas été modifié.

- **Obligatoire avant FedaPay :** l'adresse e-mail (`type="email"`, `required`, `autoComplete="email"`). La validation native du navigateur s'applique.
- **Facultatifs :** prénom et nom. Le magasin n'envoie ces champs que s'ils contiennent une valeur non vide.
- **Téléphone :** aucun champ téléphone ni indicatif pays dans cette modale. Le prestataire de paiement peut en demander un après la redirection; ce comportement dépend de sa page et n'a pas été vérifié ici.
- **Anti-double soumission :** le bouton est désactivé pendant la préparation et affiche un état de chargement.
- **Erreurs :** l'erreur est annoncée avec `role="alert"`, mais le message d'exception du serveur est affiché tel quel; le repli est « Impossible de démarrer le paiement. »

Recommandations classées par impact :

1. **Élevé — clavier mobile et visibilité de l'action :** la modale est centrée (`variant="center"`) et son panneau n'a pas de hauteur maximale ni de défilement interne. Avec le clavier ouvert sur un écran bas, le bouton de continuation peut sortir de la zone visible. Tester sur petits mobiles; envisager un panneau limité à la hauteur dynamique de l'écran avec contenu défilant et action accessible.
2. **Élevé — ligne d'actions étroite :** les deux boutons sont alignés à droite sans passage en colonne. Sur petit écran, leurs libellés peuvent être comprimés ou revenir à la ligne. Envisager des boutons pleine largeur empilés sur mobile.
3. **Moyen — champs facultatifs visibles :** prénom et nom ajoutent deux champs avant paiement, même s'ils sont explicitement facultatifs. Vérifier s'ils sont nécessaires à la création du checkout; sinon, les retirer ou les présenter derrière une option secondaire.
4. **Moyen — erreurs de démarrage :** un message technique renvoyé par l'API peut être peu compréhensible. Conserver l'alerte accessible, mais traduire les cas connus en consignes concrètes et proposer de réessayer.
5. **À vérifier chez FedaPay — téléphone et indicatif :** aucun numéro n'est demandé dans cette modale; confirmer sur un vrai parcours mobile en Côte d'Ivoire si la page FedaPay exige ensuite un numéro ou un indicatif et si le pays est correctement présélectionné.
6. **Faible — clavier e-mail :** `type="email"` sélectionne généralement le clavier adapté et `autoComplete` est présent. Ajouter `inputMode="email"` et un `enterKeyHint` explicite pourrait rendre l'intention plus constante selon les navigateurs mobiles.

## 6. Risques et limites

- Le CSP n'a pas été touché. Les nouveaux scripts sont des fichiers externes du même site (`'self'`); aucun script inline n'a été ajouté. La CSP actuelle est en `Report-Only` et autorise déjà les domaines Clarity nécessaires.
- Le contrôle de `interne=1` bloque les requêtes fournisseurs dès l'entrée, avant l'injection de `fbevents.js` ou du script distant Clarity. Si les deux stockages sont bloqués, `?interne=1` bloque tout de même les fournisseurs pour cette page grâce au contrôle direct du paramètre, mais le choix ne peut pas persister après navigation/rechargement sans paramètre.
- `?interne=0` réactive les fournisseurs sous réserve des règles existantes : domaine de production pour Meta et consentement accepté pour Clarity.
- Le Pixel est inchangé : si `window.fbq` est absent, ses fonctions ne déclenchent pas d'événement; elles n'appellent pas `reportError` pour cette absence.
- Les tests réseau réels sur la page déployée restent nécessaires pour confirmer les requêtes du navigateur, la configuration FedaPay et la CSP effectivement servie par l'hébergeur.
