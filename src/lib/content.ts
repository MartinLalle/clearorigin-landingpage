import type { StaticImageData } from 'next/image';
import { cache } from 'react';
import type { Blok, ImageAsset } from '@/lib/types';

import fr from '@/content/landing/home.fr.json';
import en from '@/content/landing/home.en.json';
import es from '@/content/landing/home.es.json';
import pt from '@/content/landing/home.pt.json';

import demoImporter from '@/content/screenshots/demo-importer-2x.png';
import demoMap from '@/content/screenshots/demo-map-2x.png';
import pwaDocuments from '@/content/screenshots/pwa-documents.png';
import pwaLotCreate from '@/content/screenshots/pwa-lot-create.png';
import pwaParcelDraw from '@/content/screenshots/pwa-parcel-draw.png';
import pwaParcels from '@/content/screenshots/pwa-parcels.png';
import webappSuppliers from '@/content/screenshots/webapp-suppliers.png';

// Contenu de la landing : src/content/landing/home.<lang>.json.
// Les placeholders `__ASSET__:<nom>` y sont résolus vers les images importées
// ci-dessus — une capture ajoutée au contenu doit donc être ajoutée ici.

const CONTENT: Record<string, unknown> = { fr, en, es, pt };

const IMAGES: Record<string, StaticImageData> = {
	'demo-importer-2x.png': demoImporter,
	'demo-map-2x.png': demoMap,
	'pwa-documents.png': pwaDocuments,
	'pwa-lot-create.png': pwaLotCreate,
	'pwa-parcel-draw.png': pwaParcelDraw,
	'pwa-parcels.png': pwaParcels,
	'webapp-suppliers.png': webappSuppliers,
};

function toAsset(name: string): ImageAsset {
	const image = IMAGES[name];
	if (!image) throw new Error(`Image inconnue dans le contenu : ${name}`);
	return {
		filename: image.src,
		width: image.width,
		height: image.height,
		alt: '',
	};
}

/** Clone le contenu en résolvant les images et en donnant un _uid stable à chaque blok. */
function hydrate(node: unknown, path: string): unknown {
	if (Array.isArray(node))
		return node.map((child, i) => hydrate(child, `${path}-${i}`));
	if (typeof node === 'string' && node.startsWith('__ASSET__:')) {
		return toAsset(node.slice('__ASSET__:'.length));
	}
	if (!node || typeof node !== 'object') return node;
	const out: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(node))
		out[key] = hydrate(value, `${path}.${key}`);
	if ('component' in out && !out._uid) out._uid = path;
	return out;
}

export type LandingContent = Blok<{
	seo_title?: string;
	seo_description?: string;
	body?: Blok[];
}>;

/** Contenu de la page d'accueil dans une langue (fr par défaut). */
export const getLandingContent = cache(
	(lang: string): LandingContent =>
		hydrate(CONTENT[lang] ?? CONTENT.fr, 'home') as LandingContent,
);
