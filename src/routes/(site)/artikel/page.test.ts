import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { groupArticlesByCluster } from '#lib/article-clusters.js';
import Page from './+page.svelte';

const summary = (over: Record<string, unknown>) => ({
	id: 1,
	slug: 'tips',
	title: 'Tips gathering',
	category: 'PERENCANAAN',
	excerpt: 'Ringkas.',
	cover_image: null,
	cover_alt: null,
	cover_credit_name: null,
	cover_credit_url: null,
	cover_unsplash_id: null,
	published: 1,
	featured: 0,
	published_at: '2026-09-15T00:00:00.000Z',
	created_at: '2026-09-15T00:00:00.000Z',
	updated_at: '2026-09-15T00:00:00.000Z',
	...over
});

const articles = [
	summary({ id: 1, slug: 'offroad-cikole', title: 'Persiapan Offroad di Cikole', category: 'PILIH KEGIATAN' }),
	summary({ id: 2, slug: 'tips-gathering', title: 'Tips gathering kantor', category: 'PERENCANAAN' })
];

const html = () =>
	render(Page, {
		props: {
			data: {
				siteUrl: 'https://contoh.id',
				waNumber: null,
				articles,
				clusters: groupArticlesByCluster(articles, ['offroad', 'team-building', 'paintball', 'fun-games'])
			} as never
		} as never
	}).body;

describe('halaman indeks artikel: klaster aktivitas', () => {
	it('merender navigasi klaster, tautan layanan, daftar penuh, dan bagian ber-anchor di HTML awal', () => {
		const body = html();
		expect(body).toContain('Klaster aktivitas');
		expect(body).toContain('href="#klaster-team-building"');
		expect(body).toContain('href="#klaster-paintball"');
		expect(body).toContain('href="#klaster-offroad"');
		expect(body).toContain('href="#klaster-fun-games"');
		expect(body).toContain('href="#klaster-gathering-panduan"');
		expect(body).toContain('href="/paket/team-building"');
		expect(body).toContain('href="/paket/paintball"');
		expect(body).toContain('href="/paket/offroad"');
		expect(body).toContain('href="/paket/fun-games"');
		expect(body).toContain('href="/#katalog"');
		expect(body).toContain('id="klaster-offroad"');
		expect(body).toContain('id="klaster-gathering-panduan"');
		expect(body).toContain('href="/artikel/offroad-cikole"');
		expect(body).toContain('href="/artikel/tips-gathering"');
		expect(body).toContain('Persiapan Offroad di Cikole');
		expect(body).not.toContain('href="/paket"');
		expect(body).not.toMatch(/\bRp\b|Rupiah/i);
	});
});
