-- Fasa 2 Drive: PDF + data RPH disimpan dalam Google Drive sekolah; isi lama dikosongkan dari Postgres.
alter table public.rph
  add column if not exists drive_pdf_id text,
  add column if not exists drive_data_id text,
  add column if not exists drive_kemas boolean not null default false,
  add column if not exists diarkib_pada timestamptz;

create index if not exists rph_drive_kerja on public.rph (disemak_pada)
  where status = 'disahkan' and diarkib_pada is null;

-- Cache ID folder Drive (sekolah / guru / bulan)
create table if not exists public.drive_folder (
  sekolah_id uuid not null references public.sekolah(id) on delete cascade,
  kunci text not null,
  folder_id text not null,
  primary key (sekolah_id, kunci)
);
alter table public.drive_folder enable row level security;
revoke all on public.drive_folder from anon, authenticated;
grant all on public.drive_folder to service_role;

-- Token rahsia untuk cron memanggil Edge Function
create table if not exists private.rahsia (kunci text primary key, nilai text not null);
insert into private.rahsia (kunci, nilai)
values ('cron_drive', encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (kunci) do nothing;

create or replace function public.drive_semak_cron(p_token text)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.rahsia where kunci = 'cron_drive' and nilai = p_token) $$;
revoke all on function public.drive_semak_cron(text) from public, anon, authenticated;
grant execute on function public.drive_semak_cron(text) to service_role;

-- Lindungi medan Drive daripada diubah pengguna; tanda PDF perlu dikemas kini bila RPH berubah
create or replace function private.kawal_rph()
returns trigger language plpgsql security definer set search_path = ''
as $function$
declare uid uuid := (select auth.uid()); s text; u text;
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.sekolah_id := (select sekolah_id from public.profil where id = new.user_id);
    if new.status not in ('draf','dihantar') then new.status := 'draf'; end if;
    if new.status = 'dihantar' then new.dihantar_pada := now(); end if;
    new.disemak_oleh := null; new.disemak_pada := null; new.ulasan_penyemak := null;
    new.drive_pdf_id := null; new.drive_data_id := null; new.drive_kemas := false; new.diarkib_pada := null;
    return new;
  end if;
  if uid is null then return new; end if;
  if old.diarkib_pada is not null then
    raise exception 'RPH ini telah diarkib ke Google Drive. Tekan "Pulihkan" dahulu untuk mengubahnya.';
  end if;
  if uid = old.user_id then
    if new.status not in ('draf','dihantar') then new.status := old.status; end if;
    if new.status = 'dihantar' and old.status <> 'dihantar' then new.dihantar_pada := now(); end if;
    new.disemak_oleh := old.disemak_oleh; new.disemak_pada := old.disemak_pada;
    new.ulasan_penyemak := old.ulasan_penyemak;
    new.user_id := old.user_id; new.sekolah_id := old.sekolah_id;
    if old.status = 'disahkan' and (new.objektif is distinct from old.objektif or new.aktiviti is distinct from old.aktiviti) then
      new.status := 'dihantar'; new.dihantar_pada := now();
    end if;
  else
    s := new.status; u := new.ulasan_penyemak;
    new := old;
    new.status := case when s in ('disahkan','pindaan') then s else old.status end;
    new.ulasan_penyemak := u;
    new.disemak_oleh := uid; new.disemak_pada := now(); new.updated_at := now();
  end if;
  new.drive_pdf_id := old.drive_pdf_id; new.drive_data_id := old.drive_data_id; new.diarkib_pada := old.diarkib_pada;
  new.drive_kemas := old.drive_pdf_id is not null;
  return new;
end $function$;

-- Kerja untuk Edge Function drive-arkib
create or replace function public.drive_kerja(p_sekolah uuid default null, p_had int default 15, p_hari int default 14)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'pdf', coalesce((select jsonb_agg(x) from (
        select to_jsonb(r) || jsonb_build_object(
          'guru_nama', p.nama, 'guru_jawatan', p.jawatan, 'guru_email', p.email,
          'penyemak_nama', ps.nama) as x
        from public.rph r
        join public.drive_sekolah d on d.sekolah_id = r.sekolah_id
        join public.profil p on p.id = r.user_id
        left join public.profil ps on ps.id = r.disemak_oleh
        where r.status = 'disahkan' and r.diarkib_pada is null
          and (r.drive_pdf_id is null or r.drive_kemas)
          and (p_sekolah is null or r.sekolah_id = p_sekolah)
        order by r.disemak_pada limit p_had) q), '[]'::jsonb),
    'arkib', coalesce((select jsonb_agg(r.id) from (
        select r.id from public.rph r
        where r.status = 'disahkan' and r.diarkib_pada is null
          and r.drive_data_id is not null and not r.drive_kemas
          and r.disemak_pada < now() - make_interval(days => p_hari)
          and r.updated_at < now() - interval '3 days' -- RPH yang baru dipulihkan tidak terus diarkib semula
          and (p_sekolah is null or r.sekolah_id = p_sekolah)
        order by r.disemak_pada limit 200) r), '[]'::jsonb))
$$;
revoke all on function public.drive_kerja(uuid, int, int) from public, anon, authenticated;
grant execute on function public.drive_kerja(uuid, int, int) to service_role;

-- Ringkasan untuk admin sekolah
create or replace function public.drive_ringkasan()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare sid uuid := private.wajib_admin_sekolah();
begin
  return jsonb_build_object(
    'pdf', (select count(*) from public.rph where sekolah_id = sid and drive_pdf_id is not null),
    'diarkib', (select count(*) from public.rph where sekolah_id = sid and diarkib_pada is not null),
    'menunggu', (select count(*) from public.rph where sekolah_id = sid and status = 'disahkan' and diarkib_pada is null and (drive_pdf_id is null or drive_kemas)));
end $$;
revoke all on function public.drive_ringkasan() from public, anon;
grant execute on function public.drive_ringkasan() to authenticated;
