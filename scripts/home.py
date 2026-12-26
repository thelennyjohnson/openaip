# Generates public/index.html and public/css/site.css
from pathlib import Path
css = """@font-face{font-family:Inter;src:url(../assets/fonts/inter-latin-wght-normal.woff2) format('woff2');font-weight:100 900;font-display:swap}
:root{color-scheme:light;--ocean:#123B50;--navy:#123B50;--sea:#318BA5;--soft:#DCEFF4;--pale:#F3F9FB;--ink:#172B36;--muted:#637783;--line:#E5EDF0}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
body{font:17px/1.65 Inter,system-ui,sans-serif;color:var(--ink);background:#fff;-webkit-font-smoothing:antialiased}
a{color:var(--ocean)}:focus-visible{outline:3px solid var(--sea);outline-offset:3px}
.wrap{max-width:1140px;margin:auto;padding:0 24px}
h1,h2,h3{color:var(--navy);line-height:1.12;letter-spacing:-.025em;font-weight:600;text-wrap:balance}
h1{font-size:clamp(2.6rem,5.6vw,4.4rem)}h2{font-size:clamp(2rem,3.6vw,2.9rem)}h3{font-size:1.35rem}
.lead{font-size:1.18rem;color:var(--muted);max-width:36em}
nav{display:flex;align-items:center;gap:28px;height:68px;font-size:.93rem}
nav a{text-decoration:none;color:var(--ink)}nav .logo{font-weight:700;color:var(--navy);font-size:1.1rem;margin-right:auto}
.btn{display:inline-block;padding:13px 22px;border-radius:8px;border:1px solid var(--ocean);background:var(--ocean);color:#fff!important;text-decoration:none;font-weight:500;transition:background .15s}
.btn:hover{background:#0B2739}.btn.alt{background:#fff;color:var(--ocean)!important;border-color:var(--line)}.btn.alt:hover{background:var(--pale)}
nav .btn{padding:8px 16px}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
section{padding:112px 0}section+section{border-top:1px solid var(--line)}
.head{margin-bottom:56px}.head .lead{margin-top:18px}
.hero{display:grid;grid-template-columns:1.1fr .9fr;gap:56px;align-items:center;padding-top:96px;padding-bottom:96px}
.hero .lead{margin-top:24px}.small{font-size:.88rem;color:var(--muted);margin-top:20px}
.slot{border:1.5px dashed #b9d6de;border-radius:12px;background:var(--pale);color:var(--sea);display:grid;place-items:center;text-align:center;padding:24px;min-height:340px;font-size:.9rem}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;list-style:none}
.steps li{border-top:2px solid var(--ocean);padding-top:24px}.steps b{color:var(--sea);font-size:.9rem;display:block;margin-bottom:12px}
.steps p{color:var(--muted);margin-top:12px}.steps .slot{min-height:110px;margin-bottom:22px}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center;padding:72px 0}
.seg:nth-of-type(even) figure{order:2}.seg .slot{min-height:420px}
.seg .kicker{color:var(--sea);font-weight:600;font-size:.92rem;margin-bottom:12px}
.seg h3{font-size:clamp(1.6rem,2.6vw,2.1rem)}.seg p{color:var(--muted);margin-top:16px}
.seg ul{list-style:none;margin:24px 0}.seg li{padding:10px 0 10px 28px;border-bottom:1px solid var(--line);position:relative;font-size:.97rem}
.seg li:before{content:"";position:absolute;left:4px;top:18px;width:9px;height:5px;border:solid var(--sea);border-width:0 0 2px 2px;transform:rotate(-45deg)}
.seg em{display:block;font-style:normal;color:var(--navy);font-weight:500;margin-bottom:20px}
.band{background:var(--pale)}
.console{display:grid;grid-template-columns:200px 1fr;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 30px 60px -40px #123b5055;overflow:hidden;font-size:.9rem}
.side{border-right:1px solid var(--line);padding:20px 14px;color:var(--muted)}.side span{display:block;padding:7px 10px;border-radius:6px}.side span:first-child{background:var(--soft);color:var(--navy);font-weight:600}
.main{padding:26px}.top{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:20px}
.tag{font-size:.75rem;background:var(--soft);color:var(--navy);padding:4px 10px;border-radius:99px;font-weight:600}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.tile{border:1px solid var(--line);border-radius:8px;padding:16px}.tile strong{display:block;font-size:2rem;color:var(--navy);line-height:1.2}.tile small{color:var(--muted)}
.bar{height:6px;background:var(--soft);border-radius:9px;margin-top:8px}.bar i{display:block;height:100%;width:68%;background:var(--ocean);border-radius:9px}
table{width:100%;border-collapse:collapse;margin-top:20px}td,th{text-align:left;padding:11px 8px;border-bottom:1px solid var(--line)}th{color:var(--muted);font-weight:500;font-size:.8rem}
.two{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:start}
.chat{border:1px solid var(--line);border-radius:12px;padding:24px;background:#fff}
.ask{background:var(--ocean);color:#fff;border-radius:12px 12px 3px 12px;padding:14px 18px;margin-left:15%}
.chat ol{margin:22px 0 0 20px}.chat li{padding:6px 0 6px 6px}.chat li::marker{color:var(--sea);font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}.chips span{border:1px solid var(--line);border-radius:99px;padding:7px 14px;font-size:.9rem}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:32px 48px;margin-top:56px}.grid.four{grid-template-columns:repeat(4,1fr)}
.grid div{border-top:1px solid var(--line);padding-top:18px}.grid h3{font-size:1.05rem;margin-bottom:8px}.grid p{color:var(--muted);font-size:.95rem}
.note{margin-top:32px;font-size:.92rem;color:var(--muted);border-left:3px solid var(--sea);padding-left:16px;max-width:44em}
.final{text-align:center}.final h2{max-width:18em;margin:auto}.final .lead{margin:20px auto 0}.final .actions{justify-content:center}
footer{border-top:1px solid var(--line);padding:36px 0;color:var(--muted);font-size:.88rem}
@media(max-width:860px){section{padding:72px 0}.hero,.two,.seg,.steps{grid-template-columns:1fr;gap:36px}.seg{padding:48px 0}.seg:nth-of-type(even) figure{order:0}
.seg .slot,.hero .slot{min-height:260px}.console{grid-template-columns:1fr}.side{display:none}.tiles,.grid,.grid.four{grid-template-columns:1fr}.flow{flex-direction:column}.flow li+li:before{content:"↓";left:50%;top:-25px}nav a:not(.logo):not(.btn){display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
"""

css += """
:root{--ocean:#0847F7;--navy:#06102B;--sea:#0847F7;--soft:#DFE7FD;--pale:#F4F6FC;--ink:#06102B;--muted:#3D486B;--line:#D5DCEF;--violet:#7B3FF2;--cyan:#12B8D6;--mint:#12B886;--rose:#E8509A;--grad:linear-gradient(120deg,#0847F7 0%,#5B3FF0 58%,#12B8D6 125%)}
h1,h2,h3{letter-spacing:-.035em}h1{font-size:clamp(3.2rem,8vw,6.4rem);line-height:.98}
.btn{border-radius:4px;font-weight:600;border-width:1.5px}.btn:hover{background:#0534C4}.btn.alt{border-color:var(--ocean)}.btn.alt:hover{background:var(--soft)}
header{position:sticky;top:0;z-index:20;background:#fff;transition:box-shadow .2s}header.stuck{box-shadow:0 10px 30px -18px #06102b55}
nav{height:72px;gap:28px}nav .logo{display:flex;align-items:center;gap:10px;font-size:1.25rem}
.logo i{width:24px;height:27px;background:var(--ocean);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.acts{display:flex;align-items:center}.acts .btn{padding:8px 18px;white-space:nowrap}
.navslot{display:block;width:0;margin-left:0;visibility:hidden;transition:width .45s cubic-bezier(.3,1.3,.5,1),margin .45s cubic-bezier(.3,1.3,.5,1)}
.acts .navslot{overflow:hidden}.acts .navslot:not(.open){padding-left:0;padding-right:0;border-width:0}.navslot.open{width:var(--w);margin-left:10px}.navslot.landed{visibility:visible}
.fly{position:fixed;z-index:30;pointer-events:none;margin:0;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.hero{padding-top:36px;padding-bottom:80px}.hero .lead{font-size:1.3rem}
.hero svg{width:100%;height:auto}
section+section{border-top:0}
#how,#value{background:var(--navy);color:#fff}
#how h2,#how h3,#value h2,#value .grid h3{color:#fff}
#how p,#value .lead,#value .grid p,#value .note{color:#C3CCEA}
.steps li{border-top-color:#4D7CFF}.steps b{color:#7FA2FF}.steps .slot{background:#0D1A40;border-color:#35498C;color:#A9BDFF}
#value .grid div{border-color:#27386F}.flow li{border-color:#4D7CFF;background:#0D1A40;color:#fff}.flow li+li:before{color:#7FA2FF}.flow li:last-child{background:var(--ocean)}
#console{background:var(--ocean)}#console h2,#console .lead{color:#fff}.console{border:0;box-shadow:0 30px 70px -30px #000a}
.kicker{text-transform:uppercase;letter-spacing:.1em;font-size:.8rem!important}
.slot{border-radius:4px}.console,.chat,.tile,.flow li{border-radius:6px}
.final{background:var(--ocean);color:#fff}.final h2,.final .lead{color:#fff}.final .btn{background:#fff;color:var(--ocean)!important;border-color:#fff}.final .btn.alt{background:transparent;color:#fff!important}
@media(max-width:860px){.hero{padding-top:20px}nav{gap:12px}.acts .btn{padding:7px 12px;font-size:.88rem}}
@media(prefers-reduced-motion:reduce){.navslot{transition:none}}
"""


css += """
.logo img{width:46px;height:28px}
section{position:relative;overflow:hidden}section>.wrap{position:relative;z-index:1}
.deco img{position:absolute;opacity:.09;pointer-events:none}.deco .d1{width:150px;right:-30px;top:60px;transform:rotate(14deg)}.deco .d2{width:130px;left:-34px;top:46%}.deco .d3{width:110px;right:4%;bottom:30px}
#how .deco img,#value .deco img,#console .deco img{filter:brightness(0) invert(1);opacity:.1}
.kick{font-weight:600;color:var(--ocean);margin-bottom:14px}.soon{font-size:.95rem;color:var(--muted);margin-top:16px}
.pill{display:inline-block;font-size:.72rem;font-weight:600;background:var(--soft);color:var(--navy);border-radius:99px;padding:2px 9px;margin-left:8px;vertical-align:middle}
.btn svg.bit{width:20px;height:17px;vertical-align:-3px;margin-right:8px}.ico{display:block;width:56px;height:44px;object-fit:contain;object-position:left;margin-bottom:10px}
.tiles.four{grid-template-columns:repeat(2,1fr)}.agents{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:18px;color:var(--muted)}
.agents b{width:30px;height:30px;border-radius:9px;background:var(--soft);color:var(--navy);display:grid;place-items:center;font-size:.8rem}
.more{text-align:center;margin-top:28px}.more .btn{background:#fff;color:var(--ocean)!important;border-color:#fff}
.final .corner{position:absolute;width:90px;opacity:.55;filter:brightness(0) invert(1)}.c1{left:28px;top:28px}.c2{right:28px;top:28px}.c3{left:28px;bottom:28px}.c4{right:28px;bottom:28px}
.final .btn.off{opacity:.75;cursor:default}
dialog{background:#fff;color-scheme:light;margin:auto;border:0;border-radius:10px;padding:32px;max-width:640px;max-height:calc(100dvh - 32px);overflow:auto;width:calc(100% - 32px);color:var(--ink);box-shadow:0 30px 80px #06102b66}dialog::backdrop{background:#06102bb3}
.paths{display:grid;gap:16px;margin:20px 0}.path{border:1.5px solid #cfd8f3;border-radius:10px;padding:18px}.path.rec{border-color:#0847F7;background:#f6f8ff}.path h3{margin:0 0 8px}.path ol{margin:10px 0 0 20px}.path .actions{margin-top:14px}.path summary,dialog .dev summary{cursor:pointer;font-weight:600;color:#0847F7;margin:6px 0}dialog .dev{margin:6px 0 18px}
.pform label{display:block;font-weight:600;margin:14px 0 6px}.prow{display:flex;gap:8px;flex-wrap:wrap}.prow input{flex:1;min-width:200px}#ptext{width:100%;box-sizing:border-box;font:13px/1.45 ui-monospace,monospace;margin-top:12px;border:1px solid #cfd8f3;border-radius:8px;padding:10px}
dialog ol{margin:18px 0 0 20px}dialog li{margin-bottom:10px}dialog code{background:var(--pale);padding:2px 6px;border-radius:4px;font-size:.85rem}
@media(max-width:860px){.tiles.four{grid-template-columns:1fr}.final .corner{width:48px;top:auto}.final .c1,.final .c2{top:12px}.final .c3,.final .c4{bottom:12px}nav .logo{font-size:1.05rem!important;gap:6px!important}.logo img{width:34px}.acts .btn .bit{display:none}}
"""


css += """
h1{font-size:clamp(2.1rem,min(4.4vw,7.6vh),3.7rem);line-height:1.05}
.hero{min-height:calc(100svh - 72px);padding-top:12px;padding-bottom:24px;align-content:center;grid-template-columns:1.05fr .95fr;gap:40px}
.hero .lead{font-size:clamp(1rem,2.2vh,1.15rem);margin-top:2vh}.hero .kick{margin-bottom:1.2vh;font-size:.95rem}
.hero .actions{margin-top:3vh}.hero .small{margin-top:2vh}.hero .soon{margin-top:8px}
.hero img.art{justify-self:center;width:auto;max-width:100%;max-height:min(66vh,440px)}
.navslot{transition:width .7s cubic-bezier(.65,0,.35,1),margin .7s cubic-bezier(.65,0,.35,1)}.fly{transform-origin:0 0;will-change:transform}
#how{padding:80px 0}#how .steps{gap:20px}#how .steps li{border:1px solid #27386F;background:#0D1A40;border-radius:10px;padding:20px}#how .stepart{width:100%;max-width:230px;margin:0 auto 12px}
.tile.t{border-top:4px solid var(--c)}.tile.t strong{color:var(--c)}
.charts{display:grid;grid-template-columns:1.4fr 1fr;gap:14px;margin-top:14px}.charts figure{border:1px solid var(--line);border-radius:8px;padding:14px;min-width:0}figcaption{font-weight:600;margin-bottom:10px}
.cols{display:flex;gap:8px;height:130px}.cols div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px}.cols b{width:100%;border-radius:4px 4px 0 0}.cols small{color:var(--muted);font-size:.7rem}
.donutrow{display:flex;gap:16px;align-items:center}.donut{width:104px;height:104px;flex:none;border-radius:50%;background:conic-gradient(#0847F7 0 46%,#12B886 0 77%,#F59F00 0);-webkit-mask:radial-gradient(circle,#0000 30px,#000 31px);mask:radial-gradient(circle,#0000 30px,#000 31px)}
.donutrow ul{list-style:none;flex:1}.donutrow li{display:flex;gap:8px;align-items:center}.donutrow li i{width:10px;height:10px;border-radius:3px}.donutrow li b{margin-left:auto}
.floats{position:absolute;inset:0;pointer-events:none}.floats img{position:absolute;opacity:.22;animation:bob var(--t) ease-in-out var(--w) infinite alternate}
@keyframes bob{from{transform:translateY(-16px) rotate(var(--r))}to{transform:translateY(18px) rotate(calc(var(--r)*-.4))}}
.ico{width:64px;height:64px;margin-bottom:14px}
@media(min-width:640px) and (max-width:860px){.steps{grid-template-columns:repeat(3,1fr);gap:12px}}
@media(max-width:860px){.hero{gap:10px;grid-template-columns:1fr;padding-top:8px;padding-bottom:12px}h1{font-size:clamp(1.9rem,8.4vw,2.6rem)}.hero .lead{font-size:.95rem;line-height:1.5}.hero .actions{margin-top:14px;gap:8px}.hero .btn{padding:10px 14px}.hero .small{display:none}.hero .soon{font-size:.82rem}.hero img.art{max-height:24svh}
.charts{grid-template-columns:1fr}.floats img:nth-child(even){display:none}}
@media(prefers-reduced-motion:reduce){.floats img{animation:none}.navslot{transition:none}}
"""

css += """
#yours .grid{grid-template-columns:repeat(3,1fr);gap:20px}
#yours .grid>div{border:1px solid var(--line);background:#F6F8FF;border-radius:10px;padding:20px}
#yours .ico{display:block;width:104px;height:104px;margin:14px auto 30px}
@media(max-width:860px){#yours .grid{gap:12px}#yours .grid>div{padding:16px}}
@media(max-width:639px){#yours .grid{grid-template-columns:1fr}}
"""
css += """
.grid.four{grid-template-columns:repeat(4,1fr);gap:20px}
#value .grid.four>div,#open .grid.four>div{border:1px solid var(--line);border-radius:10px;padding:20px;background:#fff}
#value .grid.four>div{background:#0D1A40;border-color:#27386F}
.grid.four .ico{display:block;width:64px;height:64px;margin:0 0 18px}
.final .actions .btn{width:230px;justify-content:center;text-align:center}
footer{position:relative;background:#06102B;color:#A9B4DA;border:0;padding:0 0 32px}
footer .strip{height:20px;background:url(../assets/strip.svg) repeat-x;background-size:120px 20px;margin-bottom:44px}
footer .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:28px}
footer .logo{display:flex;align-items:center;gap:10px;color:#fff;font-weight:700;font-size:1.2rem;text-decoration:none}
footer .logo span{display:flex;background:#fff;border-radius:8px;padding:5px}
footer .logo+p{margin-top:12px}
footer nav{display:flex;flex-wrap:wrap;gap:8px 28px;align-content:flex-start;padding:0;height:auto}
footer nav a:not(.logo):not(.btn){display:inline;color:#fff;text-decoration:none}footer nav a:hover{text-decoration:underline}
footer .legal{flex-basis:100%;border-top:1px solid #27386F;padding-top:22px;font-size:.82rem}
@media(max-width:860px){.grid.four{grid-template-columns:repeat(2,1fr);gap:12px}
}
@media(max-width:639px){#how .steps li,#yours .grid>div{width:100%;max-width:330px;justify-self:center;margin-inline:auto}}
@media(max-width:359px){.grid.four{grid-template-columns:1fr}}
"""
css += """
#console .main{min-width:0;overflow-x:auto}#console .main table{font-size:.82rem}
"""
css += "\n#install h3{margin:18px 0 4px;font-size:1.05rem}#install p{margin:0 0 6px}#install ol{margin-top:8px}\n"
def hexes():
    def pts(x,y,r): return " ".join(f"{x+r*dx:.0f},{y+r*dy:.0f}" for dx,dy in [(0,-1),(.866,-.5),(.866,.5),(0,1),(-.866,.5),(-.866,-.5)])
    def hx(x,y,r,fill,stroke="none",w=0): return f'<polygon points="{pts(x,y,r)}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"/>'
    nodes=[(105,105,"Website"),(415,105,"Store"),(455,305,"Research"),(105,395,"Creator"),(345,440,"Publisher")]
    o='<svg viewBox="0 0 540 520" role="img" aria-label="Websites connected to AI agents through OpenAIP">'
    o+="".join(f'<path d="M260 260L{x} {y}" stroke="#0847F7" stroke-width="2.5" fill="none"/>' for x,y,_ in nodes)
    o+=hx(260,260,118,"none","#D5DCEF",2)+hx(260,260,92,"#0847F7")+'<text x="260" y="270" text-anchor="middle" font-size="30" font-weight="700" fill="#fff">AI agent</text>'
    for x,y,t in nodes:
        o+=hx(x,y,66,"#fff","#06102B",2.5)+f'<text x="{x}" y="{y+6}" text-anchor="middle" font-size="18" font-weight="600" fill="#06102B">{t}</text>'
    return o+hx(245,70,22,"#06102B")+hx(55,250,30,"#DFE7FD")+hx(480,190,18,"#0847F7")+"</svg>"

js = """<script>
(()=>{const head=document.querySelector('header'),src=document.getElementById('signup'),slot=document.getElementById('slotclip'),btn=document.getElementById('navsignup'),login=document.getElementById('login');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let docked=false,w=0,fly=null,raf=0,cur=null,first=true;btn.tabIndex=-1;
const size=()=>{const c=btn.cloneNode(true);c.removeAttribute('id');c.style.cssText='position:absolute;visibility:hidden;width:auto;transform:none;opacity:1';slot.append(c);w=Math.ceil(c.getBoundingClientRect().width);c.remove();slot.style.setProperty('--w',w+'px')};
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
</script>"""

js += """<script>
(()=>{const f=document.getElementById('check'),i=document.getElementById('u'),m=document.getElementById('checkmsg');
f.addEventListener('submit',e=>{e.preventDefault();if(f.elements.company.value)return;
 const v=i.value.trim().toLowerCase().replace(/^https?:[/][/]/,'').replace(/^www[.]/,'').split(/[/?#]/)[0];
 if(!/^[a-z0-9-]+([.][a-z0-9-]+)+$/.test(v)||v.length>253){m.textContent='Enter a website address, such as example.com.';m.className='err';i.setAttribute('aria-invalid','true');i.focus();return}
 m.className='';m.textContent='Opening your dashboard...';location.href='console.html?scan='+encodeURIComponent(v)});
const el=document.getElementById('rot');if(el&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const L=['Get AI ready in seconds.','Start for free.','Your content, your rules.','Get rewarded for your work.'];let n=0;
 setInterval(()=>{el.classList.add('out');setTimeout(()=>{n=(n+1)%L.length;el.textContent=L[n];el.classList.remove('out')},500)},3400)}})();
</script>"""

js += """<script>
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
</script>"""
css += """
/* ---- Who it's for: header tabs + stacked panels (no layout shift) ---- */
#who{background:radial-gradient(760px 380px at 92% 4%,#E9E3FF99,#0000 70%),radial-gradient(700px 360px at 4% 98%,#D9F3F8AA,#0000 70%),#fff}
#who .head{margin-bottom:36px}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:44px}
.tabs button{flex:1 1 0;min-width:0;position:relative;font:inherit;font-weight:600;font-size:1rem;color:var(--muted);background:none;border:0;cursor:pointer;padding:16px 8px 18px;text-align:center;border-radius:8px 8px 0 0;transition:color .2s,background .2s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tabs button:hover{color:var(--navy);background:#F4F6FCCC}
.tabs button[aria-selected=true]{color:var(--navy)}
.tabs button i{position:absolute;left:0;right:0;bottom:-1px;height:3px;border-radius:3px 3px 0 0;background:linear-gradient(90deg,var(--a),var(--b));transform:scaleX(0);transform-origin:left}
.tabs button[aria-selected=true] i{transform:none}
.auto .tabs button[aria-selected=true] i{animation:fill 4s linear forwards}
.held i{animation-play-state:paused!important}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.tabs button:focus-visible{outline-offset:-3px}
.panels{display:grid}
.panel{--a:#0847F7;--b:var(--violet);margin-bottom:56px;display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center;min-width:0}
.panel[data-k=researchers]{--b:var(--cyan)}.panel[data-k=businesses]{--b:var(--mint)}.panel[data-k=publishers]{--a:#5B3FF0;--b:var(--rose)}
.tabs button[data-k=creators]{--a:#0847F7;--b:var(--violet)}.tabs button[data-k=researchers]{--a:#0847F7;--b:var(--cyan)}.tabs button[data-k=businesses]{--a:#0847F7;--b:var(--mint)}.tabs button[data-k=publishers]{--a:#5B3FF0;--b:var(--rose)}
.art-wrap{position:relative;isolation:isolate}
.art-wrap .blob{position:absolute;inset:2% 8% -2% 10%;width:82%;height:auto;z-index:-1;transform:rotate(-7deg);overflow:visible}
.blob stop:first-child{stop-color:var(--a)}.blob stop:last-child{stop-color:var(--b)}
.art-wrap img{width:100%;height:auto;display:block}
.panel h3{font-size:clamp(1.6rem,2.8vw,2.25rem);line-height:1.1}
.panel p{color:var(--muted);margin-top:14px}
.panel ul{list-style:none;margin:20px 0 16px}.panel li{padding:6px 0 6px 30px;position:relative;font-size:.97rem}
.panel li:before{content:"";position:absolute;left:0;top:10px;width:17px;height:17px;border-radius:50%;background:linear-gradient(135deg,var(--a),var(--b))}
.panel li:after{content:"";position:absolute;left:5.5px;top:15px;width:7px;height:4px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(-45deg)}
.panel em{display:block;font-style:normal;font-weight:500;margin-bottom:16px}
.panel .btn{margin-top:6px}
.live .panel{opacity:0;visibility:hidden;transform:translateY(14px);transition:opacity .45s,transform .6s cubic-bezier(.3,.8,.3,1),visibility 0s .45s}
.live .panel.on{opacity:1;visibility:visible;transform:none;transition:opacity .45s .08s,transform .6s .08s cubic-bezier(.3,.8,.3,1),visibility 0s}
.tabs[hidden]{display:none}
.live .panel{grid-area:1/1;margin-bottom:0}
/* gradient accents elsewhere, kept small */
#how .steps b{background:linear-gradient(90deg,#8FB0FF,#B9A3FF 60%,#6FE3F2);-webkit-background-clip:text;background-clip:text;color:transparent}
.deco img.g{opacity:.55}
@media(max-width:860px){.tabs{gap:0}.tabs button{font-size:.8rem;padding:14px 2px 16px}.panel{grid-template-columns:1fr;gap:22px}.art-wrap{max-width:420px;margin:auto}.tabs{margin-bottom:28px}}
@media(max-width:380px){.tabs button{font-size:.72rem;letter-spacing:-.01em}}
@media(prefers-reduced-motion:reduce){.live .panel,.live .panel.on{transition:none}.tabs button i{animation:none!important}}
"""

css += """
/* ===== round 3: hero, nav slide, 2.5D, dashboard, demo, flow wave, tab icons ===== */
.floats img{filter:brightness(0) invert(1)}
.herosec{position:relative;overflow:hidden;background:radial-gradient(720px 400px at 92% 6%,#E9E3FF99,#0000 70%),radial-gradient(640px 360px at 4% 98%,#D9F3F8AA,#0000 70%),#fff}
.herosec .floats img{opacity:.14;filter:none}
.herosec .wrap.hero{position:relative;z-index:1}
.hero{grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr);gap:48px;padding-top:48px;padding-bottom:64px;min-height:0}
.hero>div:first-child{max-width:31rem}
.hero .kick{margin-bottom:20px}
.hero .lead{margin-top:24px;font-size:clamp(1.02rem,1.6vw,1.15rem);line-height:1.62}
.hero .actions{margin-top:34px;gap:16px;display:flex;flex-wrap:wrap}
.hero .small{margin-top:28px}.hero .soon{margin-top:14px}
.hero img.art{justify-self:end;align-self:center;width:100%;max-width:560px;height:auto;max-height:min(58vh,460px)}
@media(max-width:860px){.hero{grid-template-columns:1fr;gap:0;padding-top:36px;padding-bottom:60px;min-height:calc(100svh - 110px)}
 .hero img.art{display:none}.hero>div:first-child{max-width:none}
 .hero .kick{font-size:.74rem;letter-spacing:.01em;margin-bottom:16px}
 .hero .lead{font-size:1rem;line-height:1.6;margin-top:22px}
 .hero .actions{margin-top:32px;gap:14px}.hero .btn{padding:13px 16px;font-size:.95rem}
 .hero .small{display:block;margin-top:26px;font-size:.84rem}.hero .soon{margin-top:16px}}
/* nav: install button slides out from behind Dashboard, nothing is pushed */
.acts{position:relative}
.acts #login{position:relative;z-index:2}
.slotclip{position:absolute;right:calc(100% - 20px);top:-8px;bottom:-8px;width:0;overflow:hidden;z-index:1;visibility:hidden;transition:width .9s cubic-bezier(.22,1,.36,1),visibility 0s .9s}
.slotclip.open{width:var(--w,0px);visibility:visible;transition:width .9s cubic-bezier(.22,1,.36,1),visibility 0s}
.slotclip .btn{position:absolute;right:30px;top:8px;bottom:8px;display:flex;align-items:center;white-space:nowrap;transform:translateX(120px) scale(.94);opacity:0;transition:transform .9s cubic-bezier(.22,1,.36,1),opacity .5s}
.slotclip.open .btn{transform:none;opacity:1}
nav .logo{margin-right:36px}.acts{margin-left:auto}
@media(max-width:1000px){nav a:not(.logo):not(.btn){display:none}nav .logo{margin-right:0}}
@media(max-width:360px){nav .logo{font-size:0!important;gap:0!important}nav .logo img{width:40px;height:auto}}
/* 2.5D buttons */
.btn{box-shadow:0 4px 0 #062AA3,0 12px 20px -10px #0847F7AA;transition:transform .12s,box-shadow .12s,background .15s}
.btn:hover{background:#0B4DFF;transform:translateY(-2px);box-shadow:0 6px 0 #062AA3,0 16px 24px -10px #0847F7BB}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 #062AA3,0 3px 6px -3px #0847F788}
.btn.alt{box-shadow:0 4px 0 #BCC8EE}.btn.alt:hover{background:var(--soft);box-shadow:0 6px 0 #BCC8EE}.btn.alt:active{box-shadow:0 1px 0 #BCC8EE}
nav .btn{box-shadow:0 3px 0 #062AA3}nav .btn:hover{transform:translateY(-1px)}nav .btn.alt{box-shadow:0 3px 0 #BCC8EE}
.final .btn,.more .btn{box-shadow:0 4px 0 #A9B9F2}.final .btn:hover,.more .btn:hover{background:#fff;box-shadow:0 6px 0 #A9B9F2}.final .btn.alt{box-shadow:0 4px 0 #ffffff45}.final .btn.alt:hover{background:#ffffff18}
.slot{box-shadow:none}
/* 2.5D cards */
.tile,.charts figure{box-shadow:0 3px 0 #D2DAF2,0 14px 24px -16px #06102B44}
.tile.t{border-top-width:4px}
#yours .grid>div{box-shadow:0 5px 0 #CFD8F3,0 22px 32px -22px #06102B55;transition:transform .2s,box-shadow .2s}
#yours .grid>div:hover,#open .grid>div:hover{transform:translateY(-4px);box-shadow:0 9px 0 #CFD8F3,0 30px 40px -22px #06102B66}
#value .grid>div,#open .grid>div{border:1px solid var(--line);border-radius:12px;padding:22px;background:#fff;box-shadow:0 5px 0 #CFD8F3,0 22px 32px -22px #06102B55;transition:transform .2s,box-shadow .2s}
#value .grid>div{background:#0D1A40;border-color:#27386F;box-shadow:0 5px 0 #050B20,0 22px 30px -20px #000b}
#value .grid>div:hover{transform:translateY(-4px);box-shadow:0 9px 0 #050B20,0 30px 38px -20px #000b}
#how .steps li{box-shadow:0 6px 0 #050B20,0 24px 30px -20px #000a}
.console{box-shadow:0 10px 0 #062AA3,0 40px 60px -30px #000b}
/* dashboard sparklines */
.tile.t{overflow:hidden}
.spark{display:block;width:calc(100% + 32px);margin:10px -16px -16px;height:auto}
.sl{fill:none;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.armed .sl{stroke-dasharray:1;stroke-dashoffset:1}.armed .sa,.armed .sd{opacity:0}
.armed.in .sl{animation:draw 1.5s .1s cubic-bezier(.4,0,.2,1) forwards}
.armed.in .sa{animation:fadein 1s .7s forwards}.armed.in .sd{animation:fadein .4s 1.5s forwards}
@keyframes draw{to{stroke-dashoffset:0}}@keyframes fadein{to{opacity:1}}
/* agent demo */
.demo{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px;box-shadow:0 6px 0 #CFD8F3,0 30px 44px -28px #06102B66}
.demo .ask{background:var(--navy);color:#fff;border-radius:14px 14px 14px 4px;padding:14px 16px;font-weight:500;min-height:4.3em;line-height:1.45;font-size:.97rem}
.caret{display:inline-block;width:2px;height:1em;background:#7FA2FF;margin-left:2px;vertical-align:-2px;animation:blink 1s steps(2) infinite}
@keyframes blink{50%{opacity:0}}
.dmain{display:grid;grid-template-columns:.8fr 1.2fr;gap:20px;margin-top:20px;align-items:start}
.steps6{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.steps6 li{display:flex;gap:10px;align-items:flex-start;padding:7px 8px;border-radius:8px;font-size:.86rem;line-height:1.35;color:#7C88AE;transition:color .3s,background .3s}
.steps6 .dot{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #C5CFEA;margin-top:1px;position:relative;box-sizing:border-box;transition:background .3s,border-color .3s}
.steps6 li.act{color:var(--navy);background:#EEF2FF;font-weight:600}
.steps6 li.act .dot{border-color:#0847F7;animation:dotp 1.1s ease-in-out infinite}
.steps6 li.done{color:var(--navy)}
.steps6 li.done .dot{background:var(--grad);border-color:transparent}
.steps6 li.done .dot:after{content:"";position:absolute;left:3.5px;top:3.5px;width:7px;height:4px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(-45deg)}
@keyframes dotp{0%,100%{box-shadow:0 0 0 0 #0847F766}50%{box-shadow:0 0 0 6px #0847F700}}
.dstage{position:relative;height:218px;border-radius:12px;background:linear-gradient(180deg,#F4F6FC,#EAF0FF);border:1px solid var(--line);overflow:hidden;padding:14px 12px 12px}
.stores{display:grid;gap:10px;transition:opacity .4s,filter .4s}
.store{display:grid;grid-template-columns:1fr auto;grid-template-areas:"n p" "i a";gap:2px 10px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 11px;opacity:0;transform:translateY(8px);transition:opacity .4s,transform .4s,border-color .3s,box-shadow .3s;position:relative;font-size:.8rem;box-shadow:0 3px 0 #D6DEF4}
.store b{grid-area:n;font-size:.85rem;color:var(--navy);white-space:nowrap}.store .item{grid-area:i;color:var(--muted);white-space:nowrap}
.store .price{grid-area:p;justify-self:end;font-weight:700;color:var(--navy);opacity:0;transition:opacity .35s}
.store .avail{grid-area:a;justify-self:end;white-space:nowrap;font-size:.72rem;color:#0A8F66;font-weight:600;opacity:0;transition:opacity .35s}
.store.x .avail{color:#C2410C}
.store .badge{position:absolute;top:-8px;right:10px;background:var(--grad);color:#fff;font-size:.64rem;font-weight:700;padding:2px 8px;border-radius:999px;opacity:0;transform:scale(.8);transition:opacity .3s,transform .3s}
.s1 .store{opacity:1;transform:none}.s1 .store:nth-child(2){transition-delay:.15s}.s1 .store:nth-child(3){transition-delay:.3s}
.s2 .price{opacity:1}.s3 .avail{opacity:1}
.s4 .store.x{opacity:.4}.s4 .store.best{border-color:#0847F7;box-shadow:0 3px 0 #0847F7,0 0 0 3px #0847F71f}.s4 .store.best .badge{opacity:1;transform:none}
.s5 .stores{opacity:.12;filter:blur(2px)}
.beam{position:absolute;top:0;bottom:0;left:-90px;width:80px;background:linear-gradient(90deg,#0847F700,#0847F738,#0847F700);opacity:0;pointer-events:none}
.demo[data-cur="1"] .beam{animation:sweep 1.9s ease-in-out}
@keyframes sweep{0%{left:-90px;opacity:1}100%{left:100%;opacity:1}}
.approve,.placed{position:absolute;inset:12px;display:grid;place-content:center;gap:8px;text-align:center;background:#fff;border-radius:12px;border:1px solid var(--line);box-shadow:0 4px 0 #CFD8F3;opacity:0;transform:scale(.96);pointer-events:none;transition:opacity .4s,transform .4s;padding:14px}
.s5 .approve{opacity:1;transform:none}.s6 .approve{opacity:0}.s6 .placed{opacity:1;transform:none}
.approve strong,.placed strong{color:var(--navy);font-size:.95rem}.approve p,.placed p{color:var(--muted);font-size:.78rem;margin:0}
.approve .row{display:flex;gap:8px;justify-content:center;margin-top:4px}
.okbtn{background:var(--ocean);color:#fff;border-radius:6px;padding:7px 16px;font-weight:600;font-size:.82rem;box-shadow:0 3px 0 #062AA3}
.no{border:1px solid var(--line);border-radius:6px;padding:7px 14px;font-size:.82rem;color:var(--muted)}
.s5:not(.s6) .okbtn{animation:press .5s 1.3s forwards}
@keyframes press{50%{transform:translateY(3px);box-shadow:0 0 0 #062AA3}100%{transform:none;background:#0A8F66;box-shadow:0 3px 0 #06694A}}
.placed .tick{width:42px;height:42px;border-radius:50%;background:var(--grad);margin:0 auto;position:relative}
.placed .tick:after{content:"";position:absolute;left:12px;top:12px;width:16px;height:8px;border:solid #fff;border-width:0 0 3px 3px;transform:rotate(-45deg)}
.demo>.btn{margin-top:22px}
@media(max-width:560px){.dmain{grid-template-columns:1fr}.dstage{height:240px}}
@media(max-width:480px){header.docked nav .logo{font-size:0!important;gap:0!important}header.docked nav .logo img{width:40px;height:auto}}
@media(prefers-reduced-motion:reduce){.store,.approve,.placed,.stores{transition:none}.caret,.steps6 li.act .dot{animation:none}.demo[data-cur="1"] .beam{animation:none}.s5:not(.s6) .okbtn{animation:none}.armed .sl{stroke-dashoffset:0;animation:none!important}.armed .sa,.armed .sd{opacity:1;animation:none!important}}
/* sector tab icons */
.tabs button{display:flex;align-items:center;justify-content:center;gap:9px}
.tabs .ti{width:22px;height:22px;flex:none;opacity:.5;transition:opacity .2s,transform .2s}
.tabs button:hover .ti{opacity:.85}.tabs button[aria-selected=true] .ti{opacity:1;transform:scale(1.1)}
.tabs button span{min-width:0;overflow:hidden;text-overflow:ellipsis}
@media(max-width:860px){.tabs button{flex-direction:column;gap:5px;padding:12px 2px 14px}.tabs .ti{width:24px;height:24px}}
"""

css += """
/* ===== hero layout pass: tighter top, aligned headline/paragraph, one-row buttons ===== */
.herosec{padding:0}
.hero{padding-top:56px;padding-bottom:72px;align-items:center}
.hero>div:first-child{container-type:inline-size;width:min(100%,27rem);max-width:none}
.hero h1{font-size:clamp(2.1rem,14cqw,4.2rem);line-height:1.05}
.hero .kick{margin-bottom:26px}
.hero .lead{max-width:none;margin-top:30px;text-wrap:pretty}
.hero .actions{margin-top:42px;gap:14px;flex-wrap:nowrap}
.hero .btn{white-space:nowrap}
.hero .small{margin-top:34px}.hero .soon{margin-top:16px}
@media(max-width:860px){.hero{padding-top:44px;padding-bottom:56px;min-height:0}.hero>div:first-child{width:100%}
 .hero .actions{gap:10px;margin-top:34px}.hero .btn{padding:13px 14px;font-size:.92rem}.hero .btn .bit{margin-right:6px}}
@media(max-width:400px){.hero .btn{padding:12px 10px;font-size:.86rem}.hero .actions{gap:8px}}
"""

css += ".art{display:block;width:100%;height:auto}.stepart{display:block;width:220px;max-width:100%;height:auto;margin-bottom:18px}figure{min-width:0}"

LABELS=[("creators","Creators"),("researchers","Researchers"),("businesses","Businesses"),("publishers","Publishers")]
tabs = '<div class="tabs" role="tablist" aria-label="Who OpenAIP is for" hidden>' + "".join(f'<button type="button" role="tab" id="tab-{i}" data-k="{i}" aria-controls="{i}" aria-selected="false" tabindex="-1"><img class="ti" src="assets/icons/i-{i}.svg" alt="" width="22" height="22"><span>{t}</span><i></i></button>' for i,t in LABELS) + '</div>'

REPO = "https://github.com/thelennyjohnson/openaip"  # set to the public repository address to switch on "View on GitHub"

import icons  # flat icon set -> public/assets/icons

def piece(x,y,z,edges,fill="#fff",stroke="#06102B",w=3):
    """A jigsaw piece. edges = top,right,bottom,left: 1 tab, -1 socket, 0 flat."""
    pts=[(x,y),(x+z,y),(x+z,y+z),(x,y+z)]; out=[(0,-1),(1,0),(0,1),(-1,0)]; d=f"M{x} {y}"
    for i,e in enumerate(edges):
        (ax,ay),(bx,by)=pts[i],pts[(i+1)%4]; nx,ny=out[i]
        def q(u,v): return f"{ax+(bx-ax)*u+nx*z*v*e:.1f} {ay+(by-ay)*u+ny*z*v*e:.1f}"
        if e: d+=f"L{q(.37,0)}C{q(.45,0)} {q(.43,.06)} {q(.39,.11)}C{q(.32,.22)} {q(.40,.27)} {q(.5,.27)}C{q(.6,.27)} {q(.68,.22)} {q(.61,.11)}C{q(.57,.06)} {q(.55,0)} {q(.63,0)}"
        d+=f"L{bx} {by}"
    return f'<path d="{d}Z" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'

def svg(name,vb,body):
    f='<filter id="h" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.5" xChannelSelector="R" yChannelSelector="G"/></filter>'
    Path("public/assets/"+name+".svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" stroke-linecap="round" stroke-linejoin="round">{f}<g filter="url(#h)">{body}</g></svg>')

def line(d,c="#06102B",w=3): return f'<path d="{d}" stroke="{c}" stroke-width="{w}"/>'
def art_files():
    svg("logo","0 0 92 56",piece(4,8,40,[0,1,0,0],"#0847F7","#06102B",4)+piece(47,8,40,[0,0,0,-1],"#fff","#06102B",4))
    # Placeholder hero art: website, store and research joining an AI agent
    hero=piece(30,30,190,[0,1,1,0])+piece(228,30,190,[0,0,1,-1])+piece(30,228,190,[-1,1,0,0])+piece(262,262,190,[-1,0,0,-1],"#0847F7")
    hero+=line("M80 75h86v70h-86zM80 95h86M94 115h50M94 129h34")+line("M290 90h76l-6 -24h-64zM296 90v54h64v-54M318 144v-28h20v28")
    hero+=line("M96 342h46M104 342v-62h16v62M112 280v-18M86 350h70M128 290q34 14 14 52")
    hero+=line("M335 320h50v40h-50zM360 320v-18M350 338h1M370 338h1M348 350q12 8 24 0","#fff",4)
    for x,t in [(120,"Website"),(328,"Store")]: hero+=f'<text x="{x}" y="186" text-anchor="middle" font-family="sans-serif" font-size="21" font-weight="700" fill="#06102B">{t}</text>'
    hero+='<text x="125" y="396" text-anchor="middle" font-family="sans-serif" font-size="21" font-weight="700" fill="#06102B">Research</text><text x="357" y="412" text-anchor="middle" font-family="sans-serif" font-size="23" font-weight="700" fill="#fff">AI agent</text>'
    hero+=line("M236 236l14 14M250 222v-4M222 250h-4","#0847F7",4)
    svg("illustrations/hero","0 0 480 480",hero)
    B="#0847F7"
    svg("icon-source","0 0 64 64",line("M22 18L8 32l14 14M42 18l14 14l-14 14M37 12L27 52",B,4))
    svg("icon-user","0 0 64 64",line("M32 10a10 10 0 1 0 .1 0M14 54q2 -22 18 -22t18 22M40 44l6 6l12 -14",B,4))
    svg("icon-interop","0 0 92 56",piece(4,8,40,[0,1,0,0],"#DFE7FD",B,4)+piece(47,8,40,[0,0,0,-1],"#fff",B,4))
    svg("icon-direct","0 0 64 64",line("M6 24h16v16H6zM42 24h16v16H42zM24 32h14M32 25l7 7l-7 7",B,4))
    svg("deco-globe","0 0 100 100",line("M50 8a42 42 0 1 0 .1 0M8 50h84M50 8q-30 42 0 84q30 -42 0 -84",B))
    svg("deco-glass","0 0 100 100",line("M40 10a30 30 0 1 0 .1 0M62 62l30 30M28 32q6 -12 18 -10",B,4))
    svg("deco-piece","0 0 100 100",piece(22,22,56,[1,1,-1,-1],"none",B,3))

art_files()
def icon(n): return f'<img class="ico" src="assets/{n}.svg" alt="" width="64" height="64">'
_BI={"dash":'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
"compass":'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
"search":'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
"spark":'<path d="M12 3q1.2 8 9 9-7.800 1-9 9-1.200-8-9-9 7.800-1 9-9z"/>',
"code":'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
"arrow":'<path d="M5 12h14M13 6l6 6-6 6"/>',
"chat":'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01"/>',
"github":'<circle cx="6" cy="5.500" r="2"/><circle cx="6" cy="18.500" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7.500v9M18 11c0 4-6 3-11 6.500"/>',
"x":'<path d="M6 6l12 12M18 6L6 18"/>',
"check":'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
"copy":'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'}
def BI(n): return f'<svg class="bi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{_BI[n]}</svg>'
BIT='<svg class="bi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'


W='fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'
def tileicon(n,c,d):
    Path(f"public/assets/t-{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="{c}"/><g {W}>{d}</g></svg>')
tileicon("creator","#E64980",'<circle cx="32" cy="23" r="9"/><path d="M15 50c2-21 32-21 34 0"/>')
tileicon("website","#1098AD",'<rect x="12" y="15" width="40" height="34" rx="5"/><path d="M12 25h40M19 34h18M19 41h12"/>')
tileicon("agent","#7048E8",'<rect x="14" y="21" width="36" height="28" rx="9"/><path d="M32 21v-8M26 34v1M38 34v1M26 42q6 4 12 0"/>')
tileicon("receipt","#F08C00",'<path d="M19 12h26v40l-6.500-4-6.500 4-6.500-4-6.500 4zM26 23h12M26 33h12"/>')
tileicon("pay","#0CA678",'<circle cx="32" cy="32" r="19"/><path d="M39 25q-13-6-14 2t9 7q9 3 5 9t-15 0M32 18v4M32 43v4"/>')
tileicon("wallet","#0847F7",'<rect x="13" y="19" width="38" height="30" rx="6"/><path d="M19 19l22-6v6M51 29H40a5 5 0 0 0 0 10h11"/>')
tileicon("discover","#1098AD",'<circle cx="28" cy="28" r="15"/><path d="M39 39l12 12M20 28h16M28 20v16"/>')
tileicon("credit","#E64980",'<path d="M13 14h19l19 19-18 18-20-20zM23 24v.5"/>')
tileicon("code","#0847F7",'<path d="M22 20L10 32l12 12M42 20l12 12-12 12M36 16l-8 32"/>')
tileicon("control","#7048E8",'<path d="M32 11l18 7v13c0 12-8 18-18 22-10-4-18-10-18-22V18zM24 31l6 6 11-12"/>')
tileicon("interop","#F08C00",'<path d="M13 19h13c-3-10 15-10 12 0h13v13c10-3 10 15 0 12v7H13z"/>')
tileicon("direct","#0CA678",'<circle cx="15" cy="32" r="6"/><circle cx="49" cy="32" r="6"/><path d="M24 32h15M33 25l7 7-7 7"/>')

def strip():
    cols=["#0847F7","#7048E8","#E64980","#F59F00","#12B886","#1098AD"]
    out="".join(piece(i*40,0,40,[0,1,0,-1],cols[i%6],"none",0) for i in range(-1,6))
    Path("public/assets/strip.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 40" width="240" height="40">{out}</svg>')
strip()

FOOT='<footer><div class="strip" aria-hidden="true"></div><div class="wrap"><div><a class="logo" href="#"><span><img src="assets/logo.svg" alt="" width="46" height="28"></span>OpenAIP</a><p>Open-source infrastructure for the agentic web.</p></div><nav aria-label="Footer"><a href="#how">How it works</a><a href="#who">Who it\'s for</a><a href="#console">Console</a><a href="#open">Open source</a></nav><p class="legal">OpenAIP · Open-source infrastructure for the agentic web · Apache 2.0</p></div></footer>'

def dash():
    days=list(zip("Mon Tue Wed Thu Fri Sat Sun".split(),[2340,2830,2610,3305,3780,3090,3392]))
    cols=["#0847F7","#7048E8","#E64980","#F59F00","#12B886","#1098AD","#FA5252"]
    bars="".join(f'<div><b style="height:{v*100//3780}%;background:{c}"></b><small>{d}</small></div>' for (d,v),c in zip(days,cols))
    def spark(vals,c,k):
        W,H=100,24; lo,hi=min(vals),max(vals); pts=[(i*W/(len(vals)-1),H-3-(v-lo)/(hi-lo)*(H-9)) for i,v in enumerate(vals)]
        ln=f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]): ln+=f"C{(x0+x1)/2:.1f} {y0:.1f} {(x0+x1)/2:.1f} {y1:.1f} {x1:.1f} {y1:.1f}"
        area=ln+f"L{W} {H}L0 {H}Z"; ex,ey=pts[-1]
        return (f'<svg class="spark" viewBox="0 0 {W} {H}" aria-hidden="true"><defs><linearGradient id="sg-{k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c}" stop-opacity=".4"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></linearGradient></defs>'
                f'<path class="sa" d="{area}" fill="url(#sg-{k})"/><path class="sl" d="{ln}" pathLength="1" stroke="{c}"/><circle class="sd" cx="{ex:.1f}" cy="{ey:.1f}" r="1.7" fill="{c}"/></svg>')
    tile=lambda c,l,v,n,vals:f'<div class="tile t" style="--c:{c}"><small>{l}</small><strong>{v}</strong><small>{n}</small>{spark(vals,c,l.split()[0].lower())}</div>'
    key="".join(f'<li><i style="background:{c}"></i>{n}<b>{v}%</b></li>' for n,v,c in [("Search",46,"#0847F7"),("Answers",31,"#12B886"),("Training",23,"#F59F00")])
    return ('<div class="tiles">'+tile("#12B886","Wallet balance","$168","from AI sources",[18,30,47,66,92,126,168])+tile("#0847F7","AI agent visits","21,347","last 7 days",[v for _,v in days])+tile("#E64980","Signed receipts","37","last 7 days",[3,4,6,5,8,6,5])+'</div>'
     f'<div class="charts"><figure><figcaption>Agent visits by day</figcaption><div class="cols" role="img" aria-label="Demo bar chart, 21,347 visits over seven days">{bars}</div></figure>'
     f'<figure><figcaption>Why they came</figcaption><div class="donutrow"><div class="donut" role="img" aria-label="Demo: search 46%, answers 31%, training 23%"></div><ul>{key}</ul></div></figure></div>'
     '<div class="agents"><span>Agents that visited</span>'+"".join(f'<b style="background:{c};color:#fff">{n}</b>' for n,c in zip("CCMDG",cols))+'<span>+6</span></div>')
DASH=dash()

def flat(name,body): Path(f"public/assets/{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{body}</svg>')
flat("flat-server",'<rect x="6" y="8" width="52" height="21" rx="6" fill="#0847F7"/><rect x="6" y="35" width="52" height="21" rx="6" fill="#06102B"/><g fill="#fff"><rect x="30" y="16.5" width="20" height="4" rx="2"/><rect x="30" y="43.5" width="20" height="4" rx="2"/></g><circle cx="17" cy="18.5" r="4" fill="#3DDC97"/><circle cx="17" cy="45.500" r="4" fill="#FFC53D"/>')
flat("flat-key",'<path fill="#FFB020" d="M42 6a16 16 0 0 0-15 21L7 47v11h13v-7h7v-7h6l4-5A16 16 0 1 0 42 6z"/><circle cx="46" cy="18" r="5" fill="#fff"/>')
flat("flat-wallet",'<rect x="6" y="14" width="50" height="42" rx="8" fill="#12B886"/><path d="M12 14l32-8a5 5 0 0 1 6 5v3z" fill="#0B7A59"/><rect x="36" y="27" width="24" height="17" rx="6" fill="#06102B"/><circle cx="45" cy="35.500" r="3.500" fill="#fff"/>')

def shape(k):
    st='fill="none" stroke="#0847F7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
    d={"piece":piece(14,14,36,[1,1,-1,-1],"none","#0847F7",3),"globe":f'<path {st} d="M32 8a24 24 0 1 0 .1 0M8 32h48M32 8q-18 24 0 48q18-24 0-48"/>',
       "glass":f'<path {st} d="M27 10a17 17 0 1 0 .1 0M40 40l15 15"/>',"code":f'<path {st} d="M20 18L6 32l14 14M44 18l14 14-14 14M37 12L27 52"/>',
       "link":f'<path {st} d="M27 37l10-10M24 30l-8 8a9 9 0 0 0 13 13l8-8M40 34l8-8a9 9 0 0 0-13-13l-8 8"/>',"coin":f'<path {st} d="M32 8a24 24 0 1 0 .1 0M39 23q-13-6-14 3t9 8q9 3 5 9t-15 1M32 16v4M32 44v5"/>',
       "doc":f'<path {st} d="M16 8h22l12 12v36H16zM38 8v12h12M23 32h20M23 42h14"/>',"spark":f'<path {st} d="M32 8q3 21 24 24q-21 3-24 24q-3-21-24-24q21-3 24-24z"/>',
       "chat":f'<path {st} d="M10 14h44v30H30l-14 10V44h-6zM22 29h.1M32 29h.1M42 29h.1"/>'}[k]
    Path(f"public/assets/float-{k}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{d}</svg>')
SHAPES="piece globe glass code link coin doc spark chat".split()
for k in SHAPES: shape(k)
def floats(seed):
    import random
    r=random.Random(seed); out=[]
    for row in range(6):
        for col in range(5):
            x=col*20+r.uniform(1,14); y=row*16.6+r.uniform(1,11)
            out.append(f'<img src="assets/float-{SHAPES[(row*5+col+seed)%len(SHAPES)]}.svg" alt="" style="left:{x:.1f}%;top:{y:.1f}%;width:{r.randint(22,58)}px;--t:{r.uniform(5,10):.1f}s;--w:{-r.uniform(0,9):.1f}s;--r:{r.randint(-20,20)}deg">')
    return '<div class="floats" aria-hidden="true">'+"".join(out)+'</div>'
DECO='<div class="deco" aria-hidden="true">'+"".join(f'<img class="d{i}" src="assets/deco-{n}.svg" alt="">' for i,n in enumerate(["piece","globe","glass"],1))+'</div>'

def grad_piece():
    d=piece(22,22,56,[1,1,-1,-1],"url(#gp)","url(#gp)",3).replace('<path ','<path fill-opacity=".14" stroke-opacity=".7" ',1)
    f='<filter id="h" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.5" xChannelSelector="R" yChannelSelector="G"/></filter>'
    Path("public/assets/deco-piece-grad.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+f+'<linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0847F7"/><stop offset=".6" stop-color="#5B3FF0"/><stop offset="1" stop-color="#12B8D6"/></linearGradient></defs><g filter="url(#h)">'+d+'</g></svg>')
grad_piece()
DECO_L=DECO.replace('assets/deco-piece.svg" alt=""','assets/deco-piece-grad.svg" alt=""').replace('class="d1"','class="d1 g"')

def slot(t): return f'<div class="slot" role="img" aria-label="Illustration to come: {t}">Doodle illustration<br>{t}</div>'
def blob(i):
    # large jigsaw piece behind each illustration, filled with that sector's gradient
    d=piece(14,14,72,[1,1,-1,-1],"url(#bg-%s)"%i,"url(#bg-%s)"%i,2.5).replace('<path ','<path fill-opacity=".16" stroke-opacity=".4" ',1)
    return '<svg class="blob" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="bg-%s" x1="0" y1="0" x2="1" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs>%s</svg>'%(i,d)
def seg(i,kicker,title,desc,bul,micro,cta,art):
    lis="".join(f"<li>{b}</li>" for b in bul)
    em=f"<em>{micro}</em>" if micro else ""
    fig=f'<div class="art-wrap">{blob(i)}<img data-pic="{i}" src="assets/illustrations/{i}.svg" width="600" height="460" alt="Line drawing: {art}"></div>'
    item=f'<article class="panel" id="{i}" data-k="{i}" role="tabpanel" aria-labelledby="tab-{i}">{fig}<div class="txt"><h3>{title}</h3><p>{desc}</p><ul>{lis}</ul>{em}</div></article>'
    return [(fig,item)]
PERKS="".join(f'<li>{icon("icons/"+i)}<div><b>{t}{pill}</b><span>{d}</span></div></li>' for i,t,d,pill in [
 ("i-discover","A free AI readiness score","See in seconds what agents can and cannot understand on your site.",""),
 ("i-credit","Clear rights for AI","RSL terms say what agents may do and how you want to be credited.",""),
 ("i-code","Structured data agents can read","Schema.org, feeds and an agent manifest, generated for you.",""),
 ("i-receipt","AI visits you can see","See AI agents, human visitors and countries, counted on your own server.",""),
 ("i-agent","An AI agent on your site","Add your own with your key, or let visitors bring theirs.",""),
 ("i-wallet","Get rewarded","Add your wallet and agents pay you directly. No middleman.","")])
def cards(items,cls=""):
    return f'<div class="grid {cls}">'+"".join(f"<div><h3>{a}</h3><p>{b}</p></div>" for a,b in items)+"</div>"

segs = seg("creators","Artists and creators","Your creativity deserves recognition.","Your music, art, writing and ideas contribute to the AI-powered internet. Make your work discoverable, manage attribution and participate in the value it creates.",["Register music, artwork and writing using links","See when participating AI systems reference your content","Set attribution and licensing preferences","Get paid directly for licensed usage"],"","For creators","guitarist, painter and sculptor") \
 + seg("researchers","Scientists and researchers","Make research easier to discover and use responsibly.","Help AI agents find reliable research, understand its sources and recognise the people and institutions behind it.",["Register papers, datasets and publications","Make scientific information easier for agents to find","Publish clear attribution and usage permissions","Track references and reported usage"],"","For researchers","microscope, telescope and test tubes") \
 + seg("businesses","Businesses and ecommerce","Let AI bring customers to your business.","Make your products, prices, services and availability understandable to personal AI agents. Help customers discover, compare and purchase directly from your website.",["Make catalogues and services agent-readable","Let agents search products and check availability","Enable approved bookings, orders and checkout","Understand agent discovery and referrals"],"Know your analytics. Get discovered. Turn AI recommendations into customers.","For businesses","storefront, parcels and phone") \
 + seg("publishers","Publishers and websites","Your content should travel with recognition.","Make your publications easier for AI to discover while retaining control over attribution, rights and licensing.",["Register articles, publications and whole sites","Publish machine-readable rights and usage terms","Monitor identified AI crawlers and reported citations","Receive attribution and direct payment"],"Understand who discovers your work, where it appears and how it contributes to the AI web.","For publishers","open book, newspaper and writer")

steps="".join(f'<li><img class="stepart" src="assets/illustrations/step-{a}.svg" width="240" height="160" alt=""><b>{n}</b><h3>{t}</h3><p>{d}</p></li>' for n,t,d,a in [("01","Connect your website","Add your domain. OpenAIP scans your website, gives you a free readiness score and helps structure your information for AI agents.","connect"),("02","Make it agent-ready","Publish products, services, content, attribution and rights in formats agents can understand. Add your own AI agent to your site, or let visitors bring theirs.","ready"),("03","Discover your impact","See how AI agents discover your website. Understand referrals, citations, usage and potential rewards.","impact")])

js += """<script>
(()=>{const d=document.getElementById('install');
addEventListener('click',e=>{if(e.target.closest('[data-install]')){e.preventDefault();d.showModal()}else if(e.target===d||e.target.closest('[data-close]'))d.close()})})();
</script>"""
js += r"""<script>
(()=>{const f=document.getElementById('pform');if(!f)return;const out=document.getElementById('pout'),txt=document.getElementById('ptext'),err=document.getElementById('perr'),inp=document.getElementById('pdomain'),cp=document.getElementById('pcopy');
f.addEventListener('submit',async e=>{e.preventDefault();err.textContent='';out.hidden=true;const d=inp.value.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'').replace(/^www\./,'');
if(!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d)){err.textContent='Enter your website name, like yourwebsite.com';return}
try{const r=await fetch('/api/bundle?domain='+encodeURIComponent(d)+'&format=prompt');if(!r.ok)throw 0;txt.value=await r.text();out.hidden=false;txt.scrollTop=0}catch{err.textContent='Could not make the prompt right now. Open the dashboard instead.'}});
cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(txt.value);cp.querySelector('span').textContent='Copied'}catch{txt.select();err.textContent='Select the text and copy it (Ctrl+C or Cmd+C).'}})})();
</script>"""
js += """<script>
(()=>{const con=document.getElementById('console');if(con){con.classList.add('armed');new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){con.classList.add('in');o.disconnect()}},{threshold:.2}).observe(con)}
const d=document.getElementById('demo');if(!d)return;const msg=d.dataset.msg,t=d.querySelector('.typed'),lis=[...d.querySelectorAll('.steps6 li')],still=matchMedia('(prefers-reduced-motion: reduce)').matches,sleep=ms=>new Promise(r=>setTimeout(r,ms));
function set(n){d.dataset.cur=n;for(let i=1;i<=7;i++)d.classList.toggle('s'+i,i<=n);lis.forEach((li,i)=>{li.classList.toggle('done',i+1<n);li.classList.toggle('act',i+1===n)})}
async function loop(){for(;;){set(0);t.textContent='';await sleep(500);for(let i=1;i<=msg.length;i++){t.textContent=msg.slice(0,i);await sleep(24)}await sleep(600);
 for(const [n,ms] of [[1,2300],[2,2000],[3,2000],[4,2200],[5,3000],[6,2200],[7,2600]]){set(n);await sleep(ms)}set(8);await sleep(2800)}}
if(still){t.textContent=msg;set(8);d.querySelector('.caret').remove()}else new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();loop()}},{threshold:.3}).observe(d)})();
</script>"""

github=f'<a class="btn alt" href="{REPO}">'+BI("github")+'View on GitHub</a>' if REPO else '<span class="btn alt off" title="Link coming soon">'+BI("github")+'View on GitHub</span>'
body=f"""<header><nav class="wrap" aria-label="Main"><a class="logo" href="#"><img src="assets/logo.svg" alt="" width="46" height="28">OpenAIP</a><a href="#how">How it works</a><a href="#who">Who it's for</a><a href="#console">Console</a><a href="#open">Open source</a><span class="acts"><span class="slotclip" id="slotclip"><a class="btn" id="navsignup" href="#install" data-install><svg class="bi dl" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>Install Free</a></span><a class="btn alt" id="login" href="console.html">{BI("dash")}My Dashboard</a></span></nav></header>
<main>
<section class="herosec">{floats(11)}<div class="wrap hero"><div><p class="kick">An intellectual property layer for the new internet</p><h1>Find your place in the new web</h1><p class="lead">Free, open-source software that gets any website ready for AI agents in minutes: rights terms, structured data, analytics and an on-site agent, all running on your own site.</p><form class="check" id="check" novalidate><label for="u">Free AI readiness score</label><div class="field"><input id="u" name="u" type="text" inputmode="url" autocomplete="url" placeholder="yourwebsite.com" maxlength="253" aria-describedby="checkmsg"><button class="btn" type="submit">{BI("search")}Check my site</button></div><input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true"><p id="checkmsg" role="status"></p></form><div class="actions"><a class="btn" id="signup" href="#install" data-install><svg class="bi dl" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>Install Free</a><a class="btn alt" href="#how">{BI("compass")}How it works</a></div><p class="small rot" id="rot">Get AI ready in seconds.</p></div><img class="art" src="assets/illustrations/hero.svg" width="480" height="480" alt="Puzzle pieces: a website, a store and research joining an AI agent"></div>
</section>
<section id="free"><div class="wrap"><div><h2>Everything you need to be ready for the AI internet.</h2><ul class="perks">{PERKS}</ul></div><aside class="installcard" aria-labelledby="ic"><h3 id="ic">Free Install</h3><p>No account. Your domain proves ownership. Everything runs on your own site.</p><ol><li><span><b>Check your score.</b> Paste your address above.</span></li><li><span><b>Choose how to install.</b> Let your own AI do it, or add the files by hand.</span></li><li><span><b>Check it worked.</b> OpenAIP rescans your site and shows what is in place.</span></li></ol><a class="btn" href="#install" data-install>{BI("spark")}Install with AI</a><a class="btn alt" href="#install" data-install>{BI("code")}Install by hand</a><p class="fine">Your files, your dashboard and your data stay with you.</p></aside></div></section>
<section id="how">{DECO}<div class="wrap"><div class="head"><h2>One connection to get you ready for the AI internet.</h2></div><ol class="steps">{steps}</ol></div></section>
<section id="who">{DECO_L}<div class="wrap"><div class="head"><h2>Built for everyone creating the open internet.</h2><p class="lead">Whether you create, research, publish or run a business, OpenAIP helps your work become part of the agentic web.</p></div>{tabs}<div class="panels">{"".join(t for _,t in segs)}</div></div></section>
<section id="console" class="band">{DECO}<div class="wrap"><div class="head"><h2>Your website's control centre for the AI web.</h2><p class="lead">Your webmaster console for AI discovery. Register your site, see what agents do, set your rights, keep a record of use, and get compensated.</p></div>
<div class="console"><div class="side"><span>Overview</span><span>Resources</span><span>Feeds</span><span>Agent manifest</span><span>Rights (RSL)</span><span>AI activity</span><span>Receipts</span><span>Payments</span></div>
<div class="main"><div class="top"><strong>ultrapcmax.com</strong><span class="tag">Demo</span></div>{DASH}
<table><tr><th>Item</th><th>Status</th></tr><tr><td>Structured data (Schema.org)</td><td>Ready</td></tr><tr><td>Product and service feed</td><td>Ready</td></tr><tr><td>Agent capabilities</td><td>2 published</td></tr><tr><td>Rights file (license.xml)</td><td>Needs review</td></tr><tr><td>Referral from an AI assistant</td><td>/products/gaming-pc</td></tr></table></div></div><p class="more"><a class="btn" href="#install" data-install>{BI("arrow")}Learn more</a></p></div></section>
<section id="yours">{DECO_L}<div class="wrap"><h2>Your server. Your keys. Your money.</h2><p class="lead" style="margin-top:18px">We make the software. You run it. Nothing has to pass through us.</p>{cards([(icon("icons/i-server")+"Your server","OpenAIP runs on your own hosting. No accounts: your domain proves ownership."),(icon("icons/i-key")+"Your keys","AI agents bring their own AI. Turn on chat with your own key, kept on your server."),(icon("icons/i-wallet")+"Your money","Add your wallet and agents pay you directly. No middleman holds your money.")])}</div></section>
<section id="agents">{DECO_L}<div class="wrap two"><div><h2>Help AI do more on your website</h2><p class="lead" style="margin-top:20px">OpenAIP helps websites expose structured information and useful actions, so personal AI agents can interact with the services people already use.</p><div class="chips"><span>Book appointments</span><span>Find research</span><span>Compare services</span><span>Discover local businesses</span><span>Check opening hours</span></div><div class="actions" style="justify-content:center"><a class="btn" href="console.html#assistant">{BI("chat")}Add AI Chat</a></div><p class="note">No subscriptions or fees. Use your own API key from Google, ChatGPT, Claude... or let customers use theirs on your site so you pay nothing.</p></div>
<div class="demo" id="demo" data-msg="Find me a waterproof backpack under $80 that can be delivered this week." role="group" aria-label="Animated example: a buyer's AI agent searches your AI-ready store, compares products, checks availability, shows options, the buyer approves and pays, checks out through your store and you receive payment"><div class="ask"><span class="typed">Find me a waterproof backpack under $80 that can be delivered this week.</span><i class="caret"></i></div><div class="dmain"><ol class="steps6"><li><span class="dot"></span>AI searches your agent ready store</li><li><span class="dot"></span>Compares your products and prices</li><li><span class="dot"></span>Checks availability</li><li><span class="dot"></span>Shows the best options to the buyer</li><li><span class="dot"></span>Buyer approves and pays</li><li><span class="dot"></span>Checkout through your store</li><li><span class="dot"></span>You receive payment</li></ol><div class="dstage" aria-hidden="true"><div class="beam"></div><div class="stores"><div class="store best"><b>Roll-top 20L</b><span class="item">Waterproof pack</span><span class="price">$64</span><span class="avail">In stock · Thu</span><span class="badge">Best match</span></div><div class="store"><b>Dry pack 25L</b><span class="item">Waterproof pack</span><span class="price">$79</span><span class="avail">In stock · Fri</span></div><div class="store x"><b>Commuter 22L</b><span class="item">Water-resistant</span><span class="price">$92</span><span class="avail">Over budget</span></div></div><div class="approve"><strong>Buyer approves and pays</strong><p>Roll-top pack 20L · $64 · Delivers Thursday</p><div class="row"><span class="okbtn">{BI("check")}Approve</span><span class="no">{BI("x")}Decline</span></div></div><div class="placed"><span class="tick"></span><span class="pa"><strong>Checkout complete</strong><p>Order placed through your store</p></span><span class="pb"><strong>You received $64</strong><p>Paid straight to your wallet</p></span></div></div></div><a class="btn alt" href="#install" data-install>{BIT}Get your website AI ready</a></div></div></section>
<section id="value">{DECO}<div class="wrap"><div class="head"><h2>A more open internet should be a fairer internet.</h2></div>
{cards([(icon("icons/i-discover")+"Open discovery","Public information stays easy to find."),(icon("icons/i-credit")+"Creator-controlled attribution","You decide how you are credited."),(icon("icons/i-receipt")+"Signed usage receipts","A tamper-evident record of reported use."),(icon("icons/i-wallet")+"Direct wallet payments","Agents pay creators without a middleman.")],"four")}<p class="note">Not every crawl or citation makes money. Payments depend on participating providers and agreed reward or licensing arrangements. Paid pages use x402 with USDC, and need your wallet address and your own server.</p></div></section>
<section id="open" class="band">{DECO_L}<div class="wrap"><h2>Infrastructure we all own</h2><p class="lead" style="margin-top:18px">OpenAIP is built on open standards and open-source software. You can host it, integrate it, inspect it or build something entirely new on top of it.</p>
{cards([(icon("icons/i-code")+"Open source","Read, run and change the code."),(icon("icons/i-control")+"User controlled","Your data and keys stay with you."),(icon("icons/i-interop")+"Interoperable","Plain files and open formats."),(icon("icons/i-direct")+"No middleman","No central registry you have to join.")],"four")}<div class="actions" style="margin-top:40px;justify-content:center">{github}</div><p class="small" style="margin-top:20px;text-align:center">Exports RSL 1.0 and Schema.org. Built for x402 payments.</p></div></section>
<section class="final"><img class="corner c1" src="assets/deco-piece.svg" alt=""><img class="corner c2" src="assets/deco-globe.svg" alt=""><img class="corner c3" src="assets/deco-glass.svg" alt=""><img class="corner c4" src="assets/deco-piece.svg" alt=""><div class="wrap"><h2>The next internet is being built for agents. Make sure your website is ready.</h2><p class="lead">Connect your website, publish your information, add an agent to your site and become part of a more open, useful and rewarding internet.</p><div class="actions"><a class="btn" href="#install" data-install>{BIT}Get started free</a></div></div></section>
</main>{FOOT}
<dialog id="install" aria-labelledby="install-title"><h2 id="install-title">Install OpenAIP</h2><p>Choose how you want to do it. No account, and your domain proves ownership. OpenAIP stores nothing: the files go on your own site.</p>
<div class="paths"><section class="path rec"><h3>Guided by an AI assistant <span class="pill">Recommended</span></h3>
<ol><li>Type your website below and copy the prompt.</li><li>Paste it into your AI assistant (ChatGPT, Claude or similar). It downloads your files and adds them to your site.</li><li>Press Check install in the dashboard. Change your rights, chat and payments there any time.</li></ol>
<form id="pform" class="pform" novalidate><label for="pdomain">Your website</label><div class="prow"><input id="pdomain" placeholder="yourwebsite.com" autocomplete="url" inputmode="url"><button class="btn" type="submit">{BIT}Get my prompt</button></div></form>
<p id="perr" class="small" role="alert"></p>
<div id="pout" hidden><textarea id="ptext" readonly rows="9" aria-label="Install prompt"></textarea><div class="actions"><button type="button" class="btn alt" id="pcopy">{BI("copy")}<span>Copy the prompt</span></button></div><p class="small">Uses default settings. Works best with an assistant that can download a link and edit your site or hosting. If yours can only chat, it will give you steps to follow.</p></div>
<div class="actions"><a class="btn alt" href="console.html">{BI("dash")}Customise in the dashboard first</a></div></section>
<section class="path"><h3>Walkthrough</h3><p>Prefer to do it yourself? The same files, step by step.</p>
<details><summary>Show the steps</summary><ol><li>Scan your site in the dashboard and set your rights.</li><li>Download the ZIP and unzip it.</li><li>Upload everything to the root of your website, keeping the folders.</li><li>Paste the contents of <code>head-snippet.html</code> inside <code>&lt;head&gt;</code> on your pages. It adds your data links and the chat box.</li><li>Press Check install in the dashboard.</li></ol></details>
<div class="actions"><a class="btn alt" href="console.html">{BI("dash")}Open the dashboard</a></div></section></div>
<details class="dev"><summary>For developers: run the dashboard yourself</summary><ol><li>Get the project files</li><li>Run <code>npm install</code> then <code>node scripts/dev.mjs</code></li><li>Open the dashboard, scan your site and download your files</li></ol></details>
<div class="actions"><button type="button" class="btn alt" data-close>{BI("x")}Close</button></div></dialog>{js}"""
import re
for n,sec in enumerate(["how","console","value"]):
    body=re.sub(r'(<section id="%s"[^>]*>)'%sec+re.escape(DECO),lambda m:m[1]+floats(n+1),body)
body=re.sub(r'<section class="final">(?:<img class="corner[^>]*>)+',lambda m:'<section class="final">'+floats(7),body)
body=re.sub(r'(assets/(?:illustrations/|icons/|float-|deco-|logo)[\w-]*)\.svg',lambda m:m[1]+('.png' if Path('public/'+m[1]+'.png').exists() else '.svg'),body)
css += """
.placed .pa,.placed .pb{display:contents}.placed .pb{display:none}.s7 .placed .pa{display:none}.s7 .placed .pb{display:contents}
.demo>.btn{display:flex;align-items:center;width:fit-content;margin:22px auto 0;justify-content:center}
#open .btn.alt{background:transparent}#open .btn.off{opacity:.75;cursor:default}
.btn svg.bi{width:18px;height:18px;flex:none;vertical-align:-3px;margin-right:8px}.okbtn svg.bi,.no svg.bi{width:13px;height:13px;margin-right:5px;vertical-align:-2px}
@media(max-width:860px){.acts .btn svg.bi{width:16px;height:16px;margin-right:6px}}
/* Install Free: floats into the nav beside Dashboard */
.acts{display:flex;align-items:center;position:relative}
.acts .slotclip{position:static;width:0;overflow:hidden;visibility:hidden;margin:0 0 -6px;padding:0 0 6px;transition:width .85s cubic-bezier(.65,0,.35,1),margin .85s cubic-bezier(.65,0,.35,1),visibility 0s .85s}
.acts .slotclip.open{width:var(--w,0px);margin-right:10px;visibility:visible;transition:width .85s cubic-bezier(.65,0,.35,1),margin .85s cubic-bezier(.65,0,.35,1),visibility 0s}
.acts .slotclip .btn{position:static;transform:none;opacity:0;transition:none;white-space:nowrap}
.acts .slotclip.landed .btn{opacity:1;animation:pop .5s cubic-bezier(.3,1.7,.5,1)}
@keyframes pop{from{transform:scale(.86)}to{transform:none}}
.btn.fly{position:fixed;left:0;top:0;z-index:60;margin:0;pointer-events:none;transform-origin:0 0;will-change:transform;transition:none;box-sizing:border-box}
/* hero buttons share one width */
.hero .actions .btn{flex:1 1 0;min-width:0;max-width:220px;display:inline-flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap}
@media(prefers-reduced-motion:reduce){.acts .slotclip,.acts .slotclip.open{transition:none}.acts .slotclip.landed .btn{animation:none}}
"""
css += """
/* free score box, rotating line, Free Install section */
.check{margin-top:2.4vh;max-width:540px}.check label{display:block;font-weight:600;font-size:.9rem;margin-bottom:6px;color:var(--navy)}
.check .field{display:flex;gap:6px;padding:5px;border:1.5px solid var(--navy);border-radius:10px;background:#fff;box-shadow:0 4px 0 #06102B}
.check .field:focus-within{outline:3px solid #8FB0FF;outline-offset:2px}
.check input[type=text]{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:1rem;padding:8px 10px;background:transparent;color:var(--navy)}
.check .btn{background:#06102B;box-shadow:none;padding:10px 16px;white-space:nowrap;border-radius:7px}
.check .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.check #checkmsg{min-height:0;margin:0;font-size:.85rem}.check #checkmsg:not(:empty){margin-top:6px}.check #checkmsg.err{color:#C0341D}
.hero .actions{margin-top:2.4vh}
.rot{min-height:1.4em;transition:opacity .45s,transform .45s}.rot.out{opacity:0;transform:translateY(6px)}
#free{padding:64px 0;background:#F6F8FF;border-top:1px solid var(--line)}
#free .wrap{display:grid;grid-template-columns:1.2fr .8fr;gap:48px;align-items:start}
.perks{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:26px}
.perks li{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px}
.perks .ico{width:40px;height:40px;flex:none;margin:0}.perks b{display:block;margin-bottom:2px}.perks span:not(.pill){color:var(--muted);font-size:.9rem}
.installcard{background:#06102B;color:#fff;border-radius:12px;padding:26px;box-shadow:0 8px 0 #050B20}
.installcard h3{font-size:1.5rem;margin-bottom:6px}.installcard p{color:#A9B4DA}
.installcard ol{list-style:none;counter-reset:s;display:grid;gap:12px;margin:18px 0}
.installcard li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;color:#D5DCF5}.installcard li b{color:#fff}
.installcard li:before{content:counter(s);flex:none;width:26px;height:26px;border-radius:50%;background:#0847F7;display:grid;place-items:center;font-weight:700;font-size:.85rem;color:#fff}
.installcard .btn{display:flex;width:100%;justify-content:center;margin-top:10px}.installcard .btn.alt{background:transparent;color:#fff;border-color:#4D7CFF;box-shadow:none}
.installcard .fine{font-size:.82rem;margin-top:14px}
@media(max-width:860px){#free{padding:48px 0}#free .wrap{grid-template-columns:1fr;gap:28px}.perks{grid-template-columns:1fr}
 .check{margin-top:12px}.check .field{box-shadow:0 3px 0 #06102B}.check label{font-size:.82rem;margin-bottom:4px}.check .btn{padding:9px 12px;font-size:.9rem}.hero .actions{margin-top:12px}.rot{margin-top:10px!important}}
@media(prefers-reduced-motion:reduce){.rot{transition:none}}
"""
css += """
@media(min-width:861px) and (max-height:900px){
 .herosec .hero h1{font-size:clamp(2rem,6.6vh,3.5rem)}
 .herosec .hero .lead{font-size:clamp(.92rem,2.3vh,1.1rem);line-height:1.45;margin-top:1.6vh}
 .herosec .hero .kick{margin-bottom:1vh}
 .check{margin-top:1.8vh}.check label{margin-bottom:3px;font-size:.82rem}.check .field{padding:4px}.check .btn{padding:8px 14px}.check input[type=text]{padding:7px 10px}
 .hero .actions{margin-top:1.8vh}.hero .btn{padding:11px 14px}.rot{margin-top:1.4vh!important}.hero .soon{margin-top:.8vh}}
@media(min-width:861px) and (max-height:720px){.hero .soon{display:none}}
@media(max-width:860px) and (max-height:700px){.herosec .hero .lead{font-size:.9rem;line-height:1.4;margin-top:10px}.herosec .hero h1{font-size:clamp(1.7rem,7.4vw,2.2rem)}.hero .soon{display:none}}
"""
css += """
.herosec .hero{min-height:calc(100svh - 72px);align-content:center}
@media(max-width:860px){.herosec .hero{min-height:calc(100svh - 72px)}}
"""
css += """
#free .installcard h3{color:#fff;margin-top:0}
#free .installcard a.btn.alt{color:#fff!important;background:transparent;border-color:#4D7CFF}
#free .installcard a.btn{font-weight:600}
.perks b{line-height:1.3}.perks span:not(.pill){display:block;line-height:1.45}.perks .pill{margin-left:6px}
"""
css += """
.demo .ask,.demo .ask .typed{color:#fff!important;-webkit-text-fill-color:#fff}
.hopring{position:fixed;z-index:59;border:2px solid #0847F7;border-radius:8px;pointer-events:none;animation:hopring .65s ease-out forwards}
@keyframes hopring{from{opacity:.9;transform:none}to{opacity:0;transform:scale(1.35,1.8)}}
@media(max-width:430px){header nav{gap:8px}header .acts .btn{padding:7px 9px;font-size:.8rem}header .acts .btn svg.bi:not(.dl){display:none}header .acts .btn svg.dl{width:14px;height:14px;margin-right:4px}header .slotclip.open{margin-right:6px!important}header nav .logo{margin-right:0!important;font-size:.95rem!important}header .logo img{width:28px;height:auto}}
"""
blocks=[]
def take(m): blocks.append(m[1]); return "" if len(blocks)>1 else "<!--landing-->"
body=re.sub(r"<script>(.*?)</script>",take,body+("" if "<script>" in body else js),flags=re.S)
Path("public/js/landing.js").write_text("\n".join(blocks))
body=body.replace("<!--landing-->",'<script src="js/landing.js"></script>')
css+="\n/* hero buttons together always match the search box */\n.herosec .hero .actions{width:100%;max-width:540px;flex-wrap:wrap}.herosec .hero .actions .btn{max-width:none;min-width:max-content}\n"
# supplied glass artwork replaces the generated line drawings
body=re.sub(r'assets/(?:illustrations|icons)/([a-z-]+)\.svg',r'assets/img/\1.webp',body).replace("assets/logo.svg","assets/img/logo.png")
body=body.replace('alt="Line drawing: ','alt="Illustration: ').replace('width="46" height="28"','width="40" height="40"')
body=body.replace('assets/img/i-discover.webp" alt="" width="64" height="64">Open discovery','assets/img/i-globe.webp" alt="" width="64" height="64">Open discovery')
css+="""
/* supplied glass artwork */
.logo img{width:40px;height:40px;object-fit:contain}@media(max-width:860px){.logo img{width:32px;height:32px}}
header nav .logo img{height:auto;aspect-ratio:1}
.ico{width:64px;height:64px;object-fit:contain}.perks .ico{width:52px;height:52px}
.tabs .ti{width:30px;height:30px;opacity:.75}
.herosec .hero img.art{max-width:640px;max-height:none}
#how .stepart{width:auto;height:120px;max-width:100%;object-fit:contain}
@media(max-width:860px){#how .stepart{height:88px}}
/* labels and icons stay centred in every button */
.btn:not(.fly){display:inline-flex;align-items:center;justify-content:center;text-align:center}
.btn svg.bi,.btn svg.bit,.acts .btn svg.bi{vertical-align:0;flex:none}
"""
Path("public/css/site.css").write_text(css)
Path("public/index.html").write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><title>OpenAIP: Make Your Website Ready for AI Agents</title><meta name="description" content="Free, open-source tools for AI-ready websites: clear rights, structured data, analytics and an on-site AI agent — all running on your own site."><link rel="canonical" href="https://openaip.vercel.app/"><meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:site_name" content="OpenAIP"><meta property="og:title" content="OpenAIP: Make Your Website Ready for AI Agents"><meta property="og:description" content="Free, open-source tools for AI-ready websites: clear rights, structured data, analytics and an on-site AI agent — all running on your own site."><meta property="og:url" content="https://openaip.vercel.app/"><meta property="og:image" content="https://openaip.vercel.app/assets/social-preview.png"><meta property="og:image:url" content="https://openaip.vercel.app/assets/social-preview.png"><meta property="og:image:secure_url" content="https://openaip.vercel.app/assets/social-preview.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="OpenAIP homepage - Find your place in the new web"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="OpenAIP: Make Your Website Ready for AI Agents"><meta name="twitter:description" content="Free, open-source tools for AI-ready websites: clear rights, structured data, analytics and an on-site AI agent — all running on your own site."><meta name="twitter:image" content="https://openaip.vercel.app/assets/social-preview.png"><meta name="twitter:image:alt" content="OpenAIP homepage - Find your place in the new web"><link rel="icon" href="assets/img/logo.png"><link rel="stylesheet" href="css/site.css"></head><body>{body}<script src="openaip/embed.js" defer></script></body></html>')
