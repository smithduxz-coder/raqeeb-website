let WA = "8801641989275";
let SITE_NAME = "RAQEEB";
function toggleMenu(){document.getElementById('drawer').classList.toggle('open');document.getElementById('scrim').classList.toggle('open')}
function closeModal(){var m=document.getElementById('bookingModal');if(m)m.classList.remove('open');sessionStorage.setItem('bookingDismissed','1')}
if(document.getElementById('bookingModal')&&!sessionStorage.getItem('bookingDismissed')){setTimeout(function(){document.getElementById('bookingModal').classList.add('open')},900)}
function filterServices(){var input=document.getElementById('serviceSearch');if(!input)return;var q=input.value.toLowerCase();var n=0;
document.querySelectorAll('.service-card').forEach(function(c){var show=(c.dataset.title||'').toLowerCase().includes(q);c.style.display=show?'':'none';if(show)n++});
var nr=document.getElementById('noResults');if(nr)nr.hidden=n>0}
var SITE_EMAIL = "rakibul-2015113241@sculp.du.ac.bd";
function formStatus(form,msg,kind){
  var el=form.querySelector('.form-status');
  if(!el){el=document.createElement('p');el.className='form-status';el.setAttribute('role','status');form.appendChild(el)}
  el.textContent=msg;el.className='form-status '+(kind||'');return el}
function submitMessage(form,payload,successText){
  var btn=form.querySelector('button[type="submit"]');
  var label=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent='Sending...'}
  formStatus(form,'','');
  fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){
    if(!r.ok)throw new Error(j.error||('Sending failed ('+r.status+')'));return j})})
  .then(function(){form.reset();var c=document.getElementById('count');if(c)c.textContent='0/2000';
    formStatus(form,successText,'success')})
  .catch(function(err){formStatus(form,'Sorry, sending failed. '+(err.message||'')+' Please email me at '+SITE_EMAIL+'.','error')})
  .finally(function(){if(btn){btn.disabled=false;btn.textContent=label}});
  return false}
function contactForm(e){e.preventDefault();var f=new FormData(e.target);
return submitMessage(e.target,{type:'contact',name:f.get('name'),country:f.get('country'),phone:f.get('phone'),
  email:f.get('email'),message:f.get('message'),website:f.get('website')},
  'Message sent. Thank you — I will reply soon.')}
function applyForm(e){e.preventDefault();var f=new FormData(e.target);
return submitMessage(e.target,{type:'application',name:f.get('name'),email:f.get('email'),phone:f.get('phone'),
  position:f.get('position'),message:f.get('message'),website:f.get('website')},
  'Application sent. Thank you — I will reply soon.')}
function statusForm(e){e.preventDefault();var f=new FormData(e.target);var appid=f.get('appid')||'';
return submitMessage(e.target,{type:'status',email:f.get('email'),appid:appid,
  message:appid?('Application ID: '+appid):'Please check my application status.',website:f.get('website')},
  'Request sent. Thank you — I will reply soon.')}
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
  if(site.email)SITE_EMAIL=site.email;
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
  .then(function(c){applyContent(c)})
  .catch(function(){fetch('/content.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(c){applyContent(c)}).catch(function(){})});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadContent);else loadContent();

/* ===== parallax / motion / interactivity layer ===== */
(function(){
  "use strict";
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('js-anim');

  /* --- injected chrome: progress bar, back-to-top, hero glow, marquee --- */
  var progress = document.createElement('div');
  progress.className = 'scroll-progress'; progress.setAttribute('aria-hidden','true');
  progress.innerHTML = '<i></i>';
  document.body.appendChild(progress);
  var progressBar = progress.firstChild;

  var toTop = document.createElement('button');
  toTop.className = 'back-to-top'; toTop.type = 'button';
  toTop.setAttribute('aria-label','Back to top'); toTop.textContent = '↑';
  toTop.addEventListener('click', function(){ window.scrollTo({top:0, behavior: reduced ? 'auto' : 'smooth'}); });
  document.body.appendChild(toTop);

  var hero = document.querySelector('.hero');
  var heroImg = hero ? hero.querySelector('img') : null;
  var heroOverlay = hero ? hero.querySelector('.hero-overlay') : null;
  if (heroImg) heroImg.setAttribute('data-parallax','0.25');
  if (heroOverlay) heroOverlay.setAttribute('data-parallax','-0.06');
  if (hero && finePointer && !reduced) {
    var glow = document.createElement('div');
    glow.className = 'hero-glow'; glow.setAttribute('aria-hidden','true');
    hero.appendChild(glow);
    hero.addEventListener('pointermove', function(e){
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    }, {passive:true});
  }
  document.querySelectorAll('.banner').forEach(function(b){ b.setAttribute('data-parallax','0.08'); });

  var marqueeTrack = null;
  function buildMarquee(titles){
    if (!hero || !titles || !titles.length) return;
    var existing = document.querySelector('.marquee');
    if (existing) existing.remove();
    var wrap = document.createElement('div');
    wrap.className = 'marquee'; wrap.setAttribute('aria-hidden','true');
    marqueeTrack = document.createElement('div');
    marqueeTrack.className = 'marquee-track';
    var seq = titles.concat(titles); /* duplicated for seamless -50% loop */
    marqueeTrack.innerHTML = seq.map(function(t){
      var s = document.createElement('span'); s.textContent = t; return s.outerHTML;
    }).join('');
    wrap.appendChild(marqueeTrack);
    hero.parentNode.insertBefore(wrap, hero.nextSibling);
  }
  buildMarquee(['Video Production','Ad Creative','Ads Setup','Campaign Management','Business Solutions','Social Content']);

  /* --- scroll reveal --- */
  var revealIO = null;
  if ('IntersectionObserver' in window && !reduced) {
    revealIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});
  }
  function initReveal(root){
    var scope = root || document;
    var els = scope.querySelectorAll(
      '.card, .section-head, .section > h2, .section > .lead, .banner h1, .banner p, ' +
      '.cta h2, .cta p, .notice, .chips div, .search');
    els.forEach(function(el){
      if (el.dataset.revealBound) return;
      el.dataset.revealBound = '1';
      el.classList.add('reveal');
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--reveal-delay', Math.min(sibs, 5) * 80 + 'ms');
      if (revealIO) revealIO.observe(el); else el.classList.add('in');
    });
    initTilt(scope);
  }

  /* --- card tilt (desktop, subtle) --- */
  function initTilt(root){
    if (!finePointer || reduced) return;
    (root || document).querySelectorAll('.card:not(form):not(details)').forEach(function(card){
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('tilting');
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' +
          (x * 5).toFixed(2) + 'deg) translateY(-6px)';
      }, {passive:true});
      card.addEventListener('pointerleave', function(){
        card.classList.remove('tilting'); card.style.transform = '';
      });
    });
  }

  /* --- magnetic primary CTAs (desktop, subtle) --- */
  if (finePointer && !reduced) {
    document.querySelectorAll('.hero-cta .btn, .cta .btn').forEach(function(btn){
      btn.classList.add('magnetic');
      btn.addEventListener('pointermove', function(e){
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + (x * 0.18).toFixed(1) + 'px,' + (y * 0.28 - 3).toFixed(1) + 'px)';
      }, {passive:true});
      btn.addEventListener('pointerleave', function(){ btn.style.transform = ''; });
    });
  }

  /* --- parallax + header + progress (rAF-throttled, passive) --- */
  var header = document.querySelector('.site-header');
  var ticking = false;
  function onScrollFrame(){
    ticking = false;
    var y = window.scrollY || 0;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    progressBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
    if (reduced) return;
    var mobile = window.innerWidth < 700;
    if (hero && y < hero.offsetHeight + 200) {
      var f = mobile ? 0.12 : 0.25;
      hero.style.setProperty('--hero-y', (y * f).toFixed(1) + 'px');
      hero.style.setProperty('--hero-content-y', (y * -0.06).toFixed(1) + 'px');
      hero.style.setProperty('--hero-opacity', Math.max(1 - y / (hero.offsetHeight * 1.15), 0).toFixed(3));
    }
    if (!mobile) {
      document.querySelectorAll('.banner').forEach(function(b){
        var r = b.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var off = (r.top + r.height / 2 - window.innerHeight / 2) * -0.08;
        b.style.setProperty('--banner-y', off.toFixed(1) + 'px');
      });
      document.querySelectorAll('.card img').forEach(function(img){
        if (!img.dataset.parallax) img.setAttribute('data-parallax','0.05');
        var r = img.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; /* -0.5..0.5 */
        img.style.setProperty('--img-y', (p * -18).toFixed(1) + 'px');
      });
    }
  }
  function requestFrame(){
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScrollFrame); }
  }
  window.addEventListener('scroll', requestFrame, {passive:true});
  window.addEventListener('resize', requestFrame, {passive:true});

  /* --- hook dynamic re-render: reveal/tilt/marquee after applyContent --- */
  if (typeof applyContent === 'function') {
    var originalApply = applyContent;
    applyContent = function(c){
      originalApply(c);
      if (c && Array.isArray(c.services) && c.services.length) {
        buildMarquee(c.services.map(function(s){ return s.title; }).filter(Boolean));
      }
      initReveal(document);
      requestFrame();
    };
  }

  window.initReveal = initReveal;
  initReveal(document);
  requestFrame();
})();
