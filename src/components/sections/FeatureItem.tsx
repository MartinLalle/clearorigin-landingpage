import type { Blok, ImageAsset } from '@/lib/types';
import { imgDims, imgSrc } from '@/lib/image';
import './feature-item.css';

type FeatureItemBlok = Blok<{
	tag?: string;
	title?: string;
	text?: string;
	image?: ImageAsset;
	image_alt?: string;
}>;

export default function FeatureItem({ blok }: { blok: FeatureItemBlok }) {
	const dims = blok.image?.filename ? imgDims(blok.image) : undefined;
	const isPortrait = !!dims && dims.height > dims.width;

	return (
		<article className="card feature reveal">
			{blok.image?.filename && (
				<div
					className={
						isPortrait
							? 'feature__media feature__media--phone'
							: 'feature__media'
					}
				>
					<img
						src={imgSrc(blok.image, isPortrait ? 390 : 800)}
						{...dims}
						alt={blok.image.alt || blok.image_alt || ''}
						loading="lazy"
					/>
				</div>
			)}
			<div className="feature__body">
				{blok.tag && <p className="meta feature__tag">{blok.tag}</p>}
				<h3 className="feature__title">{blok.title}</h3>
				<p className="feature__text">{blok.text}</p>
			</div>
		</article>
	);
}
