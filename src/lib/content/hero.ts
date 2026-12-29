import { resolvedOptions, type OptionCopy } from '../package-options.js';
import type { Package } from '../types.js';

export const HERO_SLIDE_IDS = ['offroad', 'rafting'] as const;
export type HeroSlideId = (typeof HERO_SLIDE_IDS)[number];

export const HERO_INTERVAL_MS = 5000;
export const HERO_MOBILE_MEDIA = '(max-width: 760px)';
export const HERO_DESKTOP_MEDIA = '(min-width: 761px)';

export type HeroImage = {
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
	cardImage: HeroImage;
	cardAlt: string;
	fillDesktop: HeroImage;
	fillMobile: HeroImage;
	popDesktop: HeroImage;
	popMobile: HeroImage;
	popAlt: string;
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
			cardImage: { src: '/images/hero/card-offroad.webp', width: 220, height: 220 },
			cardAlt: 'Land Rover offroad di jalur hutan Cikole Lembang',
			fillDesktop: { src: '/images/hero/fill-offroad-desktop.webp', width: 1200, height: 675 },
			fillMobile: { src: '/images/hero/fill-offroad-mobile.webp', width: 760, height: 428 },
			popDesktop: { src: '/images/hero/cut-offroad-desktop.webp', width: 900, height: 586 },
			popMobile: { src: '/images/hero/cut-offroad-mobile.webp', width: 560, height: 365 },
			popAlt: 'Land Rover offroad Loox Travel di Cikole'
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
			cardImage: { src: '/images/hero/card-rafting.webp', width: 220, height: 220 },
			cardAlt: 'Peserta rafting di perahu karet',
			fillDesktop: { src: '/images/hero/fill-rafting-desktop.webp', width: 1131, height: 478 },
			fillMobile: { src: '/images/hero/fill-rafting-mobile.webp', width: 800, height: 338 },
			popDesktop: { src: '/images/hero/photo-rafting-desktop.webp', width: 1100, height: 465 },
			popMobile: { src: '/images/hero/photo-rafting-mobile.webp', width: 700, height: 296 },
			popAlt: 'Peserta rafting Loox Travel di perahu karet'
		}
	} satisfies Record<HeroSlideId, HeroSlide>
} as const;

export const heroAssetPaths = [
	hero.slides.offroad.fillDesktop.src,
	hero.slides.offroad.fillMobile.src,
	hero.slides.offroad.popDesktop.src,
	hero.slides.offroad.popMobile.src,
	hero.slides.offroad.cardImage.src,
	hero.slides.rafting.fillDesktop.src,
	hero.slides.rafting.fillMobile.src,
	hero.slides.rafting.popDesktop.src,
	hero.slides.rafting.popMobile.src,
	hero.slides.rafting.cardImage.src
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
