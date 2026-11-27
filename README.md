# Nikolaz Voisson · Portfolio et E-DInamic

Portfolio et pages de prestations prérendus avec Astro. La fonction Vercel `api/message.ts` traite le contact et les demandes de devis. Le site utilise des polices et des images servies localement.

## Aperçu complet

Node.js 24 est requis. Depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
npm ci
npm run check
npm run build:local
npm run preview
```

Ouvrir [l’aperçu local](http://127.0.0.1:4327/). Le serveur écoute sur la boucle locale et les demandes utilisent des résultats simulés. Aucun service externe de formulaire ne reçoit les données saisies. Les redirections et en-têtes chargés par l’aperçu proviennent de `vercel.json`.

`npm run dev` sert les pages pour la mise au point. Pour tester les envois et les redirections, utiliser l’aperçu complet.

## Contenu et tarifs

Les projets et prestations sont dans `src/data/site.ts`. Les WebP de présentation sont dans `public/media`. La déclaration `pricing` contient le drapeau de publication et les tarifs approuvés par identifiant de prestation. La configuration livrée masque les tarifs.

## Construction destinée à Vercel

`npm run build` produit `dist/`. Le fichier `vercel.json` utilise le préréglage générique de Vercel pour servir ces fichiers et la fonction native `api/message.ts`. Il contient les redirections permanentes depuis les anciennes pages de services, de sites et de devis.

Après validation du propriétaire, configurer les variables listées dans `.env.example` sur le projet Vercel. La clé publique Turnstile est utilisée par la compilation. Les paramètres et secrets du service d’envoi, de la vérification Turnstile et de la limitation Redis sont lus côté serveur. L’origine du formulaire et le nom d’hôte Turnstile doivent correspondre à `https://www.nikolazvoisson.com`.

Les mentions légales et la politique de confidentialité contiennent des points à confirmer avant publication. Valider les coordonnées professionnelles et de l’hébergeur, les conditions B2C si applicables et les modalités réelles de traitement avec les prestataires. Vérifier ensuite l’envoi depuis le domaine et la réception d’un message de test.
