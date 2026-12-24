begin;
-- Installation complète : coller dans Supabase > SQL Editor puis Run (peut être relancé)

-- ===== contact_messages =====
-- ==========================================================
-- Messages du formulaire de contact
-- À exécuter dans Supabase > SQL Editor
-- Sécurité :
--   * les visiteurs (rôle anon) peuvent UNIQUEMENT insérer un message ;
--   * seuls les administrateurs connectés peuvent lire / modifier / supprimer ;
--   * les contrôles de longueur et de format sont faits ICI, côté serveur,
--     en plus de la validation du navigateur.
-- ==========================================================

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text        not null check (char_length(btrim(name)) between 2 and 120),
  email       text        not null check (char_length(email) between 5 and 254
                                          and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  message     text        not null check (char_length(btrim(message)) between 10 and 1500),
  status      text        not null default 'new' check (status in ('new','read','archived')),
  created_at  timestamptz not null default now()
);

create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_status_idx  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;

-- Visiteurs : insertion seule, et uniquement avec le statut « new »
drop policy if exists "visiteurs: envoyer un message" on public.contact_messages;
drop policy if exists "visiteurs: envoyer un message" on public.contact_messages;
create policy "visiteurs: envoyer un message" on public.contact_messages for insert
  to anon
  with check (status = 'new');

-- Administration (utilisateur connecté). À resserrer avec une table « admins »
-- dans le module Administration.
drop policy if exists "admin: lire" on public.contact_messages;

drop policy if exists "admin: modifier" on public.contact_messages;

drop policy if exists "admin: supprimer" on public.contact_messages;

-- Les visiteurs n'ont aucun droit de lecture, même indirect
revoke all on public.contact_messages from anon;
grant insert on public.contact_messages to anon;


-- ===== admin =====
-- Exécuter APRÈS contact_messages.sql
create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
create or replace function public.is_admin() returns boolean language sql security definer set search_path = '' stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), title text not null, description text,
  image_url text not null, mobile_url text, url text check (url ~* '^https://'), tech text,
  featured boolean not null default false, position int not null default 0);
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(), full_name text not null, profession text, service text,
  message text not null, avatar_url text, testimonial_date date, admin_reply text,
  published boolean not null default false);
alter table public.projects enable row level security;
alter table public.testimonials enable row level security;
grant select on public.projects, public.testimonials to anon;
grant all on public.projects, public.testimonials, public.contact_messages to authenticated;

drop policy if exists "lecture projets" on public.projects;
create policy "lecture projets" on public.projects for select using (true);
drop policy if exists "admin projets" on public.projects;
create policy "admin projets" on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "lecture avis publiés" on public.testimonials;
create policy "lecture avis publiés" on public.testimonials for select using (published);
drop policy if exists "admin avis" on public.testimonials;
create policy "admin avis" on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin: lire" on public.contact_messages;
drop policy if exists "admin: modifier" on public.contact_messages;
drop policy if exists "admin: supprimer" on public.contact_messages;
drop policy if exists "admin messages" on public.contact_messages;
create policy "admin messages" on public.contact_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('portfolio','portfolio',true) on conflict do nothing;
drop policy if exists "admin images" on storage.objects;
create policy "admin images" on storage.objects for all to authenticated
using (bucket_id = 'portfolio' and public.is_admin()) with check (bucket_id = 'portfolio' and public.is_admin());

-- Après avoir créé ton compte (Authentication > Users), remplace l'e-mail puis exécute :
-- insert into public.admins select id from auth.users where email = 'TON_EMAIL';


-- ===== avis =====
-- Exécuter APRÈS admin.sql (peut être relancé sans risque)
alter table public.projects add column if not exists published boolean not null default true;
drop policy if exists "lecture projets" on public.projects;
drop policy if exists "lecture projets" on public.projects;
create policy "lecture projets" on public.projects for select using (published);

alter table public.testimonials add column if not exists created_at timestamptz not null default now();
alter table public.testimonials add column if not exists rating smallint check (rating between 1 and 5);
alter table public.testimonials drop constraint if exists avis_formats;
alter table public.testimonials add constraint avis_formats check (
  char_length(btrim(full_name)) between 2 and 80
  and char_length(btrim(message)) between 10 and 1000
  and coalesce(char_length(profession),0) <= 80
  and (avatar_url is null or (avatar_url ~ '^(https://|data:image/jpeg;base64,|data:image/png;base64,)' and char_length(avatar_url) < 100000)));

-- Le visiteur ne peut remplir que ces colonnes : ni publication, ni réponse, ni date
revoke insert on public.testimonials from anon;
grant insert (full_name, profession, message, rating, avatar_url) on public.testimonials to anon;
drop policy if exists "visiteurs: déposer un avis" on public.testimonials;
drop policy if exists "visiteurs: déposer un avis" on public.testimonials;
create policy "visiteurs: déposer un avis" on public.testimonials for insert to anon
with check (published = false and admin_reply is null);


-- ===== projets =====
-- Exécuter APRÈS avis.sql (peut être relancé sans risque)
alter table public.projects
  add column if not exists category text,
  add column if not exists context text,
  add column if not exists objectives text,
  add column if not exists achievements text,
  add column if not exists features text,
  add column if not exists gallery text[] not null default '{}';


-- ===== etoiles =====
-- Exécuter APRÈS avis.sql : la note devient obligatoire pour les visiteurs
drop policy if exists "visiteurs: déposer un avis" on public.testimonials;
drop policy if exists "visiteurs: déposer un avis" on public.testimonials;
create policy "visiteurs: déposer un avis" on public.testimonials for insert to anon
with check (published = false and admin_reply is null and rating is not null);

-- ===== contenu =====
create table if not exists public.site_content (id int primary key check (id = 1), data jsonb not null default '{}');
alter table public.site_content enable row level security;
grant select on public.site_content to anon;
grant all on public.site_content to authenticated;
drop policy if exists "lecture contenu" on public.site_content;
create policy "lecture contenu" on public.site_content for select using (true);
drop policy if exists "admin contenu" on public.site_content;
create policy "admin contenu" on public.site_content for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ===== coordonnées privées (lisibles par l'administrateur seulement) =====
create table if not exists public.site_private (id int primary key check (id = 1), data jsonb not null default '{}');
alter table public.site_private enable row level security;
revoke all on public.site_private from anon;
grant all on public.site_private to authenticated;
drop policy if exists "admin privé" on public.site_private;
create policy "admin privé" on public.site_private for all to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.site_private (id, data) select 1, data->'data'->'owner' from public.site_content where id = 1 and data->'data' ? 'owner' on conflict do nothing;
update public.site_content set data = data #- '{data,owner}';

alter table public.testimonials add column if not exists refused boolean not null default false;

-- ===== statistiques (identifiants anonymes, aucune donnée personnelle) =====
create table if not exists public.events (
  id bigint generated always as identity primary key, created_at timestamptz not null default now(),
  visitor uuid not null, session uuid not null,
  type text not null check (type in ('vue','clic','appel','whatsapp','email','social','site')),
  label text check (char_length(label) <= 100), path text not null check (char_length(path) <= 200),
  source text check (char_length(source) <= 100), device text check (char_length(device) <= 20), browser text check (char_length(browser) <= 30));
create index if not exists events_date_idx on public.events (created_at);
create index if not exists events_visitor_idx on public.events (visitor, session);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant insert (visitor, session, type, label, path, source, device, browser) on public.events to anon, authenticated;
grant select on public.events to authenticated;
drop policy if exists "ajout d'un événement" on public.events;
create policy "ajout d'un événement" on public.events for insert to anon, authenticated with check (true);
drop policy if exists "admin: lire les événements" on public.events;
create policy "admin: lire les événements" on public.events for select to authenticated using (public.is_admin());

-- Totaux d'une période. S'exécute avec les droits de l'appelant : seul l'administrateur voit des données.
create or replace function public.stats(d_from timestamptz, d_to timestamptz) returns jsonb
language sql stable security invoker set search_path = '' as $$
with e as (select * from public.events where created_at >= d_from and created_at < d_to)
select jsonb_build_object(
  'vues', (select count(*) from e where type = 'vue'),
  'visiteurs', (select count(distinct visitor) from e),
  'sessions', (select count(distinct session) from e),
  'recurrents', (select count(*) from (select visitor from public.events where visitor in (select visitor from e) and created_at < d_to group by visitor having count(distinct session) > 1) r),
  'jours', (select coalesce(jsonb_agg(jsonb_build_array(j, n) order by j), '[]') from (select created_at::date j, count(*) n from e where type = 'vue' group by 1) t),
  'pages', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select coalesce(label, path) k, count(*) n from e where type = 'vue' group by 1 order by 2 desc limit 8) t),
  'actions', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select type || ' : ' || coalesce(label, '') k, count(*) n from e where type <> 'vue' group by 1 order by 2 desc limit 12) t),
  'sources', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select coalesce(source, 'Accès direct') k, count(distinct session) n from e group by 1 order by 2 desc limit 8) t),
  'appareils', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select device k, count(distinct visitor) n from e group by 1) t),
  'navigateurs', (select coalesce(jsonb_agg(jsonb_build_array(k, n) order by n desc), '[]') from (select browser k, count(distinct visitor) n from e group by 1) t))
$$;

commit;
