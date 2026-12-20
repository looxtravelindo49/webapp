import { readPhoto } from './package-save.js';
import { getStore, saveImage, type ImageStore } from './uploads.js';

export const BODY_PHOTO_REQUIRED = 'Pilih foto di dalam artikel terlebih dahulu.';

export type BodyPhotoResult = { ok: true; path: string } | { ok: false; message: string };

/**
 * Unggah foto untuk disisipkan ke isi artikel. Tidak menulis database: hanya menyimpan berkas
 * dan mengembalikan path publik `/uploads/<uuid>.<ext>` yang boleh dipakai di markdown.
 */
export async function saveArticleBodyPhoto(
	form: { get(name: string): unknown },
	store?: ImageStore
): Promise<BodyPhotoResult> {
	const photo = await readPhoto(form, 'body_photo');
	if (photo.kind === 'none') return { ok: false, message: BODY_PHOTO_REQUIRED };
	if (photo.kind === 'error') return { ok: false, message: photo.message };
	const path = await saveImage(store ?? getStore(), photo.bytes, photo.type);
	return { ok: true, path };
}
