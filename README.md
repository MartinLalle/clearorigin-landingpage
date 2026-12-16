# ClearOrigin — Landing page

Landing page marketing de [ClearOrigin](https://clearorigin.be) (traçabilité & conformité EUDR), rendue par **Next.js**. Projet indépendant de l'app ClearOrigin.

## Stack

- **Next.js 16** (App Router), pages générées au build (SSG)
- Contenu multilingue FR (défaut) / EN / ES / PT, dans le repo
- Hébergement Vercel

## Démarrer

```bash
npm install
npm run dev        # https://localhost:3000 (accepter le certificat au premier lancement)
```

Routes : `/` (FR), `/en/`, `/es/`, `/pt/`, et la simulation `/demo/` dans chaque langue.

## Contenu

Le contenu de la page d'accueil est dans `src/content/landing/home.<lang>.json` (une version par langue). Toute modification se fait dans ces fichiers, puis commit et déploiement.

La page empile les blocs du champ `body` :

1. `hero` — proposition de valeur + CTA
2. `benefits` — pourquoi (bénéfices / problème)
3. `steps` — comment (4 étapes, fil de traçabilité)
4. `features_grid` — la plateforme (webApp / PWA / vue importateur)
5. `social_proof` — preuves (stats, standards, témoignages)
6. `offer` — l'offre + bonus
7. `guarantees` — garanties
8. `faq` + `cta_final` — FAQ et appel à l'action final (demande de démo)

Le champ `component` de chaque bloc désigne son composant dans `src/components/sections/` (table dans `BlokRenderer.tsx`).

Images : les captures de l'app vont dans `src/content/screenshots/` ; le contenu les référence par `__ASSET__:<nom>.png`, et chaque image doit être déclarée dans `src/lib/content.ts`.

Les textes du header et du footer (bouton « Demander une démo », mentions) sont dans `src/lib/i18n.ts`.

## Simulation de la vue importateur (`/demo/`)

Le bouton « Explorer la vue importateur » du CTA final mène à `/demo/` (`/en/demo/`, `/es/demo/`, `/pt/demo/`) : une reproduction de la page publique d'un lot de l'app (`ImporterLotDetail`), servie par la landing elle-même, sans dépendre d'un environnement ClearOrigin. On peut approuver ou refuser le lot (rien n'est enregistré), ouvrir la grille de légalité des producteurs, cliquer dans la légende de la carte et lire le rapport de déforestation de chaque parcelle.

- Composants : `src/components/importer-demo/` (carte Leaflet, imagerie satellite Esri).
- Données : `src/content/importer-demo/`. Les parcelles et leurs rapports WHISP viennent d'un vrai lot de démo construit en local ; producteurs, documents et montants sont fictifs.
- Libellés : `app-strings.ts` reprend tels quels ceux de l'app (`Frontend/src/common/i18n/locales/*/translation.json`) ; `strings.ts` porte les textes propres à la simulation.
- La page est en `noindex`.

## Référencement (SEO / GEO) et mesure d'audience

- Domaine de production : `https://www.clearorigin.be` (`src/lib/site.ts`, modifiable par la variable `SITE_URL`). Toutes les URLs absolues en dérivent.
- `/robots.txt` (`src/app/robots.ts`) : tout est ouvert aux robots, IA comprises.
- `/sitemap.xml` (`src/app/sitemap.ts`) : les 4 pages de langue avec leurs hreflang. `/demo/` n'y est pas (noindex). C'est l'URL à soumettre dans Google Search Console (`https://www.clearorigin.be/sitemap.xml`).
- Chaque page de langue a sa canonique, ses hreflang, Open Graph et Twitter Card (image `public/og/clearorigin-og.jpg`, 1200×630).
- JSON-LD (`src/lib/seo.ts`) : organisation, site, logiciel et FAQ, construits depuis le contenu de la page. Tester avec le [Rich Results Test](https://search.google.com/test/rich-results).
- `/llms.txt` (`src/app/llms.txt/route.ts`) : résumé Markdown pour les assistants IA, généré depuis le contenu anglais.
- Balise Google du conteneur `GTM-K3DBKQVL` (`src/components/analytics/GoogleTag.tsx`, snippet fourni par Google, en tête du `<head>`) : chargée seulement quand `VERCEL_ENV=production` (ou `ENABLE_ANALYTICS=true`), au build.
- Consentement : Google Consent Mode v2. Tout est refusé par défaut ; le bandeau (`CookieConsent.tsx`) accorde `analytics_storage` si le visiteur accepte. Le choix est gardé dans `localStorage` et se modifie via « Cookies » dans le pied de page.

## Réservation de démo (HubSpot Meetings)

La section finale (`#cta`) affiche le calendrier de réservation HubSpot de BFConsult (`booking_url` du bloc `cta_final`, code d'intégration fourni par HubSpot) : `src/components/sections/BookingWidget.tsx`. Les boutons « Demander une démo » y mènent (`#cta`, `#booking`). Un lien ouvre le calendrier dans un nouvel onglet si l'intégration est bloquée.

Conversion : à chaque réservation réussie, le calendrier envoie le message `meetingBookSucceeded` ; la page pousse alors dans le dataLayer `{ event: 'demo_booked', booking_tool: 'hubspot_meetings', page_language }` (aucune donnée personnelle). Côté GTM : un déclencheur « Événement personnalisé » `demo_booked`, une balise « Événement GA4 » du même nom, puis marquer l'événement comme événement clé dans GA4.

## Déploiement

Vercel déploie `main` en production à chaque push, et chaque PR sur une URL de preview. Les pages sont générées au build : une modification du contenu est en ligne une fois le déploiement terminé.

Les variables d'environnement sont toutes optionnelles : `SITE_URL` (domaine, `https://www.clearorigin.be` par défaut) et `ENABLE_ANALYTICS=true` (balise Google hors production Vercel). Elles sont lues au build.

## Dépendances

Dependabot (`.github/dependabot.yml`) ouvre une seule PR par mois qui regroupe toutes les mises à jour. Vérifier que le build Vercel de la PR passe avant de la fusionner.
