export interface ImageAsset {
	filename?: string;
	alt?: string;
	width?: number;
	height?: number;
}

/** Un bloc du contenu : `component` choisit le composant, `_uid` sert de clé. */
export type Blok<T = Record<string, unknown>> = {
	_uid: string;
	component: string;
} & T;
