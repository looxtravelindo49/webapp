<script lang="ts">
	import ArticleCard from '#lib/components/ArticleCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { articlesPage as p } from '#lib/content/popular-articles.js';
	import { collectionNodes, shareImage } from '#lib/seo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	siteUrl={data.siteUrl}
	waNumber={data.waNumber}
	path="/artikel"
	title={p.title}
	description={p.description}
	image={shareImage(data.siteUrl)}
	nodes={collectionNodes(data.siteUrl, p.title, p.description)}
/>

<section class="wrap py-11 sm:py-16">
	<div class="mb-8 max-w-xl sm:mb-10">
		<div class="eyebrow">{p.eyebrow}</div>
		<h1 class="my-3 text-[32px] leading-tight font-black tracking-tight sm:text-4xl">{p.heading}</h1>
		<p class="text-xs leading-[1.9] text-muted sm:text-[13px]">{p.intro}</p>
	</div>

	<nav class="mb-8 rounded-xl border border-line bg-cream p-4 sm:mb-10 sm:p-5" aria-labelledby="klaster-aktivitas-judul">
		<h2 id="klaster-aktivitas-judul" class="text-sm font-black tracking-tight">Klaster aktivitas</h2>
		<p class="mt-1.5 text-xs leading-[1.8] text-muted">
			Loncat ke kelompok artikel, atau buka halaman layanan yang sesuai.
		</p>
		<ul class="mt-3 flex flex-wrap gap-2">
			{#each data.clusters as group (group.cluster.slug)}
				<li>
					<a
						href="#{group.anchorId}"
						class="inline-block rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-green-800 hover:bg-green-100"
						>{group.cluster.label}</a
					>
				</li>
			{/each}
		</ul>
		<ul class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
			{#each data.clusters as group (group.cluster.slug)}
				<li>
					<a href={group.serviceHref} class="font-bold underline">{group.cluster.serviceLabel}</a>
				</li>
			{/each}
		</ul>
	</nav>

	{#if data.articles.length === 0}
		<p class="rounded-xl border border-line bg-cream p-6 text-xs text-muted">{p.empty}</p>
	{:else}
		<div class="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.articles as a (a.id)}
				<ArticleCard article={a} cover />
			{/each}
		</div>
	{/if}

	{#each data.clusters as group (group.cluster.slug)}
		<section id={group.anchorId} class="mt-12 scroll-mt-28" aria-labelledby="{group.anchorId}-judul">
			<div class="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
				<h2 id="{group.anchorId}-judul" class="text-lg font-black tracking-tight sm:text-xl">{group.cluster.label}</h2>
				<a href={group.serviceHref} class="text-xs font-bold underline">{group.cluster.serviceLabel}</a>
			</div>
			{#if group.articles.length === 0}
				<p class="text-xs text-muted">Belum ada artikel di klaster ini.</p>
			{:else}
				<ul class="divide-y divide-line border-y border-line">
					{#each group.articles as a (a.id)}
						<li>
							<a href="/artikel/{a.slug}" class="block py-3 text-sm font-bold text-green-900 no-underline hover:text-green-800">
								{a.title}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</section>
