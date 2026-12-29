import { resolvedOptions, type OptionCopy } from '../package-options.js';
import type { Package } from '../types.js';

export const HERO_SLIDE_IDS = ['offroad', 'rafting'] as const;
export type HeroSlideId = (typeof HERO_SLIDE_IDS)[number];

export const HERO_INTERVAL_MS = 5000;

export type HeroArt = {
	src: string;
	width: number;
	height: number;
};

export type HeroSlide = {
	id: HeroSlideId;
	eyebrow: string;
	titleBefore: string;
	titleEmphasis: string;
	titleAfter: string;
	lead: string;
	ctaLabel: string;
	ctaHref: string;
	cardTitle: string;
	cardArt: HeroArt;
	cardAlt: string;
	fill: HeroArt;
	vehicle: HeroArt;
	vehicleAlt: string;
};

export const hero = {
	word: 'LOOX',
	chatCta: { label: 'Chat WhatsApp' },
	slides: {
		offroad: {
			id: 'offroad',
			eyebrow: 'Offroad · Cikole Lembang',
			titleBefore: 'Offroad seru bareng tim di ',
			titleEmphasis: 'Cikole',
			titleAfter: '.',
			lead: 'Susuri jalur hutan pinus Cikole dengan Land Rover. Pilih Basic, atau Plus dengan air mineral, coffee break, dan jas hujan.',
			ctaLabel: 'Lihat paket Offroad',
			ctaHref: '/paket/offroad',
			cardTitle: 'Offroad',
			cardArt: { src: '/images/hero/jeep.svg', width: 640, height: 400 },
			cardAlt: 'Ilustrasi Land Rover offroad',
			fill: { src: '/images/hero/fill-forest.svg', width: 1000, height: 420 },
			vehicle: { src: '/images/hero/jeep.svg', width: 640, height: 400 },
			vehicleAlt: 'Ilustrasi Land Rover offroad'
		},
		rafting: {
			id: 'rafting',
			eyebrow: 'Rafting · Arung Jeram',
			titleBefore: 'Arungi sungai, pilih ',
			titleEmphasis: 'tantanganmu',
			titleAfter: '.',
			lead: 'Rafting Santai untuk pemula dan rombongan, atau Rafting Extreme dengan jarak lebih jauh untuk yang suka tantangan.',
			ctaLabel: 'Lihat paket Rafting',
			ctaHref: '/paket/rafting',
			cardTitle: 'Rafting',
			cardArt: { src: '/images/hero/raft.svg', width: 720, height: 440 },
			cardAlt: 'Ilustrasi perahu rafting bersama peserta',
			fill: { src: '/images/hero/fill-river.svg', width: 1000, height: 420 },
			vehicle: { src: '/images/hero/raft.svg', width: 720, height: 440 },
			vehicleAlt: 'Ilustrasi perahu rafting bersama peserta'
		}
	} satisfies Record<HeroSlideId, HeroSlide>
} as const;

export const heroAssetPaths = [
	hero.slides.offroad.fill.src,
	hero.slides.offroad.vehicle.src,
	hero.slides.rafting.fill.src,
	hero.slides.rafting.vehicle.src
] as const;

/** Rp1.750.000 — tanpa spasi, sesuai mockup hero. */
export function formatHeroRupiah(amount: number): string {
	return 'Rp' + new Intl.NumberFormat('id-ID').format(amount);
}

export function heroChargeSuffix(charge: OptionCopy['charge']): string {
	return charge === 'per_unit' ? '/mobil' : '/orang';
}

export function heroOptionLabel(pkgSlug: string, option: OptionCopy): string {
	if (pkgSlug === 'offroad') return `Offroad ${option.title}`;
	return option.title;
}

export function heroSlideOptions(
	slide: HeroSlideId,
	packages: readonly Pick<Package, 'slug' | 'options'>[] | undefined
): OptionCopy[] {
	const pkg = packages?.find((row) => row.slug === slide);
	return resolvedOptions(pkg ?? { slug: slide, options: [] });
}

export function heroCardFromPrice(options: OptionCopy[]): string {
	const first = options[0];
	if (!first) return '';
	return `mulai ${formatHeroRupiah(first.price)}${heroChargeSuffix(first.charge)}`;
}

export function isHeroSlideId(value: string | null | undefined): value is HeroSlideId {
	return value === 'offroad' || value === 'rafting';
}
