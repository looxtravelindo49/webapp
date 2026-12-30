import { expect, gotoReady, test } from '../support/fixtures';

test.use({ reducedMotion: 'no-preference' });

const activeOffroad = '.slide[data-kind="offroad"]:not([data-clone])';

const transformOf = (page: import('@playwright/test').Page, selector: string) =>
	page.locator(selector).first().evaluate((el) => getComputedStyle(el).transform);

const trackX = (page: import('@playwright/test').Page) =>
	page.locator('.slides').evaluate((el) => {
		const t = getComputedStyle(el).transform;
		if (!t || t === 'none') return 0;
		return new DOMMatrix(t).m41;
	});

test.describe('[hero] Animasi gerak', () => {
	test('desktop: jeep, roda, dan isi LOOX bergerak', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoReady(page, '/?slide=offroad');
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
		await gotoReady(page, '/?slide=offroad');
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
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoReady(page, '/');
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'offroad');
		const width = await page.locator('.slider').evaluate((el) => el.clientWidth);
		expect(await trackX(page)).toBeLessThan(-width * 0.9);

		await page.locator(`${activeOffroad} .dots`).getByRole('tab', { name: 'Slide Rafting' }).click();
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'rafting');
		await expect.poll(async () => trackX(page)).toBeLessThan(-width * 1.9);

		const beforeWrap = await trackX(page);
		await page.locator('.slide[data-kind="rafting"]:not([data-clone]) .dots').getByRole('tab', { name: 'Slide Offroad' }).click();
		await expect.poll(async () => trackX(page)).toBeLessThan(beforeWrap - width * 0.5);
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'offroad');
		await expect.poll(async () => Math.abs((await trackX(page)) + width)).toBeLessThan(4);
	});

	test('HP: pop up berjalan saat muat dan saat ganti slide', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/?slide=offroad');
		const word = page.locator(`${activeOffroad} .word-shift`);
		await expect.poll(async () => word.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
		await expect(page.locator(`${activeOffroad} .convoy-far`)).toBeHidden();
		await expect(page.locator('.cards').first()).toBeHidden();

		await page.waitForTimeout(1000);
		await expect.poll(async () => Number(await word.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.95);

		await page.locator(`${activeOffroad} .dots-mobile`).getByRole('tab', { name: 'Slide Rafting' }).click();
		await expect(page.locator('.slider')).toHaveAttribute('data-slide', 'rafting');
		await expect
			.poll(async () =>
				page.locator('.slide[data-kind="rafting"]:not([data-clone]) .word-shift').evaluate((el) => getComputedStyle(el).animationName)
			)
			.not.toBe('none');
	});

	test('prefers-reduced-motion: reduce tetap menggerakkan hero', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.setViewportSize({ width: 1360, height: 900 });
		await gotoReady(page, '/?slide=offroad');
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
