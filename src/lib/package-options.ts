import type { Package, PackageOption } from './types.js';

export type OptionCharge = PackageOption['charge'];

/** Salinan tampilan satu opsi. Harga diutamakan dari database bila ada. */
export type OptionCopy = {
	slug: string;
	title: string;
	price: number;
	charge: OptionCharge;
	premium?: boolean;
	badge?: string;
	meta: string[];
	includes: string[];
	excludes: string[];
};

export const OFFROAD_PICKUP_FEE = 150_000;
export const OFFROAD_PAX_NOTE = '*Harga per orang untuk 7 peserta dalam 1 mobil.';
export const OFFROAD_PICKUP_NOTE =
	'Antar jemput area Lembang: jarak ±5 km gratis; jarak >5 km + Rp150.000/mobil.';

const RAFTING_OPTIONS: OptionCopy[] = [
	{
		slug: 'santai',
		title: 'Rafting Santai',
		price: 125_000,
		charge: 'per_person',
		meta: ['Ciater, Subang', '20–30 menit', 'Minimal 5 peserta'],
		includes: ['Peralatan rafting', 'Pemandu'],
		excludes: ['Transport', 'Makan', 'Dokumentasi']
	},
	{
		slug: 'extreme',
		title: 'Rafting Extreme',
		price: 350_000,
		charge: 'per_person',
		premium: true,
		badge: 'Untuk pencinta tantangan',
		meta: ['Start point Cipunegara', 'Trek 9 KM', 'Durasi ±2 jam', 'Minimal 5 peserta'],
		includes: [
			'Tiket masuk area',
			'Parkir kendaraan',
			'Perahu dan perlengkapan (pelampung, helm, dayung)',
			'Pemandu',
			'Tim rescue',
			'Kamar mandi/toilet',
			'Transportasi lokal',
			'Makan siang',
			'Kelapa muda'
		],
		excludes: ['Transportasi menuju/pulang dari start point', 'Pengeluaran pribadi']
	}
];

const OFFROAD_OPTIONS: OptionCopy[] = [
	{
		slug: 'basic',
		title: 'Basic',
		price: 1_750_000,
		charge: 'per_unit',
		meta: ['Durasi 1–3 jam', 'Maks. 7 orang/mobil'],
		includes: ['Mobil offroad'],
		excludes: ['Air mineral', 'Coffee break di hutan']
	},
	{
		slug: 'plus',
		title: 'Plus',
		price: 2_100_000,
		charge: 'per_unit',
		premium: true,
		meta: ['Durasi 1–3 jam', 'Maks. 7 orang/mobil'],
		includes: ['Mobil offroad', 'Air mineral', 'Coffee break di hutan', 'Jas hujan'],
		excludes: []
	}
];

const COPY: Record<string, OptionCopy[]> = {
	rafting: RAFTING_OPTIONS,
	offroad: OFFROAD_OPTIONS
};

export function optionCopies(slug: string): OptionCopy[] {
	return COPY[slug] ?? [];
}

export function hasPackageOptions(slug: string): boolean {
	return slug in COPY;
}

/** Gabungkan harga database ke salinan tampilan. Opsi tanpa harga DB memakai harga bawaan. */
export function resolvedOptions(pkg: Pick<Package, 'slug' | 'options'>): OptionCopy[] {
	const copies = optionCopies(pkg.slug);
	if (copies.length === 0) return [];
	const stored = new Map((pkg.options ?? []).map((row) => [row.slug, row]));
	return copies.map((copy) => {
		const row = stored.get(copy.slug);
		if (!row || !Number.isInteger(row.price) || row.price < 0) return copy;
		return { ...copy, price: row.price, charge: row.charge === 'per_unit' ? 'per_unit' : 'per_person' };
	});
}

export function defaultOptionSlug(pkg: Pick<Package, 'slug' | 'options'>): string | null {
	return resolvedOptions(pkg)[0]?.slug ?? null;
}

export function findOption(pkg: Pick<Package, 'slug' | 'options'>, choice?: string | null): OptionCopy | null {
	const options = resolvedOptions(pkg);
	if (options.length === 0) return null;
	return options.find((row) => row.slug === choice) ?? options[0];
}

export function optionLineTitle(pkgTitle: string, option: OptionCopy): string {
	if (option.title.toLowerCase().startsWith(pkgTitle.toLowerCase())) return option.title;
	return `${pkgTitle} ${option.title}`;
}

export function catalogOptionPrice(option: OptionCopy): string {
	const amount = `Rp${new Intl.NumberFormat('id-ID').format(option.price)}`;
	if (option.charge === 'per_unit') return `${amount}/mobil`;
	return `${amount}/pax`;
}

/** Pilihan opsi dari klien: objek slug paket → slug opsi. Nilai lain diabaikan di parser ketat server. */
export function parseOptionChoices(raw: unknown): Record<string, string> {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
	const out: Record<string, string> = {};
	for (const [slug, value] of Object.entries(raw as Record<string, unknown>)) {
		if (!/^[a-z0-9-]{1,80}$/.test(slug)) continue;
		if (typeof value !== 'string' || !/^[a-z0-9-]{1,40}$/.test(value)) continue;
		out[slug] = value;
	}
	return out;
}
