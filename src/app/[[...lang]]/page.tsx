import type { Metadata } from 'next';
import { StoryblokStory } from '@storyblok/react/rsc';
import { getLandingStory } from '@/lib/getLandingStory';
import { notFound } from 'next/navigation';
import { LANGS, pagePath, parseLandingPath, resolveLang } from '@/lib/i18n';
import { buildLandingJsonLd, serializeJsonLd } from '@/lib/seo';
import { OG_IMAGE } from '@/lib/site';
import ImporterDemo from '@/components/importer-demo/ImporterDemo';
import { getSimMeta } from '@/content/importer-demo/strings';

// Rendu à chaque requête, sans aucune couche de cache.
//
// L'ISR a été retiré : l'entrée prérendue de `/` se bloquait en production —
// elle cessait d'être régénérée alors que `/en/`, `/es/` et `/pt/` tournaient
// normalement et que la donnée fraîche était bien disponible côté serveur.
// Aucune purge (revalidateTag / revalidatePath) ne la débloquait.
//
// Ici, chaque requête relit Storyblok : une publication est visible au
// rechargement suivant, et il n'existe plus rien qui puisse rester coincé.
export const dynamic = 'force-dynamic';

type PageProps = { params: Promise<{ lang?: string[] }> };

const OG_LOCALES = {
	fr: 'fr_BE',
	en: 'en_GB',
	es: 'es_ES',
	pt: 'pt_PT',
} as const;

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const segments = (await params).lang;
	const lang = resolveLang(segments);

	if (parseLandingPath(segments)?.page === 'demo') {
		const meta = getSimMeta(lang);
		return {
			title: meta.title,
			description: meta.description,
			icons: { icon: '/images/logo_wout_title_forest.png' },
			// Page de simulation : utile aux visiteurs, sans intérêt pour les moteurs.
			robots: { index: false, follow: true },
		};
	}

	const story = await getLandingStory(lang);
	const content = story.content;
	const fallbackTitle =
		lang === 'fr'
			? 'ClearOrigin — Traçabilité & conformité EUDR'
			: 'ClearOrigin — EUDR traceability & compliance';

	const title = content.seo_title || fallbackTitle;
	const description = content.seo_description || '';

	return {
		title,
		description,
		applicationName: 'ClearOrigin',
		icons: { icon: '/images/logo_wout_title_forest.png' },
		alternates: {
			canonical: pagePath(lang),
			languages: {
				...Object.fromEntries(LANGS.map((l) => [l.code, l.path])),
				'x-default': '/',
			},
		},
		openGraph: {
			type: 'website',
			siteName: 'ClearOrigin',
			url: pagePath(lang),
			title,
			description,
			locale: OG_LOCALES[lang],
			alternateLocale: LANGS.filter((l) => l.code !== lang).map(
				(l) => OG_LOCALES[l.code],
			),
			images: [{ ...OG_IMAGE, alt: title }],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [OG_IMAGE.url],
		},
		robots: { index: true, follow: true },
	};
}

export default async function Page({ params }: PageProps) {
	const segments = (await params).lang;
	const route = parseLandingPath(segments);
	if (!route) notFound();
	const { lang } = route;
	if (route.page === 'demo') return <ImporterDemo lang={lang} />;
	const story = await getLandingStory(lang);

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: serializeJsonLd(buildLandingJsonLd(lang, story.content)),
				}}
			/>
			<StoryblokStory story={story} />
		</>
	);
}
