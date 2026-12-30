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
	const SLIDE_MS = 900;
	const FADE_MS = 340;

	type Panel = { key: string; kind: HeroSlideId; clone: boolean };
	/** Klon rafting, Offroad asli, Rafting asli, klon Offroad — sama seperti mockup yang disetujui. */
	const PANELS: Panel[] = [
		{ key: 'c0', kind: 'rafting', clone: true },
		{ key: 's1', kind: 'offroad', clone: false },
		{ key: 's2', kind: 'rafting', clone: false },
		{ key: 'c3', kind: 'offroad', clone: true }
	];

	let idx = $state(1);
	let animating = $state(false);
	let paused = $state(false);
	let popKey = $state<string | null>(null);
	let copySlide = $state<HeroSlideId>('offroad');
	let copyIn = $state(true);
	let sliderEl = $state<HTMLElement | null>(null);
	let visualSlotEl = $state<HTMLElement | null>(null);
	let swipeX = 0;
	let swipeY = 0;
	let busy = false;
	let wrapTimer = 0;
	let fadeTimer = 0;
	let lastForced = '';
	let userMoved = false;

	const slide = $derived(PANELS[idx].kind);
	const offroadOptions = $derived(heroSlideOptions('offroad', packages));
	const raftingOptions = $derived(heroSlideOptions('rafting', packages));

	function svgIds(svg: string, suffix: string) {
		return svg
			.replaceAll('id="body"', `id="body-${suffix}"`)
			.replaceAll('url(#body)', `url(#body-${suffix})`)
			.replaceAll('id="glass"', `id="glass-${suffix}"`)
			.replaceAll('url(#glass)', `url(#glass-${suffix})`)
			.replaceAll('id="tube"', `id="tube-${suffix}"`)
			.replaceAll('url(#tube)', `url(#tube-${suffix})`);
	}

	function isMobile() {
		return typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
	}

	function popPanel(key: string) {
		if (!isMobile()) return;
		popKey = null;
		queueMicrotask(() => {
			popKey = key;
		});
	}

	function syncVisualBox() {
		if (!sliderEl || !visualSlotEl) return;
		if (sliderEl.scrollLeft || sliderEl.scrollTop) {
			sliderEl.scrollLeft = 0;
			sliderEl.scrollTop = 0;
		}
		const root = sliderEl.getBoundingClientRect();
		const slot = visualSlotEl.getBoundingClientRect();
		const next = {
			top: `${slot.top - root.top}px`,
			left: `${slot.left - root.left}px`,
			width: `${slot.width}px`,
			height: `${slot.height}px`
		};
		if (sliderEl.style.getPropertyValue('--visual-top') !== next.top) {
			sliderEl.style.setProperty('--visual-top', next.top);
		}
		if (sliderEl.style.getPropertyValue('--visual-left') !== next.left) {
			sliderEl.style.setProperty('--visual-left', next.left);
		}
		if (sliderEl.style.getPropertyValue('--visual-width') !== next.width) {
			sliderEl.style.setProperty('--visual-width', next.width);
		}
		if (sliderEl.style.getPropertyValue('--visual-height') !== next.height) {
			sliderEl.style.setProperty('--visual-height', next.height);
		}
	}

	function fadeCopyTo(next: HeroSlideId) {
		if (fadeTimer) window.clearTimeout(fadeTimer);
		if (copySlide === next && copyIn) return;
		copyIn = false;
		fadeTimer = window.setTimeout(() => {
			copySlide = next;
			copyIn = true;
			fadeTimer = 0;
			queueMicrotask(syncVisualBox);
		}, FADE_MS);
	}

	$effect(() => {
		const forced = page.url.searchParams.get('slide') ?? '';
		if (forced === lastForced || userMoved) return;
		lastForced = forced;
		if (!isHeroSlideId(forced)) return;
		idx = forced === 'rafting' ? 2 : 1;
		copySlide = forced;
		copyIn = true;
	});

	$effect(() => {
		const forced = page.url.searchParams.get('slide');
		if (typeof window === 'undefined') return;
		if (isHeroSlideId(forced) || paused) return;

		let timer = 0;
		const stop = () => {
			if (timer) window.clearInterval(timer);
			timer = 0;
		};
		const play = () => {
			stop();
			if (document.hidden) return;
			timer = window.setInterval(() => goDir(1), HERO_INTERVAL_MS);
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
		if (!sliderEl) return;
		return startParallax(sliderEl, { ignoreReducedMotion: true });
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		popPanel(PANELS[idx].key);
	});

	$effect(() => {
		if (!sliderEl || !visualSlotEl || typeof window === 'undefined') return;
		syncVisualBox();
		const ro = new ResizeObserver(() => syncVisualBox());
		ro.observe(sliderEl);
		ro.observe(visualSlotEl);
		window.addEventListener('resize', syncVisualBox);
		return () => {
			ro.disconnect();
			window.removeEventListener('resize', syncVisualBox);
		};
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		const warm = () => {
			const img = new Image();
			img.src = rafting.fill.src;
		};
		if (document.readyState === 'complete') warm();
		else window.addEventListener('load', warm, { once: true });
		return () => {
			window.removeEventListener('load', warm);
			if (wrapTimer) window.clearTimeout(wrapTimer);
			if (fadeTimer) window.clearTimeout(fadeTimer);
		};
	});

	function goDir(dir: 1 | -1) {
		if (busy) return;
		userMoved = true;
		busy = true;
		animating = true;
		idx += dir;
		fadeCopyTo(PANELS[idx].kind);
		popPanel(PANELS[idx].key);
		if (wrapTimer) window.clearTimeout(wrapTimer);
		wrapTimer = window.setTimeout(() => {
			if (idx === PANELS.length - 1) idx = 1;
			else if (idx === 0) idx = PANELS.length - 2;
			animating = false;
			if (isMobile()) popKey = PANELS[idx].key;
			busy = false;
			wrapTimer = 0;
		}, SLIDE_MS + 30);
	}

	function go(next: HeroSlideId) {
		if (slide === next) {
			popPanel(PANELS[idx].key);
			return;
		}
		// Mockup yang disetujui selalu maju satu arah agar track tidak meloncat balik.
		goDir(1);
	}

	function onSwipeStart(event: TouchEvent) {
		swipeX = event.changedTouches[0]?.clientX ?? 0;
		swipeY = event.changedTouches[0]?.clientY ?? 0;
	}

	function onSwipeEnd(event: TouchEvent) {
		if (typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches) return;
		const touch = event.changedTouches[0];
		const dx = (touch?.clientX ?? swipeX) - swipeX;
		const dy = (touch?.clientY ?? swipeY) - swipeY;
		if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
		goDir(dx < 0 ? 1 : -1);
	}
</script>

<svelte:head>
	<link rel="preload" as="image" href={offroad.fill.src} type="image/svg+xml" fetchpriority="high" />
	<link rel="preload" as="image" href={offroad.vehicle.src} type="image/svg+xml" fetchpriority="high" />
</svelte:head>

{#snippet drifts()}
<div class="drift drift-off" aria-hidden="true">
			<div class="track">
				<svg viewBox="0 0 1200 160" preserveAspectRatio="none"
					><path d="M30 20 L46 70 L39 66 L54 112 L42 106 L60 150 L0 150 L18 106 L6 112 L21 66 L14 70 Z" fill="#1D4A3B"/><path d="M100 20 L116 70 L109 66 L124 112 L112 106 L130 150 L70 150 L88 106 L76 112 L91 66 L84 70 Z" fill="#1D4A3B"/><path d="M170 20 L186 70 L179 66 L194 112 L182 106 L200 150 L140 150 L158 106 L146 112 L161 66 L154 70 Z" fill="#1D4A3B"/><path d="M240 20 L256 70 L249 66 L264 112 L252 106 L270 150 L210 150 L228 106 L216 112 L231 66 L224 70 Z" fill="#1D4A3B"/><path d="M310 20 L326 70 L319 66 L334 112 L322 106 L340 150 L280 150 L298 106 L286 112 L301 66 L294 70 Z" fill="#1D4A3B"/><path d="M380 20 L396 70 L389 66 L404 112 L392 106 L410 150 L350 150 L368 106 L356 112 L371 66 L364 70 Z" fill="#1D4A3B"/><path d="M450 20 L466 70 L459 66 L474 112 L462 106 L480 150 L420 150 L438 106 L426 112 L441 66 L434 70 Z" fill="#1D4A3B"/><path d="M520 20 L536 70 L529 66 L544 112 L532 106 L550 150 L490 150 L508 106 L496 112 L511 66 L504 70 Z" fill="#1D4A3B"/><path d="M590 20 L606 70 L599 66 L614 112 L602 106 L620 150 L560 150 L578 106 L566 112 L581 66 L574 70 Z" fill="#1D4A3B"/><path d="M660 20 L676 70 L669 66 L684 112 L672 106 L690 150 L630 150 L648 106 L636 112 L651 66 L644 70 Z" fill="#1D4A3B"/><path d="M730 20 L746 70 L739 66 L754 112 L742 106 L760 150 L700 150 L718 106 L706 112 L721 66 L714 70 Z" fill="#1D4A3B"/><path d="M800 20 L816 70 L809 66 L824 112 L812 106 L830 150 L770 150 L788 106 L776 112 L791 66 L784 70 Z" fill="#1D4A3B"/><path d="M870 20 L886 70 L879 66 L894 112 L882 106 L900 150 L840 150 L858 106 L846 112 L861 66 L854 70 Z" fill="#1D4A3B"/><path d="M940 20 L956 70 L949 66 L964 112 L952 106 L970 150 L910 150 L928 106 L916 112 L931 66 L924 70 Z" fill="#1D4A3B"/><path d="M1010 20 L1026 70 L1019 66 L1034 112 L1022 106 L1040 150 L980 150 L998 106 L986 112 L1001 66 L994 70 Z" fill="#1D4A3B"/><path d="M1080 20 L1096 70 L1089 66 L1104 112 L1092 106 L1110 150 L1050 150 L1068 106 L1056 112 L1071 66 L1064 70 Z" fill="#1D4A3B"/><path d="M1150 20 L1166 70 L1159 66 L1174 112 L1162 106 L1180 150 L1120 150 L1138 106 L1126 112 L1141 66 L1134 70 Z" fill="#1D4A3B"/></svg
				><svg viewBox="0 0 1200 160" preserveAspectRatio="none"
					><path d="M30 20 L46 70 L39 66 L54 112 L42 106 L60 150 L0 150 L18 106 L6 112 L21 66 L14 70 Z" fill="#1D4A3B"/><path d="M100 20 L116 70 L109 66 L124 112 L112 106 L130 150 L70 150 L88 106 L76 112 L91 66 L84 70 Z" fill="#1D4A3B"/><path d="M170 20 L186 70 L179 66 L194 112 L182 106 L200 150 L140 150 L158 106 L146 112 L161 66 L154 70 Z" fill="#1D4A3B"/><path d="M240 20 L256 70 L249 66 L264 112 L252 106 L270 150 L210 150 L228 106 L216 112 L231 66 L224 70 Z" fill="#1D4A3B"/><path d="M310 20 L326 70 L319 66 L334 112 L322 106 L340 150 L280 150 L298 106 L286 112 L301 66 L294 70 Z" fill="#1D4A3B"/><path d="M380 20 L396 70 L389 66 L404 112 L392 106 L410 150 L350 150 L368 106 L356 112 L371 66 L364 70 Z" fill="#1D4A3B"/><path d="M450 20 L466 70 L459 66 L474 112 L462 106 L480 150 L420 150 L438 106 L426 112 L441 66 L434 70 Z" fill="#1D4A3B"/><path d="M520 20 L536 70 L529 66 L544 112 L532 106 L550 150 L490 150 L508 106 L496 112 L511 66 L504 70 Z" fill="#1D4A3B"/><path d="M590 20 L606 70 L599 66 L614 112 L602 106 L620 150 L560 150 L578 106 L566 112 L581 66 L574 70 Z" fill="#1D4A3B"/><path d="M660 20 L676 70 L669 66 L684 112 L672 106 L690 150 L630 150 L648 106 L636 112 L651 66 L644 70 Z" fill="#1D4A3B"/><path d="M730 20 L746 70 L739 66 L754 112 L742 106 L760 150 L700 150 L718 106 L706 112 L721 66 L714 70 Z" fill="#1D4A3B"/><path d="M800 20 L816 70 L809 66 L824 112 L812 106 L830 150 L770 150 L788 106 L776 112 L791 66 L784 70 Z" fill="#1D4A3B"/><path d="M870 20 L886 70 L879 66 L894 112 L882 106 L900 150 L840 150 L858 106 L846 112 L861 66 L854 70 Z" fill="#1D4A3B"/><path d="M940 20 L956 70 L949 66 L964 112 L952 106 L970 150 L910 150 L928 106 L916 112 L931 66 L924 70 Z" fill="#1D4A3B"/><path d="M1010 20 L1026 70 L1019 66 L1034 112 L1022 106 L1040 150 L980 150 L998 106 L986 112 L1001 66 L994 70 Z" fill="#1D4A3B"/><path d="M1080 20 L1096 70 L1089 66 L1104 112 L1092 106 L1110 150 L1050 150 L1068 106 L1056 112 L1071 66 L1064 70 Z" fill="#1D4A3B"/><path d="M1150 20 L1166 70 L1159 66 L1174 112 L1162 106 L1180 150 L1120 150 L1138 106 L1126 112 L1141 66 L1134 70 Z" fill="#1D4A3B"/></svg
				>
			</div>
		</div>
		<div class="drift drift-raft" aria-hidden="true">
			<div class="track">
				<svg viewBox="0 0 1200 120" preserveAspectRatio="none"
					><path
						d="M0 60 Q50 30 100 60 Q150 90 200 60 Q250 30 300 60 Q350 90 400 60 Q450 30 500 60 Q550 90 600 60 Q650 30 700 60 Q750 90 800 60 Q850 30 900 60 Q950 90 1000 60 Q1050 30 1100 60 Q1150 90 1200 60 L1200 120 L0 120Z"
						fill="#1E7C8C"
					/></svg
				><svg viewBox="0 0 1200 120" preserveAspectRatio="none"
					><path
						d="M0 60 Q50 30 100 60 Q150 90 200 60 Q250 30 300 60 Q350 90 400 60 Q450 30 500 60 Q550 90 600 60 Q650 30 700 60 Q750 90 800 60 Q850 30 900 60 Q950 90 1000 60 Q1050 30 1100 60 Q1150 90 1200 60 L1200 120 L0 120Z"
						fill="#1E7C8C"
					/></svg
				>
			</div>
		</div>

	
{/snippet}

<section
	class="slider"
	data-slide={slide}
	data-copy={copySlide}
	data-index={idx}
	aria-roledescription="carousel"
	aria-label="Highlight Offroad dan Rafting"
	bind:this={sliderEl}
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
	onfocusin={() => {
		if (!sliderEl) return;
		sliderEl.scrollLeft = 0;
		sliderEl.scrollTop = 0;
	}}
	ontouchstart={onSwipeStart}
	ontouchend={onSwipeEnd}
>
	<div class="bg bg-off" aria-hidden="true"></div>

	<div class="slides-viewport">
	<div
		class="slides"
		class:anim={animating}
		style:transform="translate3d({-idx * 100}%, 0, 0)"
	>
		{#each PANELS as panel (panel.key)}
			<div
				class="hero slide"
				class:pop={popKey === panel.key}
				data-slide={panel.kind}
				data-kind={panel.kind}
				data-clone={panel.clone ? '1' : undefined}
				aria-hidden="true"
			>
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
				{@render drifts()}

				<div class="visual">
					{#if panel.kind === 'offroad'}
						<div class="convoy convoy-far" aria-hidden="true">
							<div class="cdrive"><div class="cbob">{@html svgIds(jeepSvg, `${panel.key}-far`)}</div></div>
						</div>
						<div class="convoy convoy-mid" aria-hidden="true">
							<div class="cdrive"><div class="cbob">{@html svgIds(jeepSvg, `${panel.key}-mid`)}</div></div>
						</div>
					{/if}
					<div class="word" aria-hidden="true">
						<div class="word-shift">
							<svg class="word-svg" viewBox="0 0 1200 340" preserveAspectRatio="xMidYMid meet">
								<defs>
									<clipPath id="hero-loox-clip-{panel.key}" clipPathUnits="userSpaceOnUse">
										<text
											x="600"
											y="268"
											text-anchor="middle"
											font-family="Montserrat Variable, Montserrat, Arial, sans-serif"
											font-size="300"
											font-weight="900"
											letter-spacing="-18">{hero.word}</text
										>
									</clipPath>
								</defs>
								<g clip-path="url(#hero-loox-clip-{panel.key})">
									<g class="fill-pan fill-off">
										<image
											href={offroad.fill.src}
											x="-160"
											y="-50"
											width="1520"
											height="440"
											preserveAspectRatio="xMidYMid slice"
										/>
									</g>
									<g class="fill-pan fill-raft">
										<image
											href={rafting.fill.src}
											x="-160"
											y="-50"
											width="1520"
											height="440"
											preserveAspectRatio="xMidYMid slice"
										/>
									</g>
								</g>
							</svg>
						</div>
					</div>
					<div class="veh veh-off" role="img" aria-label={offroad.vehicleAlt}>
						<div class="par" data-par="0.22">
							<div class="drive">
								<div class="fx fx-dust" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
								<div class="bob">{@html svgIds(jeepSvg, `${panel.key}-main`)}</div>
							</div>
						</div>
					</div>
					<div class="veh veh-raft" role="img" aria-label={rafting.vehicleAlt}>
						<div class="par" data-par="0.22">
							<div class="drive">
								<div class="fx fx-wake" aria-hidden="true"><i></i><i></i><i></i></div>
								<div class="bob">{@html svgIds(raftSvg, `${panel.key}-raft`)}</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>
	</div>

	<div class="hero-ui">
		<div class="hero-wrap">
			<div class="copy">
				<div class="copy-fade copy-fade-top" class:is-out={!copyIn}>
					<div
						class="slide-copy"
						class:on={copySlide === 'offroad'}
						data-for="offroad"
						aria-hidden={copySlide !== 'offroad'}
					>
						<p class="eyebrow" use:reveal={0.05}>{offroad.eyebrow}</p>
						{#if copySlide === 'offroad'}
							<h1 use:reveal={0.12}>{offroad.titleBefore}<em>{offroad.titleEmphasis}</em>{offroad.titleAfter}</h1>
						{:else}
							<p class="title">{offroad.titleBefore}<em>{offroad.titleEmphasis}</em>{offroad.titleAfter}</p>
						{/if}
					</div>
					<div
						class="slide-copy"
						class:on={copySlide === 'rafting'}
						data-for="rafting"
						aria-hidden={copySlide !== 'rafting'}
					>
						<p class="eyebrow">{rafting.eyebrow}</p>
						{#if copySlide === 'rafting'}
							<h1>{rafting.titleBefore}<em>{rafting.titleEmphasis}</em>{rafting.titleAfter}</h1>
						{:else}
							<p class="title">{rafting.titleBefore}<em>{rafting.titleEmphasis}</em>{rafting.titleAfter}</p>
						{/if}
					</div>
				</div>

				<div class="copy-fade copy-fade-bottom" class:is-out={!copyIn}>
					<div
						class="slide-copy"
						class:on={copySlide === 'offroad'}
						data-for="offroad"
						aria-hidden={copySlide !== 'offroad'}
					>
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
					<div
						class="slide-copy"
						class:on={copySlide === 'rafting'}
						data-for="rafting"
						aria-hidden={copySlide !== 'rafting'}
					>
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
				</div>

				<div class="cards" role="tablist" aria-label="Pilih highlight" use:reveal={0.44}>
					<button
						class="card"
						role="tab"
						type="button"
						aria-selected={slide === 'offroad'}
						onmousedown={(event) => event.preventDefault()}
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
						onmousedown={(event) => event.preventDefault()}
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
				<div class="dots dots-mobile" role="tablist" aria-label="Slide">
					<button
						type="button"
						role="tab"
						aria-selected={slide === 'offroad'}
						aria-label="Slide Offroad"
						onmousedown={(event) => event.preventDefault()}
						onclick={() => go('offroad')}
					></button>
					<button
						type="button"
						role="tab"
						aria-selected={slide === 'rafting'}
						aria-label="Slide Rafting"
						onmousedown={(event) => event.preventDefault()}
						onclick={() => go('rafting')}
					></button>
				</div>
			</div>
			<div class="visual-slot" bind:this={visualSlotEl}>
				<div class="dots" role="tablist" aria-label="Slide">
					<button
						type="button"
						role="tab"
						aria-selected={slide === 'offroad'}
						aria-label="Slide Offroad"
						onmousedown={(event) => event.preventDefault()}
						onclick={() => go('offroad')}
					></button>
					<button
						type="button"
						role="tab"
						aria-selected={slide === 'rafting'}
						aria-label="Slide Rafting"
						onmousedown={(event) => event.preventDefault()}
						onclick={() => go('rafting')}
					></button>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.slider {
		--green: #113a33;
		--lime: #e5ff00;
		--bg: #f3f5ee;
		--muted: #4d625c;
		--visual-top: 92px;
		--visual-left: calc(40px + 470px + 24px);
		--visual-width: calc(100% - 40px - 470px - 24px - 40px);
		--visual-height: calc(100% - 92px - 28px);
		position: relative;
		overflow: hidden;
		overflow: clip;
		height: 100vh;
		height: 100svh;
		touch-action: pan-y;
		background: var(--bg);
		color: var(--green);
	}
	.slides-viewport {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		overflow: hidden;
		overflow: clip;
		z-index: 1;
		pointer-events: none;
	}
	.slides {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		display: flex;
		width: 100%;
		height: 100%;
		will-change: transform;
		z-index: 1;
		pointer-events: none;
	}
	.slides.anim {
		transition: transform 0.9s cubic-bezier(0.65, 0, 0.25, 1) !important;
	}
	.hero-ui {
		position: relative;
		z-index: 2;
		height: 100%;
		display: flex;
		flex-direction: column;
		padding-top: 80px;
		pointer-events: none;
	}
	.hero {
		--green: #113a33;
		--lime: #e5ff00;
		--bg: #f3f5ee;
		--muted: #4d625c;
		position: relative;
		overflow: hidden;
		background: transparent;
		isolation: isolate;
		color: var(--green);
		padding-top: 80px;
		min-height: 100vh;
		min-height: 100svh;
		display: flex;
		flex-direction: column;
	}
	.slide.hero {
		flex: 0 0 100%;
		width: 100%;
		min-width: 0;
		height: 100%;
		min-height: 0;
		padding-top: 0;
	}
	.slide .scene,
	.slide .drift {
		transition: none;
	}
	.convoy {
		display: none;
	}
	.bg {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 0;
	}
	.bg-off {
		background:
			radial-gradient(55% 65% at 76% 42%, rgba(94, 140, 106, 0.28), transparent 72%),
			radial-gradient(45% 55% at 4% 100%, rgba(229, 255, 0, 0.22), transparent 70%),
			linear-gradient(180deg, #f3f5ee, #eaf0df);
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
	.slide[data-kind='rafting'] .scene-raft {
		opacity: 1;
	}
	.slide[data-kind='rafting'] .scene-off {
		opacity: 0;
	}
	.drift {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 170px;
		overflow: hidden;
		z-index: -1;
		pointer-events: none;
		transition: opacity 1s ease;
	}
	.drift .track {
		position: absolute;
		left: 0;
		bottom: 0;
		height: 100%;
		width: 200%;
		display: flex;
		will-change: transform;
	}
	.drift .track svg {
		flex: 0 0 50%;
		height: 100%;
		width: 50%;
	}
	.drift-off .track {
		opacity: 0.16;
	}
	.drift-raft {
		opacity: 0;
	}
	.drift-raft .track {
		opacity: 0.22;
	}
	.slide[data-kind='rafting'] .drift-raft {
		opacity: 1;
	}
	.slide[data-kind='rafting'] .drift-off {
		opacity: 0;
	}

	.hero-wrap {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 470px) minmax(0, 1fr);
		gap: 24px;
		padding: 12px 40px 28px;
		min-height: 0;
		flex: 1;
		align-items: center;
	}
	.copy {
		position: relative;
		z-index: 5;
		padding-top: 0;
		pointer-events: auto;
		grid-column: 1;
		grid-row: 1;
	}
	.copy-fade {
		display: grid;
		transition: opacity 0.34s ease !important;
	}
	.copy-fade.is-out {
		opacity: 0;
	}
	.copy-fade .slide-copy {
		grid-area: 1 / 1;
	}
	.slide-copy {
		visibility: hidden;
		pointer-events: none;
	}
	.slide-copy.on {
		visibility: visible;
		pointer-events: auto;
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

	.visual-slot {
		position: relative;
		align-self: stretch;
		min-height: 0;
		grid-column: 2;
		grid-row: 1;
		pointer-events: none;
	}
	.visual {
		position: absolute;
		top: var(--visual-top);
		left: var(--visual-left);
		width: var(--visual-width);
		height: var(--visual-height);
		min-height: 0;
	}
	.word {
		position: absolute;
		left: 50%;
		top: 44%;
		transform: translate(-50%, -50%);
		margin: 0;
		width: clamp(560px, 60.2vw, 840px);
		user-select: none;
		pointer-events: none;
	}
	.word-shift {
		display: block;
		will-change: transform;
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}
	.word-svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.fill-pan {
		transform-box: fill-box;
		transform-origin: center;
		will-change: transform;
	}
	.fill-off,
	.fill-raft {
		transition: opacity 0.9s ease;
	}
	.fill-raft {
		opacity: 0;
	}
	.slide[data-kind='rafting'] .fill-raft {
		opacity: 1;
	}
	.slide[data-kind='rafting'] .fill-off {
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
	.slide[data-kind='rafting'] .veh-raft {
		opacity: 1;
	}
	.slide[data-kind='rafting'] .veh-off {
		opacity: 0;
	}
	.par {
		will-change: transform;
	}
	.drive {
		position: relative;
		will-change: transform;
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}
	.fx {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		pointer-events: none;
	}
	.fx i {
		position: absolute;
		display: block;
		opacity: 0;
	}
	.fx-dust i {
		left: 2%;
		bottom: 9%;
		width: 46px;
		height: 26px;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgba(150, 128, 86, 0.55), rgba(150, 128, 86, 0));
	}
	.fx-dust i:nth-child(2) {
		left: -2%;
		bottom: 14%;
		width: 60px;
		height: 32px;
	}
	.fx-dust i:nth-child(3) {
		left: 6%;
		bottom: 4%;
		width: 70px;
		height: 18px;
		border-radius: 9px;
		background: linear-gradient(90deg, rgba(17, 58, 51, 0), rgba(17, 58, 51, 0.28));
	}
	.fx-dust i:nth-child(4) {
		left: -4%;
		bottom: 20%;
		width: 54px;
		height: 6px;
		border-radius: 3px;
		background: linear-gradient(90deg, rgba(17, 58, 51, 0), rgba(17, 58, 51, 0.3));
	}
	.fx-wake i {
		bottom: 6%;
		height: 8px;
		border-radius: 4px;
		background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0));
	}
	.fx-wake i:nth-child(1) {
		left: -8%;
		width: 120px;
	}
	.fx-wake i:nth-child(2) {
		right: -8%;
		width: 120px;
	}
	.fx-wake i:nth-child(3) {
		left: 20%;
		bottom: -1%;
		width: 60%;
		height: 10px;
	}
	.bob {
		animation: bob 3.6s ease-in-out infinite !important;
	}
	.veh-raft .bob {
		animation: rock 4.2s ease-in-out infinite !important;
	}
	.veh :global(.wheel) {
		transform-box: fill-box;
		-webkit-transform-origin: center;
		transform-origin: center;
		animation: spin 6s linear infinite !important;
	}
	.dots {
		position: absolute;
		right: 78px;
		bottom: 26px;
		display: flex;
		gap: 8px;
		z-index: 6;
		pointer-events: auto;
	}
	.dots-mobile {
		display: none;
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
		}
		to {
			opacity: 1;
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
	@keyframes driftL {
		to {
			transform: translateX(-50%);
		}
	}
	@keyframes driftR {
		from {
			transform: translateX(-50%);
		}
		to {
			transform: translateX(0);
		}
	}
	@keyframes cruise {
		0%,
		100% {
			transform: translate3d(-10%, 0, 0);
		}
		50% {
			transform: translate3d(10%, 0, 0);
		}
	}
	@keyframes driftb {
		0%,
		100% {
			transform: translateX(6%) rotate(1deg);
		}
		50% {
			transform: translateX(-6%) rotate(-1deg);
		}
	}
	@keyframes shake {
		0%,
		100% {
			transform: translateY(0) rotate(0);
		}
		50% {
			transform: translateY(-3px) rotate(0.5deg);
		}
	}
	@keyframes dustloop {
		0% {
			opacity: 0;
			transform: translate(10px, 4px) scale(0.5);
		}
		30% {
			opacity: 0.7;
		}
		100% {
			opacity: 0;
			transform: translate(-60px, -22px) scale(1.4);
		}
	}
	@keyframes foam {
		0%,
		100% {
			opacity: 0.35;
			transform: scaleX(0.9);
		}
		50% {
			opacity: 0.85;
			transform: scaleX(1.05);
		}
	}
	@keyframes waves {
		from {
			transform: translateX(-2%);
		}
		to {
			transform: translateX(2%);
		}
	}
	@keyframes fillWalk {
		from {
			transform: translate3d(8%, 0, 0);
		}
		to {
			transform: translate3d(-8%, 0, 0);
		}
	}
	@keyframes pop {
		0% {
			opacity: 0;
			transform: translate3d(0, 0, 0) scale(0.85);
		}
		100% {
			opacity: 1;
			transform: translate3d(0, 0, 0) scale(1);
		}
	}

	@media (min-width: 768px) {
		.drift-off .track {
			animation: driftL 18s linear infinite !important;
		}
		.drift-raft .track {
			animation: driftR 14s linear infinite !important;
		}
		.slide[data-kind='offroad'] .word-shift,
		.slide[data-kind='offroad'] .fill-off {
			animation: fillWalk 18s ease-in-out infinite alternate !important;
		}
		.slide[data-kind='rafting'] .word-shift,
		.slide[data-kind='rafting'] .fill-raft {
			animation: fillWalk 14s ease-in-out infinite alternate-reverse !important;
		}
		.slide[data-kind='offroad'] .veh-off .drive {
			animation: cruise 9s ease-in-out infinite !important;
		}
		.veh-off :global(.wheel) {
			animation: spin 1.6s linear infinite !important;
		}
		.veh-off .bob {
			animation: shake 0.55s ease-in-out infinite !important;
		}
		.slide[data-kind='rafting'] .veh-raft .drive {
			animation: driftb 8s ease-in-out infinite !important;
		}
		.veh-raft .bob {
			animation: rock 3.2s ease-in-out infinite !important;
		}
		.slide[data-kind='rafting'] .scene-raft svg {
			animation: waves 3.5s ease-in-out infinite alternate !important;
		}
		.fx-wake i:nth-child(3) {
			opacity: 0.7;
			animation: foam 2.4s ease-in-out infinite !important;
		}
		.fx-dust i:nth-child(1),
		.fx-dust i:nth-child(2) {
			animation: dustloop 1.8s ease-out infinite !important;
		}
		.fx-dust i:nth-child(2) {
			animation-delay: 0.9s;
		}
	}

	@media (min-width: 768px) and (max-height: 820px) {
		.hero-wrap {
			padding-top: 4px;
			padding-bottom: 12px;
		}
		.lead {
			margin-bottom: 16px;
		}
		.prices {
			margin-bottom: 18px;
		}
		.cards {
			margin-top: 20px;
		}
		.card .thumb {
			height: 88px;
		}
	}

	@media (max-width: 1100px) {
		.slider {
			--visual-left: calc(40px + 400px + 24px);
			--visual-width: calc(100% - 40px - 400px - 24px - 40px);
		}
		.hero-wrap {
			grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
		}
		h1,
		.title {
			font-size: 44px;
		}
		.word {
			width: 67.2vw;
		}
	}

	@media (max-width: 767px) {
		.slider {
			--visual-top: 168px;
			--visual-left: 0px;
			--visual-width: 100%;
			--visual-height: 240px;
		}
		.hero,
		.hero-ui {
			padding-top: 72px;
			touch-action: pan-y;
		}
		.hero-wrap {
			display: flex;
			flex-direction: column;
			gap: 0;
			padding: 8px 16px 16px;
			min-height: 0;
			flex: 1;
			align-items: stretch;
		}
		.copy {
			padding-top: 6px;
			display: contents;
		}
		.copy-fade-top {
			order: 1;
		}
		.copy-fade-bottom {
			order: 4;
		}
		.visual-slot {
			order: 3;
			flex: 1 1 auto;
			min-height: 0;
			height: auto;
			margin: 2px -16px 8px;
			grid-column: auto;
			grid-row: auto;
		}
		.eyebrow {
			margin: 6px 0 10px;
			font-size: 11px;
		}
		h1,
		.title {
			margin: 0 0 6px;
			font-size: 32px;
		}
		.visual {
			display: grid;
			place-items: center;
			align-content: center;
		}
		.word {
			position: relative;
			left: auto;
			top: auto;
			transform: translateY(-18%);
			width: 91.5vw;
			grid-area: 1 / 1;
			z-index: 1;
		}
		.veh,
		.veh-off,
		.veh-raft {
			position: relative;
			left: auto;
			top: auto;
			bottom: auto;
			grid-area: 1 / 1;
			transform: translateY(22%);
			z-index: 2;
		}
		.veh-off {
			width: min(78%, 320px);
		}
		.veh-raft {
			width: min(86%, 340px);
			transform: translateY(28%);
		}
		.dots {
			display: none;
		}
		.dots-mobile {
			display: flex;
			order: 7;
			position: static;
			justify-content: center;
			align-items: center;
			gap: 2px;
			margin-top: 14px;
			padding-bottom: 2px;
			pointer-events: auto;
		}
		.dots-mobile button {
			width: 28px;
			height: 28px;
			border-radius: 50%;
			background: transparent;
			position: relative;
		}
		.dots-mobile button::after {
			content: '';
			position: absolute;
			left: 50%;
			top: 50%;
			width: 6px;
			height: 6px;
			border-radius: 50%;
			background: rgba(17, 58, 51, 0.28);
			transform: translate(-50%, -50%);
		}
		.dots-mobile button[aria-selected='true'] {
			width: 28px;
			background: transparent;
		}
		.dots-mobile button[aria-selected='true']::after {
			width: 9px;
			height: 9px;
			background: var(--green);
		}
		.scene,
		.drift {
			height: 90px;
		}
		.lead {
			margin: 0 0 12px;
			font-size: 14px;
			max-width: none;
		}
		.prices {
			margin: 0 0 14px;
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
			display: none;
		}
		.drive,
		.fx,
		.drift .track,
		.veh :global(.wheel),
		.veh-off .bob,
		.veh-raft .bob,
		.word-shift,
		.fill-pan,
		.scene-raft svg {
			animation: none !important;
		}
		.slide.pop .visual .word-shift,
		.slide.pop .visual .veh .bob {
			animation: pop 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) both !important;
		}
		.slide.pop .visual .veh .bob {
			animation-delay: 0.12s !important;
		}
	}

	@media (max-width: 767px) and (max-height: 780px) {
		h1,
		.title {
			font-size: 28px;
		}
		.word {
			width: 85vw;
			transform: translateY(-14%);
		}
		.veh-off {
			width: min(70%, 280px);
			transform: translateY(18%);
		}
		.veh-raft {
			width: min(72%, 280px);
			transform: translateY(16%);
		}
		.lead {
			margin-bottom: 8px;
			font-size: 13px;
		}
		.prices {
			margin-bottom: 10px;
		}
		.btn {
			height: 46px;
		}
		.dots-mobile {
			margin-top: 8px;
		}
		.hero-wrap {
			padding-bottom: 10px;
		}
	}

	@media (min-width: 768px) {
		.convoy {
			display: block;
			position: absolute;
			pointer-events: none;
			z-index: 0;
		}
		.convoy :global(svg) {
			display: block;
			width: 100%;
			height: auto;
		}
		.convoy :global(.wheel) {
			transform-box: fill-box;
			transform-origin: center;
			animation: spin 1.6s linear infinite !important;
		}
		.convoy-far {
			width: min(26%, 175px);
			left: -3%;
			top: 44%;
			opacity: 0.45;
		}
		.convoy-mid {
			width: min(38%, 260px);
			left: 6%;
			top: 52%;
			opacity: 0.64;
		}
		.convoy-far .cdrive {
			animation: convoyA 9s ease-in-out infinite !important;
		}
		.convoy-mid .cdrive {
			animation: convoyB 9s ease-in-out infinite !important;
		}
		.convoy-far .cbob {
			animation: shake 0.7s ease-in-out infinite !important;
		}
		.convoy-mid .cbob {
			animation: shake 0.62s ease-in-out -0.2s infinite !important;
		}
		.convoy-far :global(.wheel) {
			animation-duration: 2.4s !important;
		}
		.convoy-mid :global(.wheel) {
			animation-duration: 2s !important;
		}
		.word {
			z-index: 1;
		}
		.veh {
			z-index: 2;
		}
	}

	@keyframes convoyA {
		0%,
		100% {
			transform: translate(-6%, 0);
		}
		50% {
			transform: translate(8%, 0);
		}
	}
	@keyframes convoyB {
		0%,
		100% {
			transform: translate(-8%, 0);
		}
		50% {
			transform: translate(9%, 0);
		}
	}
</style>
