<script lang="ts">
	import { formatRupiah } from '#lib/format.js';
	import {
		OFFROAD_PAX_NOTE,
		OFFROAD_PICKUP_FEE,
		resolvedOptions
	} from '#lib/package-options.js';
	import type { Package } from '#lib/types.js';

	let { pkg }: { pkg: Pick<Package, 'slug' | 'options' | 'min_pax'> } = $props();

	const options = $derived(resolvedOptions(pkg));
	const offroad = $derived(pkg.slug === 'offroad');
</script>

{#if options.length > 0}
	<div class="mt-8 grid gap-4 md:grid-cols-2">
		{#each options as option (option.slug)}
			<section
				class="rounded-2xl border p-5 sm:p-6 {option.premium
					? 'border-green-900 bg-green-900 text-white'
					: 'border-line bg-white text-green-900'}"
			>
				{#if option.badge}
					<p class="mb-3 inline-block rounded-md bg-lime px-2 py-1 text-[11px] font-bold text-green-900">{option.badge}</p>
				{/if}
				<h2 class="text-lg font-black tracking-tight">{option.title}</h2>
				<p class="mt-2 text-xl font-extrabold">
					{formatRupiah(option.price)}<span class="text-sm font-semibold {option.premium ? 'text-green-100' : 'text-muted'}">{option.charge === 'per_unit' ? ' / mobil' : ' / orang'}</span>
				</p>
				{#if offroad && option.slug === 'basic'}
					<p class="mt-1 text-xs {option.premium ? 'text-green-100' : 'text-muted'}">Rp250.000/orang*</p>
				{/if}
				<ul class="mt-3 space-y-1 text-xs {option.premium ? 'text-green-100' : 'text-muted'}">
					{#each option.meta as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
				{#if option.includes.length}
					<h3 class="mt-5 mb-2 text-xs font-extrabold tracking-wider uppercase">Termasuk</h3>
					<ul class="space-y-1.5 text-sm">
						{#each option.includes as item (item)}
							<li class="flex gap-2.5">
								<span aria-hidden="true" class={option.premium ? 'text-lime' : 'text-green-800'}>✓</span>
								<span>{item}</span>
							</li>
						{/each}
					</ul>
				{/if}
				{#if option.excludes.length}
					<h3 class="mt-5 mb-2 text-xs font-extrabold tracking-wider uppercase">Belum termasuk</h3>
					<ul class="space-y-1.5 text-sm">
						{#each option.excludes as item (item)}
							<li class="flex gap-2.5">
								<span aria-hidden="true" class={option.premium ? 'text-green-100' : 'text-muted'}>−</span>
								<span>{item}</span>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/each}
	</div>

	{#if offroad}
		<div class="mt-4 grid gap-3 sm:grid-cols-2">
			<div class="rounded-2xl border border-line bg-cream p-5">
				<p class="text-[10px] font-bold tracking-wide text-muted uppercase">Antar jemput area Lembang</p>
				<p class="mt-2 text-lg font-black">Gratis</p>
				<p class="mt-1 text-xs text-muted">Jarak ±5 km</p>
			</div>
			<div class="rounded-2xl border border-green-900 bg-white p-5">
				<p class="text-[10px] font-bold tracking-wide text-muted uppercase">Antar jemput area Lembang</p>
				<p class="mt-2 text-lg font-black">+ {formatRupiah(OFFROAD_PICKUP_FEE)}/mobil</p>
				<p class="mt-1 text-xs text-muted">Jarak lebih dari 5 km</p>
			</div>
		</div>
		<p class="mt-3 text-xs text-muted">{OFFROAD_PAX_NOTE}</p>
	{/if}
{/if}
