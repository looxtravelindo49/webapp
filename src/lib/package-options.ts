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

export type CompareCell = { text: string; kind: 'yes' | 'no' | 'text' };

export type CompareRow = {
	label: string;
	cells: [CompareCell, CompareCell];
};

const yes = (): CompareCell => ({ text: '✓', kind: 'yes' });
const no = (): CompareCell => ({ text: '—', kind: 'no' });
const text = (value: string): CompareCell => ({ text: value, kind: 'text' });

function rupiah(amount: number): string {
	return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

/** Baris tabel perbandingan. Harga mengikuti opsi yang sudah digabung dengan database. */
export function optionCompareRows(pkg: Pick<Package, 'slug' | 'options' | 'min_pax'>): CompareRow[] {
	const options = resolvedOptions(pkg);
	if (options.length < 2) return [];
	const [left, right] = options;
	if (pkg.slug === 'offroad') {
		const leftPax = left.price / 7;
		const rightPax = right.price / 7;
		const paxClear = Number.isInteger(leftPax) && Number.isInteger(rightPax);
		return [
			{ label: 'Harga per mobil', cells: [text(rupiah(left.price)), text(rupiah(right.price))] },
			...(paxClear
				? [{ label: 'Harga per orang (7 org)*', cells: [text(rupiah(leftPax)), text(rupiah(rightPax))] } satisfies CompareRow]
				: []),
			{ label: 'Mobil offroad', cells: [yes(), yes()] },
			{ label: 'Air mineral', cells: [no(), yes()] },
			{ label: 'Coffee break di hutan', cells: [no(), yes()] },
			{ label: 'Jas hujan', cells: [no(), yes()] },
			{
				label: 'Belum termasuk',
				cells: [text(left.excludes.join(', ') || '—'), text(right.excludes.join(', ') || '—')]
			}
		];
	}
	if (pkg.slug === 'rafting') {
		return [
			{ label: 'Harga per orang', cells: [text(rupiah(left.price)), text(rupiah(right.price))] },
			{ label: 'Lokasi / start point', cells: [text('Ciater, Subang'), text('Cipunegara')] },
			{ label: 'Trek', cells: [text('Trek pendek'), text('9 KM')] },
			{ label: 'Durasi', cells: [text('20–30 menit'), text('±2 jam')] },
			{ label: 'Peralatan dan pemandu', cells: [yes(), yes()] },
			{ label: 'Tiket masuk, parkir, tim rescue, toilet, transportasi lokal', cells: [no(), yes()] },
			{ label: 'Makan siang', cells: [no(), yes()] },
			{ label: 'Kelapa muda', cells: [no(), yes()] },
			{
				label: 'Minimal peserta',
				cells: [text(String(pkg.min_pax)), text(String(pkg.min_pax))]
			},
			{
				label: 'Belum termasuk',
				cells: [text(left.excludes.join(', ')), text(right.excludes.join(', '))]
			}
		];
	}
	return [];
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
