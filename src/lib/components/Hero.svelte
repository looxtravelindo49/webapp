<script lang="ts">
	import { page } from '$app/state';
	import {
		HERO_DESKTOP_MEDIA,
		HERO_INTERVAL_MS,
		HERO_MOBILE_MEDIA,
		formatHeroRupiah,
		hero,
		heroCardFromPrice,
		heroChargeSuffix,
		heroOptionLabel,
		heroSlideOptions,
		isHeroSlideId,
		type HeroSlideId
	} from '#lib/content/hero.js';
	import type { Package } from '#lib/types.js';
	import { FLOAT_WA_NUMBER } from '#lib/whatsapp.js';

	let { packages = [] }: { packages?: Package[] } = $props();

	const chatHref = `https://wa.me/${FLOAT_WA_NUMBER}`;
	const offroad = hero.slides.offroad;
	const rafting = hero.slides.rafting;

	let slide = $state<HeroSlideId>('offroad');
	let paused = $state(false);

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
		if (typeof window === 'undefined') return;
		const warm = () => {
			const mobile = window.matchMedia(HERO_MOBILE_MEDIA).matches;
			const img = new Image();
			img.src = mobile ? rafting.fillMobile.src : rafting.fillDesktop.src;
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
	<link
		rel="preload"
		as="image"
		href={offroad.fillDesktop.src}
		type="image/webp"
		media={HERO_DESKTOP_MEDIA}
		fetchpriority="high"
	/>
	<link
		rel="preload"
		as="image"
		href={offroad.fillMobile.src}
		type="image/webp"
		media={HERO_MOBILE_MEDIA}
		fetchpriority="high"
	/>
	<link
		rel="preload"
		as="image"
		href={offroad.popDesktop.src}
		type="image/webp"
		media={HERO_DESKTOP_MEDIA}
		fetchpriority="high"
	/>
	<link
		rel="preload"
		as="image"
		href={offroad.popMobile.src}
		type="image/webp"
		media={HERO_MOBILE_MEDIA}
		fetchpriority="high"
	/>
</svelte:head>

<section
	class="hero"
	data-slide={slide}
	aria-roledescription="carousel"
	aria-label="Highlight Offroad dan Rafting"
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
>
	<div class="hero-wrap">
		<div class="copy">
			<div class="slide-copy" class:on={slide === 'offroad'} data-for="offroad">
				<p class="eyebrow">{offroad.eyebrow}</p>
				{#if slide === 'offroad'}
					<h1>{offroad.titleBefore}<em>{offroad.titleEmphasis}</em>{offroad.titleAfter}</h1>
				{:else}
					<p class="title">{offroad.titleBefore}<em>{offroad.titleEmphasis}</em>{offroad.titleAfter}</p>
				{/if}
				<p class="lead">{offroad.lead}</p>
				<ul class="prices">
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
				<div class="cta">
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

			<div class="cards" role="tablist" aria-label="Pilih highlight">
				<button
					class="card"
					role="tab"
					type="button"
					aria-selected={slide === 'offroad'}
					onclick={() => go('offroad')}
				>
					<img
						src={offroad.cardImage.src}
						width={offroad.cardImage.width}
						height={offroad.cardImage.height}
						alt={offroad.cardAlt}
						decoding="async"
					/>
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
					<img
						src={rafting.cardImage.src}
						width={rafting.cardImage.width}
						height={rafting.cardImage.height}
						alt={rafting.cardAlt}
						loading="lazy"
						decoding="async"
					/>
					<span class="t"
						><b>{rafting.cardTitle}</b><small>{heroCardFromPrice(raftingOptions)}</small></span
					>
				</button>
			</div>
		</div>

		<div class="visual">
			<p class="word" aria-hidden="true">
				<span class="w-off">{hero.word}</span><span class="w-raft">{hero.word}</span>
			</p>
			<picture>
				<source media={HERO_MOBILE_MEDIA} srcset={offroad.popMobile.src} type="image/webp" />
				<img
					class="pop"
					src={offroad.popDesktop.src}
					width={offroad.popDesktop.width}
					height={offroad.popDesktop.height}
					alt={offroad.popAlt}
					decoding="async"
					fetchpriority="high"
				/>
			</picture>
			<picture>
				<source media={HERO_MOBILE_MEDIA} srcset={rafting.popMobile.src} type="image/webp" />
				<img
					class="pop pop-raft"
					src={rafting.popDesktop.src}
					width={rafting.popDesktop.width}
					height={rafting.popDesktop.height}
					alt={rafting.popAlt}
					decoding="async"
					loading="lazy"
					fetchpriority="low"
				/>
			</picture>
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
	.hero::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background:
			radial-gradient(60% 70% at 78% 45%, rgba(17, 58, 51, 0.07), transparent 70%),
			radial-gradient(40% 50% at 5% 100%, rgba(229, 255, 0, 0.18), transparent 70%);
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
	.card img {
		display: block;
		width: 100%;
		height: 104px;
		object-fit: cover;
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
		top: 46%;
		transform: translate(-50%, -50%);
		margin: 0;
		font-weight: 900;
		font-size: clamp(200px, 21.5vw, 300px);
		line-height: 0.8;
		letter-spacing: -0.06em;
		white-space: nowrap;
		user-select: none;
	}
	.word span {
		display: block;
		color: transparent;
		background-repeat: no-repeat;
		background-size: cover;
		-webkit-background-clip: text;
		background-clip: text;
		transition: opacity 0.9s ease;
	}
	.word .w-off {
		background-image: url('/images/hero/fill-offroad-desktop.webp');
		background-position: 50% 60%;
	}
	.word .w-raft {
		position: absolute;
		inset: 0;
		background-image: url('/images/hero/fill-rafting-desktop.webp');
		background-position: 50% 55%;
		opacity: 0;
	}
	.hero[data-slide='rafting'] .w-raft {
		opacity: 1;
	}
	.hero[data-slide='rafting'] .w-off {
		opacity: 0;
	}
	.pop {
		position: absolute;
		left: 50%;
		top: 74%;
		width: min(84%, 560px);
		height: auto;
		transform: translate(-50%, -50%);
		filter: drop-shadow(0 22px 26px rgba(17, 58, 51, 0.28));
		transition: opacity 0.9s ease;
		pointer-events: none;
	}
	.pop-raft {
		opacity: 0;
		border-radius: 22px;
		top: auto;
		bottom: 22px;
		width: min(84%, 560px);
		transform: translate(-50%, 0);
		filter: drop-shadow(0 18px 24px rgba(17, 58, 51, 0.22));
	}
	.hero[data-slide='rafting'] .pop-raft {
		opacity: 1;
	}
	.hero[data-slide='rafting'] .pop:not(.pop-raft) {
		opacity: 0;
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
			padding: 8px 16px 28px;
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
			height: 260px;
			margin: 4px -16px 0;
		}
		.word {
			top: 6%;
			transform: translate(-50%, 0);
			font-size: 32.5vw;
			letter-spacing: -0.055em;
		}
		.word .w-off {
			background-image: url('/images/hero/fill-offroad-mobile.webp');
		}
		.word .w-raft {
			background-image: url('/images/hero/fill-rafting-mobile.webp');
		}
		.pop {
			top: auto;
			bottom: 4px;
			width: 78%;
			transform: translate(-50%, 0);
		}
		.pop-raft {
			bottom: 12px;
			width: 84%;
			border-radius: 16px;
		}
		.dots {
			display: none;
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
			margin-top: 14px;
			gap: 10px;
		}
		.card {
			flex: 1 1 0;
			width: auto;
			border-radius: 18px;
		}
		.card img {
			height: 76px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.slide-copy.on,
		.word span,
		.pop,
		.card,
		.dots button {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
