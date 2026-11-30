/* Categories in Budget, drag and drop between them, and swipe right for "Överfört".
   - Each section (income, fixed, variable) has its own categories, stored in one "cats" doc. A row keeps its category in `cat`.
   - Rows are dragged by the grip at the start of their second line, onto a category, the uncategorised list or Överfört.
   - Swiping a fixed or variable expense to the right marks it transferred for this month; it then sits in the folded
     "Överfört" group at the bottom. Swiping it right again (or dragging it out) brings it back. */
const CF=new Set(),DOPEN=new Set();try{JSON.parse(localStorage.getItem("kronkoll.cfold")||"[]").forEach(k=>CF.add(k))}catch(e){}
const saveCF=()=>{try{localStorage.setItem("kronkoll.cfold",JSON.stringify([...CF]))}catch(e){}};
const catOf=(rw,k)=>CATS[rw].find(c=>c.k===k);
/* Row order: rows keep a number `o` once they have been dragged; rows without one keep their old order after them. */
function ordOf(x){return typeof x.r.o==="number"?x.r.o:1e6+x.i}
function saveCats(){leaveExample();if(!col)return;catsDirty=true;later("cats",()=>{catsDirty=false;col.doc("cats").set({kind:"cats",...CATS}).catch(()=>toast(t("tFail")))},150)}
const chev='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

/* Build one section's list: uncategorised rows, then each category, then Överfört (fixed and variable only). */
function groupRows(rw,rows,one){const sum=l=>l.reduce((s,x)=>s+(x.r.skip?0:x.r.a||0),0),all=rows.map((r,i)=>({r,i})).sort((a,b)=>ordOf(a)-ordOf(b)),isDone=x=>rw!=="inc"&&x.r.done&&x.r.arc&&!x.r.skip;
  const live=all.filter(x=>!isDone(x)),done=all.filter(isDone),inCat=k=>live.filter(x=>x.r.cat===k),loose=live.filter(x=>!x.r.cat||!catOf(rw,x.r.cat));
  const info=l=>l.length?`${l.length} · ${kr(sum(l))}`:"";
  let h=`<div class="cgrp loose" data-drop="${rw}|">${loose.map(x=>one(x.r,x.i)).join("")}</div>`;
  CATS[rw].forEach(c=>{const l=inCat(c.k),f=CF.has(rw+"|"+c.k);
    h+=`<div class="cgrp cat${f?" folded":""}" data-drop="${rw}|${esc(c.k)}"><div class="chead"><button class="cfold" data-cfold="${rw}|${esc(c.k)}" aria-expanded="${!f}" aria-label="${f?tx("Visa kategorin","Show category"):tx("Fäll ihop kategorin","Fold category")}">${chev}</button><input class="cname" data-cname="${rw}|${esc(c.k)}" value="${esc(c.n)}" maxlength="30" placeholder="${tx("Kategorinamn","Category name")}" aria-label="${tx("Kategorinamn","Category name")}"><span class="csum">${info(l)}</span><button class="x" data-cdel="${rw}|${esc(c.k)}" aria-label="${tx("Ta bort kategorin","Remove category")}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg></button></div><div class="cbody"${f?" inert":""}><div>${l.map(x=>one(x.r,x.i)).join("")||`<p class="cempty">${tx("Dra hit rader med greppet ⠿, eller lägg till en ny.","Drag rows here with the ⠿ grip, or add a new one.")}</p>`}<button class="lnk cadd" data-add="${rw}" data-incat="${esc(c.k)}">${t("newLine")}</button></div></div></div>`});
  if(rw!=="inc"&&done.length){const o=DOPEN.has(rw);
    h+=`<div class="cgrp donegrp${o?"":" folded"}" data-drop="${rw}|__done"><div class="chead"><button class="cfold" data-cfold="${rw}|__done" aria-expanded="${o}">${chev}</button><b class="cname donet">✓ ${tx("Överfört","Transferred")}</b><span class="csum">${info(done)}</span></div><div class="cbody"${o?"":" inert"}><div>${done.map(x=>one(x.r,x.i)).join("")}<p class="cempty">${tx("Svep åt höger för att flytta tillbaka.","Swipe right to move back.")}</p></div></div></div>`}
  else if(rw!=="inc")h+=`<div class="cgrp donegrp ghost" data-drop="${rw}|__done"></div>`;
  return h}

/* What a grip or row refers to, and how to change its category or its Överfört tick. */
function rowRefOf(el,rw){const rid=el.dataset.rid,ix=el.dataset.ix,k=mk(P.y,P.m);
  if(rid){const r=RULES.find(x=>x.id===rid);return{rw,setO:n=>{if(r&&r.o!==n){r.o=n;saveRule(r)}},setCat:c=>{if(!r)return;if(c)r.cat=c;else delete r.cat;saveRule(r)},setDone:on=>{if(!r)return;r.done={...(r.done||{})};r.arc={...(r.arc||{})};if(on){r.done[k]=r.done[k]||todayISO();r.arc[k]=1}else{delete r.done[k];delete r.arc[k]}saveRule(r)}}}
  return{rw,setO:n=>{const x=rawMonth(P.y,P.m)[rw][+ix];if(x&&x.o!==n)editMonth(md=>{const y=md[rw][+ix];if(y)y.o=n})},setCat:c=>editMonth(md=>{const x=md[rw][+ix];if(!x)return;if(c)x.cat=c;else delete x.cat}),setDone:on=>editMonth(md=>{const x=md[rw][+ix];if(!x)return;if(on){x.done=x.done||todayISO();x.arc=1}else{delete x.done;delete x.arc}})}}

/* New category, rename, remove, fold. */
document.addEventListener("click",e=>{if(!e.target.closest)return;
  const nc=e.target.closest("[data-newcat]");if(nc){const rw=nc.dataset.newcat,c={k:"c"+Date.now().toString(36),n:""};CATS[rw].push(c);saveCats();buildSheet();render();
    const f=document.querySelector(`[data-cname="${rw}|${c.k}"]`);if(f)f.focus();return}
  const cf=e.target.closest("[data-cfold]");if(cf){const[rw,k]=cf.dataset.cfold.split("|");
    if(k==="__done"){DOPEN.has(rw)?DOPEN.delete(rw):DOPEN.add(rw)}else{const id=rw+"|"+k;CF.has(id)?CF.delete(id):CF.add(id);saveCF()}
    const g=cf.closest(".cgrp"),f=g.classList.toggle("folded");cf.setAttribute("aria-expanded",String(!f));g.querySelector(".cbody").inert=f;return}
  const cd=e.target.closest("[data-cdel]");if(cd){const[rw,k]=cd.dataset.cdel.split("|");
    animOut(cd.closest(".cgrp"),()=>{CATS[rw]=CATS[rw].filter(c=>c.k!==k);saveCats();
      RULES.forEach(r=>{if(r.t===rw&&r.cat===k){delete r.cat;saveRule(r)}});
      Object.keys(PM).forEach(m_=>{if((PM[m_][rw]||[]).some(x=>x.cat===k)){const[y,m]=m_.split("_").map(Number);editMonth(md=>(md[rw]||[]).forEach(x=>{if(x.cat===k)delete x.cat}),y,m-1)}});
      buildSheet();render();toast(tx("Kategorin borttagen. Raderna finns kvar.","Category removed. The rows are kept."),"del")});return}});
document.addEventListener("change",e=>{const n=e.target.closest&&e.target.closest("[data-cname]");if(!n||n.tagName!=="INPUT")return;const[rw,k]=n.dataset.cname.split("|"),c=catOf(rw,k);if(!c)return;c.n=n.value.trim();saveCats()});

/* Drag by the grip: a floating copy follows the finger or mouse, the group under it lights up, a line shows where the row
   will land, and dropping moves it there (also within the same group, to change the order). */
let DR=null;
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-grip]");if(!g||e.button>0)return;e.preventDefault();
  const row=g.closest(".lnw"),r=row.getBoundingClientRect(),ghost=row.cloneNode(true);ghost.className="lnw dragghost";ghost.style.width=r.width+"px";ghost.querySelectorAll("input,button").forEach(x=>x.tabIndex=-1);
  document.body.appendChild(ghost);const line=document.createElement("div");line.className="dropline";DR={g,row,ghost,line,rw:g.dataset.grip,dy:e.clientY-r.top,x:r.left,over:null,cont:null,before:null,id:e.pointerId};row.classList.add("dragging");moveDR(e);
  try{g.setPointerCapture(e.pointerId)}catch(_){}tick&&tick()});
function moveDR(e){if(!DR)return;const z=parseFloat(getComputedStyle(document.body).zoom)||1;DR.ghost.style.transform=`translate(${DR.x/z}px,${(e.clientY-DR.dy)/z}px)`;
  DR.ghost.hidden=true;const el=document.elementFromPoint(e.clientX,e.clientY);DR.ghost.hidden=false;
  const tgt=el&&el.closest(`[data-drop^="${DR.rw}|"]`);if(DR.over!==tgt){if(DR.over)DR.over.classList.remove("dropon");DR.over=tgt;if(tgt)tgt.classList.add("dropon")}
  let cont=null,before=null;if(tgt&&!tgt.classList.contains("folded")&&!tgt.dataset.drop.endsWith("|__done")){cont=tgt.classList.contains("loose")?tgt:tgt.querySelector(".cbody>div");
    if(cont){before=[...cont.children].find(el=>el.classList.contains("lnw")&&el!==DR.row&&(b=>e.clientY<b.top+b.height/2)(el.getBoundingClientRect()))||null;
      const ref=before||cont.querySelector(":scope>.cadd,:scope>.cempty");if(DR.line.parentNode!==cont||DR.line.nextSibling!==ref)cont.insertBefore(DR.line,ref)}}
  if(!cont&&DR.line.parentNode)DR.line.remove();DR.cont=cont;DR.before=before;
  const H=innerHeight;if(e.clientY<90)scrollBy(0,-12);else if(e.clientY>H-110)scrollBy(0,12)}
document.addEventListener("pointermove",e=>{if(DR&&e.pointerId===DR.id){e.preventDefault();moveDR(e)}},{passive:false});
function endDR(e,cancel){if(!DR)return;const d=DR;DR=null;d.ghost.remove();d.line.remove();d.row.classList.remove("dragging");if(d.over)d.over.classList.remove("dropon");
  if(cancel||!d.over)return;const k=d.over.dataset.drop.split("|")[1],ref=rowRefOf(d.g,d.rw),wasDone=d.row.classList.contains("isarc");
  if(k==="__done"){if(!wasDone){ref.setDone(true);flashDone()}}
  else{if(wasDone)ref.setDone(false);ref.setCat(k);
    if(d.cont){const rows=[...d.cont.children].filter(el=>el.classList.contains("lnw")&&el!==d.row),at=d.before?rows.indexOf(d.before):-1;rows.splice(at<0?rows.length:at,0,d.row);
      rows.forEach((el,n)=>{const g=el.querySelector("[data-grip]");if(g)rowRefOf(g,d.rw).setO(n*10)})}}
  if(k&&k!=="__done"){CF.delete(d.rw+"|"+k);saveCF()}buildSheet();render()}
document.addEventListener("pointerup",e=>{if(DR&&e.pointerId===DR.id)endDR(e,false)});
document.addEventListener("pointercancel",e=>{if(DR&&e.pointerId===DR.id)endDR(e,true)});

/* Swipe right on a fixed or variable expense: green "Överfört" shows behind it; past a third of the width it is moved. */
let SW=null;
document.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch"||DR)return;const row=e.target.closest&&e.target.closest("#l_items .lnw,#l_vars .lnw");if(!row||e.target.closest("[data-grip],.x"))return;
  const key=row.querySelector("[data-grip]");if(!key||row.querySelector(".rt.skip"))return;SW={row,key,x0:e.clientX,y0:e.clientY,dx:0,on:false,id:e.pointerId,w:row.offsetWidth}},true);
document.addEventListener("pointermove",e=>{if(!SW||e.pointerId!==SW.id)return;const dx=e.clientX-SW.x0,dy=e.clientY-SW.y0;
  if(!SW.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){SW=null;return}if(dx>12&&dx>Math.abs(dy)*1.3){SW.on=true;SW.row.classList.add("swiping");SW.row.dataset.swl=SW.row.classList.contains("isarc")?tx("↩ Tillbaka","↩ Back"):tx("✓ Överfört","✓ Transferred");if(document.activeElement&&SW.row.contains(document.activeElement))document.activeElement.blur()}else return}
  SW.dx=Math.max(0,dx);SW.row.style.setProperty("--sx",SW.dx+"px");SW.row.classList.toggle("swok",SW.dx>SW.w*.33)},{passive:true});
function endSW(cancel){if(!SW)return;const s=SW;SW=null;if(!s.on)return;const ok=!cancel&&s.dx>s.w*.33;s.row.classList.remove("swok");
  if(!ok){s.row.style.setProperty("--sx","0px");setTimeout(()=>s.row.classList.remove("swiping"),220);return}
  s.row.style.setProperty("--sx",(s.w+20)+"px");const back=s.row.classList.contains("isarc"),ref=rowRefOf(s.key,s.key.dataset.grip);
  const go_=()=>{ref.setDone(!back);if(!back)flashDone();buildSheet();render()};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches||!s.row.animate)return go_();
  setTimeout(()=>{const h=s.row.offsetHeight;s.row.animate([{height:h+"px",marginTop:"7px",opacity:1},{height:"0px",marginTop:"0px",opacity:0,paddingTop:"0px",paddingBottom:"0px",borderTopWidth:"0px",borderBottomWidth:"0px"}],{duration:200,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"}).onfinish=go_},170)}
document.addEventListener("pointerup",e=>{if(SW&&e.pointerId===SW.id)endSW(false)});
document.addEventListener("pointercancel",e=>{if(SW&&e.pointerId===SW.id)endSW(true)});
/* If a swipe happened, the click that follows should not press anything in the row. */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".lnw.swiping")){e.preventDefault();e.stopImmediatePropagation()}},true);
function flashDone(){try{localStorage.setItem("kronkoll.swiped","1")}catch(e){}}

/* A short hint under fixed and variable expenses until the first swipe. */
function swipeHints(){let seen=false;try{seen=!!localStorage.getItem("kronkoll.swiped")}catch(e){}
  ["items","vars"].forEach(rw=>{const h=$("swh_"+rw);if(!h)return;h.textContent=tx("Tips: svep en utgift åt höger när du har fört över pengarna.","Tip: swipe an expense to the right once the money is moved.");h.classList.toggle("hide",seen||!(cur()[rw]||[]).length)})}
