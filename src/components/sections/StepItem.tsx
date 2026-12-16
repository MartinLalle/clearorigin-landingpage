import type { Blok, ImageAsset } from '@/lib/types';
import { imgDims, imgSrc } from '@/lib/image';
import './step-item.css';

type StepItemBlok = Blok<{ title?: string; text?: string; image?: ImageAsset }>;

export default function StepItem({
	blok,
	index = 0,
}: {
	blok: StepItemBlok;
	index?: number;
}) {
	const number = String(index + 1).padStart(2, '0');
	const dims = blok.image?.filename ? imgDims(blok.image) : undefined;
	const isPortrait = !!dims && dims.height > dims.width;
	const width = isPortrait ? 390 : dims ? Math.min(1000, dims.width) : 680;

	return (
		<li className="step reveal">
			<span className="step__marker" aria-hidden="true">
				{number}
			</span>
			<div className="step__body">
				<h3 className="step__title">{blok.title}</h3>
				<p className="step__text">{blok.text}</p>
			</div>
			{blok.image?.filename && (
				<div
					className={
						isPortrait ? 'step__media step__media--phone' : 'step__media'
					}
				>
					<img
						src={imgSrc(blok.image, width)}
						{...dims}
						alt={blok.image.alt || ''}
						loading="lazy"
					/>
				</div>
			)}
		</li>
	);
}
