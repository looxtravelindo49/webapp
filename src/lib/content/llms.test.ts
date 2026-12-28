import { describe, expect, it } from 'vitest';
import { llmsTxt } from './llms';

describe('llms.txt', () => {
	it('memakai alamat resmi dan tidak memuat harga atau /portfolio', () => {
		expect(llmsTxt.startsWith('# Lembang Adventure by Loox Travel\n')).toBe(true);
		expect(llmsTxt).toContain(
			'Jl. Laksana II No. 59, Jayagiri, Lembang, Kabupaten Bandung Barat, Jawa Barat 40391'
		);
		expect(llmsTxt).not.toContain('/portfolio');
		expect(llmsTxt).not.toMatch(/Rp\s*[\d.]/i);
		expect(llmsTxt.toLowerCase()).not.toContain('harga');
		expect(llmsTxt).toContain('https://www.lembangadventure.com/paket/offroad');
		expect(llmsTxt).toContain('https://looxtravel.com/llms.txt');
	});
});
