import { CONSENT_STORAGE_KEY } from '@/components/analytics/consent';

// Balise Google du conteneur GTM (« Installer manuellement » dans Google),
// précédée du consentement par défaut (Google Consent Mode v2).
//
// Le snippet de Google est repris tel quel : dataLayer, gtag('js'), puis
// gtm.js en async. Une seule différence : gtm.js est injecté par ce même
// script au lieu d'une balise <script async src> séparée. React 19 remonte les
// <script async src> en tête du <head>, devant les scripts inline : gtm.js
// pourrait alors s'exécuter AVANT le consentement par défaut. Ici, l'ordre
// est garanti : consentement → gtag('js') → chargement de gtm.js.
//
// Tout est refusé tant que le visiteur n'a pas accepté dans le bandeau ; un
// choix déjà fait (localStorage) est réappliqué avant le chargement.
function snippet(id: string) {
	return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
var analytics = 'denied';
try { if (localStorage.getItem('${CONSENT_STORAGE_KEY}') === 'granted') analytics = 'granted'; } catch (e) {}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: analytics,
  wait_for_update: 500
});
gtag('js', new Date());
(function(d){
  var s = d.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=${id}';
  d.head.appendChild(s);
})(document);
`;
}

export default function GoogleTag({ id }: { id: string }) {
	if (!/^GTM-[A-Z0-9]+$/.test(id)) return null;
	return <script dangerouslySetInnerHTML={{ __html: snippet(id) }} />;
}
