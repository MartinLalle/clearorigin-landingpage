import './site-footer.css';
import { CHROME, CONSENT, LEGAL_PATHS, type LangCode } from '@/lib/i18n';
import CookieSettingsLink from '@/components/analytics/CookieSettingsLink';

export default function SiteFooter({
	lang,
	showCookieSettings = false,
}: {
	lang: LangCode;
	showCookieSettings?: boolean;
}) {
	const chrome = CHROME[lang] ?? CHROME.fr;
	const currentYear = new Date().getFullYear();

	return (
		<footer className="site-footer">
			<div className="container site-footer__inner">
				<img
					src="/images/logo_white.png"
					alt="ClearOrigin"
					width={154}
					height={24}
					className="site-footer__logo"
				/>
				<p className="site-footer__by">
					{chrome.developedBy} <strong>BFConsult</strong>
				</p>
				<p className="site-footer__legal">
					© {currentYear} — {chrome.legal}
					{' · '}
					<a href={LEGAL_PATHS.legal} hrefLang="fr">
						{chrome.legalLink}
					</a>
					{' · '}
					<a href={LEGAL_PATHS.privacy} hrefLang="fr">
						{chrome.privacyLink}
					</a>
					{showCookieSettings && (
						<>
							{' · '}
							<CookieSettingsLink label={(CONSENT[lang] ?? CONSENT.fr).link} />
						</>
					)}
				</p>
			</div>
		</footer>
	);
}
