/* Payday. With a payday set, Översikt counts per day until the next pay, and the month starts on payday:
   pay on 25 November belongs to December. A payday on a weekend counts as the Friday before. 0 = calendar months.
   Everything here is a function declaration so it can be used while the app starts. */
function payDay(){return Math.max(0,Math.min(28,Math.round(+S.payday||0)))}
function payDate(y,m){const d=new Date(y,m,Math.min(payDay(),new Date(y,m+1,0).getDate())),w=d.getDay();if(w===6)d.setDate(d.getDate()-1);else if(w===0)d.setDate(d.getDate()-2);return d}
function todayAt0(){return new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate())}
/* The budget month you are in now. */
function thisMonth(){const y=NOW.getFullYear(),m=NOW.getMonth();if(!payDay())return{y,m};if(todayAt0()>=payDate(y,m)){const d=new Date(y,m+1,1);return{y:d.getFullYear(),m:d.getMonth()}}return{y,m}}
function nextPay(){const y=NOW.getFullYear(),m=NOW.getMonth(),p=payDate(y,m);return todayAt0()<p?p:payDate(y,m+1)}
/* Days from today up to (not including) a date, at least 1. */
function daysTo(d){return Math.max(1,Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-todayAt0())/864e5))}
