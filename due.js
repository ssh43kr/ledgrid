const Q={0:1,3:1,6:1,9:1};
function all(){const o=[],add=(y,m,d,t,k,who)=>o.push({date:new Date(y,m,d),t,k,who});
 add(2026,11,31,"GSTR-9 / 9C for FY 2025-26 (GSTR-9 optional up to ₹2 crore turnover)","an","mq");
 add(2026,11,31,"Belated income tax return for FY 2025-26","itr","mqci");
 add(2027,2,31,"Revised income tax return for FY 2025-26","itr","mqci");
 for(let n=0;n<13;n++){const x=new Date(2026,11+n,1),y=x.getFullYear(),m=x.getMonth(),p=new Date(y,m-1,1).toLocaleString("en-IN",{month:"short",year:"numeric"});
  if(n){add(y,m,11,"GSTR-1 for "+p,"g1","m");add(y,m,20,"GSTR-3B for "+p,"g3","m");
   if(Q[m]){add(y,m,13,"Quarterly GSTR-1 (QRMP)","g1","q");add(y,m,22,"Quarterly GSTR-3B (22nd or 24th, by state)","g3","q");add(y,m,18,"CMP-08 statement and payment","pay","c")}else add(y,m,25,"PMT-06 tax payment (QRMP) for "+p,"pay","q");
   add(y,m,m===3?30:7,"TDS / TCS deposit for "+p+" (if you deduct)","pay","mqci");
   if([0,4,6,9].includes(m))add(y,m,31,"Quarterly TDS / TCS statement (if you deduct)","tds","mqci")}
  if([2,5,8,11].includes(m))add(y,m,15,"Advance tax instalment (if liable)","pay","mqci")}
 add(2027,5,30,"GSTR-4 annual return","an","c");
 add(2027,6,31,"Income tax return: no business income","itr","mqci");add(2027,7,31,"Income tax return: business, no audit","itr","mqci");
 add(2027,8,30,"Tax audit report","an","mqci");add(2027,9,31,"Income tax return: audit cases","itr","mqci");add(2027,11,31,"GSTR-9 / 9C for FY 2026-27","an","mq");
 return o.sort((a,b)=>a.date-b.date)}
