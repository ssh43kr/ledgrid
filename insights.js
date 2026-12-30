(()=>{
if(MOD!=="gst")return;
const C="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
window.gstinOk=g=>{if(!/^\d{2}([A-Z]{5}\d{4}[A-Z][1-9A-Z]Z|[A-Z]{4}\d{5}[A-Z][1-9A-Z]D)[0-9A-Z]$/.test(g))return false;
 let s=0;for(let i=0;i<14;i++){const p=C.indexOf(g[i])*(i%2+1);s+=Math.floor(p/36)+p%36}return C[(36-s%36)%36]===g[14]};
const d=document.createElement("dialog");d.id="ins";d.setAttribute("aria-label","Insights");document.body.appendChild(d);
const key=n=>{const t=new Date();t.setDate(1);t.setMonth(t.getMonth()-n);return t.toLocaleDateString("en-CA").slice(0,7)};
function data(){
 const g=Object.fromEntries(L().map(l=>[l.id,l])),months=[5,4,3,2,1,0].map(n=>({m:key(n),inc:0,exp:0,flow:0,n:0})),by={};
 V().forEach(v=>{const r=months.find(x=>v.date.startsWith(x.m));if(r)r.n++;v.lines.forEach(x=>{const l=g[x.l];if(!l)return;
  if(GROUPS[l.group]==="E"&&x.dr>0)(by[x.l]=by[x.l]||[]).push({a:x.dr,v,l});
  if(!r)return;if(GROUPS[l.group]==="I")r.inc+=x.cr-x.dr;if(GROUPS[l.group]==="E")r.exp+=x.dr-x.cr;if(/Cash|Bank/.test(l.group))r.flow+=x.dr-x.cr})});
 const odd=[];Object.values(by).forEach(a=>{if(a.length<4)return;const s=a.map(x=>x.a).sort((p,q)=>p-q),h=s.length/2,med=s.length%2?s[Math.floor(h)]:(s[h-1]+s[h])/2;a.forEach(x=>{if(x.a>med*3)odd.push(x)})});
 const b=bal(),cash=L().filter(l=>/Cash|Bank/.test(l.group)).reduce((s,l)=>s+b[l.id],0);
 const past=months.slice(2,5).filter(x=>x.n),avg=past.length>1?past.reduce((s,x)=>s+x.flow,0)/past.length:null;
 const bad=[co(),...L()].filter(x=>x.gstin&&!gstinOk(x.gstin));
 return{months,odd,cash,avg,bad,used:past.length}}
function open(){
 if(!co()){openFlow();return}
 const x=data(),max=Math.max(1,...x.months.flatMap(m=>[m.inc,m.exp]));
 const list=(a,none)=>a.length?`<ul>${a.join("")}</ul>`:`<p>${none}</p>`;
 d.innerHTML=`<h2>Insights: ${esc(co().name)}</h2><p>Cash and bank now: <b>₹${f(x.cash)}</b></p>
 <h3>Income and expense, last 6 months</h3>${x.months.map(m=>`<div class="bar"><span>${m.m}</span><div><i style="width:${Math.max(0,m.inc)/max*100}%"></i><i class="x" style="width:${Math.max(0,m.exp)/max*100}%"></i></div><small>₹${f(m.inc)} in, ₹${f(m.exp)} out</small></div>`).join("")}
 <h3>Cash forecast</h3>${x.avg===null?"<p>Needs entries in at least two of the last three full months.</p>":`<ul>${[1,2,3].map(n=>`<li>After ${n} month${n>1?"s":""}: ₹${f(x.cash+x.avg*n)}</li>`).join("")}</ul><p class="mut">A straight-line estimate from your average cash change over ${x.used} months.</p>`}
 <h3>Unusually large expenses</h3>${list(x.odd.slice(-8).map(o=>`<li>${esc(o.v.date)}, ${esc(o.l.name)}: ₹${f(o.a)}</li>`),"None found. A ledger needs four entries before it is compared.")}
 <h3>GSTIN check</h3>${list(x.bad.map(b=>`<li class="bad">${esc(b.name)}: ${esc(b.gstin)} looks mistyped</li>`),"No format or check-digit errors in saved GSTINs. This does not confirm registration.")}
 <button class="btn">Close</button>`;
 d.querySelector("button").onclick=()=>d.close();d.showModal()}
window.openInsights=open;
})();
