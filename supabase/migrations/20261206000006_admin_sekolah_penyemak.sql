-- =========================================================
-- Admin sistem (admin_sekolah) urus guru sekolah sendiri:
--  * tambah guru (satu atau senarai), guru terus boleh log masuk
--  * peranan: admin_sekolah (Admin sistem), penyemak (Pentadbir), guru
--  * pentadbir hanya menyemak RPH guru yang ditetapkan oleh admin sistem
-- =========================================================

-- Pemetaan pentadbir -> guru yang disemak
create table if not exists public.penyemak_guru (
  sekolah_id uuid not null references public.sekolah(id) on delete cascade,
  penyemak_id uuid not null references public.profil(id) on delete cascade,
  guru_id uuid not null references public.profil(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (penyemak_id, guru_id)
);
create index if not exists penyemak_guru_guru_idx on public.penyemak_guru (guru_id);
create index if not exists penyemak_guru_sekolah_idx on public.penyemak_guru (sekolah_id);
alter table public.penyemak_guru enable row level security;
revoke all on public.penyemak_guru from anon;
revoke insert, update, delete on public.penyemak_guru from authenticated;
grant select on public.penyemak_guru to authenticated;
create policy penyemak_guru_baca on public.penyemak_guru for select to authenticated
  using (sekolah_id = (select private.sekolah_saya()) or (select private.superadmin()));

-- Bolehkah pengguna semasa menyemak RPH guru ini?
create or replace function private.boleh_semak(p_guru uuid, p_sekolah uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_sekolah is not null and p_sekolah = private.sekolah_saya() and (
    private.peranan_saya() = 'admin_sekolah'
    or (private.peranan_saya() = 'penyemak'
        and exists (select 1 from public.penyemak_guru pg where pg.penyemak_id = (select auth.uid()) and pg.guru_id = p_guru))
  )
$$;

drop policy if exists rph_baca on public.rph;
create policy rph_baca on public.rph for select to authenticated
  using (user_id = (select auth.uid())
     or (status <> 'draf' and private.boleh_semak(user_id, sekolah_id)));
drop policy if exists rph_kemas on public.rph;
create policy rph_kemas on public.rph for update to authenticated
  using (user_id = (select auth.uid())
     or (status <> 'draf' and private.boleh_semak(user_id, sekolah_id)))
  with check ((user_id = (select auth.uid()) and (select private.aktif()))
     or private.boleh_semak(user_id, sekolah_id));

-- Admin sistem semasa (pulangkan sekolah_id atau ralat)
create or replace function private.wajib_admin_sekolah() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare sid uuid;
begin
  select sekolah_id into sid from public.profil where id = (select auth.uid()) and peranan = 'admin_sekolah';
  if sid is null then raise exception 'Hanya admin sistem sekolah dibenarkan'; end if;
  return sid;
end $$;

-- Tambah guru (senarai). p_senarai: [{"email":"..","nama":"..","peranan":"guru|penyemak|admin_sekolah"}]
create or replace function public.sekolah_tambah_guru(p_senarai jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah(); x jsonb; e text; p text; r text; hasil jsonb := '{}'::jsonb;
begin
  if jsonb_typeof(p_senarai) <> 'array' then raise exception 'Senarai tidak sah'; end if;
  if jsonb_array_length(p_senarai) > 500 then raise exception 'Maksimum 500 guru sekali muat naik'; end if;
  for x in select * from jsonb_array_elements(p_senarai) loop
    e := lower(trim(coalesce(x->>'email','')));
    continue when e = '';
    p := coalesce(nullif(x->>'peranan',''), 'guru');
    if p not in ('guru','penyemak','admin_sekolah') then p := 'guru'; end if;
    r := private.tambah_ahli_sekolah(sid, e, p);
    if r = 'menunggu' and nullif(trim(x->>'nama'),'') is not null then
      update private.pra_pelanggan set nama = trim(x->>'nama') where email = e;
    end if;
    hasil := jsonb_set(hasil, array[r], coalesce(hasil->r, '[]'::jsonb) || to_jsonb(e));
  end loop;
  return hasil;
end $$;

-- Senarai guru yang didaftarkan tetapi belum log masuk
create or replace function public.sekolah_menunggu()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah(); r jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('email', email, 'nama', nama, 'peranan', peranan, 'created_at', created_at) order by created_at desc), '[]'::jsonb)
    into r from private.pra_pelanggan where sekolah_id = sid;
  return r;
end $$;

create or replace function public.sekolah_padam_menunggu(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah();
begin
  delete from private.pra_pelanggan where sekolah_id = sid and email = lower(trim(p_email));
end $$;

create or replace function public.sekolah_peranan_menunggu(p_email text, p_peranan text)
returns void language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah();
begin
  if p_peranan not in ('guru','penyemak','admin_sekolah') then raise exception 'Peranan tidak sah'; end if;
  update private.pra_pelanggan set peranan = p_peranan where sekolah_id = sid and email = lower(trim(p_email));
end $$;

-- Tetapkan guru yang disemak oleh seorang pentadbir (ganti keseluruhan senarai)
create or replace function public.tetap_penyemak(p_penyemak uuid, p_guru uuid[])
returns int language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah(); n int;
begin
  if not exists (select 1 from public.profil where id = p_penyemak and sekolah_id = sid and peranan = 'penyemak') then
    raise exception 'Pengguna ini bukan pentadbir di sekolah anda';
  end if;
  delete from public.penyemak_guru where penyemak_id = p_penyemak;
  insert into public.penyemak_guru (sekolah_id, penyemak_id, guru_id)
  select sid, p_penyemak, g.id from public.profil g
   where g.id = any(coalesce(p_guru, '{}')) and g.sekolah_id = sid and g.id <> p_penyemak
  on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- Peranan & keluarkan: bersihkan pemetaan semakan
create or replace function public.tetap_peranan(p_guru uuid, p_peranan text)
returns void language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah();
begin
  if p_peranan not in ('guru','penyemak','admin_sekolah') then raise exception 'Peranan tidak sah'; end if;
  if p_guru = (select auth.uid()) and p_peranan <> 'admin_sekolah' then
    raise exception 'Tidak boleh tukar peranan sendiri. Lantik admin sistem lain dahulu.';
  end if;
  update public.profil set peranan = p_peranan where id = p_guru and sekolah_id = sid;
  if p_peranan <> 'penyemak' then delete from public.penyemak_guru where penyemak_id = p_guru; end if;
end $$;

create or replace function public.keluarkan_guru(p_guru uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah();
begin
  if p_guru = (select auth.uid()) then raise exception 'Tidak boleh keluarkan diri sendiri'; end if;
  delete from public.penyemak_guru where sekolah_id = sid and (penyemak_id = p_guru or guru_id = p_guru);
  update public.profil set sekolah_id = null, peranan = 'guru' where id = p_guru and sekolah_id = sid;
end $$;

revoke execute on function private.boleh_semak(uuid,uuid) from public, anon;
grant execute on function private.boleh_semak(uuid,uuid) to authenticated;
revoke execute on function private.wajib_admin_sekolah() from public, anon;
grant execute on function private.wajib_admin_sekolah() to authenticated;
do $$
declare f text;
begin
  foreach f in array array['public.sekolah_tambah_guru(jsonb)', 'public.sekolah_menunggu()', 'public.sekolah_padam_menunggu(text)',
    'public.sekolah_peranan_menunggu(text,text)', 'public.tetap_penyemak(uuid,uuid[])',
    'public.tetap_peranan(uuid,text)', 'public.keluarkan_guru(uuid)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
