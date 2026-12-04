# Rapport de vérification AdSense, SEO et confidentialité

**Vérification effectuée le 4 décembre 2026** sur le dépôt et le site public `https://stafprint.com`.

## 1. Google AdSense et `ads.txt`

| Vérification | Résultat |
| --- | --- |
| `google-adsense-account` | Présente dans `src/routes/__root.tsx` avec l’identifiant éditeur attendu. |
| Script AdSense | Présent dans le `<head>` du HTML de production : `adsbygoogle.js?client=ca-pub-9682293308540812`, avec `async` et `crossorigin="anonymous"`. Il était déjà intégré; aucune seconde balise n’a été ajoutée. |
| `https://stafprint.com/ads.txt` | **200 OK**, type `text/plain`; contient `google.com, pub-9682293308540812, DIRECT, f08c47fec0942fa0`. |
| Domaine du compte AdSense | Le site public utilise bien `stafprint.com`. L’accès au tableau de bord AdSense n’est pas disponible ici : son association effective au compte reste à confirmer dans le compte. |

## 2. Rendu serveur des pages

La précédente affirmation selon laquelle ces pages n’avaient pas de loader était incorrecte. Les routes d’accueil, articles, services, FAQ, réalisations et ressources ont déjà des loaders qui préchargent les données avec `prefetchPublicResources`; leurs composants réutilisent ces données côté client. Le HTML de production consulté contient les titres, cartes et aperçus d’articles et de ressources, pas uniquement des squelettes.

Les délais de 400 ms dans les pages de listes sont appliqués lors des changements de filtres/recherche après le montage, pas au premier rendu. Le préchargement utilise toutefois `Promise.allSettled` : si l’API échoue, certaines données peuvent manquer et l’erreur est journalisée. La disponibilité de l’API reste donc un prérequis opérationnel.

Un problème réel a été relevé dans le HTML initial de production : les compteurs de la page d’accueil affichaient `0+`, car `Counter` commençait toujours à zéro. Le composant initialise maintenant la valeur rendue au nombre final, puis lance l’animation depuis zéro lorsqu’il entre dans le viewport. Cette correction prendra effet après déploiement.

## 3. URLs canoniques et indexation

La précédente description des canonicals était également périmée :

- `__root.tsx` ne définit pas de canonical global. Les routes publiques définissent leur propre canonical avec `buildShareUrl`.
- Les routes `/`, `/about`, `/articles`, `/services`, `/faqs`, `/projects`, `/tools/ressources`, `/ethique` et `/legal/privacy` ont toutes répondu **200** lors du contrôle; chacune renvoyait une canonical absolue sur `https://stafprint.com` correspondant à sa route.
- `VITE_LANDING_URL` est `http://localhost:3000` dans le `.env` local et `https://stafprint.com` dans `BD/.env.production`. Les canonicals observées en production confirment que le domaine public est utilisé pour le rendu serveur.
- `/search` est en `noindex` et n’a pas besoin d’une canonical de référencement. La page de suivi de candidature `/careers/check-offer` exposait des paramètres email/token sans `noindex`; elle est maintenant marquée `noindex,nofollow`.

## 4. Confidentialité et consentement

Le rapport précédent citait une phrase affirmant l’absence de cookies publicitaires tiers; cette phrase n’existe plus dans les pages légales actuelles. La politique de confidentialité décrit déjà Google AdSense et Meta Pixel. Les mentions légales ont maintenant une entrée Meta Pixel indiquant les données mesurées, la finalité, Meta Platforms Ireland et le lien vers la politique de Meta; les sous-traitants ont été harmonisés dans la politique de confidentialité.

Le bandeau et le Consent Mode Google utilisent les quatre signaux (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`). **Le bandeau actuel ne désactive toutefois pas Meta Pixel lorsque l’utilisateur choisit « Refuser ».** Le texte du bandeau l’indique désormais explicitement au lieu de laisser entendre que ce choix bloque aussi le pixel.

La mise en place d’un consentement granulaire pour Meta et la vérification d’une éventuelle exigence de CMP certifiée pour les visiteurs EEE/Royaume-Uni/Suisse sont reportées, comme demandé.

## 5. Outils et pages de test

- `src/data/tools.ts` contient sept outils disponibles; aucun module « Bientôt disponible » n’y figure. La précédente mention de trois modules à venir était erronée.
- Les routes de test renvoient **404** en production grâce à leur loader. Elles ne sont donc pas accessibles publiquement sur le site déployé, même si certaines contiennent encore du texte de test dans le code.
- Aucune référence à l’ancien domaine `stafprintcenter.com` n’a été trouvée dans `src/routes/tests`.

## 6. À faire plus tard

1. Décider et mettre en œuvre une gestion de consentement adaptée pour Meta Pixel; confirmer les exigences applicables selon les zones géographiques desservies.
2. Réévaluer la valeur éditoriale et l’originalité du contenu avant toute nouvelle demande AdSense. Il n’existe pas de nombre fixe d’articles garantissant l’acceptation : la décision appartient à Google.
3. Vérifier dans le tableau de bord AdSense que `stafprint.com` est bien le domaine déclaré et que le compte est prêt pour l’examen.

## 7. Déploiement Meta Pixel

Les variables `VITE_META_PIXEL_ID` et `VITE_META_DOMAIN_VERIFICATION` sont renseignées dans les fichiers locaux, mais `.env` et `BD/` sont ignorés par Git. Le HTML actuellement servi en production ne contient pas la balise `facebook-domain-verification`; le bundle servi n’inclut pas encore l’intégration Pixel vérifiée dans le dépôt. Il faut configurer ces variables dans l’environnement de build de production, puis déployer.

La valeur de vérification de domaine n’est pas un secret. Elle est conservée dans une variable uniquement pour respecter le comportement demandé : n’ajouter la balise `<meta>` que si la valeur est renseignée. Le préfixe `VITE_` signifie qu’elle est publique dans le HTML généré.

Après déploiement, vérifier dans le code source de la page d’accueil la balise de vérification et confirmer les événements Meta avec Pixel Helper, puis dans « Tester les événements » du Gestionnaire d’événements.
