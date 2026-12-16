import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import '@/styles/global.css';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ScrollReveal from '@/components/ScrollReveal';
import GoogleTag from '@/components/analytics/GoogleTag';
import CookieConsent from '@/components/analytics/CookieConsent';
import { GTM_ID, SITE_URL, analyticsEnabled } from '@/lib/site';
import { parseLandingPath, resolveLang } from '@/lib/i18n';

// Police de marque de l'app ClearOrigin. Fonte variable : graisse + largeur
// (axe `wdth`), les titres utilisent la largeur réduite via `font-stretch`.
const instrumentSans = Instrument_Sans({
	subsets: ['latin', 'latin-ext'],
	axes: ['wdth'],
	variable: '--font-instrument',
	display: 'swap',
});

// Base des URLs absolues (canoniques, hreflang, Open Graph) de toutes les pages.
export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export const viewport: Viewport = { themeColor: '#0f3326' };

export function generateStaticParams() {
	return [
		{ lang: [] },
		{ lang: ['en'] },
		{ lang: ['es'] },
		{ lang: ['pt'] },
		{ lang: ['demo'] },
		{ lang: ['en', 'demo'] },
		{ lang: ['es', 'demo'] },
		{ lang: ['pt', 'demo'] },
		{ lang: ['confidentialite'] },
		{ lang: ['mentions-legales'] },
	];
}

export const dynamicParams = false;

export default async function RootLayout({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ lang?: string[] }>;
}) {
	const segments = (await params).lang;
	const lang = resolveLang(segments);
	const page = parseLandingPath(segments)?.page ?? 'home';
	const analytics = analyticsEnabled();

	return (
		<html lang={lang} className={instrumentSans.variable}>
			<head>{analytics && <GoogleTag id={GTM_ID} />}</head>
			<body>
				<SiteHeader lang={lang} page={page} />
				<main>{children}</main>
				<SiteFooter lang={lang} showCookieSettings={analytics} />
				<ScrollReveal />
				{analytics && <CookieConsent lang={lang} />}
			</body>
		</html>
	);
}
