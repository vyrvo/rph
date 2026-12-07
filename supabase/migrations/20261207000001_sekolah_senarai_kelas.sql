-- Senarai kelas setiap darjah/tingkatan, ditetapkan oleh admin sekolah.
-- Bentuk: [{"darjah":"1","label":"Tahun 1","kelas":["1 Bestari","1 Cerdik"]}, ...]
alter table public.sekolah add column if not exists kelas jsonb not null default '[]'::jsonb;
