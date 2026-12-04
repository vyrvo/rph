-- Senarai subjek asas KSSR & KSSM (SK/SP diimport melalui panel Admin)
insert into public.dskp_subjek (kurikulum,tahap,nama,singkatan,bahasa)
select k, t, s.n, s.sg, s.b from (values
 ('KSSR',1,6,'Bahasa Melayu','BM','BM'),('KSSR',1,6,'Bahasa Inggeris','BI','BI'),('KSSR',1,6,'Matematik','MT','BM'),
 ('KSSR',1,6,'Sains','SN','BM'),('KSSR',1,6,'Pendidikan Islam','PI','BM'),('KSSR',1,6,'Pendidikan Moral','PM','BM'),
 ('KSSR',1,6,'Pendidikan Jasmani','PJ','BM'),('KSSR',1,6,'Pendidikan Kesihatan','PK','BM'),('KSSR',1,6,'Pendidikan Seni Visual','PSV','BM'),
 ('KSSR',1,6,'Pendidikan Muzik','MZ','BM'),('KSSR',1,6,'Bahasa Arab','BA','BA'),
 ('KSSR',4,6,'Sejarah','SJ','BM'),('KSSR',4,6,'Reka Bentuk dan Teknologi','RBT','BM'),
 ('KSSM',1,5,'Bahasa Melayu','BM','BM'),('KSSM',1,5,'Bahasa Inggeris','BI','BI'),('KSSM',1,5,'Matematik','MT','BM'),
 ('KSSM',1,5,'Sejarah','SJ','BM'),('KSSM',1,5,'Pendidikan Islam','PI','BM'),('KSSM',1,5,'Pendidikan Moral','PM','BM'),
 ('KSSM',1,5,'Pendidikan Jasmani','PJ','BM'),('KSSM',1,5,'Pendidikan Kesihatan','PK','BM'),('KSSM',1,5,'Bahasa Arab','BA','BA'),
 ('KSSM',1,3,'Sains','SN','BM'),('KSSM',1,3,'Geografi','GE','BM'),('KSSM',1,3,'Pendidikan Seni Visual','PSV','BM'),
 ('KSSM',1,3,'Pendidikan Muzik','MZ','BM'),('KSSM',1,3,'Reka Bentuk dan Teknologi','RBT','BM'),('KSSM',1,3,'Asas Sains Komputer','ASK','BM'),
 ('KSSM',4,5,'Sains','SN','BM'),('KSSM',4,5,'Fizik','FZ','BM'),('KSSM',4,5,'Kimia','KM','BM'),('KSSM',4,5,'Biologi','BIO','BM'),
 ('KSSM',4,5,'Matematik Tambahan','MM','BM'),('KSSM',4,5,'Prinsip Perakaunan','PP','BM'),('KSSM',4,5,'Ekonomi','EK','BM'),
 ('KSSM',4,5,'Perniagaan','PN','BM'),('KSSM',4,5,'Sains Komputer','SK','BM'),('KSSM',4,5,'Pendidikan Seni Visual','PSV','BM'),
 ('KSSM',4,5,'Geografi','GE','BM'),('KSSM',4,5,'Pendidikan Syariah Islamiah','PSI','BM'),
 ('KSSM',4,5,'Pendidikan Al-Quran dan As-Sunnah','PQS','BM')
) s(k,a,z,n,sg,b)
cross join lateral (select (case when s.k='KSSR' then 'Tahun ' else 'Tingkatan ' end) || g as t from generate_series(s.a,s.z) g) x
on conflict do nothing;
