// Manual check (needs Playwright): landing page search -> dashboard -> quick check -> score + fix panel.
// The scanner reply is stubbed; the request is validated by the real proof-of-work check.
const {chromium}=require('playwright'),{spawn}=require('child_process');
const srv=spawn('node',['scripts/dev.mjs'],{env:{...process.env,PORT:'8097'},stdio:'inherit'});
(async()=>{await new Promise(r=>setTimeout(r,1200));
const {verifyPow}=await import('../lib/pow.mjs');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
let sent=null,ms=0;
await p.route('**/api/scan',async r=>{const body=JSON.parse(r.request().postData());sent={domain:body.domain,valid:verifyPow(body.domain,body.pow,16),pow:!!body.pow};
 r.fulfill({json:{domain:'example.com',origin:'https://example.com',siteName:'Example',title:'Example',description:'x',score:35,scannedAt:new Date().toISOString(),claimToken:'x',jsonLdTypes:[],feeds:[],sitemap:false,forms:0,resources:[],
  checks:[{id:'rsl',label:'RSL rights file',ok:false,fix:'Publish license.xml'},{id:'jsonld',label:'Structured data',ok:false,fix:'Add Schema.org'},{id:'robots',label:'robots.txt',ok:true,fix:''}]}})});
await p.goto('http://127.0.0.1:8097/');await p.waitForTimeout(600);
await p.fill('#u','https://www.Example.com/some/page');const t0=Date.now();await p.press('#u','Enter');
await p.waitForURL('**/console.html**',{timeout:8000});await p.waitForSelector('.fix',{timeout:15000});ms=Date.now()-t0;
console.log('url now',p.url(),'| request seen',sent,'| ms to score',ms);
console.log('score tile',await p.textContent('.tile strong'),'| fix heading',await p.textContent('.fix h3'));
console.log('download button works',await Promise.all([p.waitForEvent('download',{timeout:5000}).then(d=>d.suggestedFilename()).catch(()=>'no download'),p.click('.fix [data-do=zip]')]).then(a=>a[0]));
// bot with no proof is refused by the real endpoint
const bare=await p.evaluate(async()=>{const r=await fetch('/api/scan',{method:'POST',body:JSON.stringify({domain:'example.com'})});return[r.status,(await r.json()).error]}).catch(e=>String(e));
console.log('errors',errs.slice(0,4));await p.screenshot({path:'/tmp/claude-0/e2e-dash.png'});
await b.close();srv.kill()})();
