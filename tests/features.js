/* Checks the bigger features with known answers. Run: node tests/features.js */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const A=path.resolve(__dirname,'..');const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';fs.readFile(path.join(A,u),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0);
let fails=0;const norm=v=>JSON.stringify(v).replace(/[\u00a0\u202f]/g,' ');const check=(name,got,want)=>{const ok=norm(got)===norm(want);if(!ok)fails++;console.log(ok?'ok  ':'FAIL',name,ok?'':`got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)};
(async()=>{await new Promise(r=>srv.listening?r():srv.on('listening',r));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:{width:384,height:832},colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();await p.addInitScript(()=>{if(!sessionStorage.getItem('wlTest'))try{localStorage.setItem('kronkoll.welcome','1');localStorage.setItem('kronkoll.armTips','3')}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(900);const ev=(f,a)=>p.evaluate(f,a);
const openR=async s=>{await p.locator(s).first().locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," lnw ")][1]').locator('.nm').click({force:true});await p.waitForTimeout(80)};
// Tax: Skatteverket 2026, table 32 column 1, 30 001–30 200 kr gives 5 751 kr
await ev(()=>go('l'));await p.waitForFunction(()=>!!TAXD);await p.fill('#x_pay','30100');await p.waitForTimeout(150);
check('tax table 32',await ev(()=>[S.taxT,x_big.innerText]),[32,'24 349 kr']);
await p.click('#x_kom');await p.fill('#pk_q','malm');await p.click('[data-pko="Malmö"]');check('Malmö without church',await ev(()=>S.taxT),33);
await p.click('[data-xky="1"]');check('Malmö with church',await ev(()=>S.taxT),34);
check('percent rows above 80 000',await ev(()=>exactTax(95000,32,1)),Math.floor(95000*36/100));
await p.click('[data-xky="0"]');
// Subscription hints are switched off for now
await ev(()=>{go('b');d_out.open=true});await p.waitForTimeout(200);await p.fill('#l_items .am >> nth=0','9 600');await p.locator('#l_items .am >> nth=0').blur();await p.waitForTimeout(900);
const needs=await ev(()=>planCalc(nowMd()).needs);
check('no subscription hints for now',await ev(()=>document.querySelectorAll('.subhint').length),0);check('budget unchanged',await ev(()=>planCalc(nowMd()).needs),needs);
// History: remove a line, then undo brings it back
const first=await ev(()=>RULES.filter(r=>r.t==='items').map(r=>r.n)[0]);await p.waitForTimeout(800);
await p.click('#l_items [data-delrw] >> nth=0');await p.click('#l_items [data-delrw] >> nth=0');await p.waitForTimeout(300);if(await p.locator('#rd.on').count())await p.click('#rd .opt >> nth=-1');await p.waitForFunction(n=>!RULES.some(r=>r.n===n&&!r.end&&!r.skip.length),first,{timeout:4000}).catch(()=>{});
check('removed line is gone',await ev(n=>RULES.some(r=>r.n===n&&!r.end&&!r.skip.length),first),false);
await ev(()=>go('u'));await p.click('[data-hu] >> nth=0');await p.waitForTimeout(400);if(await p.locator('#modal.on').count())await p.click('#m_yes');await p.waitForTimeout(500);
check('undo brings it back',await ev(n=>RULES.some(r=>r.n===n&&!r.end&&!r.skip.length),first),true);
// Loans
await ev(()=>go('v'));const addL=async(ty,n,b0,r,pay)=>{await p.click('#v_add');await p.waitForTimeout(200);await p.click(`[data-lty="${ty}"]`);await p.fill('#lo_n',n);await p.fill('#lo_b',b0);await p.fill('#lo_r',r);await p.fill('#lo_p',pay);await p.click('#lo_ok');await p.waitForTimeout(250)};
await addL('bolan','Huset','2 000 000','3,5','3 000');await addL('kredit','Kortet','20 000','18','1 000');
check('total debt',await ev(()=>v_big.innerText),'2 020 000 kr');check('interest deduction',await ev(()=>Math.round(ded(70000))),21000);
// ISK: 1.065 % above 300 000 kr per person
check('ISK tax one person',await ev(()=>{S.iskV=420000;S.iskIn=0;S.iskP=1;renderIsk();return isk_big.innerText}),'1 278 kr');
check('ISK tax two people',await ev(()=>{S.iskP=2;renderIsk();return isk_big.innerText}),'0 kr');
// Larger text never makes the page scroll sideways
await ev(()=>{S.zoom=1.3;applyRead()});const over=[];for(const t of ['h','b','s','a','v','m','l','u','c']){await ev(x=>go(x),t);await p.waitForTimeout(150);if(await ev(()=>document.documentElement.scrollWidth-innerWidth>0))over.push(t)}check('no sideways scroll at largest text',over,[]);
// First start asks how to begin, back keeps the example, and the choice is remembered
{const c2=await b.newContext({viewport:{width:384,height:832},serviceWorkers:'block'});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));const url='http://localhost:'+srv.address().port+'/';
await q.goto(url);await q.waitForSelector('#wl.on',{timeout:8000});check('welcome shows on first start',await q.evaluate(()=>[exampleMode,wl_e1.textContent]),[true,'Börja med en tom budget']);
await q.goBack();await q.waitForTimeout(300);check('back keeps the example',await q.evaluate(()=>[wl.classList.contains('on'),exampleMode,localStorage.getItem('kronkoll.welcome'),!h_ex.classList.contains('hide')]),[false,true,'1',true]);
await q.reload();await q.waitForTimeout(2600);check('not asked again',await q.evaluate(()=>wl.classList.contains('on')),false);
await q.click('#h_exe');await q.waitForTimeout(300);check('empty from example notice',await q.evaluate(()=>[exampleMode,RULES.length,tab]),[false,0,'b']);
await q.evaluate(()=>localStorage.clear());await q.reload();await q.waitForSelector('#wl.on',{timeout:8000});await q.click('#wl_empty');await q.waitForTimeout(300);
check('empty from welcome',await q.evaluate(()=>[exampleMode,RULES.length,tab,d_inc.open]),[false,0,'b',true]);
await q.reload();await q.waitForTimeout(2600);check('empty start survives reload',await q.evaluate(()=>[exampleMode,wl.classList.contains('on')]),[false,false]);await c2.close()}
// Delete needs two taps: the first only turns the cross red, a tap elsewhere or 3 s resets it
await ev(()=>{go('b');d_out.open=true});await p.waitForTimeout(200);{const n0=await ev(()=>document.querySelectorAll('#l_items .lnw').length);
await p.click('#l_items .x >> nth=0');await p.waitForTimeout(150);check('first tap only arms',await ev(()=>[document.querySelectorAll('#l_items .lnw').length,document.querySelector('#l_items .x').classList.contains('arm'),rd.classList.contains('on')]),[n0,true,false]);
await p.click('#b_life');await p.waitForTimeout(150);check('tap elsewhere resets',await ev(()=>document.querySelectorAll('.x.arm').length),0);
await p.click('#l_items .x >> nth=0');await ev(()=>{buildSheet();render()});await p.waitForTimeout(100);check('red survives a redraw',await ev(()=>document.querySelector('#l_items .x').classList.contains('arm')),true);
await p.waitForTimeout(5300);check('resets after 5 s',await ev(()=>document.querySelectorAll('.x.arm').length),0)}
// Notifications: new ones go below, a repeat moves to the top instead of showing twice
await ev(()=>{document.querySelectorAll('#toasts .toast').forEach(t=>t.remove());toast('Första','info');toast('Andra','info');toast('Första','info')});await p.waitForTimeout(350);
check('repeat moves to top, no duplicate',await ev(()=>[...document.querySelectorAll('#toasts .toast')].filter(t=>!t._going).map(t=>t.querySelector('b').textContent)),['Första','Andra']);
await ev(()=>{toast('Tredje','info');toast('Fjärde','info')});await p.waitForTimeout(350);
check('at most three, newest at the bottom',await ev(()=>[...document.querySelectorAll('#toasts .toast')].filter(t=>!t._going).map(t=>t.querySelector('b').textContent)),['Andra','Tredje','Fjärde']);await p.waitForTimeout(500);
{const tops=await ev(()=>[...document.querySelectorAll('#toasts .toast')].map(t=>t.getBoundingClientRect()));{await ev(()=>dropToast([...document.querySelectorAll('#toasts .toast')].find(t=>!t._going)));await p.waitForFunction(()=>document.querySelectorAll('#toasts .toast').length===2,null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(100);const r=await ev(()=>[document.querySelectorAll('#toasts .toast').length,Math.round(document.querySelector('#toasts .toast').getBoundingClientRect().top-toasts.getBoundingClientRect().top)]);check('the rest move up when one leaves',r,[2,0])}
check('notifications do not overlap',tops.every((r,i)=>i===0||r.top>=tops[i-1].bottom-1),true)}
await ev(()=>document.querySelectorAll('#toasts .toast').forEach(t=>t.remove()));
// Second tap slides the row out, then it is gone
await ev(()=>{go('b');d_out.open=true});await p.waitForTimeout(200);{const n0=await ev(()=>document.querySelectorAll('#l_items .lnw').length);
await ev(()=>{editMonth(md=>{md.items.push({n:'Engång',a:99})});buildSheet();render()});await p.waitForTimeout(300);const n1=await ev(()=>document.querySelectorAll('#l_items .lnw').length);
await p.click('#l_items .lnw:last-child .x');await p.click('#l_items .lnw:last-child .x');await p.waitForTimeout(120);check('row is animating out',await ev(()=>[document.querySelectorAll('#l_items .lnw').length,!!document.querySelector('#l_items .lnw:last-child')._going]),[n1,true]);
await p.waitForFunction(n=>document.querySelectorAll('#l_items .lnw').length===n,n1-1,{timeout:4000}).catch(()=>{});check('row removed after the animation',await ev(()=>document.querySelectorAll('#l_items .lnw').length),n1-1)}
// A newer published version shows an update button, which reloads and then cleans the address
await p.route('**/version.json*',r=>r.fulfill({contentType:'application/json',body:'{"b":"newer123"}'}));await ev(()=>checkUpdate());await p.waitForTimeout(300);
check('update button shows',await ev(()=>[!upd.classList.contains('hide'),upd_t.textContent,upd_go.textContent]),[true,'Ny version finns','Uppdatera']);
await p.unroute('**/version.json*');await Promise.all([p.waitForNavigation(),p.click('#upd')]);await p.waitForTimeout(2600);
check('after update the address is clean',await ev(()=>[location.search,upd.classList.contains('hide')]),['',true]);
// Budget shows the month's deposits and withdrawals under the save buttons, opened after saving
await ev(()=>go('b'));await p.waitForTimeout(200);{const n0=await ev(()=>document.querySelectorAll('#b_deps_l .dep').length);await p.fill('#s_amt','123');await p.click('#s_add');await p.waitForFunction(n=>document.querySelectorAll('#b_deps_l .dep').length===n+1,n0,{timeout:4000}).catch(()=>{});
check('saved deposit shows in Budget',await ev(()=>[b_deps.open,document.querySelectorAll('#b_deps_l .dep').length,b_deps_l.textContent.includes('123')]),[true,n0+1,true])}
// The title bar stays at the top with the same gap below it as between the boxes
await ev(()=>{go('h');scrollTo(0,0)});await p.waitForTimeout(300);check('title bar is sticky with a normal gap',await ev(()=>{const t=document.querySelector('.top'),r=t.getBoundingClientRect(),n=[...document.querySelectorAll('#h>*')].find(e=>e.offsetParent).getBoundingClientRect(),g=parseFloat(getComputedStyle(document.querySelector('main')).rowGap)||parseFloat(getComputedStyle(document.querySelector('main')).gap);return[getComputedStyle(t).position,Math.round(n.top-r.bottom)>=g-1]}),['sticky',true]);
// Savings goals fold to just the name, and stay folded after a reload
await ev(()=>go('s'));await p.waitForTimeout(300);{const k=await ev(()=>G[0].k);await p.click(`[data-gfold="${k}"]`);await p.waitForFunction(k=>document.querySelector(`[data-gfold="${k}"]`).closest('.lnw').querySelector('.gbody').getBoundingClientRect().height<2,k,{timeout:4000}).catch(()=>{});
check('goal folds to its name',await ev(k=>{const w=document.querySelector(`[data-gfold="${k}"]`).closest('.lnw');return[w.classList.contains('folded'),w.querySelector('.gbody').getBoundingClientRect().height<2,localStorage.getItem('kronkoll.gfold').includes(k)]},k),[true,true,true]);
await p.click(`[data-gfold="${k}"]`);await p.waitForTimeout(400);check('goal opens again',await ev(k=>document.querySelector(`[data-gfold="${k}"]`).closest('.lnw').classList.contains('folded'),k),false)}
// Title bar shows Sparar… / Sparat after you change something, and fades again
await ev(()=>{go('b');d_inc.open=true});await p.waitForTimeout(300);await p.fill('#l_inc .am >> nth=0','31000');await p.locator('#l_inc .am >> nth=0').blur();
await p.waitForFunction(()=>savest.classList.contains('on')&&!savest.classList.contains('busy'),null,{timeout:3000}).catch(()=>{});check('save status says Sparat',await ev(()=>savest.textContent),'Sparat');
await p.waitForFunction(()=>!savest.classList.contains('on'),null,{timeout:5000}).catch(()=>{});check('save status fades',await ev(()=>savest.classList.contains('on')),false);
// Accounts: pick or create an account on a row; Budget shows what each account needs and the payday moves
await ev(()=>{go('b');d_inc.open=true});await p.waitForTimeout(200);await openR('#l_inc [data-acc]');await p.click('#l_inc [data-acc] >> nth=0');await p.waitForTimeout(250);await p.fill('#ac_n','Lönekonto');await p.click('#ac_add');await p.waitForTimeout(300);
await ev(()=>d_out.open=true);await p.waitForTimeout(200);await openR('#l_items [data-acc]');await p.click('#l_items [data-acc] >> nth=0');await p.waitForTimeout(250);await p.fill('#ac_n','Räkningskonto');await p.click('#ac_add');await p.waitForTimeout(400);
await ev(()=>scrollTo(0,0));await p.click('#acc_btn');await p.waitForTimeout(300);
{const r=await ev(()=>{const inc=monthData(P.y,P.m).items.find(x=>x.acc);return[ACC.map(a=>a.n).join(','),!!inc,accdd.classList.contains('on'),document.querySelectorAll('#acc_l .ddr').length>=2,!!document.querySelector('.ddm')&&document.querySelector('.ddm').textContent.includes('Räkningskonto')]});check('accounts dropdown shows each account and the payday move',r,['Lönekonto,Räkningskonto',true,true,true,true])}
await p.click('#ttl');await p.waitForTimeout(250);check('dropdown closes on a tap outside',await ev(()=>accdd.classList.contains('on')),false);
await ev(()=>go('h'));await p.waitForTimeout(150);check('accounts button only on Budget',await ev(()=>getComputedStyle(acc_btn).display),'none');
// Amounts take two decimals
await ev(()=>{go('b');d_out.open=true});await p.waitForTimeout(250);await p.fill('#l_items .am >> nth=0','8 500,45');await p.locator('#l_items .am >> nth=0').blur();await p.waitForTimeout(400);
check('amount keeps two decimals',await ev(()=>[document.querySelector('#l_items .am').value,sum_out.textContent.includes(',45')]),['8 500,45',true]);
check('spent and left are rounded',await ev(()=>[b_spent.textContent.includes(','),b_life.textContent.includes(','),h_big.textContent.includes(',')]),[false,false,false]);
// A long row name like "Liseberg julmarknad" fits without being cut
await ev(()=>{go('b');d_var.open=true;editMonth(md=>{md.vars.push({n:'Liseberg julmarknad',a:1250})});buildSheet();render()});await p.waitForTimeout(300);
check('long name fits in a row',await ev(()=>{const i=[...document.querySelectorAll('#l_vars .nm')].find(x=>x.value==='Liseberg julmarknad');return i.scrollWidth<=i.clientWidth+1}),true);
// Överfört by swipe or drag: the row moves to the Överfört group, the header counts it, next month starts unticked
await ev(()=>{go('b');d_out.open=true});await p.waitForTimeout(250);
await ev(()=>{rowRefOf(document.querySelector('#l_items .cgrp.loose [data-grip]'),'items').setDone(true);buildSheet();render()});await p.waitForTimeout(250);
check('transferred row moves to Överfört and is counted',await ev(()=>[dc_items.textContent.startsWith('1 av '),document.querySelectorAll('#l_items .donegrp .lnw').length]),[true,1]);
check('next month starts unticked',await ev(()=>{const d=new Date(P.y,P.m+1,1);return doneSum(monthData(d.getFullYear(),d.getMonth())).d}),0);
await ev(()=>{rowRefOf(document.querySelector('#l_items .donegrp [data-grip]'),'items').setDone(false);buildSheet();render()});await p.waitForTimeout(250);check('it can be moved back',await ev(()=>dc_items.textContent.startsWith('0 av')),true);
// Categories: create one, drag a row into it with the grip, fold it, remove it (rows stay)
await p.click('[data-newcat="items"]');await p.waitForTimeout(250);await p.keyboard.type('Boende');await ev(()=>document.activeElement.blur());await p.waitForTimeout(900);
{const n0=await ev(()=>document.querySelectorAll('#l_items .lnw').length);const g=p.locator('#l_items .cgrp.loose [data-grip]').last();await openR('#l_items .cgrp.loose .lnw:last-child [data-grip]');await ev(()=>document.activeElement.blur());await g.scrollIntoViewIfNeeded();const gb=await g.boundingBox(),tb=await p.locator('#l_items .cgrp.cat .chead').first().boundingBox();
await p.mouse.move(gb.x+gb.width/2,gb.y+gb.height/2);await p.mouse.down();await p.mouse.move(gb.x+40,(gb.y+tb.y)/2,{steps:6});await p.mouse.move(tb.x+120,tb.y+tb.height/2,{steps:8});await p.mouse.up();await p.waitForTimeout(400);
check('row dragged into the category',await ev(()=>[CATS.items[0].n,document.querySelectorAll('#l_items .cgrp.cat .lnw').length,document.querySelectorAll('#l_items .lnw').length]),['Boende',1,n0]);
await p.click('[data-cfold^="items|c"]');await p.waitForTimeout(400);check('category folds',await ev(()=>document.querySelector('#l_items .cgrp.cat').classList.contains('folded')),true);await p.click('[data-cfold^="items|c"]');await p.waitForTimeout(300);
await p.click('[data-cdel^="items|"]');await p.click('[data-cdel^="items|"]');await p.waitForFunction(()=>!CATS.items.length,null,{timeout:4000}).catch(()=>{});
check('category removed, rows kept',await ev(()=>[CATS.items.length,document.querySelectorAll('#l_items .lnw').length]),[0,n0])}
// Touch: while typing, a tap elsewhere only closes the keyboard; the next tap acts. Buttons in the same form work at once.
{const c3=await b.newContext({viewport:{width:384,height:760},hasTouch:true,isMobile:true,serviceWorkers:'block'});await c3.addInitScript(()=>{try{localStorage.setItem('kronkoll.welcome','1');localStorage.setItem('kronkoll.armTips','3')}catch(e){}});const q=await c3.newPage();q.on('pageerror',e=>errs.push(e.message));
await q.goto('http://localhost:'+srv.address().port+'/');await q.waitForTimeout(2600);await q.evaluate(()=>{go('b');d_out.open=true});await q.waitForTimeout(300);const fe=()=>q.evaluate(()=>document.activeElement.id||document.activeElement.tagName);
const openIx=()=>q.evaluate(()=>[...document.querySelectorAll('#l_items .lnw')].findIndex(w=>w.classList.contains('open')));
await q.locator('#l_items .nm').nth(0).tap({force:true});await q.waitForTimeout(150);check('first tap on a closed row opens it without the keyboard',[await fe(),await openIx()],['BODY',0]);
await q.locator('#l_items .nm').nth(0).tap();await q.waitForTimeout(150);check('second tap on the name edits it',await fe(),'items_n0');
await q.locator('#l_items .nm').nth(2).tap({force:true});await q.waitForTimeout(150);check('tap on another row only unfocuses',await fe(),'BODY');
await q.locator('#l_items .am').nth(2).tap({force:true});await q.waitForTimeout(150);check('tapping the price of a closed row opens it too',[await fe(),await openIx()],['BODY',2]);
await q.locator('#l_items .nm').nth(2).tap();await q.waitForTimeout(150);check('next tap focuses it',await fe(),'items_n2');
await q.locator('#l_items .am').nth(2).tap();await q.waitForTimeout(150);check('field in the same row focuses at once',await fe(),'items_a2');await q.locator('#l_items .nm').nth(2).tap();await q.waitForTimeout(150);
await q.locator('nav [data-go="h"]').tap();await q.waitForTimeout(150);check('tab tap while typing does nothing',await q.evaluate(()=>[tab,document.activeElement.tagName]),['b','BODY']);
{const cdp=await c3.newCDPSession(q);await q.evaluate(()=>{d_out.open=true;document.activeElement.blur&&document.activeElement.blur()});await q.waitForTimeout(300);const r=await q.locator('#l_items .cgrp.loose .lnw').first().boundingBox();const y=r.y+20,x0=r.x+60;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y}]});for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+i*22,y}]});await q.waitForTimeout(16)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await q.waitForFunction(()=>doneSum(cur()).d===1,null,{timeout:5000}).catch(()=>{});check('swipe right moves an expense to Överfört',await q.evaluate(()=>[doneSum(cur()).d,document.querySelectorAll('#l_items .donegrp .lnw').length]),[1,1])}
await q.locator('#s_amt').tap();await q.keyboard.type('250');const d0=await q.evaluate(()=>deps.length);await q.locator('#s_add').tap();await q.waitForTimeout(400);check('button in the same form works in one tap',await q.evaluate(()=>deps.length),d0+1);await c3.close()}
// v4.5: Utgifter, purchases on variable expenses, one-line rows, reorder, payday, goal progress, chip fade
{const c4=await b.newContext({viewport:{width:384,height:900},colorScheme:'light',serviceWorkers:'block'});const r=await c4.newPage();r.on('pageerror',e=>errs.push(e.message));r.setDefaultTimeout(8000);
await r.goto('http://localhost:'+srv.address().port+'/');await r.waitForSelector('#wl.on');await r.click('#wl_ex');await r.waitForTimeout(400);const e4=(f,a)=>r.evaluate(f,a);
const oR=async s=>{await r.locator(s).first().locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," lnw ")][1]').locator('.nm').click({force:true});await r.waitForTimeout(80)};
await e4(()=>{go('b');d_inc.open=false;d_var.open=true});await r.waitForTimeout(300);
check('Spenderat is now Utgifter',await e4(()=>document.querySelector('[data-i="spentL"]').textContent),'Utgifter');
check('rows are one line at rest',await e4(()=>[...document.querySelectorAll('#l_vars .rmeta')].map(m=>getComputedStyle(m).display)),['none','none','none']);
await r.locator('#l_vars .nm').first().click({force:true});await r.waitForTimeout(120);
check('tapping a row opens its details',await e4(()=>[...document.querySelectorAll('#l_vars .rmeta')].map(m=>getComputedStyle(m).display)),['flex','none','none']);
await r.locator('#l_vars .nm').first().click({force:true});await r.waitForTimeout(100);await r.locator('#l_vars .lnw.open [data-rfold]').click();await r.waitForTimeout(150);check('the chevron folds the row',await e4(()=>document.querySelectorAll('#b .lnw.open').length),0);
await r.locator('#l_vars .nm').first().click({force:true});await r.waitForTimeout(100);
await r.mouse.click(4,200);await r.waitForTimeout(100);check('a tap outside closes the row',await e4(()=>document.querySelectorAll('#b .lnw.open').length),0);
{await oR('#l_vars .cgrp.loose .lnw:nth-child(3) [data-grip]');await e4(()=>document.activeElement.blur());const g=r.locator('#l_vars .lnw.open [data-grip]');await g.scrollIntoViewIfNeeded();const gb=await g.boundingBox(),tb=await r.locator('#l_vars .lnw').first().boundingBox();
await r.mouse.move(gb.x+gb.width/2,gb.y+gb.height/2);await r.mouse.down();await r.mouse.move(gb.x+20,tb.y+tb.height*0.6,{steps:6});await r.mouse.move(gb.x+20,tb.y+tb.height*0.25,{steps:4});
check('a line shows where the row lands',await e4(()=>!!document.querySelector('#l_vars .dropline')&&document.querySelector('#l_vars .dropline').nextElementSibling.querySelector('.nm').value),'Mat');
await r.mouse.up();await r.waitForTimeout(300);
check('dragging within a group changes the order',await e4(()=>[[...document.querySelectorAll('#l_vars .nm')].map(x=>x.value),RULES.find(x=>x.n==='Nöjen').o,!!document.querySelector('.dropline')]),[['Nöjen','Mat','Transport'],0,false])}
await r.locator('#l_vars .nm').nth(2).click({force:true});await r.waitForTimeout(100);await r.locator('#l_vars .lnw.open [data-done]').click();await r.waitForTimeout(250);
check('Överfört button marks it but leaves the row in place',await e4(()=>{const o=document.querySelector('#l_vars .lnw.open');return[!!o&&o.closest('[data-drop]').dataset.drop,o&&o.querySelector('.nm').value,!!o&&!!o.querySelector('.rtools>[data-done]:first-child.good'),o&&o.classList.contains('isdone'),dc_vars.textContent.startsWith('1 av 3')]}),['vars|','Transport',true,true,true]);
check('row tools are equal tiles',await e4(()=>{const w=[...document.querySelectorAll('#l_vars .lnw.open .rt')].map(b=>Math.round(b.getBoundingClientRect().width));return[w.length,new Set(w).size,document.querySelectorAll('[data-buy],#bp').length]}),[3,1,0]);
await e4(()=>document.querySelector('#l_vars .lnw.open [data-done]').click());await r.waitForTimeout(250);check('and back again',await e4(()=>[document.querySelector('#l_vars .lnw.open').closest('[data-drop]').dataset.drop,document.querySelector('#l_vars .lnw.open').classList.contains('isdone')]),['vars|',false]);
check('payday: month starts on payday, weekend moves it to Friday',await e4(()=>{const o=[];const T=(d,pd)=>{NOW=new Date(d);S.payday=pd;const m=thisMonth(),n=payDay()?nextPay():null;return mk(m.y,m.m)+(n?' '+isoOf(n)+' '+daysTo(n):'')};
  o.push(T('2026-11-30T10:00',25),T('2026-11-24T10:00',25),T('2026-10-22T10:00',25),T('2026-12-25T09:00',25),T('2026-11-30T10:00',0));return o}),['2026_12 2026-12-25 25','2026_11 2026-11-25 1','2026_10 2026-10-23 1','2027_01 2027-01-25 31','2026_11']);
check('per day counts to payday, and says 1 dag',await e4(()=>{NOW=new Date('2026-11-30T10:00');S.payday=25;render();const a=h_day.textContent,b_=h_lbl.textContent;NOW=new Date('2026-11-24T10:00');render();const c=h_day.textContent;S.payday=0;NOW=new Date();render();return[b_,/per dag i 25 dagar till lönen 25 dec$/.test(a),/i 1 dag till lönen 25 nov$/.test(c)]}),['Kvar att leva på i december',true,true]);
await e4(()=>{go('s')});await r.waitForTimeout(200);await r.fill('#gt_buf','10000');await r.fill('#gs_buf','2500');await r.waitForTimeout(200);
check('goal shows how far it has come',await e4(()=>[document.querySelector('#gp_buf .gpt').textContent,document.querySelector('#gp_buf small').textContent.startsWith('Sätt in pengar')]),['2 500 kr av 10 000 kr25 %',true]);
await e4(()=>{go('b');s_pot.value='buf';potPicked=true});await r.fill('#s_amt','3000');await r.click('#s_add');await r.waitForTimeout(300);await e4(()=>go('s'));await r.waitForTimeout(200);
check('goal says when it is done at this pace',await e4(()=>[document.querySelector('#gp_buf .gpt').textContent,/^Klart i \S+ \d{4} om du sparar som de senaste 3 månaderna \(1 000 kr i månaden\)\.$/.test(document.querySelector('#gp_buf small').textContent.replace(/\s/g,' '))]),['5 500 kr av 10 000 kr55 %',true]);
await r.click('#gd_buf');await r.waitForTimeout(200);check('goal date opens the calendar',await e4(()=>dp.classList.contains('on')),true);await r.click('#dp_no');await r.waitForTimeout(150);
{const t0=new Date(),dd=new Date(t0.getFullYear(),t0.getMonth()+6,28),iso=dd.getFullYear()+'-'+String(dd.getMonth()+1).padStart(2,'0')+'-28',n=6+(28>=t0.getDate()?1:0),per=Math.round(4500/n).toLocaleString('sv-SE')+' kr';
await e4(iso=>{const b=document.getElementById('gd_buf');b.value=iso;b.dispatchEvent(new Event('change',{bubbles:true}))},iso);await r.waitForTimeout(250);
check('goal with a date says how much to save each month',await e4(()=>{const g=document.querySelector('#gp_buf .gneed');return[G.find(x=>x.k==='buf').d,g&&g.querySelector('b').textContent.replace(/\s/g,' '),g&&g.querySelector('small').textContent.replace(/\s/g,' ').startsWith('i ')]}),[iso,per.replace(/\s/g,' '),true]);
await e4(()=>{const b=document.getElementById('gd_buf');b.value='2020-01-01';b.dispatchEvent(new Event('change',{bubbles:true}))});await r.waitForTimeout(250);
check('a passed date says so',await e4(()=>!!document.querySelector('#gp_buf .gneed.late')),true)}
await e4(()=>{G.push({k:'c8',n:'Resa till Japan'},{k:'c9',n:'Ny cykel till sommaren'});saveGoals();buildGoals();render();scrollTo(0,0)});await r.waitForFunction(()=>!PEND.has('goals'),null,{timeout:5000}).catch(()=>{});await r.waitForTimeout(300);
const fade=()=>e4(()=>[s_chips.classList.contains('fl'),s_chips.classList.contains('fr')]);check('goal chips fade at the right edge',await fade(),[false,true]);
await e4(()=>{s_chips.scrollLeft=s_chips.scrollWidth});await r.waitForFunction(()=>s_chips.classList.contains('fl')&&!s_chips.classList.contains('fr'),null,{timeout:5000}).catch(()=>{});check('and at the left edge when scrolled',await fade(),[true,false]);await c4.close()}
check('no page errors',errs,[]);await b.close();srv.close();if(fails){console.log('FAILED:',fails);process.exit(1)}console.log('All checks passed')})().catch(e=>{console.error(e);process.exit(1)});
