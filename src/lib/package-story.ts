import { formatRupiah } from './format.js';
import type { Package } from './types.js';

/** Kalimat tab dan halaman paket. Include/exclude mengikuti konfirmasi pemilik. */
export type PackageStory = {
	paragraphs: string[];
	includes: string[];
	excludes: string[];
};

const AUDIENCE = 'perusahaan, kantor, sekolah, dan rombongan';
const EXCLUDES = ['Transport', 'Makan', 'Dokumentasi'];
const ADDON = 'Dokumentasi dan makan siang Liwet tersedia sebagai tambahan di kalkulator estimasi.';

type StorySource = Pick<
	Package,
	'slug' | 'price_per_person' | 'min_pax' | 'duration' | 'kapasitas_per_unit' | 'nama_unit' | 'pricing_mode' | 'options'
>;

/**
 * Kalimat harga. Harga tersimpan selalu per orang; paket per unit (mis. offroad per mobil)
 * menyebut total satu unit dari kapasitasnya, supaya harga per orang tidak terbaca sebagai harga unit.
 */
function money(p: StorySource): string {
	const amount = p.price_per_person;
	const unit = p.nama_unit?.trim();
	const cap = p.kapasitas_per_unit;
	let price: string;
	if (amount === null) price = 'Harga menyusul.';
	else if (p.pricing_mode === 'per_unit' && unit && cap)
		price = `Harga ${formatRupiah(amount)} per orang, dihitung per ${unit} isi maksimal ${cap} orang (${formatRupiah(amount * cap)} per ${unit}).`;
	else price = `Harga ${formatRupiah(amount)} per orang.`;
	return `${price} Minimal ${p.min_pax} peserta.`;
}

/**
 * Teks jawaban untuk lima paket bawaan.
 * Butir Include/Exclude memakai daftar yang dikonfirmasi pemilik.
 */
export function packageStory(p: StorySource): PackageStory | null {
	switch (p.slug) {
		case 'offroad': {
			return {
				paragraphs: [
					`Offroad di Cikole, Lembang, Bandung, adalah kegiatan menyusuri jalur hutan dengan Land Rover untuk ${AUDIENCE}. Titik kumpul Cikole, bisa juga start dari hotel area Lembang.`,
					'Basic adalah mobil offroad saja, cocok bagi yang membawa bekal sendiri.',
					'Plus sudah termasuk air mineral, coffee break di hutan, dan jas hujan, jadi lebih nyaman.'
				],
				includes: [
					'Durasi 1–3 jam',
					'Land Rover',
					'Supir berpengalaman',
					'Tiket masuk Cikole',
					'P3K',
					'Asuransi'
				],
				excludes: ['Transportasi menuju lokasi', 'Pengeluaran pribadi']
			};
		}
		case 'team-building':
			return {
				paragraphs: [
					`Team building di Lembang, Bandung, adalah kegiatan untuk membangun kekompakan ${AUDIENCE}.`,
					`Titik kumpul kegiatan di Cikole. Bisa request di villa/hotel tempat menginap. ${money(p)} ${ADDON}`
				],
				includes: [
					'Game master',
					'Fasilitator',
					'Sound system',
					'Area',
					'Beragam jenis permainan untuk membangun kekompakan'
				],
				excludes: EXCLUDES
			};
		case 'rafting': {
			return {
				paragraphs: [
					`Rafting dekat Lembang adalah arung jeram untuk ${AUDIENCE}.`,
					'Rafting Santai adalah arung jeram ringan 20–30 menit di Ciater, Subang, cocok untuk pemula, keluarga, dan rombongan.',
					'Rafting Extreme adalah trek 9 KM sekitar 2 jam dari start point Cipunegara, untuk yang menyukai tantangan, dan sudah termasuk makan siang serta kelapa muda.'
				],
				includes: [],
				excludes: []
			};
		}
		case 'paintball':
			return {
				paragraphs: [
					`Paintball di Cikole, Lembang, Bandung, adalah permainan strategi kelompok untuk ${AUDIENCE}.`,
					`Titik kumpul kegiatan di Cikole. Paket mencakup 40 peluru. ${money(p)} ${ADDON}`
				],
				includes: ['Pemandu', '40 peluru', 'Perlengkapan paintball', 'Area bermain'],
				excludes: EXCLUDES
			};
		case 'fun-games':
			return {
				paragraphs: [
					`Fun games di Lembang, Bandung, adalah permainan kelompok untuk ${AUDIENCE}.`,
					`Titik kumpul kegiatan di Cikole. Bisa request dilakukan di villa/hotel tempat menginap. ${money(p)} ${ADDON}`
				],
				includes: ['Pemandu', 'Sound system'],
				excludes: EXCLUDES
			};
		default:
			return null;
	}
}
