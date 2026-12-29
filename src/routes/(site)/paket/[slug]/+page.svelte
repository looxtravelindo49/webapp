<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import PackageGallery from '#lib/components/PackageGallery.svelte';
	import PackageLinks from '#lib/components/PackageLinks.svelte';
	import PackageOptionCompare from '#lib/components/PackageOptionCompare.svelte';
	import PackageOptionTable from '#lib/components/PackageOptionTable.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { site } from '#lib/content/site.js';
	import { formatRupiah } from '#lib/format.js';
	import { packageMetaDescription, visibleDuration } from '#lib/package-display.js';
	import { resolvedOptions } from '#lib/package-options.js';
	import { packageStory } from '#lib/package-story.js';
	import { packageNodes, shareImage } from '#lib/seo.js';
	import { lines, paragraphs } from '#lib/text.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const p = $derived(data.pkg);
	const gallery = $derived(data.gallery ?? []);
	const lead = $derived(gallery[0]);
	const title = $derived(`${p.title} | ${site.name}`);
	const duration = $derived(visibleDuration(p.duration));
	const share = $derived(shareImage(data.siteUrl, lead?.src ?? p.image));
	const imageAltText = $derived(lead?.alt?.trim() || p.image_alt || p.title);
	const story = $derived(packageStory(p));
	const body = $derived(story ? story.paragraphs : paragraphs(p.body));
	const included = $derived(story ? story.includes : lines(p.includes));
	const excluded = $derived(story?.excludes ?? []);
	const description = $derived(packageMetaDescription(story?.paragraphs[0] ?? p.summary, story ? story.paragraphs.slice(1).join(' ') : p.body));
	const options = $derived(resolvedOptions(p));
</script>

<Seo
	siteUrl={data.siteUrl}
	waNumber={data.waNumber}
	path="/paket/{p.slug}"
	{title}
	{description}
	image={share}
	imageAlt={share.isDefault ? undefined : imageAltText}
	nodes={packageNodes(data.siteUrl, { ...p, summary: story?.paragraphs[0] ?? p.summary, image: lead?.src ?? p.image, options: p.options })}
/>

<article class="wrap py-11 sm:py-16">
	<p class="text-xs"><a href="/#katalog" class="font-bold underline">← Katalog paket</a></p>

	<div class="mt-6 grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
		{#if gallery.length > 0}
			<PackageGallery photos={gallery} fallbackAlt={p.image_alt || p.title} />
		{:else}
			<img
				src={p.image}
				alt={p.image_alt || p.title}
				width="960"
				height="720"
				class="aspect-[4/3] w-full rounded-2xl bg-cream object-cover"
			/>
		{/if}
		<div>
			<p class="eyebrow text-signal">Paket aktivitas</p>
			<h1 class="mt-2 text-[30px] leading-tight font-black tracking-tight sm:text-[38px]">{p.title}</h1>
			{#if p.summary && !story}<p class="mt-3 text-sm leading-[1.8] text-muted">{p.summary}</p>{/if}
			<dl class="mt-5 grid gap-3 text-xs sm:grid-cols-2">
				{#if duration && !story}
					<div>
						<dt class="text-[10px] font-bold tracking-wide text-muted uppercase">Durasi</dt>
						<dd class="font-bold">{duration}</dd>
					</div>
				{/if}
				<div>
					<dt class="text-[10px] font-bold tracking-wide text-muted uppercase">Harga</dt>
					<dd class="font-bold">
						{#if options.length > 0}
							{options.map((option) => `${option.title} ${formatRupiah(option.price)}${option.charge === 'per_unit' ? '/mobil' : '/orang'}`).join(' · ')}
						{:else}
							{p.price_per_person === null ? 'Harga menyusul' : `${formatRupiah(p.price_per_person)} / orang`}
						{/if}
					</dd>
				</div>
				<div>
					<dt class="text-[10px] font-bold tracking-wide text-muted uppercase">Minimal peserta</dt>
					<dd class="font-bold">Min. {p.min_pax.toLocaleString('id-ID')} orang</dd>
				</div>
			</dl>
			<div class="mt-6">
				<Button href="/?paket={p.slug}#konsultasi" variant="primary">Tambah ke Trip</Button>
			</div>
		</div>
	</div>

	{#if options.length > 0}
		{#if story}
			<div class="mt-8 max-w-3xl">
				{#each story.paragraphs as paragraph, i (i)}
					<p class="mt-3 text-sm leading-[1.9]">{paragraph}</p>
				{/each}
			</div>
		{/if}
		<PackageOptionTable pkg={p} />
		<PackageOptionCompare pkg={p} />
	{:else if included.length > 0}
		<div class="mt-10 max-w-3xl">
			<h2 class="text-lg font-black">Include</h2>
			<ul class="mt-3 space-y-1.5 text-sm">
				{#each included as item (item)}
					<li class="flex gap-2.5"><span aria-hidden="true" class="text-green-800">✓</span><span>{item}</span></li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if options.length === 0 && excluded.length > 0}
		<div class="mt-10 max-w-3xl">
			<h2 class="text-lg font-black">Exclude</h2>
			<ul class="mt-3 space-y-1.5 text-sm">
				{#each excluded as item (item)}
					<li class="flex gap-2.5"><span aria-hidden="true" class="text-muted">−</span><span>{item}</span></li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if options.length === 0 && body.length > 0}
		<div class="mt-10 max-w-3xl">
			<h2 class="text-lg font-black">Deskripsi</h2>
			{#each body as paragraph, i (i)}
				<p class="mt-3 text-sm leading-[1.9]">{paragraph}</p>
			{/each}
		</div>
	{/if}

	<PackageLinks heading="Paket lain" packages={data.otherPackages} />
</article>
