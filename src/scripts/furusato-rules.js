/*
 * Furusato Nozei limit (TB.furusato).
 *
 * The calculator between the CALC markers is a verbatim copy of the tested one
 * on taiganjp.com/tools/furusato-nozei-us/. Change it there first, then copy.
 */
(function () {
  'use strict';
/* CALC-BEGIN — run as is by scripts/furusato-nozei-us.test.mjs. Yen in, yen out. Pay income only. */
// Every figure is registered in data/watched-facts.yaml. Donations made in 2026 and 2027.
var F={ floor:2000, gift:.3, surtax:1.021, shaho:.15, basicRT:430000, cap2027:1930000, payMin:740000,
  bands:[[1950000,.05],[3300000,.10],[6950000,.20],[9000000,.23],[18000000,.33],[40000000,.40],[Infinity,.45]],
  basicIT:[[4890000,1040000],[6550000,670000],[23500000,620000],[24000000,480000],[24500000,320000],[25000000,160000],[Infinity,0]] };
function pick(table,x){ for(var k=0;k<table.length;k++) if(x<=table[k][0]) return table[k][1]; }
function payDeduction(g){ return g<=2200000?F.payMin:g<=3600000?g*.3+80000:g<=6600000?g*.2+440000:g<=8500000?g*.1+1100000:1950000; }
function incomeTax(t){ for(var k=0,lo=0,sum=0;k<F.bands.length&&t>lo;k++){ sum+=(Math.min(t,F.bands[k][0])-lo)*F.bands[k][1]; lo=F.bands[k][0]; } return sum*F.surtax; }
function base(i){
  var g=i.pay||0, dep=i.deps||0, uni=i.uni||0;
  var adj=g>8500000&&(i.kid||uni)?(Math.min(g,10000000)-8500000)*.1:0;      // 所得金額調整控除
  var inc=Math.max(0,g-payDeduction(g)-adj);
  var tier=!i.spouse||inc>10000000?0:inc>9500000?1:inc>9000000?2:3;          // spouse deduction shrinks above ¥9M of income
  var ded=(i.shaho>0?i.shaho:g*F.shaho)+(i.other||0), bIT=pick(F.basicIT,inc), bRT=inc<=24000000?F.basicRT:inc<=24500000?290000:inc<=25000000?150000:0;
  var k=function(x){ return Math.floor(Math.max(0,x)/1000)*1000; };
  var tIT=k(inc-ded-bIT-[0,130000,260000,380000][tier]-dep*380000-uni*630000);
  var tRT=k(inc-ded-bRT-[0,110000,220000,330000][tier]-dep*330000-uni*450000);
  var gap=50000+[0,20000,40000,50000][tier]+dep*50000+uni*180000;            // 人的控除の差, Local Tax Act art. 37
  var cut=inc>25000000?0:tRT<=2000000?Math.min(gap,tRT)*.05:Math.max(gap-(tRT-2000000),50000)*.05;   // 調整控除
  var heads=1+dep+uni+(i.spouse?1:0), exempt=inc<=350000*heads+100000+(heads>1?320000:0);           // no income-based residence tax
  var levy=exempt?0:Math.max(0,tRT*.1-cut);
  var ref=tRT-gap-Math.max(0,bIT-480000), rate=ref<0?0:pick(F.bands,ref);    // art. 37-2 para. 11: the band for the special part
  var top=levy*.2; if((i.year||2026)>=2027) top=Math.min(top,F.cap2027);
  return { inc:inc, tIT:tIT, tRT:tRT, levy:levy, rate:rate, share:.9-rate*F.surtax, top:top };
}
// What comes back for a donation, by working the tax out with and without it.
function back(i,d){
  var b=base(i), x=Math.max(0,d-F.floor), y=Math.max(0,Math.min(d,b.inc*.3)-F.floor), z=Math.max(0,Math.min(d,b.inc*.4)-F.floor);
  var special=Math.min(x*b.share,b.top), it=i.how==='onestop'?special*b.rate*F.surtax/b.share:incomeTax(b.tIT)-incomeTax(b.tIT-z);
  var rt=Math.min(b.levy,y*.1+special); return { income:it, resident:rt, total:it+rt, cost:d-it-rt };
}
function formula(i){ var b=base(i), L=Math.floor((b.top/b.share+F.floor)/1000)*1000; return b.top>0&&L>F.floor?L:0; }
// On a tax return, a donation that pushes income into a lower band gets less back. Stop before that.
function limitOf(i){ var L=formula(i); if(i.how!=='onestop') while(L>F.floor&&back(i,L).cost>F.floor+500) L-=1000; return L>F.floor?L:0; }
/* CALC-END */
  window.TB = window.TB || {};
  window.TB.furusato = { limitOf: limitOf, back: back };
})();
