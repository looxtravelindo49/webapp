<script lang="ts">
	import { page } from '$app/state';
	import jeepSvg from '../hero/jeep.svg?raw';
	import raftSvg from '../hero/raft.svg?raw';
	import {
		HERO_INTERVAL_MS,
		formatHeroRupiah,
		hero,
		heroCardFromPrice,
		heroChargeSuffix,
		heroOptionLabel,
		heroSlideOptions,
		isHeroSlideId,
		type HeroSlideId
	} from '#lib/content/hero.js';
	import { reveal, startParallax } from '#lib/scroll-motion.js';
	import type { Package } from '#lib/types.js';
	import { FLOAT_WA_NUMBER } from '#lib/whatsapp.js';

	let { packages = [] }: { packages?: Package[] } = $props();

	const chatHref = `https://wa.me/${FLOAT_WA_NUMBER}`;
	const offroad = hero.slides.offroad;
	const rafting = hero.slides.rafting;

	let slide = $state<HeroSlideId>('offroad');
	let paused = $state(false);
	let heroEl = $state<HTMLElement | null>(null);

	const offroadOptions = $derived(heroSlideOptions('offroad', packages));
	const raftingOptions = $derived(heroSlideOptions('rafting', packages));

	$effect(() => {
		const forced = page.url.searchParams.get('slide');
		if (isHeroSlideId(forced)) slide = forced;
	});

	$effect(() => {
		const forced = page.url.searchParams.get('slide');
		if (typeof window === 'undefined') return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || isHeroSlideId(forced) || paused) return;

		let timer = 0;
		const stop = () => {
			if (timer) window.clearInterval(timer);
			timer = 0;
		};
		const play = () => {
			stop();
			if (document.hidden) return;
			timer = window.setInterval(() => {
				slide = slide === 'offroad' ? 'rafting' : 'offroad';
			}, HERO_INTERVAL_MS);
		};
		play();

		const onVis = () => {
			if (document.hidden) stop();
			else play();
		};
		document.addEventListener('visibilitychange', onVis);
		return () => {
			stop();
			document.removeEventListener('visibilitychange', onVis);
		};
	});

	$effect(() => {
		if (!heroEl) return;
		return startParallax(heroEl);
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		const warm = () => {
			const img = new Image();
			img.src = rafting.fill.src;
		};
		if (document.readyState === 'complete') warm();
		else window.addEventListener('load', warm, { once: true });
		return () => window.removeEventListener('load', warm);
	});

	function go(next: HeroSlideId) {
		slide = next;
	}
</script>

<svelte:head>
	<link rel="preload" as="image" href={offroad.fill.src} type="image/svg+xml" fetchpriority="high" />
	<link rel="preload" as="image" href={offroad.vehicle.src} type="image/svg+xml" fetchpriority="high" />
</svelte:head>

<section
	class="hero"
	data-slide={slide}
	aria-roledescription="carousel"
	aria-label="Highlight Offroad dan Rafting"
	bind:this={heroEl}
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
>
	<div class="bg bg-off" aria-hidden="true"></div>
	<div class="bg bg-raft" aria-hidden="true"></div>
	<div class="scene scene-off" aria-hidden="true" data-par="0.18">
		<svg viewBox="0 0 1440 190" preserveAspectRatio="none"
			><path
				d="M0 120 Q180 60 360 110 T720 100 T1080 112 T1440 80 L1440 190 L0 190Z"
				fill="#113A33"
				opacity=".07"
			/><path
				d="M0 160 Q240 110 480 150 T960 140 T1440 150 L1440 190 L0 190Z"
				fill="#113A33"
				opacity=".08"
			/></svg
		>
	</div>
	<div class="scene scene-raft" aria-hidden="true" data-par="0.18">
		<svg viewBox="0 0 1440 190" preserveAspectRatio="none"
			><path
				d="M0 110 Q180 80 360 110 T720 110 T1080 110 T1440 100 L1440 190 L0 190Z"
				fill="#1E7C8C"
				opacity=".13"
			/><path
				d="M0 150 Q180 125 360 150 T720 150 T1080 150 T1440 145 L1440 190 L0 190Z"
				fill="#0F4C63"
				opacity=".12"
			/></svg
		>
	</div>

	<div class="hero-wrap">
		<div class="copy">
			<div class="slide-copy" class:on={slide === 'offroad'} data-for="offroad">
				<p class="eyebrow" use:reveal={0.05}>{offroad.eyebrow}</p>
				{#if slide === 'offroad'}
					<h1 use:reveal={0.12}>{offroad.titleBefore}<em>{offroad.titleEmphasis}</em>{offroad.titleAfter}</h1>
				{:else}
					<p class="title">{offroad.titleBefore}<em>{offroad.titleEmphasis}</em>{offroad.titleAfter}</p>
				{/if}
				<p class="lead" use:reveal={0.2}>{offroad.lead}</p>
				<ul class="prices" use:reveal={0.28}>
					{#each offroadOptions as option, i (option.slug)}
						<li class:alt={i === 1}>
							<small>{heroOptionLabel('offroad', option)}</small>
							<b
								>{formatHeroRupiah(option.price)}
								<span>{heroChargeSuffix(option.charge)}</span></b
							>
						</li>
					{/each}
				</ul>
				<div class="cta" use:reveal={0.36}>
					<a class="btn btn-lime" href={offroad.ctaHref}>{offroad.ctaLabel}</a>
					<a class="btn btn-line" href={chatHref} target="_blank" rel="noopener noreferrer" data-wa="hero"
						>{hero.chatCta.label}</a
					>
				</div>
			</div>

			<div class="slide-copy" class:on={slide === 'rafting'} data-for="rafting">
				<p class="eyebrow">{rafting.eyebrow}</p>
				{#if slide === 'rafting'}
					<h1>{rafting.titleBefore}<em>{rafting.titleEmphasis}</em>{rafting.titleAfter}</h1>
				{:else}
					<p class="title">{rafting.titleBefore}<em>{rafting.titleEmphasis}</em>{rafting.titleAfter}</p>
				{/if}
				<p class="lead">{rafting.lead}</p>
				<ul class="prices">
					{#each raftingOptions as option, i (option.slug)}
						<li class:alt={i === 1}>
							<small>{heroOptionLabel('rafting', option)}</small>
							<b
								>{i === 0 ? 'mulai ' : ''}{formatHeroRupiah(option.price)}
								<span>{heroChargeSuffix(option.charge)}</span></b
							>
						</li>
					{/each}
				</ul>
				<div class="cta">
					<a class="btn btn-lime" href={rafting.ctaHref}>{rafting.ctaLabel}</a>
					<a class="btn btn-line" href={chatHref} target="_blank" rel="noopener noreferrer" data-wa="hero"
						>{hero.chatCta.label}</a
					>
				</div>
			</div>

			<div class="cards" role="tablist" aria-label="Pilih highlight" use:reveal={0.44}>
				<button
					class="card"
					role="tab"
					type="button"
					aria-selected={slide === 'offroad'}
					onclick={() => go('offroad')}
				>
					<span class="thumb thumb-off">
						<img
							src={offroad.cardArt.src}
							width={offroad.cardArt.width}
							height={offroad.cardArt.height}
							alt=""
							decoding="async"
						/>
					</span>
					<span class="t"
						><b>{offroad.cardTitle}</b><small>{heroCardFromPrice(offroadOptions)}</small></span
					>
				</button>
				<button
					class="card"
					role="tab"
					type="button"
					aria-selected={slide === 'rafting'}
					onclick={() => go('rafting')}
				>
					<span class="thumb thumb-raft">
						<img
							src={rafting.cardArt.src}
							width={rafting.cardArt.width}
							height={rafting.cardArt.height}
							alt=""
							loading="lazy"
							decoding="async"
						/>
					</span>
					<span class="t"
						><b>{rafting.cardTitle}</b><small>{heroCardFromPrice(raftingOptions)}</small></span
					>
				</button>
			</div>
		</div>

		<div class="visual">
			<p class="word" aria-hidden="true">
				<span class="word-shift" data-par="-0.12">
					<span class="w-off">{hero.word}</span><span class="w-raft">{hero.word}</span>
				</span>
			</p>
			<div class="veh veh-off" role="img" aria-label={offroad.vehicleAlt}>
				<div class="par" data-par="0.22">
					<div class="bob">{@html jeepSvg}</div>
				</div>
			</div>
			<div class="veh veh-raft" role="img" aria-label={rafting.vehicleAlt}>
				<div class="par" data-par="0.22">
					<div class="bob">{@html raftSvg}</div>
				</div>
			</div>
			<div class="dots" role="tablist" aria-label="Slide">
				<button
					type="button"
					role="tab"
					aria-selected={slide === 'offroad'}
					aria-label="Slide Offroad"
					onclick={() => go('offroad')}
				></button>
				<button
					type="button"
					role="tab"
					aria-selected={slide === 'rafting'}
					aria-label="Slide Rafting"
					onclick={() => go('rafting')}
				></button>
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		--green: #113a33;
		--lime: #e5ff00;
		--bg: #f3f5ee;
		--muted: #4d625c;
		position: relative;
		overflow: hidden;
		background: var(--bg);
		isolation: isolate;
		color: var(--green);
		padding-top: 80px;
	}
	.bg {
		position: absolute;
		inset: 0;
		z-index: -1;
		transition: opacity 1s ease;
	}
	.bg-off {
		background:
			radial-gradient(55% 65% at 76% 42%, rgba(94, 140, 106, 0.28), transparent 72%),
			radial-gradient(45% 55% at 4% 100%, rgba(229, 255, 0, 0.22), transparent 70%),
			linear-gradient(180deg, #f3f5ee, #eaf0df);
	}
	.bg-raft {
		background:
			radial-gradient(55% 65% at 76% 42%, rgba(46, 140, 154, 0.26), transparent 72%),
			radial-gradient(45% 55% at 4% 100%, rgba(13, 1, 255, 0.08), transparent 70%),
			linear-gradient(180deg, #eef5f3, #ddecef);
		opacity: 0;
	}
	.hero[data-slide='rafting'] .bg-raft {
		opacity: 1;
	}
	.scene {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 190px;
		z-index: -1;
		pointer-events: none;
		transition: opacity 1s ease;
	}
	.scene svg {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 100%;
		height: 100%;
		display: block;
	}
	.scene-raft {
		opacity: 0;
	}
	.hero[data-slide='rafting'] .scene-raft {
		opacity: 1;
	}
	.hero[data-slide='rafting'] .scene-off {
		opacity: 0;
	}

	.hero-wrap {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 470px) minmax(0, 1fr);
		gap: 24px;
		padding: 28px 40px 44px;
		min-height: 600px;
	}
	.copy {
		position: relative;
		z-index: 5;
		padding-top: 26px;
	}
	.slide-copy {
		display: none;
	}
	.slide-copy.on {
		display: block;
		animation: fade 0.7s ease both;
	}
	.eyebrow {
		margin: 0 0 18px;
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--muted);
	}
	h1,
	.title {
		margin: 0 0 22px;
		font-size: 54px;
		line-height: 1.06;
		font-weight: 800;
		letter-spacing: -0.035em;
		color: var(--green);
	}
	h1 em,
	.title em {
		font-style: normal;
		background: linear-gradient(transparent 62%, var(--lime) 62%, var(--lime) 94%, transparent 94%);
		padding: 0 4px;
	}
	.lead {
		margin: 0 0 22px;
		max-width: 420px;
		padding-left: 16px;
		border-left: 3px solid var(--lime);
		font-size: 16px;
		line-height: 1.65;
		color: #3c524c;
	}
	.prices {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin: 0 0 26px;
		padding: 0;
		list-style: none;
	}
	.prices li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 10px 14px;
		border: 1.5px solid rgba(17, 58, 51, 0.18);
		border-radius: 12px;
		background: #fff;
	}
	.prices li.alt {
		background: var(--green);
		border-color: var(--green);
		color: #fff;
	}
	.prices small {
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		opacity: 0.75;
	}
	.prices b {
		font-size: 16px;
		font-weight: 800;
		letter-spacing: -0.01em;
	}
	.prices b span {
		font-size: 12px;
		font-weight: 600;
		opacity: 0.8;
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		height: 52px;
		padding: 0 26px;
		border-radius: 40px;
		font-size: 15px;
		font-weight: 800;
		text-decoration: none;
	}
	.btn-lime {
		background: var(--lime);
		color: var(--green);
	}
	.btn-line {
		border: 2px solid var(--green);
		color: var(--green);
	}

	.cards {
		display: flex;
		gap: 14px;
		margin-top: 34px;
	}
	.card {
		position: relative;
		width: 168px;
		padding: 0;
		border: 2px solid transparent;
		border-radius: 22px;
		background: #fff;
		box-shadow: 0 8px 24px rgba(17, 58, 51, 0.08);
		text-align: left;
		font: inherit;
		color: inherit;
		cursor: pointer;
		overflow: hidden;
		transition:
			transform 0.2s,
			border-color 0.2s;
	}
	.card .thumb {
		display: block;
		width: 100%;
		height: 104px;
		overflow: hidden;
	}
	.card .thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.thumb-off {
		background: linear-gradient(180deg, #e6f0cf, #b9d3a0);
	}
	.thumb-raft {
		background: linear-gradient(180deg, #d9eef1, #8fc4c9);
	}
	.card .t {
		display: block;
		padding: 10px 10px 12px;
	}
	.card b {
		display: block;
		font-size: 14px;
		font-weight: 800;
	}
	.card small {
		display: block;
		margin-top: 3px;
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--muted);
		white-space: nowrap;
	}
	.card[aria-selected='true'] {
		border-color: var(--green);
	}
	.card[aria-selected='true'] .t {
		background: var(--lime);
	}
	.card[aria-selected='true'] small {
		color: var(--green);
	}
	.card:hover {
		transform: translateY(-2px);
	}

	.visual {
		position: relative;
		min-height: 600px;
	}
	.word {
		position: absolute;
		left: 50%;
		top: 44%;
		transform: translate(-50%, -50%);
		margin: 0;
		font-weight: 900;
		font-size: clamp(200px, 21.5vw, 300px);
		line-height: 0.8;
		letter-spacing: -0.06em;
		white-space: nowrap;
		user-select: none;
	}
	.word-shift {
		display: block;
		will-change: transform;
	}
	.word span span,
	.word .w-off,
	.word .w-raft {
		display: block;
		color: transparent;
		background-repeat: no-repeat;
		background-size: cover;
		background-position: 50% 50%;
		-webkit-background-clip: text;
		background-clip: text;
		transition: opacity 0.9s ease;
	}
	.word .w-off {
		background-image: url('/images/hero/fill-forest.svg');
	}
	.word .w-raft {
		position: absolute;
		inset: 0;
		background-image: url('/images/hero/fill-river.svg');
		opacity: 0;
	}
	.hero[data-slide='rafting'] .w-raft {
		opacity: 1;
	}
	.hero[data-slide='rafting'] .w-off {
		opacity: 0;
	}
	.veh {
		position: absolute;
		left: 50%;
		width: min(86%, 580px);
		transition: opacity 0.9s ease;
		pointer-events: none;
	}
	.veh :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		filter: drop-shadow(0 18px 18px rgba(17, 58, 51, 0.22));
	}
	.veh-off {
		top: 72%;
		transform: translate(-50%, -50%);
	}
	.veh-raft {
		top: auto;
		bottom: 118px;
		width: min(84%, 560px);
		transform: translate(-50%, 0);
		opacity: 0;
	}
	.hero[data-slide='rafting'] .veh-raft {
		opacity: 1;
	}
	.hero[data-slide='rafting'] .veh-off {
		opacity: 0;
	}
	.par {
		will-change: transform;
	}
	.bob {
		animation: bob 3.6s ease-in-out infinite;
	}
	.veh-raft .bob {
		animation: rock 4.2s ease-in-out infinite;
	}
	.veh :global(.wheel) {
		transform-box: fill-box;
		transform-origin: center;
		animation: spin 6s linear infinite;
	}
	.dots {
		position: absolute;
		right: 78px;
		bottom: 26px;
		display: flex;
		gap: 8px;
		z-index: 6;
	}
	.dots button {
		width: 34px;
		height: 8px;
		border: 0;
		border-radius: 8px;
		background: rgba(17, 58, 51, 0.2);
		cursor: pointer;
		padding: 0;
		transition:
			width 0.3s,
			background 0.3s;
	}
	.dots button[aria-selected='true'] {
		width: 54px;
		background: var(--green);
	}

	@keyframes fade {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes bob {
		0%,
		100% {
			transform: translateY(0) rotate(0);
		}
		50% {
			transform: translateY(-7px) rotate(-0.6deg);
		}
	}
	@keyframes rock {
		0%,
		100% {
			transform: translateY(0) rotate(-1.2deg);
		}
		50% {
			transform: translateY(-6px) rotate(1.2deg);
		}
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 1100px) {
		.hero-wrap {
			grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
		}
		h1,
		.title {
			font-size: 44px;
		}
		.word {
			font-size: 24vw;
		}
	}

	@media (max-width: 760px) {
		.hero {
			padding-top: 72px;
		}
		.hero-wrap {
			display: flex;
			flex-direction: column;
			gap: 0;
			padding: 8px 16px 16px;
			min-height: 0;
		}
		.copy {
			padding-top: 6px;
			display: contents;
		}
		.slide-copy.on {
			display: contents;
			animation: none;
		}
		.slide-copy {
			display: none;
		}
		.eyebrow {
			order: 1;
			margin: 6px 0 10px;
			font-size: 11px;
		}
		h1,
		.title {
			order: 2;
			margin: 0 0 6px;
			font-size: 32px;
		}
		.visual {
			order: 3;
			min-height: 0;
			height: 268px;
			margin: 4px -16px 0;
		}
		.hero[data-slide='rafting'] .visual {
			height: 248px;
		}
		.word {
			top: 4%;
			transform: translate(-50%, 0);
			font-size: 32.5vw;
			letter-spacing: -0.055em;
		}
		.veh-off {
			top: auto;
			bottom: 6px;
			width: 80%;
			transform: translate(-50%, 0);
		}
		.veh-raft {
			bottom: 34px;
			width: 86%;
		}
		.dots {
			display: none;
		}
		.scene {
			height: 90px;
		}
		.lead {
			order: 4;
			margin: 10px 0 14px;
			font-size: 14px;
			max-width: none;
		}
		.prices {
			order: 5;
			margin: 0 0 16px;
			gap: 8px;
		}
		.prices li {
			flex: 1 1 0;
			padding: 9px 12px;
		}
		.prices b {
			font-size: 14px;
		}
		.cta {
			order: 6;
			gap: 10px;
		}
		.btn {
			flex: 1 1 0;
			height: 50px;
			padding: 0 10px;
			font-size: 13.5px;
			white-space: nowrap;
		}
		.cards {
			order: 7;
			margin-top: 12px;
			gap: 10px;
		}
		.card {
			flex: 1 1 0;
			width: auto;
			border-radius: 18px;
		}
		.card .thumb {
			height: 72px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.slide-copy.on,
		.word .w-off,
		.word .w-raft,
		.veh,
		.bob,
		.card,
		.dots button,
		.bg,
		.scene,
		.veh :global(.wheel) {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
