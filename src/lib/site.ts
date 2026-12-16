// Réglages du site public : domaine de production et mesure d'audience.

/**
 * URL absolue du site, sans `/` final. Sert aux canoniques, hreflang,
 * sitemap, robots.txt, Open Graph et JSON-LD.
 *
 * Domaine de production : www.clearorigin.be (le domaine nu redirige vers www). `SITE_URL` permet de le changer
 * sans toucher au code. Même en local et en preview, on pointe vers la
 * production : une preview ne doit jamais se déclarer canonique.
 */
export const SITE_URL = (
	process.env.SITE_URL?.trim() || 'https://www.clearorigin.be'
).replace(/\/+$/, '');

/** Conteneur Google Tag Manager de BFConsult (GA4 se configure dans GTM). */
export const GTM_ID = 'GTM-P7BVGD38';

/**
 * Charger GTM seulement sur le déploiement de production : ni en local,
 * ni sur les previews Vercel, pour ne pas fausser les statistiques.
 * `ENABLE_ANALYTICS=true` force le chargement hors Vercel.
 */
export function analyticsEnabled(): boolean {
	if (process.env.ENABLE_ANALYTICS === 'true') return true;
	return process.env.VERCEL_ENV === 'production';
}

export const ORGANIZATION = {
	name: 'BFConsult',
	url: 'https://www.bfconsult.be',
} as const;

export const OG_IMAGE = {
	url: '/og/clearorigin-og.jpg',
	width: 1200,
	height: 630,
} as const;
