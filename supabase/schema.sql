-- L'AS SERVICES BTP : à exécuter une fois dans Supabase > SQL Editor
create table if not exists admins(user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists services(id uuid primary key default gen_random_uuid(), title text not null, description text not null, points text, image_url text, sort_order int not null default 0, active boolean not null default true);
create table if not exists realisations(id uuid primary key default gen_random_uuid(), title text not null, category text not null default 'chantier', image_url text, sort_order int not null default 0, active boolean not null default true);
create table if not exists videos(id uuid primary key default gen_random_uuid(), title text not null, video_url text, poster_url text, sort_order int not null default 0, active boolean not null default true);
create table if not exists messages(id uuid primary key default gen_random_uuid(), name text not null check(char_length(name)<=120), phone text not null check(char_length(phone)<=30), besoin text check(char_length(besoin)<=80), message text not null check(char_length(message)<=5000), created_at timestamptz not null default now());
create table if not exists site_settings(id int primary key check(id=1), phone text not null, whatsapp text not null, address text not null);
insert into site_settings values(1,'78 292 10 29','221782921029','Mbour 1, près de l’école Club 2/3 Adoa') on conflict do nothing;

create or replace function is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;

alter table admins enable row level security;
alter table messages enable row level security;
alter table site_settings enable row level security;
create policy "own row" on admins for select to authenticated using(user_id=auth.uid());
create policy "send" on messages for insert to anon,authenticated with check(true);
create policy "admin read" on messages for select to authenticated using(is_admin());
create policy "admin delete" on messages for delete to authenticated using(is_admin());
create policy "read" on site_settings for select using(true);
create policy "admin write" on site_settings for all to authenticated using(is_admin()) with check(is_admin());
do $$ declare t text; begin foreach t in array array['services','realisations','videos'] loop
 execute format('alter table %I enable row level security',t);
 execute format('create policy "read" on %I for select using(active or is_admin())',t);
 execute format('create policy "admin write" on %I for all to authenticated using(is_admin()) with check(is_admin())',t);
end loop; end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',true,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']) on conflict do nothing;
create policy "media admin" on storage.objects for all to authenticated using(bucket_id='media' and public.is_admin()) with check(bucket_id='media' and public.is_admin());

-- Contenu actuel du site (modifiable ensuite dans l’admin)
insert into realisations(title,category,image_url,sort_order) values('Villa à étage, vue de nuit','rendu','img/rendu-villa-soir.jpg',1);
insert into realisations(title,category,image_url,sort_order) values('Immeuble R+2 dans son quartier','rendu','img/rendu-quartier.jpg',2);
insert into realisations(title,category,image_url,sort_order) values('Plan 2D, plan 3D et rendu extérieur','rendu','img/flyer.jpg',3);
insert into realisations(title,category,image_url,sort_order) values('Fondations','chantier','img/chantier-fondations.jpg',1);
insert into realisations(title,category,image_url,sort_order) values('Tranchées et semelles','chantier','img/chantier-semelles.jpg',2);
insert into realisations(title,category,image_url,sort_order) values('Maçonnerie','chantier','img/chantier-maconnerie.jpg',3);
insert into realisations(title,category,image_url,sort_order) values('Contrôle des plans sur site','chantier','img/chantier-plans.jpg',4);
insert into realisations(title,category,image_url,sort_order) values('Installation électrique','chantier','img/chantier-electricite.jpg',5);
insert into realisations(title,category,image_url,sort_order) values('Coffret et compteur','chantier','img/chantier-compteur.jpg',6);
insert into realisations(title,category,image_url,sort_order) values('Préparation du terrain','chantier','img/chantier-gravats.jpg',7);
insert into realisations(title,category,image_url,sort_order) values('Menuiserie métallique','chantier','img/chantier-porte.jpg',8);
insert into realisations(title,category,image_url,sort_order) values('Projet KHA : rez-de-chaussée','plan','plans/kha-rdc-1.jpg',1);
insert into realisations(title,category,image_url,sort_order) values('Projet KHA : étage','plan','plans/kha-etage-1-1.jpg',2);
insert into realisations(title,category,image_url,sort_order) values('Projet KHA : étage 2','plan','plans/kha-etage-2-1.jpg',3);
insert into realisations(title,category,image_url,sort_order) values('Plan PJ1 : rez-de-chaussée','plan','plans/plan-pj1-rdc-1.jpg',4);
insert into realisations(title,category,image_url,sort_order) values('Plan PJ1 : étage','plan','plans/plan-pj1-etage-1.jpg',5);
insert into realisations(title,category,image_url,sort_order) values('Plan PJ2','plan','plans/plan-pj2-1.jpg',6);
insert into realisations(title,category,image_url,sort_order) values('Plan EXO 3','plan','plans/plan-exo3-1.jpg',7);
insert into videos(title,video_url,poster_url,sort_order) values('Vidéo de chantier 1','video/chantier-1.mp4','video/chantier-1.jpg',1);
insert into videos(title,video_url,poster_url,sort_order) values('Vidéo de chantier 2','video/chantier-2.mp4','video/chantier-2.jpg',2);
insert into videos(title,video_url,poster_url,sort_order) values('Vidéo de chantier 3','video/chantier-3.mp4','video/chantier-3.jpg',3);
insert into videos(title,video_url,poster_url,sort_order) values('Vidéo de chantier 4','video/chantier-4.mp4','video/chantier-4.jpg',4);
insert into videos(title,video_url,poster_url,sort_order) values('Vidéo de chantier 5','video/chantier-5.mp4','video/chantier-5.jpg',5);
insert into videos(title,video_url,poster_url,sort_order) values('Vidéo de chantier 6','video/chantier-6.mp4','video/chantier-6.jpg',6);
insert into services(title,description,points,image_url,sort_order) values('Conception architecturale','Plans 2D et rendus 3D de votre maison, villa ou immeuble : vous voyez votre projet avant la première brique.','Plans 2D cotés (distribution, surfaces, dimensions)
Rendus 3D réalistes pour valider vos choix
Plans adaptés à votre terrain et à votre budget','img/rendu-villa-soir.jpg',1);
insert into services(title,description,points,image_url,sort_order) values('Construction tous corps d’état','Fondations, maçonnerie, électricité, plomberie, finitions : une seule équipe pour tout le gros œuvre et le second œuvre.','Terrassement, fondations et élévation
Maçonnerie, électricité, plomberie
Finitions : carrelage, peinture, menuiserie','img/chantier-maconnerie.jpg',2);
insert into services(title,description,points,image_url,sort_order) values('Rénovation et aménagement','Reprise, extension, remise aux normes et réaménagement de vos espaces, avec un résultat soigné.','Rénovation de maisons et d’immeubles
Extension et surélévation
Réaménagement intérieur et extérieur','img/chantier-porte.jpg',3);
insert into services(title,description,points,image_url,sort_order) values('Suivi de chantier et conseil','Visites régulières, contrôle de la qualité et des quantités, conseils pour respecter plans, délais et budget.','Visites de chantier régulières
Contrôle de la qualité et des quantités
Conseils et rapports par photos et vidéos','img/chantier-plans.jpg',4);
