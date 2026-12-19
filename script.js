const WA="8801641989275";
function toggleMenu(){document.getElementById('drawer').classList.toggle('open');document.getElementById('scrim').classList.toggle('open')}
function closeModal(){document.getElementById('bookingModal')?.classList.remove('open');sessionStorage.setItem('bookingDismissed','1')}
if(document.getElementById('bookingModal')&&!sessionStorage.getItem('bookingDismissed')){setTimeout(()=>document.getElementById('bookingModal').classList.add('open'),900)}
function filterServices(){const q=document.getElementById('serviceSearch').value.toLowerCase();let n=0;
document.querySelectorAll('.service-card').forEach(c=>{const show=c.dataset.title.includes(q);c.style.display=show?'':'none';if(show)n++});
document.getElementById('noResults').hidden=n>0}
function sendWA(lines){window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\n')),'_blank')}
function contactForm(e){e.preventDefault();const f=new FormData(e.target);
sendWA(['Hi RAQEEB, I want to discuss a project.','','Name: '+f.get('name'),'Country: '+f.get('country'),'Phone: '+f.get('phone'),'Email: '+f.get('email'),'','Message:',f.get('message')]);return false}
function applyForm(e){e.preventDefault();const f=new FormData(e.target);
sendWA(['Hi RAQEEB, I want to apply.','','Name: '+f.get('name'),'Email: '+f.get('email'),'Phone: '+f.get('phone'),'Position: '+f.get('position'),'','Message / Portfolio:',f.get('message')]);return false}
function statusForm(e){e.preventDefault();const f=new FormData(e.target);
sendWA(['Hi RAQEEB, please check my application status.','','Email: '+f.get('email'),'Application ID: '+(f.get('appid')||'-')]);return false}
