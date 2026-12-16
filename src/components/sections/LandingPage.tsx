import BlokRenderer from '@/components/sections/BlokRenderer';
import type { Blok } from '@/lib/types';

export default function LandingPage({
	blok,
}: {
	blok: Blok<{ body?: Blok[] }>;
}) {
	return (
		<div>
			{blok.body?.map((nestedBlok) => (
				<BlokRenderer blok={nestedBlok} key={nestedBlok._uid} />
			))}
		</div>
	);
}
