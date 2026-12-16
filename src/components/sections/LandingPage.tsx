import BlokRenderer from '@/components/sections/BlokRenderer';
import type { Blok } from '@/lib/types';

export default function LandingPage({
	blok,
	lang,
}: {
	blok: Blok<{ body?: Blok[] }>;
	lang: string;
}) {
	return (
		<div>
			{blok.body?.map((nestedBlok) => (
				<BlokRenderer blok={nestedBlok} lang={lang} key={nestedBlok._uid} />
			))}
		</div>
	);
}
