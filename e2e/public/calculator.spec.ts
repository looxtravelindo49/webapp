import { calc } from '../support/calculator';
import { expect, gotoReady, test } from '../support/fixtures';

test.describe('[trip-calculator] Section Estimasi Budget & Booking Kegiatan', () => {
	test('keadaan awal: ajakan memilih paket dan tidak ada angka total', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await expect(c.root).toContainText('Estimasi Budget');
		await expect(c.root).toContainText('Booking Kegiatan');
		await expect(c.root).toContainText('Hitung estimasi budget, lalu booking lewat WhatsApp.');
		await expect(c.root).toContainText('Pilih minimal satu paket');
		await expect(c.root).not.toContainText('Total estimasi');
	});
});

test.describe('[trip-calculator] Daftar paket di kalkulator', () => {
	test('lima paket berurutan dengan harga dan minimal peserta', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await expect(c.packageBoxes).toHaveCount(5);
		await expect(c.box('Offroad')).toBeVisible();
		await expect(c.root).toContainText('Basic Rp 1.750.000/mobil');
		await expect(c.root).toContainText('Rafting Santai Rp 125.000/orang');
		await expect(c.root).toContainText('Rp 125.000 / orang');
		await expect(c.root).toContainText('Rp 80.000 / orang');
		await expect(c.root).toContainText('Minimal 7 peserta');
		await expect(c.root).toContainText('Minimal 5 peserta');
		await expect(c.root).not.toContainText('Harga menyusul');
	});

	test('tidak ada isian Tujuan atau Anggaran; isian yang ada berlabel', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await expect(c.root.getByText(/Tujuan|Anggaran/)).toHaveCount(0);
		for (const t of [c.team, c.pax, c.date, c.notes]) await expect(t).toBeVisible();
		await expect(c.team).toHaveAttribute('maxlength', '100');
		await expect(c.notes).toHaveAttribute('maxlength', '1500');
	});
});

test.describe('[trip-calculator] Pilihan paket dibagi antara slider paket dan kalkulator', () => {
	test('tambah dari slide: tombol, checkbox, slide tetap, tanpa gulir', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.show('Rafting');
		await c.panelToggle.scrollIntoViewIfNeeded();
		const y0 = await page.evaluate(() => scrollY);
		await expect(c.panelToggle).toHaveText('Tambah ke trip');
		await expect(c.panelToggle).toHaveAttribute('aria-pressed', 'false');
		await c.panelToggle.click();
		await expect(c.panelToggle).toHaveText('Hapus dari trip');
		await expect(c.panelToggle).toHaveAttribute('aria-pressed', 'true');
		await expect(c.box('Rafting')).toBeChecked();
		await expect(page.locator('#paket').getByRole('tab', { name: 'Rafting', exact: true })).toHaveAttribute('aria-selected', 'true');
		expect(await page.evaluate(() => scrollY)).toBe(y0);
	});

	test('tambah dari kalkulator: tombol di slide ikut berubah', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Paintball').check();
		await c.show('Paintball');
		await expect(c.panelToggle).toHaveAttribute('aria-pressed', 'true');
		await expect(c.panelToggle).toHaveText('Hapus dari trip');
	});

	test('hapus pilihan dari kalkulator dan dari slide', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.show('Rafting');
		await c.panelToggle.click();
		await expect(c.box('Rafting')).toBeChecked();
		await c.box('Rafting').uncheck();
		await expect(c.panelToggle).toHaveText('Tambah ke trip');
		await c.panelToggle.click();
		await c.panelToggle.click();
		await expect(c.box('Rafting')).not.toBeChecked();
		await expect(c.root).toContainText('Pilih minimal satu paket');
	});

	test('beberapa paket terpilih terbaca dari tombol slide masing-masing', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.box('Rafting').check();
		await expect(c.panelToggle).toHaveText('Hapus dari trip');
		await c.show('Rafting');
		await expect(c.panelToggle).toHaveText('Hapus dari trip');
		for (const n of ['Team Building', 'Paintball', 'Fun Games']) {
			await c.show(n);
			await expect(c.panelToggle).toHaveText('Tambah ke trip');
		}
	});
});

test.describe('[trip-calculator] Perhitungan estimasi', () => {
	test('satu paket: Offroad 40 peserta = 6 mobil × Rp 1.750.000', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.pax.fill('40');
		await expect(c.root).toContainText('6 mobil × Rp 1.750.000');
		await expect(c.summary).toContainText('Rp 10.500.000');
		await expect(c.summary).toContainText('Rp 262.500 / peserta');
	});

	test('beberapa paket dijumlahkan dan berubah langsung saat peserta diubah', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.box('Paintball').check();
		await c.pax.fill('40');
		await expect(c.root).toContainText('Rp 10.500.000');
		await expect(c.root).toContainText('Rp 6.000.000');
		await expect(c.summary).toContainText('Rp 16.500.000');
		await c.pax.fill('50');
		await expect(c.summary).toContainText('Rp 21.500.000');
	});

	test('minimal peserta ditagihkan dan dijelaskan', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Rafting').check();
		await c.pax.fill('4');
		await expect(c.root).toContainText('5 × Rp 125.000');
		await expect(c.root).toContainText('ditagihkan minimal 5 peserta');
		await expect(c.summary).toContainText('Rp 625.000');
	});

	test('Offroad + Rafting × 4 (1 mobil + minimal 5 Rafting) = Rp 2.375.000', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.box('Rafting').check();
		await c.pax.fill('4');
		await expect(c.summary).toContainText('Rp 2.375.000');
	});

	test('opsi Offroad Plus dan Rafting Extreme mengubah total', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await expect(c.option('Offroad', 'Plus')).toBeVisible();
		await c.option('Offroad', 'Plus').check();
		await c.pax.fill('20');
		await expect(c.root).toContainText('Offroad Plus');
		await expect(c.root).toContainText('3 mobil × Rp 2.100.000');
		await expect(c.summary).toContainText('Rp 6.300.000');
		await c.box('Rafting').check();
		await c.option('Rafting', 'Rafting Extreme').check();
		await expect(c.summary).toContainText('Rp 13.300.000');
	});

	test('Offroad + Fun Games × 40 = Rp 13.700.000', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.box('Fun Games').check();
		await c.pax.fill('40');
		await expect(c.root.locator('li', { hasText: 'Fun Games' })).toContainText('Rp 3.200.000');
		await expect(c.summary).toContainText('Rp 13.700.000');
		await expect(c.summary).not.toContainText('Harga menyusul');
	});

	test('tambahan masuk total; dokumentasi saling mengganti', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.pax.fill('10');
		await c.addon(/Makan siang Liwet/).check();
		await c.addon(/Dokumentasi Basic/).check();
		await expect(c.root).toContainText('10 × Rp 50.000');
		await expect(c.root).toContainText('Harga tetap');
		await expect(c.summary).toContainText('Rp 4.700.000');
		await c.addon(/Dokumentasi Pro/).check();
		await expect(c.addon(/Dokumentasi Basic/)).not.toBeChecked();
		await expect(c.addon(/Dokumentasi Pro/)).toBeChecked();
		await expect(c.summary).toContainText('Rp 5.500.000');
		await expect(page.locator('#katalog')).not.toContainText('Makan siang Liwet');
		// Nama add-on kalkulator tidak bocor ke panel paket (Exclude "Dokumentasi" milik paket tetap boleh).
		await expect(page.locator('#paket')).not.toContainText(/Dokumentasi (Basic|Pro)/);
		await c.addon(/Dokumentasi Pro/).uncheck();
		await expect(c.summary).toContainText('Rp 4.000.000');
	});

	test('Fun Games berharga: total angka, bukan dibahas via WhatsApp', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Fun Games').check();
		await c.pax.fill('40');
		await expect(c.summary).toContainText('Rp 3.200.000');
		await expect(c.summary).not.toContainText('Dibahas via WhatsApp');
	});
});

test.describe('[trip-calculator] Masukan formulir', () => {
	for (const bad of ['0', '-3', '2.5', '10001', 'abc']) {
		test(`jumlah peserta "${bad}": pesan kesalahan, tanpa total, terhubung via aria-describedby`, async ({ page }) => {
			await gotoReady(page, '/');
			const c = calc(page);
			await c.box('Offroad').check();
			await c.pax.fill(bad);
			await expect(c.pax).toHaveAttribute('aria-invalid', 'true');
			const describedBy = await c.pax.getAttribute('aria-describedby');
			expect(describedBy).toBeTruthy();
			await expect(page.locator(`#${describedBy}`)).toHaveText('Masukkan bilangan bulat 1 sampai 10.000.');
			await expect(c.root).toContainText('Isi jumlah peserta');
			await expect(c.root).not.toContainText('Total estimasi');
		});
	}

	test('batas 1 dan 10000 diterima', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.pax.fill('1');
		await expect(c.summary).toContainText('Rp 1.750.000');
		await c.pax.fill('10000');
		await expect(c.summary).toContainText('Rp 2.500.750.000');
		await expect(c.pax).not.toHaveAttribute('aria-invalid', 'true');
	});

	test('peserta kosong: "Isi jumlah peserta" tanpa pesan kesalahan', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await expect(c.root).toContainText('Isi jumlah peserta');
		await expect(c.pax).not.toHaveAttribute('aria-invalid', 'true');
		await expect(c.root).not.toContainText('Masukkan bilangan bulat');
	});
});

test.describe('[trip-calculator] Ringkasan estimasi', () => {
	test('total berada di wilayah aria-live polite', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await expect(c.summary).toHaveAttribute('aria-live', 'polite');
		await expect(c.summary).toHaveAttribute('aria-atomic', 'true');
	});
});

test.describe('[trip-calculator] Aksi hanya tersedia bila masukan valid', () => {
	test('petunjuk menyebut semua yang kurang dan tombol kirim dinonaktifkan', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await expect(c.send).toBeDisabled();
		await expect(c.root.getByRole('button', { name: 'Simpan PDF' })).toHaveCount(0);
		await expect(c.hint).toHaveText('Lengkapi dulu: nama PIC / perusahaan, minimal satu paket, jumlah peserta yang valid, nomor WhatsApp yang valid.');
	});

	test('tanpa nama tim: petunjuk menyebut nama tim; setelah data lengkap tombol aktif', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.pax.fill('40');
		await c.whatsapp.fill('081234567890');
		await expect(c.hint).toHaveText('Lengkapi dulu: nama PIC / perusahaan.');
		await expect(c.send).toBeDisabled();
		await c.team.fill('Tim Alfa');
		await expect(c.send).toBeEnabled();
		await expect(c.hint).toContainText('bukan penawaran final');
	});

	test('nama tim hanya spasi dianggap kosong', async ({ page }) => {
		await gotoReady(page, '/');
		const c = calc(page);
		await c.box('Offroad').check();
		await c.pax.fill('40');
		await c.whatsapp.fill('081234567890');
		await c.team.fill('   ');
		await expect(c.send).toBeDisabled();
	});
});
