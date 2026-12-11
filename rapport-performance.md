# Rapport : performance de la page d'achat ressource

## Résumé

La page `/tools/ressources/maitriser-canva-en-1-heure` a été mesurée en production dans un profil mobile Android simulé avec réseau 4G lent et CPU limité. Les données Clarity fournies restent la référence terrain : LCP 5,8 s, INP 520 ms, CLS 0,012. Cette session a également détecté plusieurs tâches longues de 150 à 634 ms.

La mesure locale ne remplace pas une campagne Lighthouse publiée : elle donne déjà les éléments bloquants, les tailles observées et l'emplacement du LCP dans les données Chrome. Les métriques après déploiement seront disponibles après nouvelle publication et collecte Clarity/Lighthouse.

## Mesures avant optimisation

Sur la production actuelle, avec profil mobile 390 x 844, réseau 4G limité, CPU x4 :

| Indicateur | Mesure |
|---|---:|
| TTFB HTML | 1 038 à 1 442 ms selon la passe |
| DOM content loaded | environ 2 640 ms |
| Chargement document observé | 3 818 à 11 467 ms selon le throttling de la passe |
| HTML | environ 11,8 Ko encodés |
| JS observé | environ 403 Ko encodés pour les ressources JS du premier chargement |
| Requêtes réseau observées | 36 ressources, dont plusieurs API |
| Long tasks | plusieurs tâches de 150 à 634 ms |

Deux candidats LCP Chrome ont été relevés :

1. L'image du logo du header : 7 142 px², environ 6,0 Ko puis supprimé du premier plan par les changements suivants.
2. Le paragraphe de description de la ressource : 90 336 px². Dans la mesure Clarity, le LCP terrain est communiqué à 5,8 s. L'image de couverture de la ressource ne fait pas partie du premier écran : elle est à environ 1260 px sur mobile et se charge plus tard.

Le CLS fourni est 0,012. Aucun mauvais déplacement dominant n'a été reproduit pendant la mesure courte.

## Scripts tiers avant optimisation

| Script | Emplacement | Poids observé | Effet |
|---|---|---:|---|
| `ai.stafprint.com/widget.js` | charge amont dans `__root.tsx` | durée locale 457 à 1 145 ms | bloque une tâche réseau tierce au chargement, initialise un assistant et peut rendre le bouton d'aide mobile moins disponible |
| Google AdSense | `/google-adsense.js`, injecte `pagead2.googlesyndication.com` | 528 octets pour le loader local | peut injecter le SDK publicitaire même hors traitement de vente si le consentement est accordé |
| Meta Pixel | `/meta-pixel.js`, injecte `connect.facebook.net/en_US/fbevents.js` | 910 octets pour le loader local | requis pour les événements publicitaires, mais chargé par le loader dès consentement |
| Microsoft Clarity | `/clarity.js`, injecte `clarity.ms/tag/zqes5ja1fj` | 638 octets pour le loader local | mesure les sessions et peut contribuer aux tâches/réseaux tiers |
| Google Fonts | `fonts.googleapis.com` + `fonts.gstatic.com` | feuille CSS 919 octets observés, plusieurs variantes | ajoutait des requêtes externes et des substitutions de polices |
| Google Tag Manager/Analytics | chargés à partir du consentement dans `CookieConsent.tsx` | variable; aucun GTM/GA injecté dans la passe observée | consentement analytique, mutations supplémentaires uniquement après acceptation |
| Cloudflare RUM | `cdn-cgi/rum` et script d'insights | variable | mesure de plateforme; sans contrôle applicatif direct |
| Turnstile | charge explicitement depuis les composants qui l'utilisent | variable | ne doit pas charger sur cette modale tant qu'il n'est pas nécessaire |

Les poids des fournisseurs distants ne sont pas entièrement visibles via le simple chargement local, notamment Pixel, AdSense et Clarity. Les poids ci-dessus distinguent donc les loaders locaux observables et les scripts distants actifs sous le réseau réel.

## Optimisations apportées

### Trafic publicitaire et publicité

- `public/google-adsense.js` ne charge plus AdSense sur une page détail de ressource ni dans une session publicitaire active.
- `public/spc-widget-loader.js` remplace le chargement amont du widget AI. Le widget est maintenant chargé après interaction ou idle pour les pages normales et n'est jamais chargé sur les détails de ressource ni les sessions pub.
- Les scripts Meta, Clarity et les cookies restent soumis à leurs garde-fous internes; les événements Pixel existants ne sont pas modifiés.
- Les modales ShareModal, CheckoutModal et les composants optionnels sont chargés à la demande au lieu d'être présents dans le premier rendu.

### Polices

- Les imports Google Fonts distants ont été retirés de `__root.tsx`.
- Six fichiers WOFF2 locaux sont inclus sous `public/fonts/`.
- Inter utilise les graisses 400, 600 et 700.
- Space Grotesk utilise les graisses 400, 600 et 700.
- `font-display: swap` est déclaré sur toutes les polices.
- Inter 400 et Space Grotesk 400 sont préchargées.

### Images et rendu mobile

- Le logo header reçoit `fetchPriority="high"` et conserve ses dimensions via ses classes CSS.
- L'image de couverture possède désormais des dimensions fixes 1600 x 900, `loading="lazy"` et `decoding="async"`.
- Les effets mobiles de flou sur les formes d'arrière-plan et sur le header ont été supprimés/réduits.
- Le panneau de prix a perdu son effet de flou sur mobile.
- Le footer ne charge plus son grand logo comme image anticipée.

### Hydratation

La source probable de React #418 est `AnnouncementsHost`: son état `dismissedIds` lisait `sessionStorage` dans l'initialiseur `useState`. Le serveur avait toujours une liste vide, tandis que le premier rendu client pouvait avoir une liste persistée différente, produisant un DOM initial différent.

Corrections :

- `dismissedIds` commence maintenant à `[]` sur serveur et client.
- `sessionStorage` est lu dans un `useEffect` après l'hydratation.
- `useIsAdSession`, `useIsMobile` et `MobileStickyAction` ont déjà des valeurs initiales neutres qui rendent identiquement côté serveur et premier rendu client.
- Aucun stockage non protégé n'est lu pendant le premier rendu de ces composants de vente.

Autres sources vérifiées :

- `useDarkMode` initialise `false` côté serveur et client puis synchronise après le montage.
- `FooterCopyright` utilise l'année courante et reste stable sous les années normales; elle doit être vérifiée autour du 31 décembre.
- Les prix, titres et ressources proviennent du loader SSR avant le rendu.

## Découpage et poids après build

Le build de production a réussi.

Sortie utile du nouveau build :

- `CheckoutModal-CYu-EH0j.js` : 40,18 Ko, 14,59 Ko gzip.
- `ShareModal-CThMqEzf.js` : 5,23 Ko, 2,11 Ko gzip.
- `styles-D_DLY2mY.css` : 165,09 Ko, 24,41 Ko gzip.
- Chunks principaux encore présents : `index` 416,19 Ko, `resolve-url` 645,10 Ko et `SiteShell` 231,63 Ko.

Le paiement et le partage sont désormais hors du rendu initial. Une preuve après déploiement doit vérifier que ces deux chunks ne sont téléchargés que lorsque les modales sont ouvertes ou préchargées par intention.

## Cache HTTP

Mesure production avant déploiement :

- HTML : `Cache-Control: no-cache`, avec Netlify Durable/Edge et Cloudflare devant; les requêtes ont été vues comme `miss/bypass/revalidate` selon les versions.
- Assets `/assets/*` : `public, max-age=31536000, immutable`.
- `_headers` local ajoute maintenant `Cache-Control: public, max-age=31536000, immutable` pour `/fonts/*`.
- `_headers` conserve `Cache-Control: public, max-age=0, must-revalidate` pour les HTML.

Les noms d'assets Vite avec hash permettent un cache annuel sûr. Le HTML reste revalidé. Le cache Netlify/Cloudflare doit être purgé seulement si les fichiers HTML déployés conservent l'ancien manifeste après une mise en ligne.

## Retours au tap

Le bouton « Acheter · prix » est rendu directement dans `Header.tsx`, sans dépendance à un chargement lazy. CheckoutModal est préchargé au survol/toucher, puis rendu immédiatement lors du clic; il reste disponible même si le chunk n'est pas encore arrivé grâce au `Suspense` et à l'import déjà initié.

Les éléments cliquables ont été vérifiés dans le code :

- bouton principal acheter;
- bouton flottant acheter;
- bouton partager;
- boutons Annuler/Continuer;
- liens de navigation.

ShareModal reste hors du premier rendu, mais le clic tente son ouverture après préchargement. Aucun `onClick` ne dépend d'un chargement externe avant l'ouverture.

## Vérifications à faire en production

1. Ouvrir `https://stafprint.com/tools/ressources/maitriser-canva-en-1-heure?utm_source=facebook&utm_medium=paid`.
2. Mesurer un profil Android mobile avec 4G lente et CPU x4 : LCP, INP, TBT/TBT simulé, TTFB, nombre de requêtes, taille JS encodée.
3. Confirmer dans Lighthouse que le LCP est la description ou le contenu principal attendu et non le logo.
4. Ouvrir DevTools Network et vérifier qu'AdSense, `googlesyndication.com`, `ai.stafprint.com/widget.js` et les fournisseurs publicitaires sont absents sur les sessions pub si cette page de détail est visitée.
5. Vérifier que `CheckoutModal-CYu-EH0j.js` n'est pas chargé avant le premier clic sur Acheter.
6. Vérifier que `ShareModal-CThMqEzf.js` n'est pas chargé avant le premier clic sur Partager.
7. Déclencher Acheter après un premier chargement froid et confirmer une ouverture immédiate, sans clic mort.
8. Vérifier avec Meta Pixel Helper/Network que `InitiateCheckout`, `CheckoutModalOpen`, `Purchase` et leur déduplication restent cohérents; aucun changement n'a été appliqué aux événements ou à la déduplication.
9. Rechercher React #418 dans la console après navigation directe, navigation SPA et plusieurs rechargements avec/ sans annonce/sessionStorage.
10. Vérifier le cache HTML avec `curl -I`, puis les assets `/assets/*` et `/fonts/*`. Attendre que le CDN serve les nouveaux hashes.
11. Relancer Clarity sur Android Côte d'Ivoire et comparer LCP, INP, CLS, clics morts, PageView de destination et taux d'arrivée à FedaPay.

## Risques

- Les mesures après déploiement sont nécessaires pour confirmer une amélioration réelle : aucun serveur preview local Nitro n'a pu démarrer, donc les chiffres après build ne sont pas des chiffres de performance terrain.
- La différenciation de session pub côté client peut prendre un effet dans `useEffect`; les scripts locaux externes vérifient directement l'URL ou leur sessionStorage, mais peuvent réagir à des SPA dans un délai très court.
- Le lazy loading reste dépendant du réseau; le préchargement au toucher réduit cette fenêtre, mais ne garantit pas zéro latence sur un réseau 2G.
- Les polices locales ajoutent 6 fichiers mais les préchargées servent les variantes les plus utilisées; des variantes supplémentaires restent disponibles sans requête Google.
- Aucun cache HTML public longue durée n'a été ajouté, afin de conserver les mises à jour rapides du SSR.
