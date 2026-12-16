import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Tous les robots, moteurs de recherche et IA (GPTBot, ClaudeBot,
// PerplexityBot, Google-Extended…), peuvent lire le site : c'est le but (SEO + GEO).
// Seule l'API interne est fermée. La simulation /demo/ reste crawlable pour
// que son `noindex` soit lu.
export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: '*', allow: '/', disallow: '/api/' },
		sitemap: `${SITE_URL}/sitemap.xml`,
	};
}
