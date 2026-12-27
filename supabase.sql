create table if not exists public.services (
  id text primary key,
  name text not null,
  price numeric not null,
  category text not null,
  image text not null default '',
  description text not null default ''
);

grant usage on schema public to anon, authenticated;
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;

alter table public.services enable row level security;

drop policy if exists "Lecture publique des services" on public.services;
create policy "Lecture publique des services"
  on public.services for select
  to anon, authenticated
  using (true);

drop policy if exists "Ajout reserve aux administrateurs connectes" on public.services;
create policy "Ajout reserve aux administrateurs connectes"
  on public.services for insert
  to authenticated
  with check (true);

drop policy if exists "Modification reservee aux administrateurs connectes" on public.services;
create policy "Modification reservee aux administrateurs connectes"
  on public.services for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Suppression reservee aux administrateurs connectes" on public.services;
create policy "Suppression reservee aux administrateurs connectes"
  on public.services for delete
  to authenticated
  using (true);

insert into public.services (id, name, price, category, image, description)
values
  ('s1', 'Site vitrine essentiel', 490, 'Sites web', '', 'Un site responsive de 1 à 3 pages pour présenter votre activité et faciliter la prise de contact.'),
  ('s2', 'Site vitrine sur mesure', 890, 'Sites web', '', 'Un site personnalisé jusqu''à 6 pages, conçu autour de votre identité et de vos objectifs.'),
  ('s3', 'Boutique en ligne', 1290, 'Sites web', '', 'Une boutique en ligne pensée pour présenter vos produits et démarrer votre activité e-commerce.'),
  ('s4', 'Identité visuelle', 190, 'Identité visuelle', '', 'Une base visuelle cohérente pour donner un style reconnaissable à votre marque.'),
  ('s5', 'Accompagnement web', 120, 'Accompagnement', '', 'Une session de conseil pour clarifier vos besoins et définir les prochaines étapes de votre présence en ligne.')
on conflict (id) do nothing;
