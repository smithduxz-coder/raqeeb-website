let WA = "8801641989275";
let SITE_NAME = "RAQEEB";
function toggleMenu(){document.getElementById('drawer').classList.toggle('open');document.getElementById('scrim').classList.toggle('open')}
function closeModal(){var m=document.getElementById('bookingModal');if(m)m.classList.remove('open');sessionStorage.setItem('bookingDismissed','1')}
if(document.getElementById('bookingModal')&&!sessionStorage.getItem('bookingDismissed')){setTimeout(function(){document.getElementById('bookingModal').classList.add('open')},900)}
function filterServices(){var input=document.getElementById('serviceSearch');if(!input)return;var q=input.value.toLowerCase();var n=0;
document.querySelectorAll('.service-card').forEach(function(c){var show=(c.dataset.title||'').toLowerCase().includes(q);c.style.display=show?'':'none';if(show)n++});
var nr=document.getElementById('noResults');if(nr)nr.hidden=n>0}
function sendWA(lines){window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\n')),'_blank')}
function contactForm(e){e.preventDefault();var f=new FormData(e.target);
sendWA(['Hi '+SITE_NAME+', I want to discuss a project.','','Name: '+f.get('name'),'Country: '+f.get('country'),'Phone: '+f.get('phone'),'Email: '+f.get('email'),'','Message:',f.get('message')]);return false}
function applyForm(e){e.preventDefault();var f=new FormData(e.target);
sendWA(['Hi '+SITE_NAME+', I want to apply.','','Name: '+f.get('name'),'Email: '+f.get('email'),'Phone: '+f.get('phone'),'Position: '+f.get('position'),'','Message / Portfolio:',f.get('message')]);return false}
function statusForm(e){e.preventDefault();var f=new FormData(e.target);
sendWA(['Hi '+SITE_NAME+', please check my application status.','','Email: '+f.get('email'),'Application ID: '+(f.get('appid')||'-')]);return false}
/* ---- dynamic content ---- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function getPath(obj,path){return path.split('.').reduce(function(o,k){return o==null?undefined:o[k]},obj)}
function postCard(p){var meta=[p.category,p.date].filter(Boolean).join(' · ');
return '<article class="card">'+(p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.title)+'" loading="lazy">':'')+
'<div class="card-body"><p class="date">▦ '+esc(meta)+'</p><h3>'+esc(p.title)+'</h3><p>'+esc(p.text)+'</p><a class="more" href="work.html">Read more →</a></div></article>'}
function serviceCard(s,href){return '<article class="card pad service-card" data-title="'+esc(((s.title||'')+' '+(s.text||'')).toLowerCase())+'"><div class="icon">'+esc(s.icon)+'</div><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p><a class="more" href="'+href+'">Learn more →</a></article>'}
function applyContent(c){
  if(!c||typeof c!=='object')return;
  var site=c.site||{};
  if(site.whatsapp)WA=String(site.whatsapp).replace(/[^0-9]/g,'');
  if(site.name){SITE_NAME=site.name;document.querySelectorAll('.logo').forEach(function(el){el.textContent=site.name.charAt(0).toUpperCase()})}
  document.querySelectorAll('[data-bind]').forEach(function(el){var v=getPath(c,el.getAttribute('data-bind'));if(v!=null&&v!=='')el.textContent=v});
  document.querySelectorAll('[data-link]').forEach(function(a){var kind=a.getAttribute('data-link');
    if(kind==='tel'&&site.phoneIntl)a.href='tel:'+site.phoneIntl;
    if(kind==='mailto'&&site.email)a.href='mailto:'+site.email;
    if(kind==='map'&&site.location)a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(site.location);
    if(kind==='whatsapp'){var q='';try{q=new URL(a.href).search}catch(e){}a.href='https://wa.me/'+WA+q}});
  var el;
  if((el=document.getElementById('homePosts'))&&Array.isArray(c.posts))el.innerHTML=c.posts.slice(0,2).map(postCard).join('');
  if((el=document.getElementById('workPosts'))&&Array.isArray(c.posts))el.innerHTML=c.posts.map(postCard).join('');
  if((el=document.getElementById('homeServices'))&&Array.isArray(c.services))el.innerHTML=c.services.map(function(s){return serviceCard(s,'services.html')}).join('');
  if((el=document.getElementById('serviceGrid'))&&Array.isArray(c.services)){el.innerHTML=c.services.map(function(s){return serviceCard(s,'contact.html')}).join('');filterServices()}
  if((el=document.getElementById('aboutSections'))&&c.about&&Array.isArray(c.about.sections))
    el.innerHTML=c.about.sections.map(function(s){return '<article class="card pad"><div class="icon">'+esc(s.icon)+'</div><h2>'+esc(s.title)+'</h2><p>'+esc(s.text)+'</p></article>'}).join('');
  if((el=document.getElementById('careersJobs'))&&c.careers&&Array.isArray(c.careers.jobs))
    el.innerHTML=c.careers.jobs.map(function(j){return '<details class="card pad"><summary><strong>'+esc(j.title)+'</strong><span>Show details</span></summary><p>'+esc(j.text)+'</p></details>'}).join('');
  if((el=document.getElementById('positionSelect'))&&c.careers&&Array.isArray(c.careers.jobs))
    el.innerHTML=c.careers.jobs.map(function(j){return '<option>'+esc(j.title)+'</option>'}).join('')+'<option>Other</option>';
}
function loadContent(){
  fetch('/api/content',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(applyContent)
  .catch(function(){fetch('/content.json',{cache:'no-store'}).then(function(r){return r.json()}).then(applyContent).catch(function(){})});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadContent);else loadContent();
