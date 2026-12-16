import BlokRenderer from '@/components/sections/BlokRenderer';
import type { Blok } from '@/lib/types';
import './faq.css';

type FaqBlok = Blok<{
	eyebrow?: string;
	title?: string;
	intro?: string;
	items?: Blok[];
}>;

export default function Faq({ blok }: { blok: FaqBlok }) {
	return (
		<section className="section" id="faq">
			<div className="container faq__inner">
				<div className="faq__head">
					{blok.eyebrow && <p className="eyebrow">{blok.eyebrow}</p>}
					<h2 className="section-title">{blok.title}</h2>
					{blok.intro && <p className="section-intro">{blok.intro}</p>}
				</div>
				<div className="faq__list">
					{blok.items?.map((item) => (
						<BlokRenderer blok={item} key={item._uid} />
					))}
				</div>
			</div>
		</section>
	);
}
