import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
	it('dua blok dipisah baris kosong menjadi dua paragraf', () => {
		expect(renderMarkdown('Satu\n\nDua').match(/<p>/g)).toHaveLength(2);
	});

	it('heading level 1 dan 2 menjadi h2, level 3 ke atas h3, tanpa h1', () => {
		const html = renderMarkdown('# A\n\n## B\n\n### C\n\n#### D');
		expect(html).toContain('<h2>A</h2>');
		expect(html).toContain('<h2>B</h2>');
		expect(html).toContain('<h3>C</h3>');
		expect(html).toContain('<h3>D</h3>');
		expect(html).not.toContain('<h1');
	});

	it('mendukung daftar, kutipan, garis, tebal, dan miring', () => {
		const html = renderMarkdown('- a\n- b\n\n1. satu\n2. dua\n\n> kutip\n\n---\n\n**tebal** dan *miring*');
		expect(html).toContain('<ul>');
		expect(html).toContain('<ol>');
		expect(html).toContain('<blockquote>');
		expect(html).toContain('<hr>');
		expect(html).toContain('<strong>tebal</strong>');
		expect(html).toContain('<em>miring</em>');
	});

	it('HTML mentah di-escape', () => {
		const html = renderMarkdown('<script>alert(1)</script>');
		expect(html).not.toContain('<script');
		expect(html).toContain('&lt;script&gt;');
	});

	it('tidak ada elemen img atau atribut onerror dari HTML mentah', () => {
		const html = renderMarkdown('<img src=x onerror=alert(1)>');
		expect(html).not.toContain('<img');
		expect(html).not.toMatch(/<[^>]+onerror/);
	});

	it('gambar markdown dari /uploads/ yang valid tampil dengan alt dan lazy loading', () => {
		const src = '/uploads/0b5e1c3a-7d2f-4a8e-9c1b-2f3d4e5a6b7c.webp';
		const html = renderMarkdown(`![Suasana outbound](${src})`);
		expect(html).toContain(`<img src="${src}" alt="Suasana outbound" loading="lazy">`);
	});

	it('teks alternatif kosong memakai cadangan yang aman', () => {
		const src = '/uploads/0b5e1c3a-7d2f-4a8e-9c1b-2f3d4e5a6b7c.jpg';
		expect(renderMarkdown(`![](${src})`)).toContain(`alt="Foto dalam artikel"`);
		expect(renderMarkdown(`![   ](${src})`)).toContain(`alt="Foto dalam artikel"`);
	});

	it('teks alternatif di-escape pada atribut alt', () => {
		const src = '/uploads/0b5e1c3a-7d2f-4a8e-9c1b-2f3d4e5a6b7c.png';
		const html = renderMarkdown(`![Foto "tim" <b>](${src})`);
		expect(html).toContain('<img');
		expect(html).toContain('alt="Foto &quot;tim&quot; &lt;b&gt;"');
		expect(html).not.toContain('<b>');
	});

	it.each([
		'https://example.com/a.png',
		'http://evil.example/a.jpg',
		'//evil.com/a.png',
		'data:image/png;base64,AAAA',
		'javascript:alert(1)',
		'JaVaScRiPt:alert(1)',
		'/uploads/foto.webp',
		'/uploads/0b5e1c3a-7d2f-4a8e-9c1b-2f3d4e5a6b7c.svg',
		'/media/forest.svg',
		'/uploads/0b5e1c3a-7d2f-4a8e-9c1b-2f3d4e5a6b7c.webp?x=1',
		'https://lembangadventure.com/uploads/0b5e1c3a-7d2f-4a8e-9c1b-2f3d4e5a6b7c.webp'
	])('gambar markdown %s tidak tampil sebagai img', (url) => {
		const html = renderMarkdown(`![teks](${url})`);
		expect(html).not.toContain('<img');
		expect(html).not.toMatch(/src=/i);
	});

	it('artikel tanpa gambar tetap merender paragraf seperti sebelumnya', () => {
		expect(renderMarkdown('Satu\n\nDua')).toBe('<p>Satu</p>\n<p>Dua</p>\n');
	});

	it.each(['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html;base64,AAAA', 'vbscript:x', '//evil.com', 'file:///etc/passwd'])(
		'tautan berskema berbahaya %s tidak menjadi anchor',
		(url) => {
			const html = renderMarkdown(`[klik](${url})`);
			expect(html).not.toContain('<a');
			expect(html).not.toMatch(/href=/i);
		}
	);

	it('tautan eksternal membawa rel dan target', () => {
		const html = renderMarkdown('[Loox](https://example.com)');
		expect(html).toContain('href="https://example.com"');
		expect(html).toContain('rel="noopener noreferrer"');
		expect(html).toContain('target="_blank"');
	});

	it('tautan relatif, mailto, dan tel diizinkan tanpa target baru', () => {
		for (const url of ['/artikel', 'mailto:a@b.id', 'tel:+62812']) {
			const html = renderMarkdown(`[x](${url})`);
			expect(html).toContain(`href="${url}"`);
			expect(html).not.toContain('target=');
		}
	});

	it('kode dan tabel tidak dirender', () => {
		const html = renderMarkdown('`kode`\n\n```\nblok\n```\n\n| a | b |\n|---|---|\n| 1 | 2 |');
		expect(html).not.toMatch(/<(code|pre|table)/);
	});

	it('kosong atau null menghasilkan string kosong', () => {
		expect(renderMarkdown('')).toBe('');
		expect(renderMarkdown(null)).toBe('');
	});
});
