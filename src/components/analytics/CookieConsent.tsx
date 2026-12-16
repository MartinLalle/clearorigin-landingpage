'use client';

import { useEffect, useState } from 'react';
import './cookie-consent.css';
import { CONSENT, type LangCode } from '@/lib/i18n';
import {
	OPEN_CONSENT_EVENT,
	applyConsent,
	readConsent,
	type ConsentChoice,
} from '@/components/analytics/consent';

// Bandeau de consentement aux cookies de mesure d'audience (Google Analytics,
// via GTM). S'affiche tant qu'aucun choix n'est fait ; « Cookies » dans le pied
// de page le rouvre. Aucune publicité : seul analytics_storage est concerné.
export default function CookieConsent({ lang }: { lang: LangCode }) {
	const [open, setOpen] = useState(false);
	const t = CONSENT[lang] ?? CONSENT.fr;

	useEffect(() => {
		if (readConsent() === null) setOpen(true);
		const reopen = () => setOpen(true);
		window.addEventListener(OPEN_CONSENT_EVENT, reopen);
		return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
	}, []);

	if (!open) return null;

	const choose = (choice: ConsentChoice) => {
		applyConsent(choice);
		setOpen(false);
	};

	return (
		<div
			className="cookie-consent"
			role="dialog"
			aria-live="polite"
			aria-labelledby="cookie-consent-title"
		>
			<div className="cookie-consent__text">
				<p id="cookie-consent-title" className="cookie-consent__title">
					{t.title}
				</p>
				<p>{t.body}</p>
			</div>
			<div className="cookie-consent__actions">
				<button
					type="button"
					className="cookie-consent__btn"
					onClick={() => choose('denied')}
				>
					{t.refuse}
				</button>
				<button
					type="button"
					className="cookie-consent__btn cookie-consent__btn--primary"
					onClick={() => choose('granted')}
				>
					{t.accept}
				</button>
			</div>
		</div>
	);
}
