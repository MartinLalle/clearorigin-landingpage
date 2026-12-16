import type { ReactNode } from 'react';

/** Point à faire confirmer par BFConsult avant publication. */
export function ToConfirm({ children }: { children: ReactNode }) {
	return <mark title="À confirmer par BFConsult">{children}</mark>;
}

/** Bandeau des pages légales tant que le texte n'est pas validé. */
export function DraftNotice() {
	return (
		<p className="legal-draft">
			<strong>Projet à valider par BFConsult.</strong> Les éléments surlignés
			sont à confirmer avant publication.
		</p>
	);
}

export const PUBLISHER = {
	name: 'BFConsult SRL',
	vat: 'BE 0742.577.659',
	address: 'Place des Nations-Unies 12, 4020 Liège, Belgique',
	email: 'info@bfconsult.be',
} as const;
