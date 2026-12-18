/* Purchases on variable expenses were removed in v4.6. Old saved purchases are kept in the data but no longer shown. */
function spL(l){return l.filter(x=>x&&typeof x.a==="number").map(x=>({a:x.a,d:String(x.d||""),...(x.n?{n:String(x.n)}:{})}))}
