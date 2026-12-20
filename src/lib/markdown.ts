import MarkdownIt from 'markdown-it';

/**
 * Markdown minimal untuk isi artikel. Parser dimulai dari preset `zero` (semua aturan mati) lalu
 * hanya menyalakan daftar putih: paragraf, subjudul, daftar, kutipan, garis pemisah, tebal/miring,
 * tautan, dan gambar. HTML mentah, kode, dan tabel tidak dirender. Gambar hanya tampil bila
 * alamatnya path unggahan situs (`/uploads/<uuid>.<jpg|png|webp|avif>`).
 */
const md = new MarkdownIt('zero', { html: false, linkify: false, typographer: false });
md.enable(['heading', 'list', 'blockquote', 'hr', 'emphasis', 'link', 'newline', 'escape', 'image']);

const EXTERNAL = /^https?:/i;
/** Skema yang diizinkan: http(s), mailto, tel, dan path relatif (bukan `//host`). */
md.validateLink = (url) => /^(?:https?:|mailto:|tel:)/i.test(url) || /^\/(?!\/)/.test(url);

/**
 * Pola yang sama dengan `isUploadPath` di unggahan server: hanya nama berkas yang situs hasilkan.
 * URL absolut, protocol-relative, data URI, dan path lain ditolak di perender gambar.
 */
const ARTICLE_IMAGE_SRC = /^\/uploads\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(?:jpg|png|webp|avif)$/;

/** Teks alternatif bila penulis mengosongkan `![...]`. Gambar isi adalah konten, jadi tidak memakai alt kosong. */
export const ARTICLE_IMAGE_FALLBACK_ALT = 'Foto dalam artikel';

export const isArticleImageSrc = (src: string): boolean => ARTICLE_IMAGE_SRC.test(src);

// `h1` milik judul halaman: level 1–2 → h2, level 3 ke atas → h3.
md.core.ruler.push('heading_levels', (state) => {
	for (const t of state.tokens) {
		if (t.type === 'heading_open' || t.type === 'heading_close') t.tag = t.tag === 'h1' || t.tag === 'h2' ? 'h2' : 'h3';
	}
});

const defaultLinkOpen =
	md.renderer.rules.link_open ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
	const token = tokens[idx];
	const href = String(token.attrGet('href') ?? '');
	if (EXTERNAL.test(href)) {
		token.attrSet('rel', 'noopener noreferrer');
		token.attrSet('target', '_blank');
	}
	return defaultLinkOpen(tokens, idx, options, env, self);
};

md.renderer.rules.image = (tokens, idx, options, env, self) => {
	const token = tokens[idx];
	const src = String(token.attrGet('src') ?? '');
	const alt = self.renderInlineAsText(token.children ?? [], options, env).trim();
	if (!isArticleImageSrc(src)) return alt ? md.utils.escapeHtml(alt) : '';
	const safeAlt = alt || ARTICLE_IMAGE_FALLBACK_ALT;
	return `<img src="${md.utils.escapeHtml(src)}" alt="${md.utils.escapeHtml(safeAlt)}" loading="lazy">`;
};

/** Render markdown artikel menjadi HTML aman (satu-satunya sumber `{@html}` untuk isi artikel). */
export function renderMarkdown(source: string | null | undefined): string {
	return md.render(String(source ?? ''));
}
