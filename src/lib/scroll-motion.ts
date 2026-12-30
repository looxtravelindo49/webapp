/** Reveal fade + slide-up, and light parallax. Hidden state is applied only after JS + IO. */

export const REVEAL_CLASS = 'rv';
export const REVEAL_IN_CLASS = 'in';

export function prefersReducedMotion(
	media: Pick<MediaQueryList, 'matches'> | null | undefined = typeof window === 'undefined'
		? null
		: window.matchMedia('(prefers-reduced-motion: reduce)')
): boolean {
	return !!media?.matches;
}

export function canUseReveal(
	io: typeof IntersectionObserver | undefined = typeof IntersectionObserver === 'undefined'
		? undefined
		: IntersectionObserver,
	reduce = prefersReducedMotion()
): boolean {
	return typeof io === 'function' && !reduce;
}

function inViewport(node: HTMLElement): boolean {
	const rect = node.getBoundingClientRect();
	const vh = window.innerHeight || 0;
	return rect.bottom > 0 && rect.top < vh * 0.96;
}

export function reveal(node: HTMLElement, delay = 0) {
	if (typeof window === 'undefined' || !canUseReveal()) return;

	if (delay) node.style.setProperty('--d', `${delay}s`);

	if (inViewport(node)) {
		node.classList.add(REVEAL_CLASS, REVEAL_IN_CLASS);
		return;
	}

	node.classList.add(REVEAL_CLASS);
	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				node.classList.add(REVEAL_IN_CLASS);
				io.unobserve(node);
			}
		},
		{ threshold: 0, rootMargin: '0px 0px -4% 0px' }
	);
	io.observe(node);

	return {
		destroy() {
			io.disconnect();
			node.classList.remove(REVEAL_CLASS, REVEAL_IN_CLASS);
			node.style.removeProperty('--d');
		}
	};
}

export function startParallax(
	root: ParentNode = document,
	options: { ignoreReducedMotion?: boolean } = {}
): () => void {
	if (typeof window === 'undefined') return () => {};
	if (!options.ignoreReducedMotion && prefersReducedMotion()) return () => {};

	const nodes = [...root.querySelectorAll<HTMLElement>('[data-par]')];
	if (nodes.length === 0) return () => {};

	let ticking = false;
	const update = () => {
		const y = window.scrollY;
		for (const el of nodes) {
			const speed = Number.parseFloat(el.dataset.par ?? '0');
			el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
		}
		ticking = false;
	};
	const onScroll = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(update);
	};

	window.addEventListener('scroll', onScroll, { passive: true });
	update();
	return () => {
		window.removeEventListener('scroll', onScroll);
		for (const el of nodes) el.style.transform = '';
	};
}
