const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=t=>{$('msg').textContent=t};
// [colonne, libellé, type]
const order=['sort_order','Ordre d’affichage','number'],active=['active','Afficher sur le site','checkbox'];
const T={
 home:['▦ Tableau de bord',[]],
 realisations:['▧ Photos',[['title','Titre'],['category','Catégorie',['rendu','chantier','plan']],['image_url','Photo','image/jpeg,image/png,image/webp'],order,active]],
 videos:['▶ Vidéos',[['title','Titre'],['video_url','Vidéo (MP4/WebM, 50 Mo max)','video/mp4,video/webm'],['poster_url','Image d’aperçu','image/jpeg,image/png,image/webp'],order,active]],
 services:['⌂ Services',[['title','Titre'],['description','Description','area'],['points','Points (un par ligne)','area'],['image_url','Photo','image/jpeg,image/png,image/webp'],order,active]],
 messages:['✉ Messages',[]],
 site_settings:['⚙ Coordonnées',[['phone','Téléphone'],['whatsapp','WhatsApp (221…)'],['address','Adresse']]],
 account:['🔒 Mon compte',[]]
};
let tab='home',rows=[],current=null,query='',filter='';
const isFile=t=>typeof t==='string'&&t.includes('/');
const date=d=>new Date(d).toLocaleString('fr-FR');
const get=t=>db.from(t).select('*').order(t==='messages'?'created_at':t==='site_settings'?'id':'sort_order',{ascending:t!=='messages'});
const wa=p=>{const n=p.replace(/\D/g,'').replace(/^00/,'');return n.length===9?'221'+n:n};
const message=(m,i)=>`<article class="item msg"><div><b>${esc(m.name)}</b> <span class="tag">${esc(m.besoin)}</span><small>${date(m.created_at)}</small><p>${esc(m.message)}</p></div><div><a class="btn green" target="_blank" rel="noopener" href="https://wa.me/${wa(m.phone)}">WhatsApp</a><a class="btn" href="tel:${esc(m.phone)}">${esc(m.phone)}</a>${i===null?'':`<button class="red" data-del="${i}">Supprimer</button>`}</div></article>`;
async function load(){
 say('');query=filter='';$('tools').innerHTML=$('list').innerHTML='';$('edit').hidden=true;
 [...$('tabs').children].forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 $('title').textContent=T[tab][0].slice(2).trim();
 const t=tab;
 if(t==='home')return home();
 if(t==='account'){$('list').innerHTML='<form id="pass" class="card"><h2>Changer le mot de passe</h2><label>Nouveau mot de passe<input name="a" type="password" minlength="10" required autocomplete="new-password"></label><label>Confirmer<input name="b" type="password" required autocomplete="new-password"></label><button>Modifier</button></form>';return}
 const {data,error}=await get(t);
 if(t!==tab)return;
 if(error)return say('Erreur : '+error.message);
 rows=data;
 if(t==='site_settings')return form(rows[0]);
 $('tools').innerHTML='<input id="search" type="search" placeholder="Rechercher…">'+(t==='messages'?'<button data-csv>⬇ Exporter (Excel)</button>':'<button data-add>+ Ajouter</button>')+(t==='realisations'?'<select id="cat"><option value="">Toutes les catégories</option><option>rendu</option><option>chantier</option><option>plan</option></select><label class="btn ghost">⇪ Plusieurs photos<input id="multi" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label>':'');
 draw();
}
function draw(){
 const found=rows.map((r,i)=>[r,i]).filter(([r])=>(!filter||r.category===filter)&&Object.values(r).join(' ').toLowerCase().includes(query));
 $('list').className=tab==='messages'?'':'grid';
 $('list').innerHTML=found.map(([r,i])=>{
  if(tab==='messages')return message(r,i);
  const img=r.image_url||r.poster_url;
  return `<article class="item ${r.active?'':'off'}">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:'<div class="noimg">▶</div>'}<b>${esc(r.title)}</b><span class="tag">${esc(r.category||(r.active?'visible':'masqué'))}</span><div><button data-edit="${i}">Modifier</button><button class="dark" data-toggle="${i}">${r.active?'Masquer':'Afficher'}</button><button class="red" data-del="${i}">Supprimer</button></div></article>`}).join('')||'<p>Aucun élément.</p>';
}
async function home(){
 const keys=['realisations','videos','services','messages'];
 const res=await Promise.all(keys.map(get));
 if(tab!=='home')return;
 const bad=res.find(r=>r.error);if(bad)return say('Erreur : '+bad.error.message);
 const msgs=res[3].data,week=msgs.filter(m=>Date.now()-new Date(m.created_at)<6048e5).length;
 $('list').className='';
 $('list').innerHTML='<div class="stats">'+keys.map((k,i)=>`<button data-go="${k}"><span>${T[k][0]}</span><b>${res[i].data.length}</b></button>`).join('')+`</div><h2>Derniers messages <span class="tag">${week} cette semaine</span></h2>`+(msgs.slice(0,3).map(m=>message(m,null)).join('')||'<p>Aucun message pour le moment.</p>');
}
async function upload(file){
 const path=Date.now()+'-'+file.name.replace(/[^\w.-]/g,'_');
 const up=await db.storage.from('media').upload(path,file);if(up.error)throw up.error;
 return db.storage.from('media').getPublicUrl(path).data.publicUrl;
}
function form(row){
 current=row;const f=$('edit');
 f.innerHTML=`<h2>${row?'Modifier':'Ajouter'}</h2>`+T[tab][1].map(([k,l,t])=>{const v=row?row[k]:k==='sort_order'?0:k==='active';
  const input=Array.isArray(t)?`<select name="${k}">${t.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`
  :t==='area'?`<textarea name="${k}" rows="4" ${k==='description'?'required':''}>${esc(v||'')}</textarea>`
  :isFile(t)?`<input name="${k}" type="file" accept="${t}">${t[0]==='i'?`<img class="preview" src="${esc(v||'')}" alt="" ${v?'':'hidden'}>`:''}`
  :t==='checkbox'?`<input name="${k}" type="checkbox" ${v?'checked':''}>`
  :`<input name="${k}" type="${t||'text'}" value="${esc(v??'')}" required>`;
  return `<label>${l}${input}</label>`}).join('')+'<div><button>Enregistrer</button><button type="button" class="ghost" data-close>Annuler</button></div>';
 f.hidden=false;f.scrollIntoView({behavior:'smooth'});
}
$('edit').onsubmit=async e=>{
 e.preventDefault();const f=e.target,btn=f.querySelector('button'),p={};btn.disabled=true;say('Enregistrement…');
 try{
  for(const [k,,t] of T[tab][1]){
   const el=f.elements[k];
   if(isFile(t)){const file=el.files[0];if(!file)continue;
    p[k]=await upload(file);
   }else p[k]=t==='checkbox'?el.checked:t==='number'?Number(el.value):el.value;
  }
  if(!current&&((tab==='realisations'&&!p.image_url)||(tab==='videos'&&!p.video_url)))throw new Error('Choisissez un fichier.');
  const r=current?await db.from(tab).update(p).eq('id',current.id):await db.from(tab).insert(p);
  if(r.error)throw r.error;
  await load();say('Enregistré.');
 }catch(err){say('Erreur : '+err.message)}
 btn.disabled=false;
};
document.addEventListener('click',async e=>{
 const d=e.target.dataset;
 if('add' in d)form(null);
 if('close' in d)$('edit').hidden=true;
 if(d.edit)form(rows[d.edit]);
 if(d.go){tab=d.go;load()}
 if(d.toggle){const r=rows[d.toggle];const {error}=await db.from(tab).update({active:!r.active}).eq('id',r.id);if(error)return say('Erreur : '+error.message);r.active=!r.active;draw()}
 if(d.del&&confirm('Supprimer définitivement ?')){const {error}=await db.from(tab).delete().eq('id',rows[d.del].id);if(error)return say('Erreur : '+error.message);await load();say('Supprimé.')}
 if('csv' in d){
  const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const csv=[['Date','Nom','Téléphone','Besoin','Message'],...rows.map(m=>[date(m.created_at),m.name,m.phone,m.besoin,m.message])].map(l=>l.map(cell).join(';')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='messages-las.csv';a.click();
 }
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='search'){query=t.value.toLowerCase();draw()}
 if(t.id==='cat'){filter=t.value;draw()}
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='multi'){
  const category=filter||'chantier';let n=0;
  try{for(const file of t.files){say(`Envoi ${n+1}/${t.files.length}…`);const image_url=await upload(file);const r=await db.from('realisations').insert({title:file.name.replace(/\.\w+$/,''),category,image_url});if(r.error)throw r.error;n++}
   await load();say(`${n} photo(s) ajoutée(s) dans « ${category} ».`)}
  catch(err){say(`${n} photo(s) envoyée(s). Erreur : ${err.message}`)}
 }else{const img=t.parentElement.querySelector('.preview');if(img&&t.files?.[0]){img.src=URL.createObjectURL(t.files[0]);img.hidden=false}}
});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='pass')return;e.preventDefault();const f=e.target;
 if(f.a.value!==f.b.value)return say('Les deux mots de passe sont différents.');
 const {error}=await db.auth.updateUser({password:f.a.value});
 if(error)return say('Erreur : '+error.message);f.reset();say('Mot de passe modifié.');
});
async function start(){
 if(!db)return say('Configurez d’abord Supabase dans js/supabase.js.');
 const {data:{session}}=await db.auth.getSession();
 $('login').hidden=!!session;$('app').hidden=true;
 if(!session)return;
 const {data}=await db.from('admins').select('user_id').eq('user_id',session.user.id).maybeSingle();
 if(!data){await db.auth.signOut();$('login').hidden=false;return say('Ce compte n’est pas administrateur.')}
 $('app').hidden=false;
 $('tabs').innerHTML=Object.entries(T).map(([k,v])=>`<button data-t="${k}">${v[0]}</button>`).join('')+'<button data-out>Déconnexion</button>';
 load();
}
$('tabs').onclick=async e=>{const d=e.target.dataset;if(d.t){tab=d.t;load()}if('out' in d){await db.auth.signOut();location.reload()}};
$('login').onsubmit=async e=>{e.preventDefault();const f=e.target;const {error}=await db.auth.signInWithPassword({email:f.email.value,password:f.password.value});if(error)return say('E-mail ou mot de passe incorrect.');say('');start()};
start();
