-- Bucket awam untuk logo sekolah; hanya admin sekolah boleh muat naik ke folder sekolahnya.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logo', 'logo', true, 524288, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

create policy "logo_admin_baca" on storage.objects for select to authenticated
using (bucket_id = 'logo' and (storage.foldername(name))[1] = (select private.sekolah_saya())::text and (select private.peranan_saya()) = 'admin_sekolah');
create policy "logo_admin_tambah" on storage.objects for insert to authenticated
with check (bucket_id = 'logo' and (storage.foldername(name))[1] = (select private.sekolah_saya())::text and (select private.peranan_saya()) = 'admin_sekolah');
create policy "logo_admin_kemas" on storage.objects for update to authenticated
using (bucket_id = 'logo' and (storage.foldername(name))[1] = (select private.sekolah_saya())::text and (select private.peranan_saya()) = 'admin_sekolah')
with check (bucket_id = 'logo' and (storage.foldername(name))[1] = (select private.sekolah_saya())::text and (select private.peranan_saya()) = 'admin_sekolah');
create policy "logo_admin_padam" on storage.objects for delete to authenticated
using (bucket_id = 'logo' and (storage.foldername(name))[1] = (select private.sekolah_saya())::text and (select private.peranan_saya()) = 'admin_sekolah');
