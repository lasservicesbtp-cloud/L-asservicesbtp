# Activer la base de données et l’admin
1. Créez un NOUVEAU projet sur supabase.com (ne réutilisez pas celui de TAHA).
2. SQL Editor : collez tout `supabase/schema.sql` et cliquez Run (une seule fois).
3. Authentication > Users > Add user : votre e-mail et un mot de passe.
4. SQL Editor : `insert into admins select id from auth.users where email='lasservicesbtp@gmail.com';`
5. Dans `js/supabase.js`, mettez l’URL du projet et la clé publique (publishable/anon).
6. Mettez le site en ligne, puis ouvrez `votresite/admin.html`.
