(()=>{
if(MOD!=="gst")return;
const BK="universal_invoicekit_v1",r=x=>Math.round(x*100)/100;
const bill=()=>{try{return JSON.parse(localStorage.getItem(BK))}catch(e){return null}};
const sales=h=>/TAX INVOICE|BILL OF SUPPLY|CREDIT NOTE|DEBIT NOTE|^INVOICE|CASH MEMO|RETAIL INVOICE/i.test(h.s.ty);
function led(name,group){let l=L().find(x=>x.name.toLowerCase()===name.toLowerCase());if(!l){l={id:uid(),co:db.cur,name,group,open:0};db.ledgers.push(l)}return l}
function linesFor(h){const s=h.s,m=h.sum,cr=/CREDIT NOTE/i.test(s.ty),out=[];
 const add=(n,g,dr)=>{dr=r(cr?-dr:dr);if(dr)out.push({l:led(n,g).id,dr:dr>0?dr:0,cr:dr<0?-dr:0})};
 add(s.cn||"Cash sales customer","Sundry Debtors",m.total);add("Sales","Sales Accounts",-m.taxable);
 if(m.mode==="out")add("Output IGST","Duties & Taxes",-m.tax);else{const c=r(m.tax/2);add("Output CGST","Duties & Taxes",-c);add("Output SGST","Duties & Taxes",-r(m.tax-c))}
 add("Round Off","Indirect Expenses",-r(m.total-m.taxable-m.tax));return out}
function post(){const c=db.bill,B=bill();if(!c||c.co!==db.cur||!B)return;let changed=0;
 (B.H||[]).forEach(h=>{if(!h.sum||!sales(h)||h.s.dt<c.from)return;const lines=linesFor(h),type=/CREDIT/i.test(h.s.ty)?"Credit Note":"Sales";
  const v=V().find(x=>x.bill===h.s.no);if(!v){db.vouchers.push({id:uid(),co:db.cur,date:h.s.dt,type,no:nextNo(type),narr:"Billing "+h.s.no,lines,bill:h.s.no});changed=1}
  else if(v.date!==h.s.dt||JSON.stringify(v.lines)!==JSON.stringify(lines)){Object.assign(v,{date:h.s.dt,type,lines});changed=1}});
 if(changed){save();if(["daybook","tb"].includes(page))render()}}
let last="";
function mirror(){const raw=localStorage.getItem(BK);if(raw&&raw!==last){last=raw;const B=bill();if(B&&JSON.stringify(db.billing)!==JSON.stringify(B)){db.billing=B;save()}}}
setInterval(()=>{mirror();post()},3000);
const days=d=>Math.floor((new Date(today())-new Date(d))/864e5);
function open_bills(l){const bills=[];let paid=0;V().slice().sort((a,b)=>a.date.localeCompare(b.date)).forEach(v=>v.lines.forEach(x=>{if(x.l!==l.id)return;paid+=x.dr;if(x.cr)bills.push({v,amt:x.cr})}));
 paid-=Math.max(0,-(+l.open||0)); // payments settle any opening credit first
 return bills.filter(b=>{const u=Math.min(paid,b.amt);paid-=u;b.left=r(b.amt-u);return b.left>0.5})}
function alerts(){const by=Object.fromEntries(L().map(l=>[l.id,l])),itc=[],msme=[],cash=[],tds=[];
 L().filter(l=>l.group==="Sundry Creditors").forEach(l=>open_bills(l).forEach(b=>{const n=days(b.v.date),tax=b.v.lines.reduce((s,x)=>s+(/^Input .GST/i.test(by[x.l]?.name)?x.dr:0),0);
  if(tax&&n>=150)itc.push(`${l.name}, ${b.v.date}: ₹${f(b.left)} unpaid for ${n} days${n>180?". Review input credit of about ₹"+f(tax*b.left/b.amt)+" for reversal":". 180 days is near"}`);
  if(+l.msme&&n>+l.msme-7)msme.push(`${l.name}, ${b.v.date}: ₹${f(b.left)}, ${n>+l.msme?n-l.msme+" days overdue":"due within "+(l.msme-n)+" days"}`)}));
 const tot={};V().forEach(v=>{const c=v.lines.filter(x=>by[x.l]?.group==="Cash-in-hand");if(!c.length)return;const out=c.some(x=>x.cr);
  v.lines.forEach(x=>{const l=by[x.l];if(!l||/Cash-in-hand|Bank/.test(l.group))return;const a=out?x.dr:x.cr;if(!a||(out&&!/Expenses|Purchase|Creditors|Fixed/.test(l.group)))return;const k=[out?1:0,v.date,l.name].join("|");tot[k]=(tot[k]||0)+a})});
 Object.entries(tot).forEach(([k,a])=>{const [o,d,n]=k.split("|");if(+o?a>10000:a>=200000)cash.push(`${d}, ${n}: cash ${+o?"paid":"received"} ₹${f(a)}`)});
 const y=+today().slice(0,4)-(today().slice(5,7)<"04"),start=y+"-04-01";
 L().filter(l=>l.tds).forEach(l=>{const a=[];V().forEach(v=>{if(v.date>=start)v.lines.forEach(x=>{const amt=l.group==="Sundry Creditors"?x.cr:x.dr;if(x.l===l.id&&amt)a.push([v.date.slice(0,7),amt])})});
  const sum=a.reduce((s,x)=>s+x[1],0),month=a.filter(x=>x[0]===today().slice(0,7)).reduce((s,x)=>s+x[1],0);
  const [val,lim,label]={c:[sum,100000,"contractor, yearly"],p:[sum,50000,"professional fees, yearly"],r:[month,50000,"rent, this month"],m:[sum,20000,"commission, yearly"]}[l.tds];
  const single=l.tds==="c"&&a.some(x=>x[1]>30000);if(val>lim*.8||single)tds.push(`${l.name}: ₹${f(val)} (${label}; limit ₹${f(lim)}${single?", and a single sum is over ₹30,000":""}). ${val>lim||single?"Check TDS now":"Near the limit"}`)});
 return{itc,msme,cash,tds}}
function closing(m){const out=[],B=bill(),b=bal(),mv=V().filter(v=>v.date.startsWith(m));
 if(B){const H=(B.H||[]).filter(h=>sales(h)&&(h.s.dt||"").startsWith(m));H.forEach(h=>{const v=V().find(x=>x.bill===h.s.no);if(!v)out.push(`Invoice ${h.s.no} is not in the books`);else if(h.sum&&Math.abs(v.lines.reduce((s,x)=>s+x.dr,0)-h.sum.total)>1)out.push(`Invoice ${h.s.no} differs from the books`)});
  mv.filter(v=>v.bill&&!(B.H||[]).some(h=>h.s.no===v.bill)).forEach(v=>out.push(`Books have ${v.bill}, which is no longer in billing`));
  const bt=H.reduce((s,h)=>s+(/CREDIT/i.test(h.s.ty)?-1:1)*(h.sum?.tax||0),0),ids=L().filter(l=>/^Output .GST/i.test(l.name)).map(l=>l.id),vt=mv.reduce((s,v)=>s+v.lines.reduce((t,x)=>t+(ids.includes(x.l)?x.cr-x.dr:0),0),0);
  if(Math.abs(bt-vt)>1)out.push(`Output GST: billing ₹${f(bt)}, books ₹${f(vt)}`)}
 if(Math.abs(L().reduce((s,l)=>s+b[l.id],0))>.01)out.push("Trial balance does not agree");
 L().filter(l=>/Cash|Bank/.test(l.group)&&b[l.id]<-.004).forEach(l=>out.push(l.name+" is negative"));
 const p=(si.rows||[]).filter(x=>!x.done&&!x.dup).length;if(p)out.push(p+" uploaded rows wait for review");return out}
const d=document.createElement("dialog");d.id="au";d.setAttribute("aria-label","Automation and alerts");document.body.appendChild(d);
let month=today().slice(0,7);
const ul=a=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"<p>Nothing flagged.</p>";
const sel=(l,k,o)=>`<p><label>${esc(l.name)} <select data-l="${l.id}" data-k="${k}">${o.map(([v,t])=>`<option value="${v}" ${(l[k]||"")===v?"selected":""}>${t}</option>`).join("")}</select></label></p>`;
function draw(){const c=db.bill,a=alerts();d.innerHTML=`<h2>Automation and CA alerts</h2><button class="btn" data-x>Close</button>
<h3>Billing to books</h3>${c?`<p>On for ${esc(db.companies.find(x=>x.id===c.co)?.name)}, invoices from ${c.from}. <button data-off>Turn off</button></p>`:`<p>Post invoices dated from <input type="date" id="a_from" value="${today()}"> <button class="btn" data-on>Turn on</button></p><p class="mut">Choose a date after any sales you already entered by hand. Receipts are not posted.</p>`}
${!localStorage.getItem(BK)&&db.billing?'<p><button class="btn" data-res>Restore billing data from books</button></p>':""}
<h3>Month closing <input type="month" id="a_m" value="${month}"></h3>${ul(closing(month))}<p class="mut">Also run the GSTR-2B reconciliation page.</p>
<h3>Input credit: 180 days</h3>${ul(a.itc)}<h3>MSME payments</h3>${ul(a.msme)}<h3>Cash limits</h3>${ul(a.cash)}<h3>TDS thresholds</h3>${ul(a.tds)}
<details><summary>Mark micro or small suppliers</summary>${L().filter(l=>l.group==="Sundry Creditors").map(l=>sel(l,"msme",[["","Not marked"],["15","15 days, no agreement"],["45","45 days, written agreement"]])).join("")||"<p>No suppliers yet.</p>"}</details>
<details><summary>Mark TDS payees or expense ledgers</summary>${L().filter(l=>/Creditors|Expenses/.test(l.group)).map(l=>sel(l,"tds",[["","No TDS"],["c","Contractor"],["p","Professional"],["r","Rent"],["m","Commission"]])).join("")}</details>
<p class="mut">Warnings only. Exceptions apply, so confirm each case before acting.</p>`}
d.onclick=e=>{const t=e.target.dataset;if("x" in t)return d.close();
 if("on" in t){db.bill={co:db.cur,from:d.querySelector("#a_from").value||today()};save();post()}else if("off" in t){delete db.bill;save()}
 else if("res" in t)localStorage.setItem(BK,JSON.stringify(db.billing));else return;draw()};
d.onchange=e=>{const t=e.target;if(t.id==="a_m")month=t.value;else if(t.dataset.l){L().find(l=>l.id===t.dataset.l)[t.dataset.k]=t.value;save()}else return;draw()};
window.openAuto=()=>{if(!co())return openFlow();mirror();post();draw();d.showModal()};
})();
