/* Budget rows stay one line until you open one. The first tap on a closed row, also on its name or amount, only opens it
   (the fields ignore taps until then, see styles.css), so the keyboard does not pop up. Tap the name or amount again to
   edit. Then the grip, repeat, account and purchases show under it. A tap outside the row closes it again. Which row is open survives the rows being redrawn. */
function rowKeyOf(w){const g=w&&w.querySelector("[data-grip]");return g?g.dataset.grip+"|"+(g.dataset.rid||"ix"+g.dataset.ix):""}
function paintOpen(){document.querySelectorAll("#b .lnw").forEach(w=>{const on=!!OPENROW&&rowKeyOf(w)===OPENROW;if(w.classList.contains("open")!==on)w.classList.toggle("open",on)})}
function openRow(w){const k=w?rowKeyOf(w):"";if(k===OPENROW)return;OPENROW=k;paintOpen()}
/* Only typing fields open a row on focus; a button getting focus must not move things under the pointer mid-click. */
document.addEventListener("focusin",e=>{if(e.target.tagName!=="INPUT")return;const w=e.target.closest&&e.target.closest("#b .lnw");if(w&&!w.classList.contains("dragghost"))openRow(w)});
/* A button that redraws the rows (Överfört, Köp) leaves its old element detached: that is not a tap outside. */
document.addEventListener("click",e=>{if(!e.target.closest||DR||!e.target.isConnected)return;const w=e.target.closest("#b .lnw");if(w){if(e.target.closest("[data-rfold]")){const a=document.activeElement;if(a&&w.contains(a))a.blur();openRow(null);return}if(!e.target.closest(".x"))openRow(w);return}
  if(OPENROW&&!e.target.closest("[role=dialog],#dp,#accdd,#yrs,#toasts"))openRow(null)});
