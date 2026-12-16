import type { ImageAsset } from '@/lib/types';

/**
 * Helpers d'images du contenu (imports statiques, cf. content.ts).
 * Le redimensionnement passe par l'optimiseur Next (`/_next/image/`, avec le
 * `/` final imposé par trailingSlash) : les largeurs demandées doivent être
 * dans `images.deviceSizes` (next.config.ts).
 */

export function imgDims(
	asset: ImageAsset,
): { width: number; height: number } | undefined {
	return asset.width && asset.height
		? { width: asset.width, height: asset.height }
		: undefined;
}

export function imgSrc(asset: ImageAsset, width: number): string {
	const filename = asset.filename ?? '';
	return `/_next/image/?url=${encodeURIComponent(filename)}&w=${width}&q=75`;
}

export function imgSrcSet(asset: ImageAsset, widths: number[]): string {
	return widths.map((w) => `${imgSrc(asset, w)} ${w}w`).join(', ');
}
