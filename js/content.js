(async()=>{
if(!db)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=async t=>(await db.from(t).select('*').eq('active',true).order('sort_order')).data||[];
const gals=document.querySelectorAll('.gal');
if(gals.length===3){
 const d=await get('realisations');
 if(d.length)['rendu','chantier','plan'].forEach((c,i)=>{if(gals[i])gals[i].innerHTML=d.filter(r=>r.category===c&&r.image_url).map(r=>`<button type="button" data-full="${esc(r.image_url)}" data-t="${esc(r.title)}"><img src="${esc(r.image_url)}" alt="${esc(r.title)}" loading="lazy"></button>`).join('')});
}
const vids=document.querySelector('.vids');
if(vids){
 const d=await get('videos');
 if(d.length)vids.innerHTML=d.map(v=>`<video controls preload="none" playsinline poster="${esc(v.poster_url)}" aria-label="${esc(v.title)}" src="${esc(v.video_url)}"></video>`).join('');
}
const sv=document.querySelector('.svc-d');
if(sv){
 const d=await get('services'),box=sv.parentElement;
 if(d.length)box.innerHTML=d.map(s=>`<div class="svc-d rv in"><figure>${s.image_url?`<img src="${esc(s.image_url)}" alt="${esc(s.title)}">`:''}</figure><div><h2>${esc(s.title)}</h2><p>${esc(s.description)}</p><ul class="checks">${(s.points||'').split('\n').filter(Boolean).map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div></div>`).join('');
}
const {data:c}=await db.from('site_settings').select('*').eq('id',1).maybeSingle();
if(!c)return;
window.LAS_WA=c.whatsapp.replace(/\D/g,'');
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(w.nextNode()){const n=w.currentNode;n.nodeValue=n.nodeValue.replace('78 292 10 29',c.phone).replace('Mbour 1, près de l’école Club 2/3 Adoa',c.address)}
document.querySelectorAll('a[href^="tel:"]').forEach(a=>a.href='tel:'+c.phone.replace(/[^\d+]/g,''));
document.querySelectorAll('a[href*="wa.me/"]').forEach(a=>a.href='https://wa.me/'+window.LAS_WA);
})();
