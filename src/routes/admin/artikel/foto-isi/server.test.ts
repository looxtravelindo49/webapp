import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isUploadPath } from '#lib/server/uploads.js';
import { POST } from './+server';

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const admin = { id: 1, login: 'admin', must_change_password: 0 };

let dir = '';
const original = process.env.UPLOAD_DIR;
beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'foto-isi-'));
	process.env.UPLOAD_DIR = dir;
});
afterEach(() => {
	rmSync(dir, { recursive: true, force: true });
	if (original === undefined) delete process.env.UPLOAD_DIR;
	else process.env.UPLOAD_DIR = original;
});

async function post(opts: { user?: typeof admin | null; origin?: string; file?: File | null }) {
	const body = new FormData();
	if (opts.file) body.set('body_photo', opts.file);
	const headers = new Headers();
	if (opts.origin) headers.set('origin', opts.origin);
	const request = new Request('http://localhost/admin/artikel/foto-isi', { method: 'POST', body, headers });
	try {
		return (await POST({
			request,
			locals: { user: opts.user === undefined ? admin : opts.user, sessionToken: 't' },
			url: new URL('http://localhost/admin/artikel/foto-isi')
		} as unknown as Parameters<typeof POST>[0])) as Response;
	} catch (err) {
		return err as { status?: number; location?: string };
	}
}

describe('POST /admin/artikel/foto-isi', () => {
	it('admin mengunggah foto isi dan mendapat alamat /uploads/ plus cuplikan markdown', async () => {
		const res = (await post({ file: new File([PNG], 'isi.png'), origin: 'http://localhost' })) as Response;
		expect(res.status).toBe(200);
		const payload = (await res.json()) as { path: string; markdown: string };
		expect(isUploadPath(payload.path)).toBe(true);
		expect(payload.markdown).toBe(`![teks alternatif](${payload.path})`);
	});

	it('tanpa sesi tidak mengunggah', async () => {
		const res = await post({ user: null, file: new File([PNG], 'isi.png') });
		expect(res).toMatchObject({ status: 303, location: '/admin/login' });
	});

	it('asal lain ditolak', async () => {
		const res = (await post({ file: new File([PNG], 'isi.png'), origin: 'https://evil.example' })) as Response;
		expect(res.status).toBe(403);
	});
});
