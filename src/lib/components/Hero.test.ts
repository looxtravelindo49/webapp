import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import {
	HERO_DESKTOP_MEDIA,
	HERO_MOBILE_MEDIA,
	formatHeroRupiah,
	hero,
	heroAssetPaths,
	heroCardFromPrice,
	heroSlideOptions
} from '#lib/content/hero.js';
import { FLOAT_WA_NUMBER } from '#lib/whatsapp.js';
import type { Package } from '#lib/types.js';
import Hero from './Hero.svelte';

const packages: Package[] = [
	{
		id: 1,
		slug: 'offroad',
		title: 'Offroad',
		summary: '',
		body: '',
		includes: '',
		notes: '',
		image: null,
		image_alt: null,
		duration: null,
		price_per_person: null,
		min_pax: 1,
		published: 1,
		sort_order: 1,
		options: [
			{ slug: 'basic', title: 'Basic', price: 1_750_000, charge: 'per_unit' },
			{ slug: 'plus', title: 'Plus', price: 2_100_000, charge: 'per_unit' }
		]
	},
	{
		id: 2,
		slug: 'rafting',
		title: 'Rafting',
		summary: '',
		body: '',
		includes: '',
		notes: '',
		image: null,
		image_alt: null,
		duration: null,
		price_per_person: null,
		min_pax: 5,
		published: 1,
		sort_order: 2,
		options: [
			{ slug: 'santai', title: 'Rafting Santai', price: 125_000, charge: 'per_person' },
			{ slug: 'extreme', title: 'Rafting Extreme', price: 350_000, charge: 'per_person' }
		]
	}
];

const view = (props: { packages?: Package[] } = { packages }) => render(Hero, { props });

describe('Hero', () => {
	it('satu H1, dua slide, harga opsi, dan CTA sesuai mockup', () => {
		const { body, head } = view();
		expect(body.match(/<h1\b/g)).toHaveLength(1);
		expect(body).toContain('Offroad seru bareng tim di');
		expect(body).toContain('Cikole');
		expect(body).toContain('Arungi sungai, pilih');
		expect(body).toContain('tantanganmu');
		expect(body).toContain('LOOX');
		expect(body).toContain('Offroad Basic');
		expect(body).toContain('Offroad Plus');
		expect(body).toContain('Rafting Santai');
		expect(body).toContain('Rafting Extreme');
		expect(body).toContain('Rp1.750.000');
		expect(body).toContain('Rp2.100.000');
		expect(body).toContain('mulai Rp125.000');
		expect(body).toContain('Rp350.000');
		expect(body).toContain('/mobil');
		expect(body).toContain('/orang');
		expect(body).toContain('href="/paket/offroad"');
		expect(body).toContain('href="/paket/rafting"');
		expect(body).toContain('Lihat paket Offroad');
		expect(body).toContain('Lihat paket Rafting');
		expect(body).toContain(`href="https://wa.me/${FLOAT_WA_NUMBER}"`);
		expect(body).toContain('Chat WhatsApp');
		expect(body).toContain('role="tablist"');
		expect(body).toContain('aria-roledescription="carousel"');
		expect(body).toContain('aria-selected="true"');
		expect(body).not.toContain('Estimasi Budget');
		expect(body).not.toContain('Temukan ide trip');
		expect(body).not.toContain('Bawa timmu');
		expect(head).toContain('rel="preload"');
		expect(head).toContain(`media="${HERO_DESKTOP_MEDIA}"`);
		expect(head).toContain(`media="${HERO_MOBILE_MEDIA}"`);
		expect(head).toContain(hero.slides.offroad.fillDesktop.src);
		expect(head).toContain(hero.slides.offroad.popDesktop.src);
	});

	it('harga mengikuti package_option bila tersedia', () => {
		const custom = packages.map((pkg) =>
			pkg.slug === 'offroad'
				? {
						...pkg,
						options: [
							{ slug: 'basic', title: 'Basic', price: 1_800_000, charge: 'per_unit' as const },
							{ slug: 'plus', title: 'Plus', price: 2_200_000, charge: 'per_unit' as const }
						]
					}
				: pkg
		);
		const { body } = view({ packages: custom });
		expect(body).toContain('Rp1.800.000');
		expect(body).toContain('Rp2.200.000');
		expect(body).not.toContain('Rp1.750.000');
	});

	it('aset webp hero ada, berdimensi, dan di bawah batas ukuran', () => {
		const limits: Record<string, number> = {
			'/images/hero/fill-offroad-desktop.webp': 120_000,
			'/images/hero/cut-offroad-desktop.webp': 120_000,
			'/images/hero/fill-rafting-desktop.webp': 120_000,
			'/images/hero/photo-rafting-desktop.webp': 120_000,
			'/images/hero/fill-offroad-mobile.webp': 60_000,
			'/images/hero/cut-offroad-mobile.webp': 60_000,
			'/images/hero/fill-rafting-mobile.webp': 60_000,
			'/images/hero/photo-rafting-mobile.webp': 60_000,
			'/images/hero/card-offroad.webp': 60_000,
			'/images/hero/card-rafting.webp': 60_000
		};
		for (const path of heroAssetPaths) {
			const file = new URL(`../../../static${path}`, import.meta.url);
			const bytes = readFileSync(file);
			expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
			expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');
			expect(statSync(file).size).toBeLessThanOrEqual(limits[path]);
		}
		expect(hero.slides.offroad.popDesktop).toMatchObject({ width: 900, height: 586 });
		expect(hero.slides.rafting.popDesktop).toMatchObject({ width: 1100, height: 465 });
		expect(hero.slides.offroad.cardImage).toMatchObject({ width: 220, height: 220 });
	});

	it('kartu memakai harga mulai dari opsi pertama', () => {
		expect(heroCardFromPrice(heroSlideOptions('offroad', packages))).toBe('mulai Rp1.750.000/mobil');
		expect(heroCardFromPrice(heroSlideOptions('rafting', packages))).toBe('mulai Rp125.000/orang');
		expect(formatHeroRupiah(125_000)).toBe('Rp125.000');
	});
});
