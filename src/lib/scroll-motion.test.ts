import { describe, expect, it } from 'vitest';
import { canUseReveal, prefersReducedMotion } from './scroll-motion.js';

describe('scroll motion', () => {
	it('reveal hanya aktif bila IntersectionObserver ada dan gerak tidak dikurangi', () => {
		expect(canUseReveal(undefined, false)).toBe(false);
		expect(canUseReveal(class {} as unknown as typeof IntersectionObserver, true)).toBe(false);
		expect(canUseReveal(class {} as unknown as typeof IntersectionObserver, false)).toBe(true);
	});

	it('prefers-reduced-motion dibaca dari media query', () => {
		expect(prefersReducedMotion({ matches: true })).toBe(true);
		expect(prefersReducedMotion({ matches: false })).toBe(false);
		expect(prefersReducedMotion(null)).toBe(false);
	});
});
