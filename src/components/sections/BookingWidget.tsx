'use client';

import Script from 'next/script';
import { useEffect } from 'react';

/**
 * Calendrier de réservation HubSpot (Meetings), code d'intégration fourni par
 * BFConsult. Le script de HubSpot remplace le conteneur par une iframe et en
 * ajuste la hauteur.
 *
 * Conversion : quand une réservation aboutit, l'iframe HubSpot envoie un
 * message `meetingBookSucceeded`. On le relaie à Google Tag Manager par un
 * événement `demo_booked` (sans donnée personnelle), à déclencher en GA4 et à
 * marquer comme conversion dans GTM.
 */
export default function BookingWidget({
	url,
	lang,
	fallbackLabel,
	loadingLabel,
}: {
	url: string;
	lang: string;
	fallbackLabel: string;
	loadingLabel?: string;
}) {
	useEffect(() => {
		const onMessage = (event: MessageEvent) => {
			let host = '';
			try {
				host = new URL(event.origin).hostname;
			} catch {
				return;
			}
			if (host !== 'hubspot.com' && !host.endsWith('.hubspot.com')) return;
			if (!event.data?.meetingBookSucceeded) return;

			const w = window as unknown as { dataLayer?: unknown[] };
			w.dataLayer = w.dataLayer || [];
			w.dataLayer.push({
				event: 'demo_booked',
				booking_tool: 'hubspot_meetings',
				page_language: lang,
			});
		};
		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	}, [lang]);

	const embedUrl = `${url}${url.includes('?') ? '&' : '?'}embed=true`;

	return (
		<div className="booking" id="booking">
			<div
				className="meetings-iframe-container booking__embed"
				data-src={embedUrl}
				data-loading={loadingLabel}
			/>
			<p className="booking__fallback">
				<a href={url} target="_blank" rel="noreferrer">
					{fallbackLabel}
				</a>
			</p>
			<Script
				src="https://static.hsappstatic.net/MeetingsEmbed/ex/MeetingsEmbedCode.js"
				strategy="afterInteractive"
			/>
		</div>
	);
}
