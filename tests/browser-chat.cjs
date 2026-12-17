// Manual check: start `PORT=8099 node scripts/dev.mjs`, then `node tests/browser-chat.cjs` (needs Playwright). Model replies are scripted.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}});const errs=[],seen=[];
p.on('request',q=>!q.url().includes('127.0.0.1')&&console.log('REQ',q.method(),q.url()));p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
let turn=0;
await p.route('https://api.otari.ai/**',async r=>{const q=r.request();if(q.method()=='OPTIONS')return r.fulfill({status:204,headers:cors});
 if(q.url().endsWith('/models'))return r.fulfill({headers:cors,json:{data:[{id:'alibaba/qwen3.8-flash'}]}});
 const body=q.postDataJSON();seen.push({tools:body.tools?.map(t=>t.function.name),last:String(body.messages.at(-1).content).slice(0,160)});
 const delta=turn++==0?{tool_calls:[{index:0,id:'c1',type:'function',function:{name:'website_get_site_state',arguments:'{}'}}]}:{content:'SCRIPTED REPLY: no site scanned yet.'};
 r.fulfill({headers:{...cors,'content-type':'text/event-stream'},body:`data: ${JSON.stringify({choices:[{delta,index:0}]})}\n\ndata: [DONE]\n\n`})});
await p.goto('http://127.0.0.1:8099/console.html');await p.waitForFunction(()=>window.__nsweb?.engine,null,{timeout:15000});
console.log('status:',await p.textContent('#assistant-status'));
await p.fill('#ns-key','otk_v1_dummy_not_real');await p.click('button:has-text("Save and start")');await p.waitForTimeout(1500);
await p.fill('#ns-input','How ready is my site?');await p.waitForTimeout(500);console.log('input',await p.$eval('#ns-input',e=>[e.value,e.disabled]));await p.click('.ns-inputbar button:has-text("Send")');await p.waitForTimeout(3000);console.log(await p.$$eval('#ns-msgs > *',a=>a.map(x=>x.className+': '+x.textContent.slice(0,200))));
await p.waitForSelector('text=SCRIPTED REPLY',{timeout:15000}).catch(e=>console.log('no reply'));
console.log(await p.$$eval('.ns-msg, .ns-settings-body [class*=hint], .ns-llmbadge',a=>a.map(x=>x.textContent.trim().slice(0,220))));console.log(await p.inputValue('#ns-key').then(v=>v.length));console.log(JSON.stringify(seen,null,1));console.log('errors',errs.slice(0,6));
await p.locator('#assistant').screenshot({path:'assistant.png'});
await p.setViewportSize({width:390,height:844});console.log('mobile width',await p.evaluate(()=>document.documentElement.scrollWidth));await b.close()})();
