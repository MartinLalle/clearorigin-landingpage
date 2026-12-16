import { DraftNotice, PUBLISHER, ToConfirm } from './Publisher';
import { LEGAL_PATHS } from '@/lib/i18n';
import './legal.css';

export default function LegalNotice() {
	return (
		<section className="legal-page">
			<div className="container legal-page__inner">
				<DraftNotice />
				<h1>Mentions légales</h1>
				<p className="legal-page__updated">
					Dernière mise à jour : <ToConfirm>[date de publication]</ToConfirm>
				</p>

				<h2>Éditeur du site</h2>
				<p>
					{PUBLISHER.name}
					<br />
					Siège : {PUBLISHER.address}
					<br />
					Numéro d’entreprise / TVA : {PUBLISHER.vat}
					<br />
					E-mail : <a href={`mailto:${PUBLISHER.email}`}>{PUBLISHER.email}</a>
					<br />
					Téléphone : <ToConfirm>[numéro de téléphone]</ToConfirm>
				</p>
				<p>
					Responsable de la publication :{' '}
					<ToConfirm>[nom et fonction]</ToConfirm>
				</p>

				<h2>Hébergement</h2>
				<p>
					Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis —{' '}
					<a href="https://vercel.com" rel="noreferrer">
						vercel.com
					</a>
				</p>

				<h2>Conception et développement</h2>
				<p>
					<ToConfirm>Pepps SRL, Belgique</ToConfirm>
				</p>

				<h2>Propriété intellectuelle</h2>
				<p>
					Les textes, visuels, captures d’écran, logos et la marque ClearOrigin
					présents sur ce site sont la propriété de{' '}
					<ToConfirm>{PUBLISHER.name}</ToConfirm> ou de leurs auteurs
					respectifs. Toute reproduction sans autorisation préalable est
					interdite.
				</p>
				<p>
					Les données affichées dans la simulation de la vue importateur sont
					fictives. Les fonds de carte sont fournis par Esri et ses
					contributeurs.
				</p>

				<h2>Responsabilité</h2>
				<p>
					Les informations de ce site, notamment sur le règlement (UE) 2023/1115
					(EUDR), sont fournies à titre indicatif et ne constituent pas un avis
					juridique. Malgré le soin apporté à leur mise à jour, {PUBLISHER.name}{' '}
					ne peut garantir leur exhaustivité.
				</p>

				<h2>Données personnelles</h2>
				<p>
					Voir notre{' '}
					<a href={LEGAL_PATHS.privacy}>politique de confidentialité</a>.
				</p>

				<h2>Droit applicable</h2>
				<p>
					Le présent site est soumis au droit belge. Tout litige relève des
					tribunaux de <ToConfirm>Liège</ToConfirm>.
				</p>
			</div>
		</section>
	);
}
