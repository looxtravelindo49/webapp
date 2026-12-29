import { formatRupiah } from './format.js';
import {
	OFFROAD_PAX_NOTE,
	OFFROAD_PICKUP_NOTE,
	resolvedOptions,
	type OptionCopy
} from './package-options.js';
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
			const options = resolvedOptions(p);
			const basic = options.find((row) => row.slug === 'basic');
			const plus = options.find((row) => row.slug === 'plus');
			return {
				paragraphs: [
					`Offroad di Cikole, Lembang, Bandung, adalah kegiatan menyusuri jalur hutan dengan Land Rover untuk ${AUDIENCE}.`,
					`Titik kumpul Cikole, bisa juga start dari hotel area Lembang. Maksimal 7 orang per mobil. Ada dua opsi: Basic ${basic ? formatRupiah(basic.price) : 'Rp 1.750.000'}/mobil (mobil offroad saja) dan Plus ${plus ? formatRupiah(plus.price) : 'Rp 2.100.000'}/mobil (mobil offroad, air mineral, coffee break di hutan, dan jas hujan). ${OFFROAD_PAX_NOTE} ${OFFROAD_PICKUP_NOTE} Minimal ${p.min_pax} peserta. ${ADDON}`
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
			const options = resolvedOptions(p);
			const santai = options.find((row) => row.slug === 'santai');
			const extreme = options.find((row) => row.slug === 'extreme');
			return {
				paragraphs: [
					`Rafting dekat Lembang adalah arung jeram untuk ${AUDIENCE}.`,
					`Ada dua opsi: Rafting Santai ${santai ? formatRupiah(santai.price) : 'Rp 125.000'}/orang di Ciater, Subang, durasi 20–30 menit, termasuk peralatan rafting dan pemandu; serta Rafting Extreme ${extreme ? formatRupiah(extreme.price) : 'Rp 350.000'}/orang dari start point Cipunegara, trek 9 KM, durasi ±2 jam. Minimal ${p.min_pax} peserta. ${ADDON}`
				],
				includes: ['Rafting Santai: Ciater, Subang', 'Peralatan rafting', 'Pemandu', 'Durasi 20–30 menit'],
				excludes: ['Transport', 'Makan', 'Dokumentasi']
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
