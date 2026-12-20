import { json } from '@sveltejs/kit';
import { saveArticleBodyPhoto } from '#lib/server/article-body-photo.js';
import { requireUser } from '#lib/server/require-user.js';
import type { RequestHandler } from './$types';

/** Unggah foto isi artikel. Hanya admin berlogin; hasilnya path `/uploads/...` untuk markdown. */
export const POST: RequestHandler = async ({ request, locals, url }) => {
	requireUser(locals);
	const origin = request.headers.get('origin');
	if (origin && origin !== url.origin) return json({ error: 'Kiriman ditolak.' }, { status: 403 });

	const form = await request.formData();
	const saved = await saveArticleBodyPhoto(form);
	if (!saved.ok) return json({ error: saved.message }, { status: 400 });
	return json({
		path: saved.path,
		markdown: `![teks alternatif](${saved.path})`
	});
};
