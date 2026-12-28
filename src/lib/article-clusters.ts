/** Klaster aktivitas untuk pengelompokan artikel dan tautan internal. Tanpa harga. */

export const CLUSTER_SLUGS = ['team-building', 'paintball', 'offroad', 'fun-games', 'gathering-panduan'] as const;
export type ClusterSlug = (typeof CLUSTER_SLUGS)[number];

export type ClusterArticle = {
	slug: string;
	title: string;
	category: string;
};

export type ArticleCluster = {
	slug: ClusterSlug;
	label: string;
	/** Slug paket di rute `/paket/[slug]`; `null` memakai katalog beranda. */
	packageSlug: string | null;
	serviceLabel: string;
};

/**
 * Lima klaster aktivitas. URL layanan mengikuti rute yang benar-benar ada:
 * `src/routes/(site)/paket/[slug]` untuk paket, dan `/#katalog` di beranda
 * (tidak ada halaman indeks `/paket`).
 */
export const ARTICLE_CLUSTERS: readonly ArticleCluster[] = [
	{
		slug: 'team-building',
		label: 'Team Building',
		packageSlug: 'team-building',
		serviceLabel: 'Lihat paket Team Building'
	},
	{ slug: 'paintball', label: 'Paintball', packageSlug: 'paintball', serviceLabel: 'Lihat paket Paintball' },
	{
		slug: 'offroad',
		label: 'Offroad Land Rover',
		packageSlug: 'offroad',
		serviceLabel: 'Lihat paket Offroad Land Rover'
	},
	{ slug: 'fun-games', label: 'Fun Games', packageSlug: 'fun-games', serviceLabel: 'Lihat paket Fun Games' },
	{
		slug: 'gathering-panduan',
		label: 'Gathering & Panduan Outbound',
		packageSlug: null,
		serviceLabel: 'Lihat katalog paket outbound'
	}
];

/** Katalog paket di beranda. Dipakai bila paket klaster tidak terbit, dan untuk klaster gathering. */
export const PACKAGE_CATALOG_HREF = '/#katalog';

const CLUSTER_BY_SLUG = new Map(ARTICLE_CLUSTERS.map((cluster) => [cluster.slug, cluster]));

export function clusterBySlug(slug: ClusterSlug): ArticleCluster {
	return CLUSTER_BY_SLUG.get(slug)!;
}

export function clusterAnchorId(slug: ClusterSlug): string {
	return `klaster-${slug}`;
}

export function clusterIndexHref(slug: ClusterSlug): string {
	return `/artikel#${clusterAnchorId(slug)}`;
}

export function clusterServiceHref(cluster: ArticleCluster, publishedPackageSlugs: Iterable<string>): string {
	if (!cluster.packageSlug) return PACKAGE_CATALOG_HREF;
	const published = publishedPackageSlugs instanceof Set ? publishedPackageSlugs : new Set(publishedPackageSlugs);
	return published.has(cluster.packageSlug) ? `/paket/${cluster.packageSlug}` : PACKAGE_CATALOG_HREF;
}

function normalize(article: ClusterArticle): string {
	return `${article.category} ${article.title} ${article.slug}`
		.toLowerCase()
		.replace(/[-_/]+/g, ' ')
		.replace(/[^a-z0-9\s]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

const ACTIVITY_MATCHERS: { slug: Exclude<ClusterSlug, 'gathering-panduan'>; re: RegExp }[] = [
	{ slug: 'team-building', re: /\bteam building\b|\bteambuilding\b/ },
	{ slug: 'paintball', re: /\bpaintball\b/ },
	{ slug: 'offroad', re: /\boffroad\b|\boff road\b|\bland rover\b/ },
	{ slug: 'fun-games', re: /\bfun games\b|\bfungames\b/ }
];

/**
 * Satu artikel masuk tepat satu klaster. Cocokkan `category`, `title`, dan `slug`.
 * Satu aktivitas → klaster itu. Beberapa aktivitas, atau tidak ada yang cocok → gathering & panduan.
 */
export function classifyArticle(article: ClusterArticle): ClusterSlug {
	const text = normalize(article);
	const hits = ACTIVITY_MATCHERS.filter((matcher) => matcher.re.test(text)).map((matcher) => matcher.slug);
	return hits.length === 1 ? hits[0] : 'gathering-panduan';
}

export type ClusterGroup<T extends ClusterArticle> = {
	cluster: ArticleCluster;
	serviceHref: string;
	anchorId: string;
	articles: T[];
};

/** Kelompokkan artikel terbit; urutan di dalam klaster mengikuti urutan masukan (terbaru dulu). */
export function groupArticlesByCluster<T extends ClusterArticle>(
	articles: T[],
	publishedPackageSlugs: Iterable<string> = []
): ClusterGroup<T>[] {
	const buckets = new Map<ClusterSlug, T[]>(CLUSTER_SLUGS.map((slug) => [slug, []]));
	for (const article of articles) buckets.get(classifyArticle(article))!.push(article);
	return ARTICLE_CLUSTERS.map((cluster) => ({
		cluster,
		serviceHref: clusterServiceHref(cluster, publishedPackageSlugs),
		anchorId: clusterAnchorId(cluster.slug),
		articles: buckets.get(cluster.slug)!
	}));
}

const RELATED_MIN = 3;
const RELATED_MAX = 4;

/**
 * 3–4 artikel saudara di klaster yang sama, tanpa artikel yang sedang dibuka.
 * Bila saudara kurang dari 3, lengkapi dengan artikel terbit terbaru lain.
 */
export function relatedClusterArticles<T extends ClusterArticle>(current: ClusterArticle, published: T[]): T[] {
	const cluster = classifyArticle(current);
	const others = published.filter((article) => article.slug !== current.slug);
	const picked: T[] = [];
	const seen = new Set<string>();

	for (const article of others) {
		if (picked.length >= RELATED_MAX) break;
		if (classifyArticle(article) !== cluster) continue;
		picked.push(article);
		seen.add(article.slug);
	}

	if (picked.length < RELATED_MIN) {
		for (const article of others) {
			if (picked.length >= RELATED_MAX) break;
			if (seen.has(article.slug)) continue;
			picked.push(article);
			seen.add(article.slug);
		}
	}

	return picked;
}

export type RelatedArticleLinks<T extends ClusterArticle> = {
	cluster: ArticleCluster;
	serviceHref: string;
	indexHref: string;
	articles: T[];
};

export function relatedLinksForArticle<T extends ClusterArticle>(
	current: ClusterArticle,
	published: T[],
	publishedPackageSlugs: Iterable<string>
): RelatedArticleLinks<T> {
	const cluster = clusterBySlug(classifyArticle(current));
	return {
		cluster,
		serviceHref: clusterServiceHref(cluster, publishedPackageSlugs),
		indexHref: clusterIndexHref(cluster.slug),
		articles: relatedClusterArticles(current, published)
	};
}
