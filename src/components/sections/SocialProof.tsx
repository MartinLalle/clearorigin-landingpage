import BlokRenderer from '@/components/sections/BlokRenderer';
import type { Blok } from '@/lib/types';
import CanopyMotif from '@/components/CanopyMotif';
import './social-proof.css';

type StatBlok = Blok<{ value?: string; label?: string }>;

type SocialProofBlok = Blok<{
	eyebrow?: string;
	title?: string;
	intro?: string;
	stats?: StatBlok[];
	testimonials?: Blok[];
}>;

export default function SocialProof({ blok }: { blok: SocialProofBlok }) {
	return (
		<section className="section section--canopy" id="proof">
			<CanopyMotif className="proof__motif" trace={false} />
			<div className="container">
				{blok.eyebrow && <p className="eyebrow">{blok.eyebrow}</p>}
				<h2 className="section-title">{blok.title}</h2>
				{blok.intro && <p className="section-intro">{blok.intro}</p>}

				{blok.stats && blok.stats.length > 0 && (
					<dl className="proof__stats">
						{blok.stats.map((stat) => (
							<div className="proof__stat" key={stat._uid}>
								<dt>{stat.label}</dt>
								<dd>{stat.value}</dd>
							</div>
						))}
					</dl>
				)}

				<div className="proof__quotes">
					{blok.testimonials?.map((item) => (
						<BlokRenderer blok={item} key={item._uid} />
					))}
				</div>
			</div>
		</section>
	);
}
