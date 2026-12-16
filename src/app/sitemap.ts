import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

// Les quatre pages de langue, chacune avec ses alternatives hreflang
// (x-default compris, comme dans le <head> des pages).
// /demo/ n'y figure pas : la page est en noindex.
//
// Pas de changefreq ni de priority : Google les ignore. lastmod vaut la date du
// build ; le contenu étant dans le repo, chaque déploiement correspond à un
// changement réel.
export default function sitemap(): MetadataRoute.Sitemap {
	const languages = {
		...Object.fromEntries(LANGS.map((l) => [l.code, `${SITE_URL}${l.path}`])),
		'x-default': `${SITE_URL}/`,
	};
	const lastModified = new Date();
	return LANGS.map((l) => ({
		url: `${SITE_URL}${l.path}`,
		lastModified,
		alternates: { languages },
	}));
}
