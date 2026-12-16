import type { Blok, ImageAsset } from '@/lib/types';
import { imgDims, imgSrc, imgSrcSet } from '@/lib/image';
import CanopyMotif from '@/components/CanopyMotif';
import ArrowIcon from '@/components/ArrowIcon';
import BookingWidget from '@/components/sections/BookingWidget';
import './cta-final.css';

type CtaFinalBlok = Blok<{
	flag?: string;
	title?: string;
	subtitle?: string;
	bullets?: string;
	cta_label?: string;
	cta_link?: string;
	secondary_label?: string;
	secondary_link?: string;
	image?: ImageAsset;
	image_caption?: string;
	note?: string;
	booking_url?: string;
	booking_fallback_label?: string;
	booking_loading_label?: string;
}>;

export default function CtaFinal({
	blok,
	lang = 'fr',
}: {
	blok: CtaFinalBlok;
	lang?: string;
}) {
	const bullets = (blok.bullets || '')
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);

	return (
		<section className="section section--canopy cta-final" id="cta">
			<CanopyMotif className="cta-final__motif" trace={false} />
			<div className="container cta-final__inner">
				<div className="cta-final__copy">
					{blok.flag && <p className="cta-final__flag">{blok.flag}</p>}
					<h2 className="cta-final__title">{blok.title}</h2>
					{blok.subtitle && <p className="cta-final__sub">{blok.subtitle}</p>}
					{bullets.length > 0 && (
						<ul className="cta-final__points">
							{bullets.map((point) => (
								<li key={point}>{point}</li>
							))}
						</ul>
					)}
					<div className="cta-final__actions">
						{blok.cta_label && (
							<a
								className="btn btn--primary"
								href={blok.cta_link || 'mailto:info@bfconsult.be'}
							>
								{blok.cta_label}
								<ArrowIcon />
							</a>
						)}
						{blok.secondary_label && blok.secondary_link && (
							<a
								className="btn btn--ghost"
								href={blok.secondary_link}
								// Lien externe : nouvel onglet. La simulation interne (/demo/) s'ouvre sur place.
								{...(/^https?:/.test(blok.secondary_link)
									? { target: '_blank', rel: 'noreferrer' }
									: {})}
							>
								{blok.secondary_label}
							</a>
						)}
					</div>
					{blok.note && <p className="meta cta-final__note">{blok.note}</p>}
				</div>
				{blok.booking_url ? (
					<BookingWidget
						url={blok.booking_url}
						lang={lang}
						fallbackLabel={blok.booking_fallback_label || blok.booking_url}
						loadingLabel={blok.booking_loading_label}
					/>
				) : (
					blok.image?.filename && (
						<figure className="cta-final__proof reveal">
							<div className="cta-final__frame">
								<img
									src={imgSrc(blok.image, 1000)}
									srcSet={imgSrcSet(blok.image, [640, 1000, 1440])}
									sizes="(max-width: 900px) 100vw, 520px"
									{...imgDims(blok.image)}
									alt={blok.image.alt || ''}
									loading="lazy"
								/>
							</div>
							{blok.image_caption && (
								<figcaption className="meta">{blok.image_caption}</figcaption>
							)}
						</figure>
					)
				)}
			</div>
		</section>
	);
}
