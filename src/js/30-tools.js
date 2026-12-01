/* The tools under an open budget row: equal tiles with an icon and a short word, so they line up and keep their size
   whatever you choose. The full text (dates, account names, how often) is in the label for screen readers and on hover. */
function rtIcon(n){const P_={buy:'<path d="M3.5 5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.6a1.5 1.5 0 0 0 1.5-1.1L20 9H6.6"/><circle cx="10" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>',
  done:'<circle cx="12" cy="12" r="8.5"/>',doneOn:'<circle cx="12" cy="12" r="9" class="fillc"/><path d="m8 12.3 2.8 2.8 5.2-5.6"/>',
  rep:'<path d="M17 3.5l3 3-3 3"/><path d="M20 6.5H8.5A4.5 4.5 0 0 0 4 11v.5"/><path d="M7 20.5l-3-3 3-3"/><path d="M4 17.5h11.5A4.5 4.5 0 0 0 20 13v-.5"/>',
  once:'<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  skip:'<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>',
  acc:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17"/>'};return`<svg viewBox="0 0 24 24" aria-hidden="true">${P_[n]}</svg>`}
function rtile(cls,attrs,icon,word,label){return`<button class="rt${cls?" "+cls:""}" ${attrs} aria-label="${esc(label)}" title="${esc(label)}">${icon}<span>${esc(word)}</span></button>`}
function rowTools(rw,r,key){let h="";
  if(rw==="vars"&&!r.skip){const u=spentSum(r),a=r.a||0;
    h+=rtile(u>a?"on over":u?"on":"",`data-buy="vars" ${key}`,rtIcon("buy"),u?krr(u):tx("Köp","Buy"),u?tx(`Använt ${krr(u)} av ${krr(a)}, tryck för köp`,`Used ${krr(u)} of ${krr(a)}, tap for purchases`):tx("Lägg till köp","Add purchase"))}
  if(rw!=="inc"&&!r.skip){const on=!!r.done;
    h+=rtile(on?"good":"",`data-done="${rw}" ${key} aria-pressed="${on}"`,rtIcon(on?"doneOn":"done"),tx("Överfört","Transferred"),on?tx(`Överfört ${shortD(r.done)}, tryck för att ångra`,`Transferred ${shortD(r.done)}, tap to undo`):tx("Markera som överfört","Mark as transferred"))}
  const f=r.skip?"skip":r.rid?r.freq:"o",word=f==="skip"?tx("Pausad","Paused"):f==="m"?tx("Månad","Monthly"):f==="q"?tx("Kvartal","Quarterly"):f==="y"?tx("År","Yearly"):tx("Engång","One time");
  h+=rtile(f==="skip"?"skip":"",(r.skip?`data-rdel="${r.rid}"`:`data-rs="${rw}"`)+" "+key,rtIcon(f==="skip"?"skip":f==="o"?"once":"rep"),word,chip(r));
  const ac=r.acc&&accOf(r.acc);
  h+=rtile(ac?"on":"",`data-acc="${rw}" ${key}`,ac?`<i class="accdot" style="background:${accCol(ac.k)}"></i>`:rtIcon("acc"),ac?ac.n:tx("Konto","Account"),ac?(rw==="inc"?tx(`Kommer in på ${ac.n}`,`Arrives on ${ac.n}`):tx(`Betalas från ${ac.n}`,`Paid from ${ac.n}`)):tx("Välj konto","Choose account"));
  return`<div class="rtools">${h}</div><button class="rfold" data-rfold aria-label="${tx("Fäll ihop raden","Collapse the row")}" title="${tx("Fäll ihop","Collapse")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 14.5 5.5-5.5 5.5 5.5"/></svg></button>`}
function migrateArc(){try{if(localStorage.getItem("kronkoll.arcmig"))return;localStorage.setItem("kronkoll.arcmig","1")}catch(e){return}
  histMute++;setTimeout(()=>histMute--,800);
  RULES.forEach(r=>{const ks=Object.keys(r.done||{});if(ks.length&&ks.some(k=>!(r.arc||{})[k])){r.arc={...(r.arc||{})};ks.forEach(k=>r.arc[k]=1);saveRule(r)}});
  Object.keys(PM).forEach(k=>{const w=PM[k];if(RW.some(t=>(w[t]||[]).some(x=>x.done&&!x.arc))){const[y,m]=k.split("_").map(Number);editMonth(md=>RW.forEach(t=>(md[t]||[]).forEach(x=>{if(x.done)x.arc=1})),y,m-1)}})}
