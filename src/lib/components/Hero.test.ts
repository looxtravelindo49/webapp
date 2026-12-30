import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import {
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
	it('satu H1, dua slide, harga opsi, ilustrasi, dan CTA sesuai mockup', () => {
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
		expect(body).toContain('/images/hero/jeep.svg');
		expect(body).toContain('/images/hero/raft.svg');
		expect(body).toContain('class="wheel"');
		expect(body).toContain('drift-off');
		expect(body).toContain('dots-mobile');
		expect(body).toContain('hero-loox-clip-s1');
		expect(body).toContain('convoy-far');
		expect(body).toContain('convoy-mid');
		expect(body).toContain('data-clone="1"');
		expect(body.match(/class="hero slide/g)?.length).toBe(4);
		expect(body).toContain('word-svg');
		expect(body).toContain('aria-label="Slide Offroad"');
		expect(body).toContain('aria-label="Slide Rafting"');
		expect(body).toContain('class="cards ');
		expect(body).toContain('hero-ui');
		expect(body).toContain('copy-fade');
		expect(body).toContain('bg-off');
		expect(body).not.toContain('bg-raft');
		expect(body).not.toContain('class="hero go"');
		expect(body).not.toContain('Estimasi Budget');
		expect(body).not.toContain('Temukan ide trip');
		expect(body).not.toContain('Bawa timmu');
		expect(body).not.toContain('.webp');
		expect(body).not.toContain('class="rv"');
		expect(head).toContain('rel="preload"');
		expect(head).toContain(hero.slides.offroad.fill.src);
		expect(head).toContain(hero.slides.offroad.vehicle.src);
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

	it('aset svg hero ada, berdimensi, dan ringan', () => {
		for (const path of heroAssetPaths) {
			const file = new URL(`../../../static${path}`, import.meta.url);
			const text = readFileSync(file, 'utf8');
			expect(text).toContain('<svg');
			expect(statSync(file).size).toBeLessThanOrEqual(20_000);
		}
		expect(hero.slides.offroad.vehicle).toMatchObject({ width: 640, height: 400 });
		expect(hero.slides.rafting.vehicle).toMatchObject({ width: 720, height: 440 });
		expect(hero.slides.offroad.fill.src).toBe('/images/hero/fill-forest.svg');
		expect(hero.slides.rafting.fill.src).toBe('/images/hero/fill-river.svg');
	});

	it('kartu memakai harga mulai dari opsi pertama', () => {
		expect(heroCardFromPrice(heroSlideOptions('offroad', packages))).toBe('mulai Rp1.750.000/mobil');
		expect(heroCardFromPrice(heroSlideOptions('rafting', packages))).toBe('mulai Rp125.000/orang');
		expect(formatHeroRupiah(125_000)).toBe('Rp125.000');
	});

	it('teks dan kontrol diam di overlay, visual tetap di track 4 panel', () => {
		const { body } = view();
		expect(body).toContain('class="hero-ui');
		expect(body.match(/class="copy-fade /g)?.length).toBe(2);
		expect(body.match(/class="cards /g)?.length).toBe(1);
		expect(body.match(/class="hero slide/g)?.length).toBe(4);
		expect(body).toContain('data-copy="offroad"');
		const ui = body.slice(body.indexOf('hero-ui'));
		expect(ui).toContain('Offroad seru bareng tim di');
		expect(ui).toContain('Lihat paket Offroad');
		expect(body.slice(0, body.indexOf('hero-ui'))).not.toContain('Lihat paket Offroad');
	});
});
