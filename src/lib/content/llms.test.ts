import { describe, expect, it } from 'vitest';
import { llmsTxt } from './llms';

describe('llms.txt', () => {
	it('memakai alamat resmi, ringkasan opsi rafting dan offroad, tanpa /portfolio', () => {
		expect(llmsTxt.startsWith('# Lembang Adventure by Loox Travel\n')).toBe(true);
		expect(llmsTxt).toContain(
			'Jl. Laksana II No. 59, Jayagiri, Lembang, Kabupaten Bandung Barat, Jawa Barat 40391'
		);
		expect(llmsTxt).not.toContain('/portfolio');
		expect(llmsTxt).toContain('Rafting Santai Rp125.000/orang');
		expect(llmsTxt).toContain('Rafting Extreme Rp350.000/orang');
		expect(llmsTxt).toContain('Basic Rp1.750.000/mobil');
		expect(llmsTxt).toContain('Plus Rp2.100.000/mobil');
		expect(llmsTxt.toLowerCase()).not.toContain('termurah');
		expect(llmsTxt.toLowerCase()).not.toContain('murah');
		expect(llmsTxt).toContain('https://www.lembangadventure.com/paket/offroad');
		expect(llmsTxt).toContain('https://looxtravel.com/llms.txt');
	});
});
