import type { ComponentType } from 'react';
import type { Blok } from '@/lib/types';

import LandingPage from '@/components/sections/LandingPage';
import Hero from '@/components/sections/Hero';
import Benefits from '@/components/sections/Benefits';
import BenefitItem from '@/components/sections/BenefitItem';
import Steps from '@/components/sections/Steps';
import StepItem from '@/components/sections/StepItem';
import FeaturesGrid from '@/components/sections/FeaturesGrid';
import FeatureItem from '@/components/sections/FeatureItem';
import SocialProof from '@/components/sections/SocialProof';
import Testimonial from '@/components/sections/Testimonial';
import Offer from '@/components/sections/Offer';
import OfferItem from '@/components/sections/OfferItem';
import Guarantees from '@/components/sections/Guarantees';
import GuaranteeItem from '@/components/sections/GuaranteeItem';
import Faq from '@/components/sections/Faq';
import FaqItem from '@/components/sections/FaqItem';
import CtaFinal from '@/components/sections/CtaFinal';

// Le champ `component` de chaque bloc du contenu (src/content/landing/)
// désigne le composant qui l'affiche.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COMPONENTS: Record<string, ComponentType<any>> = {
	landing_page: LandingPage,
	hero: Hero,
	benefits: Benefits,
	benefit_item: BenefitItem,
	steps: Steps,
	step_item: StepItem,
	features_grid: FeaturesGrid,
	feature_item: FeatureItem,
	social_proof: SocialProof,
	testimonial: Testimonial,
	offer: Offer,
	offer_item: OfferItem,
	guarantees: Guarantees,
	guarantee_item: GuaranteeItem,
	faq: Faq,
	faq_item: FaqItem,
	cta_final: CtaFinal,
};

export default function BlokRenderer({
	blok,
	...rest
}: {
	blok: Blok;
	[prop: string]: unknown;
}) {
	const Component = COMPONENTS[blok.component];
	if (!Component) {
		throw new Error(`Bloc de contenu inconnu : ${blok.component}`);
	}
	return <Component blok={blok} {...rest} />;
}
