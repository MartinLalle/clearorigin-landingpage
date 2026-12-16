import BlokRenderer from '@/components/sections/BlokRenderer';
import type { Blok } from '@/lib/types';
import './guarantees.css';

type GuaranteesBlok = Blok<{
	eyebrow?: string;
	title?: string;
	intro?: string;
	items?: Blok[];
}>;

export default function Guarantees({ blok }: { blok: GuaranteesBlok }) {
	return (
		<section className="section section--paper" id="guarantees">
			<div className="container">
				{blok.eyebrow && <p className="eyebrow">{blok.eyebrow}</p>}
				<h2 className="section-title">{blok.title}</h2>
				{blok.intro && <p className="section-intro">{blok.intro}</p>}
				<div className="guarantees__grid">
					{blok.items?.map((item) => (
						<BlokRenderer blok={item} key={item._uid} />
					))}
				</div>
			</div>
		</section>
	);
}
