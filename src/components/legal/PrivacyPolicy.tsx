import { DraftNotice, PUBLISHER, ToConfirm } from './Publisher';
import './legal.css';

export default function PrivacyPolicy() {
	return (
		<section className="legal-page">
			<div className="container legal-page__inner">
				<DraftNotice />
				<h1>Politique de confidentialité</h1>
				<p className="legal-page__updated">
					Dernière mise à jour : <ToConfirm>[date de publication]</ToConfirm>
				</p>

				<p>
					Cette politique explique quelles données personnelles sont traitées
					lorsque vous visitez le site clearorigin.be ou réservez une
					démonstration de ClearOrigin, pourquoi, et quels sont vos droits.
				</p>

				<h2>1. Responsable du traitement</h2>
				<p>
					{PUBLISHER.name}, numéro d’entreprise {PUBLISHER.vat}, dont le siège
					est situé {PUBLISHER.address}.
				</p>
				<p>
					Pour toute question sur vos données ou pour exercer vos droits :{' '}
					<ToConfirm>
						<a href={`mailto:${PUBLISHER.email}`}>{PUBLISHER.email}</a>
					</ToConfirm>
					.
				</p>

				<h2>2. Données traitées et finalités</h2>

				<h3>Réservation d’une démonstration</h3>
				<p>
					Lorsque vous réservez une démonstration via le calendrier du site,
					nous recevons les informations que vous saisissez (nom, prénom,
					adresse e-mail, entreprise,{' '}
					<ToConfirm>secteur et autres champs du formulaire</ToConfirm>) ainsi
					que le créneau choisi.
				</p>
				<ul>
					<li>
						<strong>Finalité :</strong> organiser la démonstration, vous
						recontacter à son sujet et assurer le suivi de notre relation
						commerciale.
					</li>
					<li>
						<strong>Base légale :</strong> mesures précontractuelles prises à
						votre demande (article 6.1.b du RGPD) et, pour le suivi commercial,
						notre intérêt légitime à présenter nos services (article 6.1.f).
					</li>
					<li>
						<strong>Durée de conservation :</strong>{' '}
						<ToConfirm>
							3 ans après le dernier contact, sauf relation contractuelle en
							cours
						</ToConfirm>
						.
					</li>
				</ul>
				<p>
					Nous ne vous enverrons de communications marketing que si vous y avez
					consenti, et vous pouvez vous désinscrire à tout moment.
				</p>

				<h3>Mesure d’audience</h3>
				<p>
					Si vous l’acceptez dans le bandeau cookies, nous mesurons l’audience
					du site (pages consultées, provenance des visites, appareil, pays,
					réservations de démonstration) à l’aide d’identifiants pseudonymes.
					Ces statistiques nous servent à améliorer le site et nos messages.
				</p>
				<ul>
					<li>
						<strong>Base légale :</strong> votre consentement (article 6.1.a du
						RGPD), que vous pouvez retirer à tout moment via le lien « Cookies »
						en bas de page.
					</li>
					<li>
						<strong>Durée de conservation :</strong>{' '}
						<ToConfirm>14 mois</ToConfirm> pour les statistiques.
					</li>
				</ul>
				<p>
					Sans votre accord, aucun cookie de mesure d’audience n’est déposé.
				</p>

				<h3>Fonctionnement du site</h3>
				<p>
					Notre hébergeur reçoit, comme tout serveur web, des données techniques
					(adresse IP, navigateur, page demandée) nécessaires pour afficher le
					site et le protéger. Base légale : notre intérêt légitime à fournir un
					site sûr et disponible (article 6.1.f).
				</p>
				<p>
					La simulation de la vue importateur (pages « démo ») affiche des fonds
					de carte satellite chargés depuis les serveurs d’Esri : votre adresse
					IP leur est transmise pour afficher les images.
				</p>

				<h2>3. Cookies et stockage local</h2>
				<table>
					<thead>
						<tr>
							<th>Nom</th>
							<th>Fournisseur</th>
							<th>Finalité</th>
							<th>Durée</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td>clearorigin-consent (stockage local)</td>
							<td>ClearOrigin</td>
							<td>Mémoriser votre choix dans le bandeau cookies</td>
							<td>
								Jusqu’à ce que vous le modifiiez ou effaciez les données du
								navigateur
							</td>
						</tr>
						<tr>
							<td>_ga, _ga_*</td>
							<td>Google</td>
							<td>Mesure d’audience, déposés uniquement après votre accord</td>
							<td>2 ans maximum</td>
						</tr>
						<tr>
							<td>
								<ToConfirm>__hstc, hubspotutk, __hssc, __hssrc</ToConfirm>
							</td>
							<td>HubSpot</td>
							<td>
								Fonctionnement du calendrier de réservation et suivi de la
								provenance des contacts
							</td>
							<td>
								<ToConfirm>de la session à 6 mois</ToConfirm>
							</td>
						</tr>
					</tbody>
				</table>
				<p>
					Vous pouvez changer d’avis à tout moment en cliquant sur « Cookies »
					en bas de chaque page.
				</p>

				<h2>4. Destinataires et sous-traitants</h2>
				<p>
					Vos données ne sont ni vendues ni louées. Elles sont accessibles à
					l’équipe de {PUBLISHER.name} concernée et à nos prestataires, qui les
					traitent pour notre compte :
				</p>
				<ul>
					<li>
						<strong>HubSpot</strong> : gestion des contacts et calendrier de
						réservation (données hébergées dans l’Union européenne).
					</li>
					<li>
						<strong>Microsoft</strong> : agenda et messagerie utilisés pour
						organiser les démonstrations.
					</li>
					<li>
						<strong>Google</strong> (Google Ireland Ltd) : mesure d’audience,
						avec votre accord.
					</li>
					<li>
						<strong>Vercel Inc.</strong> : hébergement du site.
					</li>
					<li>
						<strong>Esri</strong> : fonds de carte de la simulation.
					</li>
					<li>
						<ToConfirm>
							<strong>Pepps SRL</strong> : développement et maintenance
							technique du site
						</ToConfirm>
						.
					</li>
				</ul>

				<h2>5. Transferts hors de l’Union européenne</h2>
				<p>
					Certains prestataires (Google, Vercel, HubSpot, Microsoft, Esri) sont
					établis aux États-Unis ou y ont des sociétés liées. Ces transferts
					sont encadrés par le cadre de protection des données UE–États-Unis
					(Data Privacy Framework) lorsque le prestataire y adhère, ou par les
					clauses contractuelles types de la Commission européenne.
				</p>

				<h2>6. Vos droits</h2>
				<p>Conformément au RGPD, vous pouvez à tout moment :</p>
				<ul>
					<li>accéder à vos données et en obtenir une copie ;</li>
					<li>les faire rectifier ou effacer ;</li>
					<li>limiter leur traitement ou vous y opposer ;</li>
					<li>
						recevoir les données que vous nous avez fournies dans un format
						structuré (portabilité) ;
					</li>
					<li>retirer votre consentement, sans effet sur le passé.</li>
				</ul>
				<p>
					Écrivez-nous à{' '}
					<ToConfirm>
						<a href={`mailto:${PUBLISHER.email}`}>{PUBLISHER.email}</a>
					</ToConfirm>
					. Nous répondons dans un délai d’un mois.
				</p>
				<p>
					Vous pouvez aussi introduire une réclamation auprès de l’Autorité de
					protection des données : rue de la Presse 35, 1000 Bruxelles,{' '}
					<a href="https://www.autoriteprotectiondonnees.be">
						www.autoriteprotectiondonnees.be
					</a>
					.
				</p>

				<h2>7. Sécurité</h2>
				<p>
					Le site est servi exclusivement en HTTPS, et l’accès aux données de
					contact est réservé aux personnes qui en ont besoin.
				</p>

				<h2>8. Modifications</h2>
				<p>
					Nous pouvons mettre à jour cette politique, par exemple si nous
					ajoutons un service. La date de dernière mise à jour figure en haut de
					cette page.
				</p>
			</div>
		</section>
	);
}
