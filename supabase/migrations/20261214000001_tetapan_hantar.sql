-- Tarikh hantar RPH mingguan yang ditetapkan admin sekolah (Sekolah → Tarikh hantar).
-- { hari: 0-6 (0 = Ahad), masa: "HH:MM", minggu: "sama"|"sebelum", ubah: { "<no minggu>": "YYYY-MM-DDTHH:MM" } }
-- Tambahan sahaja: tiada data sedia ada diubah. RLS sedia ada pada public.sekolah terpakai
-- (baca: ahli sekolah; kemas kini: admin_sekolah sekolah itu atau superadmin).
alter table public.sekolah add column if not exists tetapan_hantar jsonb not null default '{}'::jsonb;
