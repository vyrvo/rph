-- Rekod penggunaan AI gagal kerana service_role tiada hak INSERT pada ai_guna. Had bulanan kini di sini (200 RPH setiap guru).
grant select, insert on public.ai_guna to service_role;

create or replace function public.status_akaun()
 returns jsonb
 language sql
 stable
 set search_path to ''
as $function$
  select jsonb_build_object(
    'aktif', private.aktif(),
    'percubaan_tamat', (select percubaan_tamat from public.profil where id = (select auth.uid())),
    'langganan_tamat', (select max(tamat) from public.langganan l
        where (l.jenis='individu' and l.user_id = (select auth.uid()))
           or (l.jenis='sekolah' and l.sekolah_id = private.sekolah_saya())),
    'ai_bulan_ini', (select count(*) from public.ai_guna
        where user_id = (select auth.uid()) and created_at >= date_trunc('month', now(), 'Asia/Kuala_Lumpur')),
    'ai_had', 200,
    'digantung', private.digantung_saya()
  )
$function$;
