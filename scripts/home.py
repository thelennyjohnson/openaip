# Generates public/index.html and public/css/site.css
from pathlib import Path
css = """@font-face{font-family:Inter;src:url(../assets/fonts/inter-latin-wght-normal.woff2) format('woff2');font-weight:100 900;font-display:swap}
:root{--ocean:#123B50;--navy:#123B50;--sea:#318BA5;--soft:#DCEFF4;--pale:#F3F9FB;--ink:#172B36;--muted:#637783;--line:#E5EDF0}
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
.flow{display:flex;list-style:none;gap:26px}.flow li{flex:1;border:1px solid var(--line);border-radius:10px;padding:18px 10px;text-align:center;font-weight:600;font-size:.9rem;position:relative;background:#fff;color:var(--navy);display:grid;place-items:center}
.flow li+li:before{content:"→";position:absolute;left:-20px;color:var(--sea)}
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
dialog{margin:auto;border:0;border-radius:10px;padding:32px;max-width:520px;width:calc(100% - 32px);color:var(--ink);box-shadow:0 30px 80px #06102b66}dialog::backdrop{background:#06102bb3}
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
#value .flow{position:relative;gap:0;margin-top:56px;flex-direction:row}
#value .flow li{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:12px;border:0;background:none;padding:0 4px;text-align:center;z-index:1}
#value .flow li:before{content:none}
.flow img{width:64px;height:64px;animation:ping 7s var(--d) infinite}
.flow:before{content:"";position:absolute;left:8.33%;right:8.33%;top:31px;height:2px;background:#35498C}
.flow:after{content:"";position:absolute;top:26px;left:8.33%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;box-shadow:0 0 14px 6px #4D7CFF;animation:run 7s linear infinite}
@keyframes run{0%{left:8.33%;opacity:1}85.7%{left:91.67%;opacity:1}90%,100%{left:91.67%;opacity:0}}
@keyframes ping{0%{transform:scale(1.2);filter:drop-shadow(0 0 12px #7FA2FF)}14%,100%{transform:none;filter:none}}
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
#value .flow{flex-direction:column;gap:20px;width:240px;margin:40px auto 0}
#value .flow li{flex:none;flex-direction:row;gap:16px;padding:0;text-align:left;height:56px}
.flow img{width:56px;height:56px}
.flow:before{left:27px;right:auto;width:2px;height:auto;top:28px;bottom:28px}
.flow:after{left:28px;top:28px;margin-top:-6px;animation-name:rundown}}
@keyframes rundown{0%{top:28px;opacity:1}85.7%{top:calc(100% - 28px);opacity:1}90%,100%{top:calc(100% - 28px);opacity:0}}
@media(max-width:639px){#how .steps li,#yours .grid>div{width:100%;max-width:330px;justify-self:center;margin-inline:auto}}
@media(max-width:359px){.grid.four{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.flow img,.flow:after{animation:none}.flow:after{display:none}}
"""
css += """
#value .flow{flex-direction:row;width:auto;margin:48px 0 0;gap:0}
#value .flow li{flex:1;min-width:0;height:auto;flex-direction:column;justify-content:center;gap:0;padding:0}
.flow img{width:64px;height:64px;max-width:80%;height:auto;aspect-ratio:1}
.flow:before{left:8.33%;right:8.33%;top:31px;bottom:auto;width:auto;height:2px}
.flow:after{left:8.33%;top:26px;margin-top:0;animation-name:run}
@media(max-width:599px){.flow:before{top:21px}.flow:after{top:16px}.flow img{width:44px}}
@media(prefers-reduced-motion:reduce){.flow:after{display:none}}
#console .main{min-width:0;overflow-x:auto}#console .main table{font-size:.82rem}
"""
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
(()=>{const head=document.querySelector('header'),src=document.getElementById('signup'),slot=document.getElementById('navsignup');
const still=matchMedia('(prefers-reduced-motion: reduce)');let docked=false,fly=null,anim=null;
let w=0;const size=()=>{const c=slot.cloneNode(true);c.className='btn';c.removeAttribute('id');c.style.cssText='position:absolute;visibility:hidden;width:auto';slot.parentElement.append(c);w=Math.ceil(c.getBoundingClientRect().width);c.remove();slot.style.setProperty('--w',w+'px')};
function move(dock){docked=dock;const from=(fly||(dock?src:slot)).getBoundingClientRect();
 if(anim){anim.onfinish=null;anim.cancel()}if(fly)fly.remove();fly=null;
 slot.classList.toggle('open',dock);slot.classList.remove('landed');
 const done=()=>{slot.classList.toggle('landed',dock);src.style.visibility=dock?'hidden':'';if(fly)fly.remove();fly=null};
 if(still.matches)return done();
 src.style.visibility='hidden';
 let to=src.getBoundingClientRect();
 if(dock){const a=document.getElementById('login').getBoundingClientRect(),r=slot.parentElement.getBoundingClientRect();to={left:r.right-w,top:a.top,width:w,height:a.height}}
 fly=src.cloneNode(true);fly.removeAttribute('id');fly.classList.add('fly');fly.setAttribute('aria-hidden','true');fly.style.visibility='';
 Object.assign(fly.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});document.body.append(fly);
 const dx=from.left-to.left,dy=from.top-to.top,sx=from.width/to.width,sy=from.height/to.height;
 const frames=Array.from({length:41},(_,i)=>{const t=i/40,e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,k=1-e,lift=Math.sin(Math.PI*e);
  return{transform:`translate(${dx*k*(1-.35*lift)}px,${dy*k*k}px) scale(${1+(sx-1)*k+.05*lift},${1+(sy-1)*k+.05*lift}) rotate(${-4*lift}deg)`,boxShadow:`0 ${18*lift}px ${30*lift}px -8px rgba(8,71,247,${.55*lift})`}});
 anim=fly.animate(frames,{duration:850,easing:'linear',fill:'both'});anim.onfinish=done}
function check(){head.classList.toggle('stuck',scrollY>4);const top=src.getBoundingClientRect().top,past=docked?top<head.offsetHeight+28:top<head.offsetHeight+4;if(past!==docked)move(past)}
document.fonts.ready.then(()=>{size();check()});addEventListener('scroll',check,{passive:true});addEventListener('resize',()=>{size();check()})})();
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
.auto .tabs button[aria-selected=true] i{animation:fill 20s linear forwards}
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

css += ".art{display:block;width:100%;height:auto}.stepart{display:block;width:220px;max-width:100%;height:auto;margin-bottom:18px}figure{min-width:0}"

LABELS=[("creators","Creators"),("researchers","Researchers"),("businesses","Businesses"),("publishers","Publishers")]
tabs = '<div class="tabs" role="tablist" aria-label="Who OpenAIP is for" hidden>' + "".join(f'<button type="button" role="tab" id="tab-{i}" data-k="{i}" aria-controls="{i}" aria-selected="false" tabindex="-1">{t}<i></i></button>' for i,t in LABELS) + '</div>'

REPO = ""  # set to the public repository address to switch on "View on GitHub"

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
def icon(n): return f'<img class="ico" src="assets/{n}.svg" alt="" width="56" height="44">'
BIT='<svg class="bit" viewBox="0 0 24 20" aria-hidden="true">'+piece(2,4,13,[0,1,0,0],"none","currentColor",2)+'</svg>'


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
FLOW='<ol class="flow">'+"".join(f'<li style="--d:{i*1.2:.1f}s"><img src="assets/t-{n}.svg" alt="{t}" title="{t}" width="64" height="64"></li>' for i,(n,t) in enumerate([("creator","Creator"),("website","Website"),("agent","AI agent"),("receipt","Attribution receipt"),("pay","Payment (coming)"),("wallet","Creator wallet")]))+'</ol>'
FOOT='<footer><div class="strip" aria-hidden="true"></div><div class="wrap"><div><a class="logo" href="#"><span><img src="assets/logo.svg" alt="" width="46" height="28"></span>OpenAIP</a><p>Open-source infrastructure for the agentic web.</p></div><nav aria-label="Footer"><a href="#how">How it works</a><a href="#who">Who it\'s for</a><a href="#console">Console</a><a href="#open">Open source</a></nav><p class="legal">OpenAIP · Open-source infrastructure for the agentic web · Apache 2.0</p></div></footer>'

def dash():
    days=list(zip("Mon Tue Wed Thu Fri Sat Sun".split(),[2340,2830,2610,3305,3780,3090,3392]))
    cols=["#0847F7","#7048E8","#E64980","#F59F00","#12B886","#1098AD","#FA5252"]
    bars="".join(f'<div><b style="height:{v*100//3780}%;background:{c}"></b><small>{d}</small></div>' for (d,v),c in zip(days,cols))
    tile=lambda c,l,v,n:f'<div class="tile t" style="--c:{c}"><small>{l}</small><strong>{v}</strong><small>{n}</small></div>'
    key="".join(f'<li><i style="background:{c}"></i>{n}<b>{v}%</b></li>' for n,v,c in [("Search",46,"#0847F7"),("Answers",31,"#12B886"),("Training",23,"#F59F00")])
    return ('<div class="tiles">'+tile("#12B886","Wallet balance","$168","after signed receipts")+tile("#0847F7","AI agent visits","21,347","last 7 days")+tile("#E64980","Signed receipts","37","last 7 days")+'</div>'
     f'<div class="charts"><figure><figcaption>Agent visits by day</figcaption><div class="cols" role="img" aria-label="Demo bar chart, 21,347 visits over seven days">{bars}</div></figure>'
     f'<figure><figcaption>Why they came</figcaption><div class="donutrow"><div class="donut" role="img" aria-label="Demo: search 46%, answers 31%, training 23%"></div><ul>{key}</ul></div></figure></div>'
     '<div class="agents"><span>Agents that visited</span>'+"".join(f'<b style="background:{c};color:#fff">{n}</b>' for n,c in zip("CCMDG",cols))+'<span>+6</span></div>')
DASH=dash()

def flat(name,body): Path(f"public/assets/{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{body}</svg>')
flat("flat-server",'<rect x="6" y="8" width="52" height="21" rx="6" fill="#0847F7"/><rect x="6" y="35" width="52" height="21" rx="6" fill="#06102B"/><g fill="#fff"><rect x="30" y="16.5" width="20" height="4" rx="2"/><rect x="30" y="43.5" width="20" height="4" rx="2"/></g><circle cx="17" cy="18.5" r="4" fill="#3DDC97"/><circle cx="17" cy="45.500" r="4" fill="#FFC53D"/>')
flat("flat-key",'<path fill="#FFB020" d="M42 6a16 16 0 0 0-15 21L7 47v11h13v-7h7v-7h6l4-5A16 16 0 1 0 42 6z"/><circle cx="46" cy="18" r="5" fill="#fff"/>')
flat("flat-wallet",'<rect x="6" y="14" width="50" height="42" rx="8" fill="#12B886"/><path d="M12 14l32-8a5 5 0 0 1 6 5v3z" fill="#0B7A59"/><rect x="36" y="27" width="24" height="17" rx="6" fill="#06102B"/><circle cx="45" cy="35.500" r="3.500" fill="#fff"/>')

def shape(k):
    st='fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
    d={"piece":piece(14,14,36,[1,1,-1,-1],"none","#fff",3),"globe":f'<path {st} d="M32 8a24 24 0 1 0 .1 0M8 32h48M32 8q-18 24 0 48q18-24 0-48"/>',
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
    item=f'<article class="panel" id="{i}" data-k="{i}" role="tabpanel" aria-labelledby="tab-{i}">{fig}<div class="txt"><h3>{title}</h3><p>{desc}</p><ul>{lis}</ul>{em}<a class="btn alt" href="console.html?type={i}">{cta}</a></div></article>'
    return [(fig,item)]
def cards(items,cls=""):
    return f'<div class="grid {cls}">'+"".join(f"<div><h3>{a}</h3><p>{b}</p></div>" for a,b in items)+"</div>"

segs = seg("creators","Artists and creators","Your creativity deserves recognition.","Your music, art, writing and ideas contribute to the AI-powered internet. Make your work discoverable, manage attribution and participate in the value it creates.",["Register music, artwork and writing using links","See when participating AI systems reference your content","Set attribution and licensing preferences","Get paid directly for licensed usage (coming)"],"","For creators","guitarist, painter and sculptor") \
 + seg("researchers","Scientists and researchers","Make research easier to discover and use responsibly.","Help AI agents find reliable research, understand its sources and recognise the people and institutions behind it.",["Register papers, datasets and publications","Make scientific information easier for agents to find","Publish clear attribution and usage permissions","Track references and reported usage"],"","For researchers","microscope, telescope and test tubes") \
 + seg("businesses","Businesses and ecommerce","Let AI bring customers to your business.","Make your products, prices, services and availability understandable to personal AI agents. Help customers discover, compare and purchase directly from your website.",["Make catalogues and services agent-readable","Let agents search products and check availability","Enable approved bookings, orders and checkout","Understand agent discovery and referrals"],"Know your analytics. Get discovered. Turn AI recommendations into customers.","For businesses","storefront, parcels and phone") \
 + seg("publishers","Publishers and websites","Your content should travel with recognition.","Make your publications easier for AI to discover while retaining control over attribution, rights and licensing.",["Register articles, publications and whole sites","Publish machine-readable rights and usage terms","Monitor identified AI crawlers and reported citations","Receive attribution and direct payment (coming)"],"Understand who discovers your work, where it appears and how it contributes to the AI web.","For publishers","open book, newspaper and writer")

steps="".join(f'<li><img class="stepart" src="assets/illustrations/step-{a}.svg" width="240" height="160" alt=""><b>{n}</b><h3>{t}</h3><p>{d}</p></li>' for n,t,d,a in [("01","Connect your website","Add your domain. OpenAIP scans your website and helps structure your information for AI agents.","connect"),("02","Make it agent-ready","Publish products, services, content, attribution and rights in formats agents can understand.","ready"),("03","Discover your impact","See how AI agents discover your website. Understand referrals, citations, usage and potential rewards.","impact")])

js += """<script>
(()=>{const d=document.getElementById('install');
addEventListener('click',e=>{if(e.target.closest('[data-install]')){e.preventDefault();d.showModal()}else if(e.target===d||e.target.closest('[data-close]'))d.close()})})();
</script>"""

github=f'<a class="btn alt" href="{REPO}">View on GitHub</a>' if REPO else '<span class="btn alt off" title="Link coming soon">View on GitHub</span>'
body=f"""<header><nav class="wrap" aria-label="Main"><a class="logo" href="#"><img src="assets/logo.svg" alt="" width="46" height="28">OpenAIP</a><a href="#how">How it works</a><a href="#who">Who it's for</a><a href="#console">Console</a><a href="#open">Open source</a><span class="acts"><a class="btn alt" id="login" href="console.html">Dashboard</a><a class="btn navslot" id="navsignup" href="#install" data-install>{BIT}Install OpenAIP</a></span></nav></header>
<main>
<div class="wrap hero"><div><p class="kick">An intellectual property layer for the new internet</p><h1>Find your place in the new web</h1><p class="lead">Help AI agents discover your content, understand what you offer and connect people to your work. Track your impact, manage attribution and stay in control.</p><div class="actions"><a class="btn" id="signup" href="#install" data-install>{BIT}Install OpenAIP</a><a class="btn alt" href="#how">How it works</a></div><p class="small">Open-source infrastructure. No central gatekeeper. Your content, your rules.</p><p class="soon">No website? Add your links <span class="pill">Coming soon</span></p></div><img class="art" src="assets/illustrations/hero.svg" width="480" height="480" alt="Puzzle pieces: a website, a store and research joining an AI agent"></div>
<section id="how">{DECO}<div class="wrap"><div class="head"><h2>One connection. A more useful internet.</h2></div><ol class="steps">{steps}</ol></div></section>
<section id="who">{DECO_L}<div class="wrap"><div class="head"><h2>Built for everyone creating the open internet.</h2><p class="lead">Whether you create, research, publish or run a business, OpenAIP helps your work become part of the agentic web.</p></div>{tabs}<div class="panels">{"".join(t for _,t in segs)}</div></div></section>
<section id="console" class="band">{DECO}<div class="wrap"><div class="head"><h2>Your website's control centre for the AI web.</h2><p class="lead">Your webmaster console for AI discovery. Register your site, see what agents do, set your rights, keep a record of use, and get compensated. <span class="pill">Payments coming</span></p></div>
<div class="console"><div class="side"><span>Overview</span><span>Resources</span><span>Feeds</span><span>Agent manifest</span><span>Rights (RSL)</span><span>AI activity</span><span>Receipts</span><span>Payments</span></div>
<div class="main"><div class="top"><strong>ultrapcmax.com</strong><span class="tag">Demo</span></div>{DASH}
<table><tr><th>Item</th><th>Status</th></tr><tr><td>Structured data (Schema.org)</td><td>Ready</td></tr><tr><td>Product and service feed</td><td>Ready</td></tr><tr><td>Agent capabilities</td><td>2 published</td></tr><tr><td>Rights file (license.xml)</td><td>Needs review</td></tr><tr><td>Referral from an AI assistant</td><td>/products/gaming-pc</td></tr></table></div></div><p class="more"><a class="btn" href="#install" data-install>Learn more</a></p></div></section>
<section id="yours">{DECO_L}<div class="wrap"><h2>Your server. Your keys. Your money.</h2><p class="lead" style="margin-top:18px">We make the software. You run it. Nothing has to pass through us.</p>{cards([(icon("flat-server")+"Your server","OpenAIP runs on your own hosting. No accounts: your domain proves ownership."),(icon("flat-key")+"Your keys","AI agents bring their own AI. Turn on chat with your own key, kept on your server.<span class=\'pill\'>Coming</span>"),(icon("flat-wallet")+"Your money","Add your wallet and agents pay you directly. No middleman holds your money.<span class=\'pill\'>Coming</span>")])}</div></section>
<section id="agents">{DECO_L}<div class="wrap two"><div><h2>Your AI should be able to do more than read the internet.</h2><p class="lead" style="margin-top:20px">OpenAIP helps websites expose structured information and useful actions, so personal AI agents can interact with the services people already use.</p><div class="chips"><span>Book appointments</span><span>Find research</span><span>Compare services</span><span>Discover local businesses</span><span>Check opening hours</span></div><div class="actions"><a class="btn" href="console.html#assistant">Try the OpenAIP agent</a></div><p class="note">Agents use only the capabilities a website approves. You approve every purchase and anything that cannot be undone.</p></div>
<div class="chat" aria-label="Example"><p class="ask">Find me a waterproof backpack under $80 that can be delivered this week.</p><ol><li>Searches agent-ready stores</li><li>Compares products and prices</li><li>Checks availability</li><li>Shows the best options</li><li><strong>Asks for your approval</strong></li><li>Checks out through the store's authorised interface</li></ol><p class="small">Illustrative example</p></div></div></section>
<section id="value">{DECO}<div class="wrap"><div class="head"><h2>A more open internet should be a fairer internet.</h2></div>{FLOW}
{cards([(icon("t-discover")+"Open discovery","Public information stays easy to find."),(icon("t-credit")+"Creator-controlled attribution","You decide how you are credited."),(icon("t-receipt")+"Signed usage receipts","A tamper-evident record of reported use."),(icon("t-wallet")+"Direct wallet payments","Coming: agents pay creators without a middleman.")],"four")}<p class="note">Not every crawl or citation makes money. Payments depend on participating providers and agreed reward or licensing arrangements. No payments are connected yet.</p></div></section>
<section id="open" class="band">{DECO_L}<div class="wrap"><h2>Infrastructure nobody has to own.</h2><p class="lead" style="margin-top:18px">OpenAIP is built on open standards and open-source software. You can host it, integrate it, inspect it or build something entirely new on top of it.</p>
{cards([(icon("t-code")+"Open source","Read, run and change the code."),(icon("t-control")+"User controlled","Your data and keys stay with you."),(icon("t-interop")+"Interoperable","Plain files and open formats."),(icon("t-direct")+"No middleman","No central registry you have to join.")],"four")}<p class="small" style="margin-top:40px">Exports RSL 1.0 and Schema.org. WebMCP and x402 are planned.</p></div></section>
<section class="final"><img class="corner c1" src="assets/deco-piece.svg" alt=""><img class="corner c2" src="assets/deco-globe.svg" alt=""><img class="corner c3" src="assets/deco-glass.svg" alt=""><img class="corner c4" src="assets/deco-piece.svg" alt=""><div class="wrap"><h2>The next internet is being built for agents. Make sure your website is ready.</h2><p class="lead">Connect your website, publish your information and become part of a more open, useful and rewarding internet.</p><div class="actions"><a class="btn" href="#install" data-install>{BIT}Get started</a>{github}</div></div></section>
</main>{FOOT}
<dialog id="install" aria-labelledby="install-title"><h2 id="install-title">Install OpenAIP</h2><p>No account. Your domain proves ownership. This is an early version you run yourself.</p>
<ol><li>Get the project files <span class="pill">Public download coming soon</span></li><li>Run <code>npm install</code> then <code>node scripts/dev.mjs</code></li><li>Open the dashboard, scan your site and publish your files</li></ol>
<p class="soon">A one-step installer, wallet payments and visitor chat are coming.</p><div class="actions"><a class="btn" href="console.html">Try the dashboard</a><button type="button" class="btn alt" data-close>Close</button></div></dialog>{js}"""
import re
for n,sec in enumerate(["how","console","value"]):
    body=re.sub(r'(<section id="%s"[^>]*>)'%sec+re.escape(DECO),lambda m:m[1]+floats(n+1),body)
body=re.sub(r'<section class="final">(?:<img class="corner[^>]*>)+',lambda m:'<section class="final">'+floats(7),body)
body=re.sub(r'(assets/illustrations/[\w-]+)\.svg',lambda m:m[1]+('.png' if Path('public/'+m[1]+'.png').exists() else '.svg'),body)
Path("public/css/site.css").write_text(css)
Path("public/index.html").write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OpenAIP: Find your place in the new web</title><meta name="description" content="Open-source infrastructure that helps AI agents discover your content and credit your work."><link rel="icon" href="assets/logo.svg"><link rel="stylesheet" href="css/site.css"></head><body>{body}</body></html>')
