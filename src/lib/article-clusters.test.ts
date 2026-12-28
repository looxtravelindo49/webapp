import { describe, expect, it } from 'vitest';
import {
	ARTICLE_CLUSTERS,
	PACKAGE_CATALOG_HREF,
	classifyArticle,
	clusterAnchorId,
	clusterIndexHref,
	clusterServiceHref,
	groupArticlesByCluster,
	relatedClusterArticles,
	relatedLinksForArticle,
	type ClusterArticle
} from './article-clusters';

const article = (over: Partial<ClusterArticle> & Pick<ClusterArticle, 'slug' | 'title'>): ClusterArticle => ({
	category: 'PILIH KEGIATAN',
	...over
});

const LIVE: ClusterArticle[] = [
	article({
		slug: 'kalau-hujan-turun-saat-rombongan-kantor-dari-jabodetabek-tib',
		title: 'Hujan Turun Saat Rombongan Kantor Jabodetabek di Lembang: Bagaimana Menyesuaikan Team Building dan Fun Games?',
		category: 'TIPS & PANDUAN'
	}),
	article({
		slug: 'bagaimana-cara-mengatur-pembagian-mobil-offroad-land-rover-d',
		title: 'Bagaimana Cara Mengatur Pembagian Mobil Offroad Land Rover di Cikole untuk Rombongan Besar?',
		category: 'TIPS & PANDUAN'
	}),
	article({
		slug: 'bolehkah-rombongan-kantor-dari-jabodetabek-membawa-peserta-y',
		title: 'Bolehkah Rombongan Kantor dari Jabodetabek Membawa Peserta yang Tidak Ikut Main Paintball atau Offroad di Lembang?'
	}),
	article({
		slug: 'bagaimana-cara-menggabungkan-team-building-dan-paintball-dal',
		title: 'Bagaimana Cara Menggabungkan Team Building dan Paintball dalam Satu Hari di Lembang?'
	}),
	article({
		slug: 'setibanya-dari-jakarta-di-lembang-lebih-baik-team-building-d',
		title: 'Setibanya dari Jakarta di Lembang, Lebih Baik Team Building Dulu atau Langsung Offroad?'
	}),
	article({
		slug: 'bagaimana-cara-menggabungkan-team-building-dan-offroad-dalam',
		title: 'Bagaimana Cara Menggabungkan Team Building dan Offroad dalam Sehari di Cikole Lembang?'
	}),
	article({
		slug: 'fun-games-ringan-apa-yang-cocok-di-lembang-untuk-rombongan-k',
		title: 'Fun Games Ringan Apa yang Cocok di Lembang untuk Rombongan Kantor dari Jakarta & Jabodetabek agar Tidak Melelahkan?'
	}),
	article({
		slug: 'bagaimana-cara-membagi-kelompok-dan-mengatur-skor-team-build',
		title: 'Bagaimana Cara Membagi Kelompok dan Mengatur Skor Team Building di Lembang agar Kompak?'
	}),
	article({
		slug: 'bagaimana-mengatur-sesi-paintball-di-lembang-untuk-rombongan',
		title: 'Bagaimana Mengatur Sesi Paintball di Lembang untuk Rombongan Kantor dari Jabodetabek agar Jadwal Pulang Tidak Molor?'
	}),
	article({
		slug: 'apa-saja-yang-perlu-disiapkan-panitia-di-lokasi-sebelum-sesi',
		title: 'Apa Saja yang Perlu Disiapkan Panitia di Lokasi Sebelum Sesi Team Building Outdoor di Lembang Dimulai?'
	}),
	article({
		slug: 'bagaimana-mengatur-jadwal-offroad-land-rover-di-cikole-lemba',
		title: 'Bagaimana Mengatur Jadwal Offroad Land Rover di Cikole Lembang untuk Rombongan Kantor yang Berangkat dari Jakarta?'
	}),
	article({
		slug: 'apakah-fun-games-di-lembang-aman-untuk-peserta-lintas-usia-d',
		title: 'Apakah Fun Games di Lembang Aman untuk Peserta Lintas Usia dan Karyawan yang Tidak Suka Aktivitas Fisik Berat?'
	}),
	article({
		slug: 'aktivitas-team-building-apa-di-lembang-yang-paling-efektif-u',
		title: 'Aktivitas Team Building Apa di Lembang yang Paling Efektif untuk Kantor dari Jakarta yang Berangkat Pagi Pulang Sore?'
	}),
	article({
		slug: 'apakah-offroad-land-rover-di-cikole-lembang-tetap-bisa-jalan',
		title: 'Apakah Offroad Land Rover di Cikole Lembang Tetap Bisa Jalan Saat Musim Hujan?'
	}),
	article({
		slug: 'bagaimana-menyusun-rundown-team-building-setengah-hari-di-le',
		title: 'Bagaimana Menyusun Rundown Team Building Setengah Hari di Lembang untuk Kantor?',
		category: 'TIPS & PANDUAN'
	}),
	article({
		slug: 'berapa-lama-durasi-main-paintball-di-lembang-untuk-rombongan',
		title: 'Berapa Lama Durasi Main Paintball di Lembang untuk Rombongan Kantor dan Bagaimana Alurnya?',
		category: 'TIPS & PANDUAN'
	}),
	article({
		slug: 'bagaimana-mengatur-fun-games-di-lembang-untuk-rombongan-besa',
		title: 'Bagaimana Mengatur Fun Games di Lembang untuk Rombongan Besar (50–200 Orang)?',
		category: 'TIPS & PANDUAN'
	}),
	article({
		slug: 'apakah-offroad-land-rover-di-cikole-lembang-aman-untuk-pemul',
		title: 'Apakah Offroad Land Rover di Cikole Lembang Aman untuk Pemula dan Peserta Campuran Usia?',
		category: 'TIPS & PANDUAN'
	}),
	article({
		slug: 'team-building-di-cikole-lembang-untuk-kantor-apa-saja-yang-p',
		title: 'Team Building di Cikole Lembang untuk Kantor: Apa Saja yang Perlu Disiapkan Panitia?'
	}),
	article({
		slug: 'apakah-rafting-citumang-cocok-untuk-rombongan-kantor-panduan',
		title: 'Apakah Rafting Citumang Cocok untuk Rombongan Kantor? Panduan Persiapan dan Alurnya'
	}),
	article({
		slug: 'offroad-dan-paintball-dalam-sehari-di-cikole-cara-mengatur-j',
		title: 'Offroad dan Paintball dalam Sehari di Cikole: Cara Mengatur Jadwal Rombongan'
	}),
	article({
		slug: 'fun-games-di-villa-atau-hotel-di-lembang-yang-perlu-disiapka',
		title: 'Fun Games di Villa atau Hotel di Lembang: Yang Perlu Disiapkan Panitia'
	}),
	article({
		slug: 'paintball-untuk-rombongan-sekolah-di-lembang-yang-perlu-dice',
		title: 'Paintball untuk Rombongan Sekolah di Lembang: Yang Perlu Dicek Guru dan Panitia'
	}),
	article({
		slug: 'persiapan-offroad-di-cikole-lembang-pakaian-barang-bawaan-da',
		title: 'Persiapan Offroad di Cikole Lembang: Pakaian, Barang Bawaan, dan Alur Hari H untuk Rombongan'
	}),
	article({
		slug: 'rafting-di-ciater-subang-dari-lembang-yang-perlu-diketahui-s',
		title: 'Rafting di Ciater Subang dari Lembang: Yang Perlu Diketahui Sebelum Arung Jeram Bareng Rombongan'
	}),
	article({
		slug: 'aturan-main-paintball-untuk-pemula-panduan-aman-sebelum-main',
		title: 'Aturan Main Paintball untuk Pemula: Panduan Aman Sebelum Main Bareng Tim Kantor'
	}),
	article({
		slug: 'offroad-paintball-atau-fun-games-pilih-aktivitas-lembang-ses',
		title: 'Offroad, paintball, atau fun games? Pilih aktivitas Lembang sesuai selera timmu.'
	}),
	article({
		slug: 'sepakati-5-hal-sebelum-gathering-kantor',
		title: 'Mau gathering kantor? Sepakati 5 hal ini dulu.',
		category: 'PERENCANAAN'
	}),
	article({
		slug: 'offroad-atau-pantai-kenali-selera-timmu',
		title: 'Offroad atau santai di pantai? Kenali selera timmu.'
	}),
	article({
		slug: 'itinerary-enak-tidak-harus-padat-acara',
		title: 'Itinerary yang enak tidak harus padat acara.',
		category: 'TIPS PANITIA'
	})
];

const EXPECTED: Record<string, ReturnType<typeof classifyArticle>> = {
	'kalau-hujan-turun-saat-rombongan-kantor-dari-jabodetabek-tib': 'gathering-panduan',
	'bagaimana-cara-mengatur-pembagian-mobil-offroad-land-rover-d': 'offroad',
	'bolehkah-rombongan-kantor-dari-jabodetabek-membawa-peserta-y': 'gathering-panduan',
	'bagaimana-cara-menggabungkan-team-building-dan-paintball-dal': 'gathering-panduan',
	'setibanya-dari-jakarta-di-lembang-lebih-baik-team-building-d': 'gathering-panduan',
	'bagaimana-cara-menggabungkan-team-building-dan-offroad-dalam': 'gathering-panduan',
	'fun-games-ringan-apa-yang-cocok-di-lembang-untuk-rombongan-k': 'fun-games',
	'bagaimana-cara-membagi-kelompok-dan-mengatur-skor-team-build': 'team-building',
	'bagaimana-mengatur-sesi-paintball-di-lembang-untuk-rombongan': 'paintball',
	'apa-saja-yang-perlu-disiapkan-panitia-di-lokasi-sebelum-sesi': 'team-building',
	'bagaimana-mengatur-jadwal-offroad-land-rover-di-cikole-lemba': 'offroad',
	'apakah-fun-games-di-lembang-aman-untuk-peserta-lintas-usia-d': 'fun-games',
	'aktivitas-team-building-apa-di-lembang-yang-paling-efektif-u': 'team-building',
	'apakah-offroad-land-rover-di-cikole-lembang-tetap-bisa-jalan': 'offroad',
	'bagaimana-menyusun-rundown-team-building-setengah-hari-di-le': 'team-building',
	'berapa-lama-durasi-main-paintball-di-lembang-untuk-rombongan': 'paintball',
	'bagaimana-mengatur-fun-games-di-lembang-untuk-rombongan-besa': 'fun-games',
	'apakah-offroad-land-rover-di-cikole-lembang-aman-untuk-pemul': 'offroad',
	'team-building-di-cikole-lembang-untuk-kantor-apa-saja-yang-p': 'team-building',
	'apakah-rafting-citumang-cocok-untuk-rombongan-kantor-panduan': 'gathering-panduan',
	'offroad-dan-paintball-dalam-sehari-di-cikole-cara-mengatur-j': 'gathering-panduan',
	'fun-games-di-villa-atau-hotel-di-lembang-yang-perlu-disiapka': 'fun-games',
	'paintball-untuk-rombongan-sekolah-di-lembang-yang-perlu-dice': 'paintball',
	'persiapan-offroad-di-cikole-lembang-pakaian-barang-bawaan-da': 'offroad',
	'rafting-di-ciater-subang-dari-lembang-yang-perlu-diketahui-s': 'gathering-panduan',
	'aturan-main-paintball-untuk-pemula-panduan-aman-sebelum-main': 'paintball',
	'offroad-paintball-atau-fun-games-pilih-aktivitas-lembang-ses': 'gathering-panduan',
	'sepakati-5-hal-sebelum-gathering-kantor': 'gathering-panduan',
	'offroad-atau-pantai-kenali-selera-timmu': 'offroad',
	'itinerary-enak-tidak-harus-padat-acara': 'gathering-panduan'
};

const PUBLISHED_PACKAGES = ['offroad', 'team-building', 'rafting', 'paintball', 'fun-games'];

describe('klasifikasi klaster aktivitas', () => {
	it('mengenali lima klaster dan label tanpa harga', () => {
		expect(ARTICLE_CLUSTERS.map((c) => c.slug)).toEqual([
			'team-building',
			'paintball',
			'offroad',
			'fun-games',
			'gathering-panduan'
		]);
		const blob = ARTICLE_CLUSTERS.map((c) => `${c.label} ${c.serviceLabel} ${c.packageSlug ?? ''}`).join(' ');
		expect(blob).not.toMatch(/\bRp\b|Rupiah/i);
	});

	it.each(LIVE)('$slug → klaster yang diharapkan', (item) => {
		expect(classifyArticle(item)).toBe(EXPECTED[item.slug]);
	});

	it('setiap artikel masuk tepat satu klaster', () => {
		const groups = groupArticlesByCluster(LIVE, PUBLISHED_PACKAGES);
		const counted = groups.reduce((n, g) => n + g.articles.length, 0);
		expect(counted).toBe(LIVE.length);
		expect(new Set(groups.flatMap((g) => g.articles.map((a) => a.slug))).size).toBe(LIVE.length);
	});

	it('memakai category bila judul dan slug tidak menyebut aktivitas', () => {
		expect(classifyArticle({ slug: 'tips-kantor', title: 'Tips kantor', category: 'TEAM BUILDING' })).toBe('team-building');
		expect(classifyArticle({ slug: 'catatan', title: 'Catatan panitia', category: 'PAINTBALL' })).toBe('paintball');
	});
});

describe('URL layanan klaster', () => {
	it('menautkan paket yang terbit di rute /paket/[slug]', () => {
		const hrefs = Object.fromEntries(
			ARTICLE_CLUSTERS.map((cluster) => [cluster.slug, clusterServiceHref(cluster, PUBLISHED_PACKAGES)])
		);
		expect(hrefs).toEqual({
			'team-building': '/paket/team-building',
			paintball: '/paket/paintball',
			offroad: '/paket/offroad',
			'fun-games': '/paket/fun-games',
			'gathering-panduan': PACKAGE_CATALOG_HREF
		});
		expect(PACKAGE_CATALOG_HREF).toBe('/#katalog');
		expect(Object.values(hrefs)).not.toContain('/paket');
	});

	it('jatuh ke katalog beranda bila paket klaster tidak terbit', () => {
		const paintball = ARTICLE_CLUSTERS.find((c) => c.slug === 'paintball')!;
		expect(clusterServiceHref(paintball, ['offroad'])).toBe('/#katalog');
	});

	it('anchor indeks memakai #klaster-<slug>', () => {
		expect(clusterAnchorId('offroad')).toBe('klaster-offroad');
		expect(clusterIndexHref('fun-games')).toBe('/artikel#klaster-fun-games');
	});
});

describe('artikel terkait', () => {
	it('mengambil 3–4 saudara seklaster dan mengecualikan artikel yang dibuka', () => {
		const current = LIVE.find((a) => a.slug === 'persiapan-offroad-di-cikole-lembang-pakaian-barang-bawaan-da')!;
		const related = relatedClusterArticles(current, LIVE);
		expect(related.length).toBeGreaterThanOrEqual(3);
		expect(related.length).toBeLessThanOrEqual(4);
		expect(related.map((a) => a.slug)).not.toContain(current.slug);
		expect(related.every((a) => classifyArticle(a) === 'offroad')).toBe(true);
	});

	it('melengkapi dengan artikel terbaru lain bila saudara kurang dari 3', () => {
		const current = article({ slug: 'satu-fun', title: 'Fun Games untuk kantor' });
		const published = [
			current,
			article({ slug: 'tb-1', title: 'Team Building pagi' }),
			article({ slug: 'off-1', title: 'Offroad Cikole' }),
			article({ slug: 'pb-1', title: 'Paintball pemula' })
		];
		const related = relatedClusterArticles(current, published);
		expect(related).toHaveLength(3);
		expect(related.map((a) => a.slug)).toEqual(['tb-1', 'off-1', 'pb-1']);
	});

	it('blok terkait menautkan layanan, saudara, dan indeks klaster tanpa harga', () => {
		const current = LIVE.find((a) => a.slug === 'aturan-main-paintball-untuk-pemula-panduan-aman-sebelum-main')!;
		const links = relatedLinksForArticle(current, LIVE, PUBLISHED_PACKAGES);
		expect(links.cluster.slug).toBe('paintball');
		expect(links.serviceHref).toBe('/paket/paintball');
		expect(links.indexHref).toBe('/artikel#klaster-paintball');
		expect(links.articles.length).toBeGreaterThanOrEqual(3);
		const blob = `${links.cluster.label} ${links.cluster.serviceLabel} ${links.serviceHref} ${links.indexHref} ${links.articles.map((a) => a.title).join(' ')}`;
		expect(blob).not.toMatch(/\bRp\b|Rupiah/i);
	});
});
