import { LANGS, pagePath, type LangCode } from '@/lib/i18n';
import { ORGANIZATION, OG_IMAGE, SITE_URL } from '@/lib/site';

type Blok = { component?: string; [key: string]: unknown };
type LandingContent = {
	seo_title?: string;
	seo_description?: string;
	body?: Blok[];
};

export type FaqEntry = { question: string; answer: string };

/** Questions/réponses de la section FAQ de la page, dans sa langue. */
export function extractFaq(content: LandingContent): FaqEntry[] {
	const faq = content.body?.find((b) => b.component === 'faq');
	const items = (faq?.items as Blok[] | undefined) ?? [];
	return items
		.map((i) => ({
			question: String(i.question ?? '').trim(),
			answer: String(i.answer ?? '').trim(),
		}))
		.filter((i) => i.question && i.answer);
}

/**
 * Données structurées schema.org de la page d'accueil : site, éditeur,
 * logiciel et FAQ. Lues par Google (résultats enrichis) et par les IA.
 */
export function buildLandingJsonLd(lang: LangCode, content: LandingContent) {
	const url = `${SITE_URL}${pagePath(lang)}`;
	const orgId = `${ORGANIZATION.url}/#organization`;
	const appId = `${SITE_URL}/#software`;
	const faq = extractFaq(content);

	const graph: Record<string, unknown>[] = [
		{
			'@type': 'Organization',
			'@id': orgId,
			name: ORGANIZATION.name,
			url: ORGANIZATION.url,
		},
		{
			'@type': 'WebSite',
			'@id': `${SITE_URL}/#website`,
			url: `${SITE_URL}/`,
			name: 'ClearOrigin',
			publisher: { '@id': orgId },
			inLanguage: LANGS.map((l) => l.code),
		},
		{
			'@type': 'SoftwareApplication',
			'@id': appId,
			name: 'ClearOrigin',
			url: `${SITE_URL}/`,
			applicationCategory: 'BusinessApplication',
			applicationSubCategory: 'EUDR compliance & supply chain traceability',
			operatingSystem: 'Web, Android, iOS',
			description: content.seo_description,
			image: `${SITE_URL}${OG_IMAGE.url}`,
			inLanguage: LANGS.map((l) => l.code),
			provider: { '@id': orgId },
		},
		{
			'@type': 'WebPage',
			'@id': `${url}#webpage`,
			url,
			name: content.seo_title,
			description: content.seo_description,
			inLanguage: lang,
			isPartOf: { '@id': `${SITE_URL}/#website` },
			about: { '@id': appId },
		},
	];

	if (faq.length > 0) {
		graph.push({
			'@type': 'FAQPage',
			'@id': `${url}#faq`,
			inLanguage: lang,
			mainEntity: faq.map((f) => ({
				'@type': 'Question',
				name: f.question,
				acceptedAnswer: { '@type': 'Answer', text: f.answer },
			})),
		});
	}

	return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON.stringify sans `<` brut, pour un <script> sans risque d'injection. */
export function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
