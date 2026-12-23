(function(){
var h=document.querySelector('header'),b=document.getElementById('burger'),n=document.getElementById('nav');
addEventListener('scroll',function(){h.classList.toggle('sc',scrollY>8)},{passive:true});
function setNav(o){n.classList.toggle('open',o);document.body.classList.toggle('nav-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Fermer le menu':'Ouvrir le menu');var d=b.querySelector('path');if(d)d.setAttribute('d',o?'M6 6l16 16M22 6L6 22':'M4 8h20M4 14h20M4 20h20')}
if(b&&n){b.addEventListener('click',function(e){e.stopPropagation();setNav(!n.classList.contains('open'))});
n.addEventListener('click',function(e){if(e.target.closest('a'))setNav(false)});
document.addEventListener('click',function(e){if(n.classList.contains('open')&&!n.contains(e.target))setNav(false)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){setNav(false);b.focus()}});
addEventListener('resize',function(){if(innerWidth>980)setNav(false)})}
document.querySelectorAll('.y').forEach(function(e){e.textContent=new Date().getFullYear()});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});document.querySelectorAll('.rv').forEach(function(e){io.observe(e)})}else document.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')});
var lb=document.createElement('div');lb.className='lb';lb.innerHTML='<button aria-label="Fermer">×</button><img alt="">';document.body.appendChild(lb);
document.addEventListener('click',function(e){var x=e.target.closest('[data-full]');if(!x)return;var i=lb.querySelector('img');i.src=x.dataset.full;i.alt=x.dataset.t||'';lb.classList.add('on')});
lb.addEventListener('click',function(){lb.classList.remove('on')});addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on')});
document.addEventListener('play',function(e){document.querySelectorAll('.vids video').forEach(function(o){if(o!==e.target)o.pause()})},true);
var f=document.getElementById('cform');
if(f)f.addEventListener('submit',function(e){e.preventDefault();if(f.website.value)return;
var m="Bonjour L'AS SERVICES BTP,%0A%0ANom : "+encodeURIComponent(f.nom.value)+"%0ATéléphone : "+encodeURIComponent(f.tel.value)+"%0ABesoin : "+encodeURIComponent(f.besoin.value)+"%0A%0A"+encodeURIComponent(f.msg.value);
if(typeof db!=='undefined'&&db)db.from('messages').insert({name:f.nom.value,phone:f.tel.value,besoin:f.besoin.value,message:f.msg.value}).then(function(r){if(r.error)console.error(r.error)});
window.open('https://wa.me/'+(window.LAS_WA||'221782921029')+'?text='+m,'_blank','noopener')});
})();
