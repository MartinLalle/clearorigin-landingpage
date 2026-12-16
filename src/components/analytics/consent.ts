export const CONSENT_STORAGE_KEY = 'clearorigin-consent';
/** Événement qui rouvre le bandeau (lien « Cookies » du pied de page). */
export const OPEN_CONSENT_EVENT = 'clearorigin:open-consent';

export type ConsentChoice = 'granted' | 'denied';

declare global {
	interface Window {
		gtag?: (...args: unknown[]) => void;
	}
}

/** Enregistre le choix et le transmet à Google (Consent Mode v2). */
export function applyConsent(choice: ConsentChoice) {
	try {
		localStorage.setItem(CONSENT_STORAGE_KEY, choice);
	} catch {
		// Stockage indisponible (navigation privée stricte) : le choix vaut pour la page.
	}
	window.gtag?.('consent', 'update', { analytics_storage: choice });
}

export function readConsent(): ConsentChoice | null {
	try {
		const value = localStorage.getItem(CONSENT_STORAGE_KEY);
		return value === 'granted' || value === 'denied' ? value : null;
	} catch {
		return null;
	}
}
