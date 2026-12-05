# Rapport de vérification — Meta Pixel et paiements FedaPay

Aucun fichier n’a été modifié lors de l’inspection ayant produit ce rapport. Les extraits ci-dessous correspondent au code alors présent dans le dépôt. La validation en production des événements est celle rapportée par l’utilisateur.

## 1. Chargement

Il n’y a pas de `index.html` dans le projet Landing. TanStack Start génère le `<head>` depuis [`src/routes/__root.tsx`](./src/routes/__root.tsx#L59), où le script est déclaré :

```tsx
scripts: [
  { src: "/meta-pixel.js" },
```

Le shell place `HeadContent` dans `<head>` et les scripts d’application via `Scripts` dans `<body>` ([`src/routes/__root.tsx`](./src/routes/__root.tsx#L160)). Le Pixel est donc déclaré avant les scripts d’application.

Contenu complet de [`public/meta-pixel.js`](./public/meta-pixel.js#L1) :

```js
(function () {
  if (location.hostname !== "stafprint.com" && location.hostname !== "www.stafprint.com") return;

  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  fbq.disablePushState = true;
  fbq("set", "autoConfig", false, "1138576258815785");
  fbq("init", "1138576258815785");
  fbq("track", "PageView");
})();
```

La garde limite le Pixel aux deux noms d’hôte de production. `disablePushState` et `autoConfig` désactivent le suivi automatique des navigations et clics; le premier `PageView` reste explicitement envoyé par le script.

## 2. Helper et PageView

Contenu complet de [`src/lib/pixel.ts`](./src/lib/pixel.ts#L1) :

```ts
import { reportError } from "@/lib/error/reporting";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function reportPixelError(error: unknown) {
  try {
    reportError(error, { boundary: "meta-pixel" }, { handled: true });
  } catch {
    return;
  }
}

function isPixelAvailable() {
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

function track(event: string, parameters?: Record<string, unknown>, eventID?: string) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return false;

  try {
    if (eventID) {
      window.fbq?.("track", event, parameters, { eventID });
    } else {
      window.fbq?.("track", event, parameters);
    }
    return true;
  } catch (error) {
    reportPixelError(error);
    return false;
  }
}

function resourceParameters(slug: string, value: number) {
  return {
    content_type: "product",
    content_ids: [slug],
    currency: "XOF",
    value,
  };
}

export function pageView() {
  track("PageView");
}

export function viewContent(slug: string, value: number) {
  track("ViewContent", resourceParameters(slug, value));
}

export function initiateCheckout(slug: string, value: number) {
  track("InitiateCheckout", resourceParameters(slug, value));
}

function readPurchaseStorage(storageName: "sessionStorage" | "localStorage", key: string) {
  try {
    return window[storageName].getItem(key);
  } catch (error) {
    reportPixelError(error);
    return null;
  }
}

function writePurchaseStorage(storageName: "sessionStorage" | "localStorage", key: string, value: string) {
  try {
    window[storageName].setItem(key, value);
  } catch (error) {
    reportPixelError(error);
  }
}

function hasPurchaseBeenTracked(eventID: string) {
  const key = `spc:meta-pixel:purchase:${eventID}`;
  if (readPurchaseStorage("sessionStorage", key) || readPurchaseStorage("localStorage", key)) return true;
  writePurchaseStorage("sessionStorage", key, "1");
  writePurchaseStorage("localStorage", key, "1");
  return false;
}

function clearPurchaseTracking(eventID: string) {
  const key = `spc:meta-pixel:purchase:${eventID}`;
  for (const storageName of ["sessionStorage", "localStorage"] as const) {
    try {
      window[storageName].removeItem(key);
    } catch (error) {
      reportPixelError(error);
    }
  }
}

export function purchase(slug: string, value: number, eventID: string) {
  if (!isPixelAvailable() || hasPurchaseBeenTracked(eventID)) return;

  if (!track("Purchase", resourceParameters(slug, value), eventID)) {
    clearPurchaseTracking(eventID);
  }
}
```

L’abonnement exact se trouve dans [`src/router.tsx`](./src/router.tsx#L16) :

```tsx
let isInitialResolution = true;
router.subscribe("onResolved", () => {
  if (isInitialResolution) {
    isInitialResolution = false;
    return;
  }

  pageView();
});
```

Le script statique envoie le `PageView` du chargement initial. L’abonnement ignore la première résolution du routeur, puis envoie un événement à chaque résolution suivante. Le suivi automatique de `pushState` est également désactivé dans le Pixel.

## 3. InitiateCheckout

Dans [`src/components/pages/tools/resources/detail/Header.tsx`](./src/components/pages/tools/resources/detail/Header.tsx#L110), le clic sur « Payer avec FedaPay » fait exactement ceci :

```tsx
onClick={() => {
  initiateCheckout(resource.slug, resource.price);
  setIsCheckoutOpen(true);
}}
```

La valeur vient de `resource.price`, champ numérique de `APIResource` défini dans [`src/data/resources.ts`](./src/data/resources.ts#L6). Il s’agit du prix courant transmis par les données de la ressource, pas de `originalPrice`.

Ce clic **n’ouvre pas encore FedaPay** : il envoie l’événement et affiche la modale. Après saisie de l’adresse e-mail, [`src/components/pages/tools/resources/detail/CheckoutModal.tsx`](./src/components/pages/tools/resources/detail/CheckoutModal.tsx#L20) effectue le checkout puis redirige :

```tsx
const checkout = await createResourceCheckout(resource.slug, { email, firstName, lastName });
if (!checkout.paymentUrl) {
  throw new Error("Le lien de paiement n'a pas été fourni.");
}

storeResourceCheckoutId(resource.slug, checkout.id);
window.location.assign(checkout.paymentUrl);
```

Il s’agit d’une navigation de la page, pas d’une popup ni d’un widget. Le code n’ajoute pas de délai intentionnel entre la réception du lien et la redirection.

## 4. Purchase

L’appel exact se trouve dans [`src/components/pages/tools/resources/look/PaymentLook.tsx`](./src/components/pages/tools/resources/look/PaymentLook.tsx#L97) :

```tsx
const isApproved = payment?.status.toLowerCase() === "approved" && payment.payableType === "resource";

useEffect(() => {
  if (!isApproved || !payment || !resource.id || payment.payableId !== resource.id) return;
  purchase(resource.slug, payment.amount, payment.id);
}, [isApproved, payment, resource.id, resource.slug]);
```

**Réponse à la question sur `?status=approved` : non**, ce paramètre seul ne peut pas déclencher `Purchase`. Le statut URL n’entre pas dans `isApproved`; l’appel exige les données de transaction obtenues du backend, avec statut `approved`, type `resource` et ID de ressource correspondant.

### Retour FedaPay et vérification

- Le contrôleur lit `FEDAPAY_RETURN_RESOURCE_URL` depuis [`Back/config/fedapay.php`](../Back/config/fedapay.php#L11). La valeur de production n’est pas versionnée dans le dépôt; le rapport ne peut donc pas certifier l’URL complète configurée.
- Pour le checkout d’une ressource, [`Back/app/Http/Controllers/Api/Public/Resources/CheckoutController.php`](../Back/app/Http/Controllers/Api/Public/Resources/CheckoutController.php#L68) remplace `{slug}` dans cette URL, puis la passe au service de paiement.
- La page frontend `/tools/ressources/$slug/look` valide les paramètres optionnels `status`, `id` et `transaction` dans [`src/routes/tools/ressources/$slug/look.tsx`](./src/routes/tools/ressources/$slug/look.tsx#L8). `status` est affiché comme texte de retour; il n’accorde pas l’approbation.
- La page cherche d’abord l’ID SPC conservé en `sessionStorage`, puis le paramètre `transaction`, puis `id` s’il a le format UUID interne. Elle appelle ensuite `fetchResourcePayment(candidate)` ([`PaymentLook.tsx`](./src/components/pages/tools/resources/look/PaymentLook.tsx#L30)).
- La fonction frontend appelle `GET /api/v1/public/payments/{id}` : `resolveApiUrl` transforme `/api/...` en `/api/v1/...` ([`src/lib/api/resolve-url.ts`](./src/lib/api/resolve-url.ts#L6)).

Le backend déclare notamment ces routes dans [`Back/routes/api/public/payments.php`](../Back/routes/api/public/payments.php#L8) :

```php
Route::prefix('v1/public/payments')->group(function () {
  Route::post('fedapay/webhook', FedaPayWebhookController::class);
  Route::get('{id}/invoice', InvoiceController::class)->middleware('throttle:30,1');
  Route::get('{id}', StatusController::class)->middleware('throttle:60,1');
});
```

`StatusController` retrouve la transaction interne, demande sa synchronisation, puis renvoie la ressource JSON ([`StatusController.php`](../Back/app/Http/Controllers/Api/Public/Payments/StatusController.php#L26)) :

```php
$transaction = PaymentTransaction::findOrFail($id);

try {
  $transaction = $synchronizer->sync($transaction);
} catch (Throwable $exception) {
  report($exception);
}

return new PaymentTransactionResource($transaction);
```

Le webhook est `POST /api/v1/public/payments/fedapay/webhook`. Il vérifie la signature FedaPay, retrouve la transaction interne et appelle le même synchroniseur ([`FedaPayWebhookController.php`](../Back/app/Http/Controllers/Api/Public/Payments/FedaPayWebhookController.php#L30)). Le synchroniseur relit le statut réel chez FedaPay si la transaction n’a pas déjà été traitée; `approved` devient le statut interne `Approved` ([`PaymentSynchronizer.php`](../Back/app/Support/Payments/PaymentSynchronizer.php#L22)).

La ressource JSON expose notamment `id`, `status`, `amount`, `currency`, `payableType` et `payableId` ([`PaymentTransactionResource.php`](../Back/app/Http/Resources/PaymentTransactionResource.php#L8)). **Le champ d’identifiant renvoyé est `id`, pas `transaction_id`.** Le frontend utilise cet `id` SPC comme identifiant de l’achat.

### Automatique ou validation admin

Pour les ressources numériques, le code prévoit une validation **automatique**, par webhook et/ou consultation de l’API de statut qui synchronise avec FedaPay. La configuration des handlers est vide et précise que l’accès aux ressources se déduit du statut ([`fedapay.php`](../Back/config/fedapay.php#L20)); le rapport n’a trouvé aucune validation admin manuelle requise pour approuver ces achats.

Si une vérification manuelle est faite par l’utilisateur avec un identifiant SPC, la page appelle également l’endpoint de statut. `Purchase` part quand cette réponse backend fournit un paiement approuvé et correspondant à la ressource. Le texte `status` de l’URL ne suffit pas.

### EventID et anti-doublon

L’appel transmet `payment.id`, c’est-à-dire l’ID **interne SPC** de la transaction, comme `eventID` Meta — pas l’ID distant FedaPay. Le modèle de transaction utilise des UUID ([`PaymentTransaction.php`](../Back/app/Models/PaymentTransaction.php#L7)).

Avant l’envoi, `purchase()` cherche une clé contenant cet ID dans `sessionStorage` et `localStorage`; si elle existe, l’événement est ignoré ([`src/lib/pixel.ts`](./src/lib/pixel.ts#L75)). Cela protège notamment contre rechargement et retour arrière tant que le stockage reste disponible.

## Risques identifiés

- La valeur effective de `FEDAPAY_RETURN_RESOURCE_URL` est une configuration de déploiement : le dépôt ne permet pas de confirmer l’URL de retour réellement réglée en production.
- Si l’appel de synchronisation backend échoue, `StatusController` journalise l’erreur et renvoie la transaction telle qu’elle était. `Purchase` ne part alors pas; une nouvelle vérification sera nécessaire.
- La déduplication `Purchase` est côté navigateur. Si le stockage est bloqué ou effacé, un nouvel envoi reste possible. L’`eventID` permet une déduplication côté Conversions API si celle-ci est mise en place avec le même ID, mais le rapport n’a pas identifié d’envoi CAPI dans ce flux.
- `InitiateCheckout` utilise le prix frontend `resource.price`, tandis que le backend relit son propre prix en base lors de la création du paiement ([`CheckoutController.php`](../Back/app/Http/Controllers/Api/Public/Resources/CheckoutController.php#L80)). Une donnée frontend obsolète pourrait donc différer du montant effectivement facturé.
