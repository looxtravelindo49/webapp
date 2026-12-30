import { expect, gotoReady, test } from '../support/fixtures';

test.use({ reducedMotion: 'no-preference' });

const transformOf = (page: import('@playwright/test').Page, selector: string) =>
	page.locator(selector).first().evaluate((el) => getComputedStyle(el).transform);

test.describe('[hero] Animasi gerak', () => {
	test('desktop: jeep, roda, dan isi LOOX bergerak', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoReady(page, '/?slide=offroad');
		await expect(page.locator('.hero')).toHaveAttribute('data-slide', 'offroad');

		const drive0 = await transformOf(page, '.veh-off .drive');
		const wheel0 = await transformOf(page, '.veh-off .wheel');
		const fill0 = await transformOf(page, '.word-shift');
		await expect
			.poll(async () => page.locator('.veh-off .drive').evaluate((el) => getComputedStyle(el).animationName))
			.not.toBe('none');

		await page.waitForTimeout(900);
		expect(await transformOf(page, '.veh-off .drive')).not.toBe(drive0);
		expect(await transformOf(page, '.veh-off .wheel')).not.toBe(wheel0);
		expect(await transformOf(page, '.word-shift')).not.toBe(fill0);
	});

	test('HP: pop up berjalan saat muat dan saat ganti slide', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/?slide=offroad');
		const word = page.locator('.word-shift');
		await expect.poll(async () => word.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
		const early = await word.evaluate((el) => {
			const s = getComputedStyle(el);
			return { opacity: Number(s.opacity), name: s.animationName };
		});
		expect(early.name).not.toBe('none');

		await page.waitForTimeout(1000);
		await expect.poll(async () => Number(await word.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.95);

		await page.locator('.dots-mobile').getByRole('tab', { name: 'Slide Rafting' }).click();
		await expect(page.locator('.hero')).toHaveAttribute('data-slide', 'rafting');
		await expect.poll(async () => page.locator('.word-shift').evaluate((el) => getComputedStyle(el).animationName)).not.toBe(
			'none'
		);
	});

	test('prefers-reduced-motion: reduce tetap menggerakkan hero', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.setViewportSize({ width: 1360, height: 900 });
		await gotoReady(page, '/?slide=offroad');
		const drive = page.locator('.veh-off .drive');
		await expect.poll(async () => drive.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
		const drive0 = await transformOf(page, '.veh-off .drive');
		await page.waitForTimeout(900);
		expect(await transformOf(page, '.veh-off .drive')).not.toBe(drive0);

		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/?slide=offroad');
		await expect
			.poll(async () => page.locator('.word-shift').evaluate((el) => getComputedStyle(el).animationName))
			.not.toBe('none');
	});
});
