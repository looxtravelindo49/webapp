import { expect, test } from '../support/fixtures';

async function gotoHero(page: import('@playwright/test').Page, url: string) {
	await page.goto(url);
	await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true', { timeout: 20_000 });
}

test.use({ reducedMotion: 'no-preference' });

const activeOffroad = '.slide[data-kind="offroad"]:not([data-clone])';
const copyFade = '.hero-ui .copy-fade-top';

const transformOf = (page: import('@playwright/test').Page, selector: string) =>
	page.locator(selector).first().evaluate((el) => getComputedStyle(el).transform);

const trackX = (page: import('@playwright/test').Page) =>
	page.locator('.slides').evaluate((el) => {
		const t = getComputedStyle(el).transform;
		if (!t || t === 'none') return 0;
		return new DOMMatrix(t).m41;
	});

const boxOf = (page: import('@playwright/test').Page, selector: string) =>
	page.locator(selector).first().evaluate((el) => {
		const r = el.getBoundingClientRect();
		return { x: r.left, y: r.top };
	});

test.describe('[hero] Animasi gerak', () => {
	test.describe.configure({ timeout: 90_000 });
	test('desktop: jeep, roda, dan isi LOOX bergerak', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoHero(page, '/?slide=offroad');
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'offroad');

		const drive0 = await transformOf(page, `${activeOffroad} .veh-off .drive`);
		const wheel0 = await transformOf(page, `${activeOffroad} .veh-off .wheel`);
		const fill0 = await transformOf(page, `${activeOffroad} .word-shift`);
		await expect
			.poll(async () =>
				page.locator(`${activeOffroad} .veh-off .drive`).evaluate((el) => getComputedStyle(el).animationName)
			)
			.not.toBe('none');

		await page.waitForTimeout(900);
		expect(await transformOf(page, `${activeOffroad} .veh-off .drive`)).not.toBe(drive0);
		expect(await transformOf(page, `${activeOffroad} .veh-off .wheel`)).not.toBe(wheel0);
		expect(await transformOf(page, `${activeOffroad} .word-shift`)).not.toBe(fill0);
	});

	test('desktop: tiga mobil konvoi di slide Offroad', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoHero(page, '/?slide=offroad');
		const slide = page.locator(activeOffroad);
		await expect(slide.locator('.veh-off')).toHaveCount(1);
		await expect(slide.locator('.convoy')).toHaveCount(2);
		await expect(slide.locator('.convoy-far')).toBeVisible();
		await expect(slide.locator('.convoy-mid')).toBeVisible();
		const farFilter = await slide.locator('.convoy-far svg').evaluate((el) => getComputedStyle(el).filter);
		const midFilter = await slide.locator('.convoy-mid svg').evaluate((el) => getComputedStyle(el).filter);
		expect(farFilter === 'none' || farFilter === '').toBeTruthy();
		expect(midFilter === 'none' || midFilter === '').toBeTruthy();
		await expect(page.locator('.slide[data-kind="rafting"]:not([data-clone]) .convoy')).toHaveCount(0);
	});

	test('infinite slide maju Offroad ke Rafting lalu kembali tanpa lompatan balik', async ({ page }) => {
		test.setTimeout(60_000);
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoHero(page, '/?slide=offroad');
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'offroad');
		const width = await page.locator('.slider').evaluate((el) => el.clientWidth);
		expect(await trackX(page)).toBeLessThan(-width * 0.9);

		await page.getByRole('tablist', { name: 'Pilih highlight' }).getByRole('tab', { name: /Rafting/ }).click({ force: true });
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'rafting');
		await expect.poll(async () => trackX(page)).toBeLessThan(-width * 1.9);

		await expect(page.locator('.slider')).toHaveAttribute('data-index', '2');
		await page.getByRole('tablist', { name: 'Pilih highlight' }).getByRole('tab', { name: /Offroad/ }).click({ force: true });
		await expect(page.locator('.slider')).toHaveAttribute('data-index', '3');
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'offroad');
		await expect.poll(async () => page.locator('.slider').getAttribute('data-index')).toBe('1');
		await expect.poll(async () => Math.abs((await trackX(page)) + width)).toBeLessThan(4);
	});

	test('teks, kartu, dan latar hijau diam saat visual bergeser', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoHero(page, '/?slide=offroad');
		const copy0 = await boxOf(page, '.hero-ui h1');
		const cards0 = await boxOf(page, '.hero-ui .cards');
		const fade = page.locator(copyFade);

		await page.evaluate(() => {
			const el = document.querySelector('.hero-ui .copy-fade-top');
			const state = window as unknown as { __sawFade: boolean };
			state.__sawFade = false;
			if (!el) return;
			const obs = new MutationObserver(() => {
				if (el.classList.contains('is-out')) state.__sawFade = true;
			});
			obs.observe(el, { attributes: true, attributeFilter: ['class'] });
		});
		await page.getByRole('tablist', { name: 'Pilih highlight' }).getByRole('tab', { name: /Rafting/ }).click({ force: true });
		await expect.poll(async () => page.evaluate(() => (window as unknown as { __sawFade: boolean }).__sawFade)).toBe(true);
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'rafting');
		await expect.poll(async () => Number(await fade.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.95);
		await expect(page.locator('.hero-ui h1')).toContainText('Arungi sungai');

		const copy1 = await boxOf(page, '.hero-ui h1');
		const cards1 = await boxOf(page, '.hero-ui .cards');
		expect(Math.abs(copy1.x - copy0.x)).toBeLessThan(2);
		expect(Math.abs(copy1.y - copy0.y)).toBeLessThan(2);
		expect(Math.abs(cards1.x - cards0.x)).toBeLessThan(2);
		expect(Math.abs(cards1.y - cards0.y)).toBeLessThan(2);
		expect(await page.evaluate(() => window.scrollY)).toBe(0);

		await expect(page.locator('.bg-raft')).toHaveCount(0);
		const bg = await page.locator('.slider > .bg-off').evaluate((el) => getComputedStyle(el).backgroundImage);
		expect(bg).toContain('243, 245, 238');
		expect(bg).not.toContain('238, 245, 243');
	});

	test('HP: pop up visual dan fade teks saat ganti slide', async ({ page, allowConsole }) => {
		allowConsole(/preloaded using link preload but not used/);
		await page.setViewportSize({ width: 390, height: 844 });
		await gotoHero(page, '/?slide=offroad');
		const word = page.locator(`${activeOffroad} .word-shift`);
		await expect.poll(async () => word.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
		await expect(page.locator(`${activeOffroad} .convoy-far`)).toBeHidden();
		await expect(page.locator('.cards').first()).toBeHidden();

		await page.waitForTimeout(1000);
		await expect.poll(async () => Number(await word.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.95);

		const copy0 = await boxOf(page, '.hero-ui h1');
		const dots0 = await boxOf(page, '.dots-mobile');
		await page.evaluate(() => {
			const el = document.querySelector('.hero-ui .copy-fade-top');
			const state = window as unknown as { __sawFade: boolean };
			state.__sawFade = false;
			if (!el) return;
			const obs = new MutationObserver(() => {
				if (el.classList.contains('is-out')) state.__sawFade = true;
			});
			obs.observe(el, { attributes: true, attributeFilter: ['class'] });
		});
		await page.locator('.dots-mobile').getByRole('tab', { name: 'Slide Rafting' }).click({ force: true });
		await expect.poll(async () => page.evaluate(() => (window as unknown as { __sawFade: boolean }).__sawFade)).toBe(true);
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'rafting');
		await expect
			.poll(async () =>
				page.locator('.slide[data-kind="rafting"]:not([data-clone]) .word-shift').evaluate((el) => getComputedStyle(el).animationName)
			)
			.not.toBe('none');
		await expect
			.poll(async () => Number(await page.locator(copyFade).evaluate((el) => getComputedStyle(el).opacity)))
			.toBeGreaterThan(0.95);
		const copy1 = await boxOf(page, '.hero-ui h1');
		const dots1 = await boxOf(page, '.dots-mobile');
		expect(Math.abs(copy1.x - copy0.x)).toBeLessThan(2);
		expect(Math.abs(dots1.x - dots0.x)).toBeLessThan(2);
		expect(Math.abs(dots1.y - dots0.y)).toBeLessThan(3);
	});

	test('prefers-reduced-motion: reduce tetap menggerakkan hero', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.setViewportSize({ width: 1360, height: 900 });
		await gotoHero(page, '/?slide=offroad');
		const drive = page.locator(`${activeOffroad} .veh-off .drive`);
		await expect.poll(async () => drive.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
		const drive0 = await transformOf(page, `${activeOffroad} .veh-off .drive`);
		await page.waitForTimeout(900);
		expect(await transformOf(page, `${activeOffroad} .veh-off .drive`)).not.toBe(drive0);
		await expect
			.poll(async () =>
				page.locator(`${activeOffroad} .convoy-mid .cdrive`).evaluate((el) => getComputedStyle(el).animationName)
			)
			.not.toBe('none');

		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/?slide=offroad');
		await expect
			.poll(async () =>
				page.locator(`${activeOffroad} .word-shift`).evaluate((el) => getComputedStyle(el).animationName)
			)
			.not.toBe('none');
	});
});
