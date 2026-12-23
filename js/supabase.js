// Mettez ici les valeurs de VOTRE projet Supabase (Settings > API). Jamais la clé service_role.
const SUPABASE_URL='https://itaikwntmzvusvylxufe.supabase.co';
const SUPABASE_KEY='sb_publishable_0SN_GGacLylbRtEdeV6qvg_ANmG4QUz';
const db=window.supabase&&SUPABASE_URL.includes('.supabase.co')?window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY):null;
