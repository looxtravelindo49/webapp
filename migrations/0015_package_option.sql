-- Opsi harga per paket (Rafting Santai/Extreme, Offroad Basic/Plus).
-- Aman dijalankan ulang: tabel, indeks, dan baris awal memakai IF NOT EXISTS / OR IGNORE.
CREATE TABLE IF NOT EXISTS package_option (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	package_id INTEGER NOT NULL REFERENCES package(id) ON DELETE CASCADE,
	slug TEXT NOT NULL,
	title TEXT NOT NULL,
	price INTEGER NOT NULL CHECK (price >= 0),
	charge TEXT NOT NULL CHECK (charge IN ('per_person', 'per_unit')),
	sort_order INTEGER NOT NULL DEFAULT 0,
	UNIQUE (package_id, slug)
);

CREATE INDEX IF NOT EXISTS package_option_package ON package_option (package_id, sort_order, id);

INSERT OR IGNORE INTO package_option (package_id, slug, title, price, charge, sort_order)
SELECT id, 'santai', 'Rafting Santai', 125000, 'per_person', 1 FROM package WHERE slug = 'rafting';

INSERT OR IGNORE INTO package_option (package_id, slug, title, price, charge, sort_order)
SELECT id, 'extreme', 'Rafting Extreme', 350000, 'per_person', 2 FROM package WHERE slug = 'rafting';

INSERT OR IGNORE INTO package_option (package_id, slug, title, price, charge, sort_order)
SELECT id, 'basic', 'Offroad Basic', 1750000, 'per_unit', 1 FROM package WHERE slug = 'offroad';

INSERT OR IGNORE INTO package_option (package_id, slug, title, price, charge, sort_order)
SELECT id, 'plus', 'Offroad Plus', 2100000, 'per_unit', 2 FROM package WHERE slug = 'offroad';

-- Harga lama Offroad Rp249.000/orang (= Rp1.743.000/mobil) diganti Rp250.000/orang (= Rp1.750.000/mobil).
-- Hanya baris yang masih memakai harga lama; ubahan admin lain tidak ditimpa.
UPDATE package
SET price_per_person = 250000, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE slug = 'offroad' AND price_per_person = 249000;
