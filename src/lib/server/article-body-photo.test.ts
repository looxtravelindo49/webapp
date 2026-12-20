import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderMarkdown } from '#lib/markdown.js';
import { BODY_PHOTO_REQUIRED, saveArticleBodyPhoto } from './article-body-photo';
import { PHOTO_TYPE_MESSAGE } from './package-save';
import { FsStore, isUploadPath } from './uploads';

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const file = (bytes: BlobPart, name = 'isi.png') => new File([bytes], name);
const form = (photo?: File) => ({ get: (n: string) => (n === 'body_photo' ? (photo ?? null) : null) });

let dir: string;
let store: FsStore;
beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'article-body-photo-'));
	store = new FsStore(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));
const files = () => (existsSync(dir) ? readdirSync(dir) : []);

describe('saveArticleBodyPhoto', () => {
	it('unggahan valid menghasilkan alamat /uploads/ yang bisa dipakai di markdown', async () => {
		const saved = await saveArticleBodyPhoto(form(file(PNG)), store);
		expect(saved.ok).toBe(true);
		if (!saved.ok) return;
		expect(isUploadPath(saved.path)).toBe(true);
		expect(saved.path).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
		expect(files()).toHaveLength(1);
		const html = renderMarkdown(`![Kegiatan](${saved.path})`);
		expect(html).toContain(`<img src="${saved.path}" alt="Kegiatan" loading="lazy">`);
	});

	it('tanpa berkas → pesan pilih foto, tanpa menulis berkas', async () => {
		expect(await saveArticleBodyPhoto(form(), store)).toEqual({ ok: false, message: BODY_PHOTO_REQUIRED });
		expect(files()).toHaveLength(0);
	});

	it('jenis tidak didukung ditolak tanpa menulis berkas', async () => {
		expect(await saveArticleBodyPhoto(form(file('halo', 'x.png')), store)).toEqual({
			ok: false,
			message: PHOTO_TYPE_MESSAGE
		});
		expect(files()).toHaveLength(0);
	});
});
