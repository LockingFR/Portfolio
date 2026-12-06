# Nikolaz Voisson · Portfolio

Portfolio et pages de prestations prérendus avec Astro. La fonction Vercel `api/message.ts` traite le contact et les demandes de devis. Les images et les polices sont servies localement.

## Aperçu et tests

Node.js 24 est requis. Depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
npm ci
npm run check
npm test
npm run build:local
npm run preview
```

Ouvrir [l’aperçu sur ce poste](http://127.0.0.1:4327/). Le serveur écoute sur la boucle locale et simule les envois. Les redirections et les en-têtes de l’aperçu reprennent `vercel.json`.

`npm run dev` sert les pages pour la mise au point. Les tests d’envoi simulé et de redirection passent par l’aperçu complet.

## Contenu et tarifs

Les projets, les prestations et les tarifs sont définis dans `src/data/site.ts`. La configuration livrée ne publie aucun tarif.

## Construction et environnements

`npm run build` produit `dist/`. Le préréglage générique Vercel sert ces fichiers ainsi que la fonction Node native `api/message.ts`. Garder les variables système Vercel accessibles au build et au runtime. Ne pas positionner `PORTFOLIO_LOCAL` sur Vercel.

- **Préproduction autorisée.** Configurer l’origine HTTPS exacte dans `PREVIEW_FORM_ORIGIN` et la boîte de test dans `CONTACT_TEST_TO`. Utiliser des paramètres Turnstile, Redis et Resend dédiés. Le domaine de la préproduction doit figurer dans le widget Turnstile configuré pour cette recette. La fonction refuse les boîtes de production et ajoute `[RECETTE]` au sujet. Les pages sont en `noindex`. Activer également la protection d’accès du déploiement.
- **Production.** Configurer des valeurs propres à la production. L’origine et le domaine Turnstile attendus sont ceux de `https://www.nikolazvoisson.com`. Les devis restent fermés par défaut. Après confirmation de la reprise d’activité et autorisation du propriétaire, renseigner `EDINAMIC_QUOTES_ENABLED=true` au build et au runtime. `CONTACT_TO` et `CONTACT_FROM` attendent chacun une seule adresse.
- **Variables.** Voir `.env.example`. Seule la clé publique du widget est utilisée dans le navigateur. Les clés d’API et le sel de limitation de débit restent côté serveur.

Les mentions légales et la politique de confidentialité sont des brouillons. Avant de publier le portfolio, valider les coordonnées d’édition et d’hébergement, les durées et les prestataires du mode de contact retenu. Recetter la réception réelle des messages dans la boîte autorisée de préproduction si le formulaire est actif, ou vérifier la boîte de contact si le site utilise le lien e-mail.

L’activité commerciale passe par Fowado (https://fowado.fr/) : `/edinamic/` et `/devis/` redirigent vers fowado.fr (voir `vercel.json`). Garder `EDINAMIC_QUOTES_ENABLED=false` en production pour fermer les devis et laisser les variables du formulaire absentes pour utiliser le contact par e-mail. Mettre à jour la politique de confidentialité avant de rouvrir les formulaires. Tout changement des réglages du site demande une nouvelle construction.

Les mentions légales utilisent `src/data/legal.ts` : identité (EI, nom commercial Fowado, SIREN, RCS) et adresse professionnelle y sont fixées. Le téléphone vient de `EDITOR_PRO_PHONE` (future ligne professionnelle) ou, en attendant, de `EDITOR_PUBLIC_PHONE` ; ces valeurs restent dans les variables Vercel Production et ne s’affichent pas en aperçu.
