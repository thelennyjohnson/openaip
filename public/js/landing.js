
(()=>{const head=document.querySelector('header'),src=document.getElementById('signup'),slot=document.getElementById('slotclip'),btn=document.getElementById('navsignup'),login=document.getElementById('login');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let docked=false,w=0,fly=null,raf=0,cur=null,first=true;btn.tabIndex=-1;
const size=()=>{const c=btn.cloneNode(true);c.removeAttribute('id');c.style.cssText='position:absolute;visibility:hidden;display:inline-flex;width:max-content;max-width:none;transform:none;opacity:1;white-space:nowrap';btn.closest('.acts').append(c);w=Math.ceil(c.getBoundingClientRect().width);c.remove();slot.style.setProperty('--w',w+'px')};
const R=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}};
const target=()=>{const l=R(login);return{x:l.x-10-w,y:l.y,w:w,h:l.h}};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function end(dock){if(fly){fly.remove();fly=null}cur=null;if(dock)slot.classList.add('landed');else src.style.visibility=''}
function go(dock,now){
 const start=cur||(dock?R(src):R(btn));cancelAnimationFrame(raf);if(fly){fly.remove();fly=null}
 docked=dock;btn.tabIndex=dock?0:-1;head.classList.toggle('docked',dock);slot.classList.remove('landed');slot.classList.toggle('open',dock);
 if(still||now){src.style.visibility=dock?'hidden':'';if(dock)slot.classList.add('landed');return}
 const sw=src.offsetWidth,sh=src.offsetHeight;src.style.visibility='hidden';
 fly=src.cloneNode(true);fly.removeAttribute('id');fly.classList.add('fly');fly.setAttribute('aria-hidden','true');fly.style.cssText='visibility:visible;width:'+sw+'px;height:'+sh+'px';const cs=getComputedStyle(src);for(const k of ['font','letterSpacing','padding','borderRadius'])fly.style[k]=cs[k];Object.assign(fly.style,{display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',overflow:'hidden'});document.body.append(fly);
 const t0=performance.now(),D=1150,mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t));
 fly.style.transformOrigin='50% 50%';
 const step=t=>{const k=clamp((t-t0)/D),to=dock?target():R(src);
  const p=ease(clamp((k-.14)/.62)),arc=Math.sin(Math.PI*p);
  const cx=mix(start.x+start.w/2,to.x+to.w/2,p),cy=Math.max(start.h*.6,mix(start.y+start.h/2,to.y+to.h/2,p)-(dock?110:90)*arc);
  const ww=mix(start.w,to.w,p),hh=mix(start.h,to.h,p);cur={x:cx-ww/2,y:cy-hh/2,w:ww,h:hh};
  let sx=1,sy=1;
  if(k<.14){const q=Math.sin(Math.PI*k/.14);sx=1+.2*q;sy=1-.28*q}
  else if(k<.76){sx=1-.1*arc;sy=1+.18*arc}
  else{const q=(k-.76)/.24,b=Math.sin(q*Math.PI*3)*(1-q);sx=1+.26*b;sy=1-.34*b}
  fly.style.transform='translate('+(cx-sw/2)+'px,'+(cy-sh/2)+'px) scale('+(ww/sw*sx)+','+(hh/sh*sy)+') rotate('+((dock?-14:14)*Math.sin(2*Math.PI*p))+'deg)';
  fly.style.boxShadow='0 '+(26*arc)+'px '+(34*arc)+'px -10px rgba(8,71,247,'+(.7*arc)+')';
  if(k<1)raf=requestAnimationFrame(step);else{end(dock);if(dock)ring(to)}};
 raf=requestAnimationFrame(step)}
function ring(r){const o=document.createElement('span');o.className='hopring';o.setAttribute('aria-hidden','true');o.style.cssText='left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px;height:'+r.h+'px';document.body.append(o);setTimeout(()=>o.remove(),700)}
function check(){head.classList.toggle('stuck',scrollY>4);const top=src.getBoundingClientRect().top,line=head.offsetHeight+150,past=docked?top<line+40:top<line;if(past!==docked||first){go(past,first);first=false}}
document.fonts.ready.then(()=>{size();check()});addEventListener('scroll',check,{passive:true});addEventListener('resize',()=>{size();if(!fly)check()})})();


(()=>{const f=document.getElementById('check'),i=document.getElementById('u'),m=document.getElementById('checkmsg');
f.addEventListener('submit',e=>{e.preventDefault();if(f.elements.company.value)return;
 const v=i.value.trim().toLowerCase().replace(/^https?:[/][/]/,'').replace(/^www[.]/,'').split(/[/?#]/)[0];
 if(!/^[a-z0-9-]+([.][a-z0-9-]+)+$/.test(v)||v.length>253){m.textContent='Enter a website address, such as example.com.';m.className='err';i.setAttribute('aria-invalid','true');i.focus();return}
 m.className='';m.textContent='Opening your dashboard...';location.href='console.html?scan='+encodeURIComponent(v)});
const el=document.getElementById('rot');if(el&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const L=['Get AI ready in seconds.','Start for free.','Your content, your rules.','Get rewarded for your work.'];let n=0;
 setInterval(()=>{el.classList.add('out');setTimeout(()=>{n=(n+1)%L.length;el.textContent=L[n];el.classList.remove('out')},500)},3400)}})();


(()=>{const root=document.getElementById('who'),tabs=[...root.querySelectorAll('[role=tab]')],panels=[...root.querySelectorAll('.panel')],box=root.querySelector('.panels'),tl=root.querySelector('.tabs');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let at=0,seen=false;root.classList.add('live');tl.hidden=false;
function show(n,focus){at=(n+tabs.length)%tabs.length;root.classList.remove('auto');void root.offsetWidth;
 tabs.forEach((t,i)=>{const on=i===at;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;panels[i].classList.toggle('on',on);panels[i].inert=!on;if(on&&focus)t.focus()});
 if(!still&&seen)root.classList.add('auto')}
tabs.forEach((t,i)=>{t.onclick=()=>show(i);t.onkeydown=e=>{const k={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:tabs.length-1}[e.key];if(k!==undefined){e.preventDefault();show(k,true)}}});
root.addEventListener('animationend',e=>{if(e.animationName==='fill')show(at+1)});
const hold=v=>root.classList.toggle('held',v);const zone=root.querySelector('.wrap');box.addEventListener('pointerenter',()=>hold(true));box.addEventListener('pointerleave',()=>hold(false));
root.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hold(true)});root.addEventListener('focusout',()=>hold(false));
show(0);new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){seen=true;o.disconnect();show(at)}},{threshold:.3}).observe(tl)})();


(()=>{const d=document.getElementById('install');
addEventListener('click',e=>{if(e.target.closest('[data-install]')){e.preventDefault();d.showModal()}else if(e.target===d||e.target.closest('[data-close]'))d.close()})})();


(()=>{const f=document.getElementById('pform');if(!f)return;const out=document.getElementById('pout'),txt=document.getElementById('ptext'),err=document.getElementById('perr'),inp=document.getElementById('pdomain'),cp=document.getElementById('pcopy');
f.addEventListener('submit',async e=>{e.preventDefault();err.textContent='';out.hidden=true;const d=inp.value.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'').replace(/^www\./,'');
if(!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d)){err.textContent='Enter your website name, like yourwebsite.com';return}
try{const r=await fetch('/api/bundle?domain='+encodeURIComponent(d)+'&format=prompt');if(!r.ok)throw 0;txt.value=await r.text();out.hidden=false;txt.scrollTop=0}catch{err.textContent='Could not make the prompt right now. Open the dashboard instead.'}});
cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(txt.value);cp.querySelector('span').textContent='Copied'}catch{txt.select();err.textContent='Select the text and copy it (Ctrl+C or Cmd+C).'}})})();


(()=>{const con=document.getElementById('console');if(con){con.classList.add('armed');new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){con.classList.add('in');o.disconnect()}},{threshold:.2}).observe(con)}
const d=document.getElementById('demo');if(!d)return;const msg=d.dataset.msg,t=d.querySelector('.typed'),lis=[...d.querySelectorAll('.steps6 li')],still=matchMedia('(prefers-reduced-motion: reduce)').matches,sleep=ms=>new Promise(r=>setTimeout(r,ms));
function set(n){d.dataset.cur=n;for(let i=1;i<=7;i++)d.classList.toggle('s'+i,i<=n);lis.forEach((li,i)=>{li.classList.toggle('done',i+1<n);li.classList.toggle('act',i+1===n)})}
async function loop(){for(;;){set(0);t.textContent='';await sleep(500);for(let i=1;i<=msg.length;i++){t.textContent=msg.slice(0,i);await sleep(24)}await sleep(600);
 for(const [n,ms] of [[1,2300],[2,2000],[3,2000],[4,2200],[5,3000],[6,2200],[7,2600]]){set(n);await sleep(ms)}set(8);await sleep(2800)}}
if(still){t.textContent=msg;set(8);d.querySelector('.caret').remove()}else new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();loop()}},{threshold:.3}).observe(d)})();
