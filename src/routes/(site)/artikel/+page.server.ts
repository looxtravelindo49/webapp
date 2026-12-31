import { groupArticlesByCluster } from '#lib/article-clusters.js';
import { listPublishedArticles } from '#lib/server/articles.js';
import { getDb } from '#lib/server/database.js';
import { listPublishedPackages } from '#lib/server/packages.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = await getDb();
	const [articles, packages] = await Promise.all([listPublishedArticles(db), listPublishedPackages(db)]);
	return {
		articles,
		clusters: groupArticlesByCluster(
			articles,
			packages.map((pkg) => pkg.slug)
		)
	};
};
