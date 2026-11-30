/* Savings goals: how far each one has come, and when it is reached at the pace of the last three months. */
function goalSaved(g){return(g.s||0)+deps.filter(d=>(d.pot||"")===g.k).reduce((s,d)=>s+d.amount,0)}
function goalPace(g){const from=Date.now()-91*864e5;return deps.filter(d=>(d.pot||"")===g.k&&d.at>=from).reduce((s,d)=>s+d.amount,0)/3}
function goalEta(rem,pace){if(rem<=0)return"";if(!(pace>0))return tx("Sätt in pengar på målet, så räknar appen ut när det är klart.","Put money towards the goal and the app works out when it is done.");
  const n=Math.ceil(rem/pace);if(n>600)return tx("Mer än 50 år kvar i den här takten.","More than 50 years to go at this pace.");
  const d=new Date(NOW.getFullYear(),NOW.getMonth()+n,1);return tx(`Klart i ${mn(d.getMonth()).toLowerCase()} ${d.getFullYear()} om du sparar som de senaste 3 månaderna (${krr(pace)} i månaden).`,`Done in ${mn(d.getMonth())} ${d.getFullYear()} if you save like the last 3 months (${krr(pace)} a month).`)}
function paintGoalProg(bufTarget){G.forEach(g=>{const el=$("gp_"+g.k);if(!el)return;const got=goalSaved(g),tg=g.t||(g.k==="buf"?bufTarget:0);
  if(!tg){el.innerHTML=`<small>${tx("Skriv ett mål nedan för att se hur långt du har kommit.","Enter a target below to see how far you have come.")}</small>`;return}
  const p=Math.max(0,Math.min(1,got/tg)),done=got>=tg;
  el.innerHTML=`<div class="gpt"><span><b>${krr(Math.max(0,got))}</b> ${tx("av","of")} ${krr(tg)}</span><b class="${done?"ok":""}">${done?"✓ ":""}${pc(p)}</b></div><div class="sbar${done?" hit":""}"><i style="width:${p*100}%"></i></div><small>${done?tx("Målet är nått.","The goal is reached."):goalEta(tg-got,goalPace(g))}</small>`})}
/* The goal chips on Sparande scroll sideways: the edges fade when there is more to see that way. */
function chipFade(){const c=$("s_chips");if(!c)return;const m=c.scrollWidth-c.clientWidth;c.classList.toggle("fl",c.scrollLeft>2);c.classList.toggle("fr",m>2&&c.scrollLeft<m-2)}
$("s_chips").addEventListener("scroll",chipFade,{passive:true});addEventListener("resize",chipFade);
