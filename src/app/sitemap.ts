import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

// Les quatre pages de langue, chacune avec ses alternatives hreflang.
// /demo/ n'y figure pas : la page est en noindex.
export default function sitemap(): MetadataRoute.Sitemap {
	const languages = Object.fromEntries(
		LANGS.map((l) => [l.code, `${SITE_URL}${l.path}`]),
	);
	return LANGS.map((l) => ({
		url: `${SITE_URL}${l.path}`,
		lastModified: new Date(),
		changeFrequency: 'monthly',
		priority: l.code === 'fr' ? 1 : 0.9,
		alternates: { languages },
	}));
}
