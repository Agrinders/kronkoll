const $=id=>document.getElementById(id);
const S={bg:"mist",bgPick:false,rateGoal:30,payday:0,iskV:0,iskIn:0,iskP:1,taxKom:"",taxKy:false,taxFors:"",taxCol:1,zoom:1,hc:false,lang:"sv",saved:0,buf:3,lifePct:15,adults:1,taxT:32,theme:"auto",toasts:true,sound:true,click:true,motion:true,taxPay:25000,taxMode:"t",taxPct:30,payH:0,payR:0};
let NOW=new Date();
const MNS=[["Januari","Februari","Mars","April","Maj","Juni","Juli","Augusti","September","Oktober","November","December"],["January","February","March","April","May","June","July","August","September","October","November","December"]];
const li=()=>S.lang==="sv"?0:1,mn=i=>MNS[li()][i],ms=i=>mn(i).slice(0,3),loc=()=>S.lang==="sv"?"sv-SE":"en-GB";
/* Researched 9 Nov 2026. Sources are listed in the Results tab. */
const R={date:"2026-11-09",food:3960,media:680,saveGood:.0235,saveBig:.013,fee:.1,taxFree:300000};
/* Refreshed every weekday from the shared "market/latest" document; these values are the fallback. */
let MK={updated:"2026-11-09T12:10:00+01:00",
indices:[{name:"OMXS30",value:"3 292,63",change:"+0,76 %",note_sv:"9 nov, under dagen · +14,19 % i år",note_en:"9 Nov, intraday · +14.19% this year"},{name:"S&P 500",value:"7 376,86",change:"+0,31 %",note_sv:"Stängning 6 nov",note_en:"Close 6 Nov"},{name:"Nasdaq Composite",value:"24 579,43",change:"+1,09 %",note_sv:"Stängning 6 nov",note_en:"Close 6 Nov"},{name:"Guld (USD/uns)",name_en:"Gold (USD/oz)",value:"ca 4 066",change:"",note_sv:"9 nov, förmiddag",note_en:"9 Nov, morning"},{name:"USD/SEK",value:"9,8755",change:"",note_sv:"Riksbanken, 6 nov",note_en:"Riksbank, 6 Nov"}],
rates:[{bank:"Plus1",rate:"2,60 %"},{bank:"Collector",rate:"2,35 %"},{bank:"Santander",rate:"2,35 %"},{bank:"Brixo",rate:"2,32 %"},{bank:"Nordnet",rate:"1,35 %"},{bank:"Avanza",rate:"1,30 %"},{bank:"SBAB",rate:"1,25 %"}],
eco:{policy:"2,00 %",policy_note:["Höjd den 4 november. Riksbanken väntar sig fler höjningar under nästa år om läget håller. Lån blir dyrare.","Raised on 4 November. The Riksbank expects more hikes next year if the outlook holds. Loans get more expensive."],inflation:"1,1 %",inflation_note:["Under målet på 2 %. Slutlig siffra kommer 12 november.","Below the 2% target. Final figure due 12 November."],savings:"1,25–2,6 %"}};
const FUNDS=[["Avanza Global",.10,["Bara hos Avanza. Ca 1 100 bolag, 73 % USA.","Avanza only. About 1,100 companies, 73% US."]],
["SEB Global Indexnära",.19,["Knappt 1 000 bolag, 74 % USA.","Just under 1,000 companies, 74% US."]],
["Länsförsäkringar Global Index",.21,["1 142 bolag, 73 % USA.","1,142 companies, 73% US."]],
["Swedbank Robur Access Global",.24,["811 bolag, 73 % USA.","811 companies, 73% US."]],
["Storebrand Global All Countries",.32,["1 431 bolag, 63 % USA, även tillväxtmarknader.","1,431 companies, 63% US, emerging markets included."]],
["Handelsbanken Global Index Criteria",.44,["1 815 bolag, 63 % USA.","1,815 companies, 63% US."]]];
const SRC=[["https://www.riksbank.se/sv/press-och-publicerat/nyheter-och-pressmeddelanden/pressmeddelanden/2026/styrrantan-hojs-till-2-procent/","Riksbanken: styrräntan höjs till 2 %"],["https://www.svt.se/nyheter/ekonomi/riksbanken-hojer-rantan-661uov","SVT: Riksbanken höjer räntan"],["https://www.scb.se/hitta-statistik/statistik-efter-amne/priser-och-ekonomiska-tendenser/priser/konsumentprisindex-kpi/pong/statistiknyhet/snabb-kpi-oktober-2026","SCB: snabb-KPI oktober 2026"],["https://www.vfab.se/wp-content/uploads/2025/06/Koll-pa-pengarna.pdf","Konsumentverket: Koll på pengarna 2025"],["https://www.dagensps.se/privatekonomi/har-du-rad-med-2027-sa-testar-du-din-ekonomi-redan-nu/","Dagens PS: buffert och ränte-test"],["https://www.dagensps.se/privatekonomi/parekonomin-som-vinner-sa-sparar-ni-ihop-framgangsrikt/","Dagens PS: så sparar par ihop"],["https://www.dagensps.se/privatekonomi/virala-sparknepet-sa-ska-du-dela-upp-lonen/","Dagens PS: 70-20-10"],["https://www.sparkonton.se/basta-sparrantan","Sparkonton.se: sparräntor 7 nov"],["https://finansvalp.se/spara/basta-sparrantan","Finansvalp: sparräntor 3 nov"],["https://isk-guiden.se/basta-globalfonder/","ISK-guiden: globalfonder 31 okt"],["https://isk-guiden.se/guider/isk-skatt-2027/","ISK-guiden: ISK-skatt 2027"],["https://www.marketscreener.com/news/s-p-500-index-pulled-back-after-the-stockholm-stock-exchange-closed-on-friday-ce785fd3d98cff26","MarketScreener: index 6–9 nov"],["https://dollar.nu/","Dollar.nu: USD/SEK"],["https://mitrade.com/insights/commodity-analysis/gold/gold-democrats-sweep-midterms-cpi","Mitrade: guld 9 nov"]];

/* Accounts (see 23-accounts.js), declared here because Budget renders them during startup. */
let ACC=[],accDirty=false,ACX=null,ACCD={};
let BP=null,OPENROW="";
/* Categories per budget section (see 25-categories.js). */
let CATS={inc:[],items:[],vars:[]},catsDirty=false;
const ACOL=["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--pen)","var(--good)","var(--warn)"];
const accOf=k=>ACC.find(a=>a.k===k),accCol=k=>ACOL[Math.max(0,ACC.findIndex(a=>a.k===k))%ACOL.length];
