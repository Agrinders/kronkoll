/* "Använt": log what you actually spend on a variable expense (food, fuel, fun) and see it against the planned amount.
   Rules keep {monthKey: [{a, d, n}]} in `spent`; one-off rows keep the list itself. Only spending over the plan lowers
   what is left to live on, since the planned amount is already counted. */
function spL(l){return l.filter(x=>x&&typeof x.a==="number").map(x=>({a:x.a,d:String(x.d||""),...(x.n?{n:String(x.n)}:{})}))}
function spentSum(r){return(r.spent||[]).reduce((s,x)=>s+(+x.a||0),0)}
function varsUse(md){let spent=0,over=0,plan=0;md.vars.forEach(r=>{if(r.skip)return;const u=spentSum(r),a=r.a||0;plan+=a;spent+=u;over+=Math.max(0,u-a)});return{spent,over,plan}}
function cartSvg(){return'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.6a1.5 1.5 0 0 0 1.5-1.1L20 9H6.6"/><circle cx="10" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/></svg>'}
/* A thin bar under a variable expense once something is logged; red when it goes over. */
function spendBar(r){const u=spentSum(r),a=r.a||0;if(!u||r.skip)return"";return`<div class="spb${u>a?" over":""}" aria-hidden="true"><i style="width:${a?Math.min(100,u/a*100):100}%"></i></div>`}
function buyChip(r,key){if(r.skip)return"";const u=spentSum(r),a=r.a||0;
  return`<button class="accb buyb${u?" on":""}${u>a?" over":""}" data-buy="vars" ${key}>${cartSvg()}${u?tx(`Använt ${krr(u).replace(" kr","")} av ${krr(a)}`,`Used ${krr(u).replace(" kr","")} of ${krr(a)}`):tx("Köp","Purchases")}</button>`}

/* The purchase sheet. */
function bpRef(b){const rid=b.dataset.rid,ix=b.dataset.ix,k=mk(P.y,P.m);
  if(rid){const R=()=>RULES.find(x=>x.id===rid);return{name:()=>(R()||{}).n||"",plan:()=>R()?amtOf(R(),k):0,list:()=>{const r=R();return r&&r.spent&&r.spent[k]||[]},
    set:l=>{const r=R();if(!r)return;r.spent={...(r.spent||{})};if(l.length)r.spent[k]=l;else delete r.spent[k];if(!Object.keys(r.spent).length)delete r.spent;saveRule(r)}}}
  const it=()=>rawMonth(P.y,P.m).vars[+ix]||{};
  return{name:()=>it().n||"",plan:()=>it().a||0,list:()=>it().spent||[],set:l=>editMonth(md=>{const x=md.vars[+ix];if(!x)return;if(l.length)x.spent=l;else delete x.spent})}}
function openBP(b){BP=bpRef(b);$("bp_a").value="";$("bp_n").value="";
  $("bp_n").placeholder=tx("Vad? (valfritt)","What? (optional)");$("bp_a").setAttribute("aria-label",tx("Belopp","Amount"));$("bp_n").setAttribute("aria-label",tx("Vad du köpte","What you bought"));
  $("bp_add").textContent=tx("Lägg till köp","Add purchase");$("bp_no").textContent=tx("Klar","Done");paintBP();$("bp").classList.add("on");
  setTimeout(()=>{if(BP)$("bp_a").focus()},60)}
function paintBP(){if(!BP)return;const l=BP.list(),u=l.reduce((s,x)=>s+x.a,0),a=BP.plan(),n=BP.name(),mName=mn(P.m).toLowerCase();
  $("bp_t").textContent=n?tx(`Köp på ${n}`,`Purchases on ${n}`):tx("Köp","Purchases");
  $("bp_sum").innerHTML=u?tx(`Använt <b>${kr(u)}</b> av ${kr(a)} i ${mName}. `,`Used <b>${kr(u)}</b> of ${kr(a)} in ${mn(P.m)}. `)+(u<=a?tx(`${kr(a-u)} kvar.`,`${kr(a-u)} left.`):`<span class="er">${tx(`Över med ${kr(u-a)}.`,`Over by ${kr(u-a)}.`)}</span>`)
    :tx(`Inga köp än i ${mName}. Skriv beloppet när du har handlat, så ser du hur mycket som är kvar av ${kr(a)}.`,`No purchases yet in ${mn(P.m)}. Enter the amount after you shop to see how much is left of ${kr(a)}.`);
  const bar=$("bp_bar");bar.classList.toggle("hide",!u);bar.classList.toggle("over",u>a);bar.firstChild.style.width=(a?Math.min(100,u/a*100):100)+"%";
  $("bp_l").innerHTML=l.map((x,i)=>`<div class="bprow"><span>${x.n?esc(x.n):x.d?shortD(x.d):""}${x.n&&x.d?`<small>${shortD(x.d)}</small>`:""}</span><b>${kr(x.a)}</b><button class="x" data-bpdel="${i}" aria-label="${t("del")}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg></button></div>`).join("")}
function closeBP(){$("bp").classList.remove("on");BP=null;if(document.activeElement&&document.activeElement.closest("#bp"))document.activeElement.blur()}
function addBP(){if(!BP)return;const a=parseA($("bp_a").value),n=$("bp_n").value.trim();if(!(a>0)){$("bp_a").focus();return}
  BP.set([{a,d:todayISO(),...(n?{n}:{})},...BP.list()]);$("bp_a").value="";$("bp_n").value="";paintBP();buildSheet();render();$("bp_a").focus()}
$("bp_add").onclick=addBP;$("bp_no").onclick=closeBP;
$("bp").addEventListener("click",e=>{if(e.target===$("bp"))closeBP()});
["bp_a","bp_n"].forEach(id=>$(id).addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();addBP()}}));
$("bp_a").addEventListener("blur",()=>{const v=parseA($("bp_a").value);$("bp_a").value=v?fmtA(v):""});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-buy]");if(b&&!e.defaultPrevented)openBP(b)});
document.addEventListener("click",e=>{const d=e.target.closest&&e.target.closest("[data-bpdel]");if(!d||!BP)return;const i=+d.dataset.bpdel;
  animOut(d.closest(".bprow"),()=>{if(!BP)return;const l=[...BP.list()];l.splice(i,1);BP.set(l);paintBP();buildSheet();render()})});
/* Under the Rörliga utgifter heading: how much of the plan is used. */
function renderUseHead(){const u=varsUse(cur()),el=$("du_vars");if(!el)return;el.innerHTML=u.spent?`<span title="${tx(`Använt ${krr(u.spent)} av ${krr(u.plan)}`,`Used ${krr(u.spent)} of ${krr(u.plan)}`)}">${tx(`Använt ${krr(u.spent)}`,`Used ${krr(u.spent)}`)}</span><i class="dcbar${u.spent>u.plan?" over":""}"><i style="width:${u.plan?Math.min(100,Math.round(u.spent/u.plan*100)):100}%"></i></i>`:"";el.classList.toggle("hide",!u.spent)}
