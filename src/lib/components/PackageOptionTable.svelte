<script lang="ts">
	import {
		OFFROAD_PAX_NOTE,
		OFFROAD_PICKUP_NOTE,
		optionCompareRows,
		resolvedOptions
	} from '#lib/package-options.js';
	import type { Package } from '#lib/types.js';

	let { pkg }: { pkg: Pick<Package, 'slug' | 'options' | 'min_pax'> } = $props();

	const options = $derived(resolvedOptions(pkg));
	const rows = $derived(optionCompareRows(pkg));
	const offroad = $derived(pkg.slug === 'offroad');
</script>

{#if rows.length > 0 && options.length >= 2}
	<div class="mt-4 overflow-x-auto rounded-xl border border-line">
		<table class="w-full table-fixed border-collapse text-left text-[11px] sm:text-[13px]">
			<caption class="sr-only">Perbandingan opsi {pkg.slug === 'rafting' ? 'Rafting' : 'Offroad'}</caption>
			<thead>
				<tr>
					<th class="w-[38%] bg-cream px-2 py-3 font-bold text-green-900 sm:px-4">Perbedaan</th>
					{#each options.slice(0, 2) as option (option.slug)}
						<th
							class="px-2 py-3 font-bold sm:px-4 {option.premium
								? 'bg-green-900 text-white'
								: 'bg-cream text-green-900'}"
						>
							{#if option.badge}
								<span class="mb-1 inline-block rounded-md bg-lime px-1.5 py-0.5 text-[10px] font-bold text-green-900">{option.badge}</span>
							{/if}
							<span class="block">{option.title}</span>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.label)}
					<tr class="border-t border-line">
						<th class="bg-white px-2 py-2.5 align-top font-semibold break-words text-green-900 sm:px-4">{row.label}</th>
						{#each row.cells as cell, i (i)}
							<td
								class="px-2 py-2.5 align-top break-words sm:px-4 {options[i]?.premium
									? 'bg-green-900 text-white'
									: 'bg-white text-green-900'}"
							>
								{#if cell.kind === 'yes'}
									<span class={options[i]?.premium ? 'text-lime' : 'text-green-800'}>✓</span>
									<span class="sr-only">Termasuk</span>
								{:else if cell.kind === 'no'}
									<span class={options[i]?.premium ? 'text-green-100' : 'text-muted'}>—</span>
									<span class="sr-only">Tidak termasuk</span>
								{:else}
									<span>{cell.text}</span>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	{#if offroad}
		<p class="mt-3 text-[12px] leading-relaxed text-muted">{OFFROAD_PAX_NOTE}</p>
		<p class="mt-1 text-[12px] leading-relaxed text-muted">{OFFROAD_PICKUP_NOTE}</p>
	{/if}
{/if}
