'use client';

import { OPEN_CONSENT_EVENT } from '@/components/analytics/consent';

export default function CookieSettingsLink({ label }: { label: string }) {
	return (
		<button
			type="button"
			className="site-footer__cookies"
			onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
		>
			{label}
		</button>
	);
}
