import { getLandingStory } from '@/lib/getLandingStory';
import { extractFaq } from '@/lib/seo';
import { LANGS } from '@/lib/i18n';
import { ORGANIZATION, SITE_URL } from '@/lib/site';

// /llms.txt (https://llmstxt.org) : un résumé en Markdown que les assistants
// IA peuvent lire pour décrire et citer ClearOrigin (GEO). Il reprend le
// contenu de la page anglaise, pour qu'il ne diverge jamais du site.
const LANGUAGE_NAMES = {
	fr: 'French',
	en: 'English',
	es: 'Spanish',
	pt: 'Portuguese',
} as const;

export async function GET() {
	const story = await getLandingStory('en');
	const content = story.content as {
		seo_title?: string;
		seo_description?: string;
	};
	const faq = extractFaq(story.content);

	const lines = [
		'# ClearOrigin',
		'',
		`> ${content.seo_description ?? ''}`,
		'',
		`ClearOrigin is an EUDR (Regulation (EU) 2023/1115) traceability and compliance platform, a solution by ${ORGANIZATION.name} (${ORGANIZATION.url}). It links geolocated producer parcels, legality documents and satellite deforestation analysis (WHISP, FAO) to each batch, from the cooperative to the EU importer.`,
		'',
		'## Pages',
		'',
		...LANGS.map(
			(l) =>
				`- [ClearOrigin (${l.label})](${SITE_URL}${l.path}): product page in ${LANGUAGE_NAMES[l.code]}`,
		),
		`- [Importer view simulation](${SITE_URL}/en/demo/): what an EU importer receives for a traced batch, no account needed`,
		'',
		'## FAQ',
		'',
		...faq.flatMap((f) => [`### ${f.question}`, '', f.answer, '']),
	];

	return new Response(lines.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
}
