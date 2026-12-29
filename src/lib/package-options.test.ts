import { describe, expect, it } from 'vitest';
import { optionCompareRows } from './package-options';

describe('optionCompareRows', () => {
	it('offroad menampilkan harga per mobil dan per orang yang habis dibagi 7', () => {
		const rows = optionCompareRows({ slug: 'offroad', min_pax: 7 });
		expect(rows.find((row) => row.label === 'Harga per mobil')?.cells.map((cell) => cell.text)).toEqual([
			'Rp 1.750.000',
			'Rp 2.100.000'
		]);
		expect(rows.find((row) => row.label === 'Harga per orang (7 org)*')?.cells.map((cell) => cell.text)).toEqual([
			'Rp 250.000',
			'Rp 300.000'
		]);
		expect(rows.find((row) => row.label === 'Jas hujan')?.cells.map((cell) => cell.kind)).toEqual(['no', 'yes']);
	});

	it('rafting tidak mengarang trek Santai dan menandai fasilitas Extreme yang belum dikonfirmasi untuk Santai', () => {
		const rows = optionCompareRows({ slug: 'rafting', min_pax: 5 });
		expect(rows.find((row) => row.label === 'Trek')?.cells.map((cell) => cell.text)).toEqual(['Trek pendek', '9 KM']);
		expect(rows.find((row) => row.label === 'Tiket masuk, parkir, tim rescue, toilet, transportasi lokal')?.cells.map((cell) => cell.kind)).toEqual([
			'no',
			'yes'
		]);
		expect(rows.find((row) => row.label === 'Belum termasuk')?.cells[1].text).not.toContain('Dokumentasi');
	});
});
