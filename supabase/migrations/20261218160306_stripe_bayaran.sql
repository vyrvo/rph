alter table public.bayaran drop constraint if exists bayaran_kaedah_check;
alter table public.bayaran add constraint bayaran_kaedah_check check (kaedah = any (array['toyyibpay','qr','shopee','stripe']));
create unique index if not exists bayaran_stripe_sesi on public.bayaran (bill_code) where kaedah = 'stripe';
