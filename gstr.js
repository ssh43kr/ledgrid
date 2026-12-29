(()=>{
const bar=document.createElement("div");bar.id="gbar";bar.innerHTML='<a href="index.html">Home</a> <a href="compliance.html">Due dates</a> <button>GSTR report</button>';
const d=document.createElement("dialog");d.id="gd";const st=document.createElement("style");st.textContent="#gbar{position:fixed;right:10px;bottom:10px;background:#14213d;padding:8px 12px;border-radius:8px;z-index:30}#gbar a{color:#fff;margin-right:10px}#gd{width:min(900px,95vw);max-height:90vh}#gd table{border-collapse:collapse;width:100%;font-size:13px}#gd td,#gd th{border:1px solid #999;padding:4px}#gd div{overflow-x:auto}@media print{#gbar{display:none}}";
document.head.appendChild(st);document.body.append(bar,d);
setInterval(()=>{let n=0;H.forEach(h=>{if(!h.sum){const c=calc(h.s);h.sum={mode:c.mode,taxable:c.taxable,tax:c.tax,total:c.total};n=1}});if(n)save()},1000);
let month=new Date().toLocaleDateString("en-CA").slice(0,7),T={};
function build(){
 const B=[["Invoice","Date","GSTIN","Customer","Place","Rate","Taxable","IGST","CGST","SGST","Value"]],L=[B[0].slice()],S={},H2={},warn=[],N=[["Note","Type","Date","GSTIN","Customer","Place","Rate","Taxable","IGST","CGST","SGST","Value"]],NU=[N[0].slice()];
 H.filter(h=>(h.s.dt||"").startsWith(month)).forEach(h=>{const s=h.s;const cr=/CREDIT NOTE/i.test(s.ty),note=cr||/DEBIT NOTE/i.test(s.ty),sg=cr?-1:1;if(!note&&s.ty!=="TAX INVOICE"){warn.push(`${s.no} (${s.ty}) is not included`);return}
  const c=calc(s),g=(s.cg||"").toUpperCase().trim(),by={};if(g&&!gstinOk(g))warn.push(`${s.no}: customer GSTIN is invalid`);if(!s.cs)warn.push(`${s.no}: place of supply is missing`);
  c.rows.forEach(r=>{by[r.g]=(by[r.g]||0)+r.tv;if(!r.h)warn.push(`${s.no}: HSN/SAC is missing`);const k=[r.h,r.u,r.g,g?"B2B":"B2C"].join("|"),a=H2[k]=H2[k]||[0,0,0];a[0]+=sg*(+r.q||0);a[1]+=sg*r.tv;a[2]+=sg*r.tax});
  Object.entries(by).forEach(([rate,tv])=>{const tax=r2(tv*rate/100),out=c.mode==="out",t=[out?tax:0,out?0:r2(tax/2),out?0:r2(tax-r2(tax/2))],row=[s.no,s.dt,g,s.cn,s.cs,rate,r2(tv),...t,c.total];
   if(note&&(g||(out&&c.total>100000)))(g?N:NU).push([s.no,cr?"Credit":"Debit",...row.slice(1)]);else if(g)B.push(row);else if(out&&c.total>100000)L.push(row);else{const k=(s.cs||P.bs)+"|"+rate,a=S[k]=S[k]||[0,0,0,0];[tv,...t].forEach((v,i)=>a[i]+=sg*v)}})});
 T={"B2B":B,"Notes registered":N,"Notes unregistered":NU,"B2C large":L,"B2C small":[["Place","Rate","Taxable","IGST","CGST","SGST"],...Object.entries(S).map(([k,a])=>[...k.split("|"),...a.map(r2)])],"HSN summary":[["HSN","Unit","Rate","Type","Qty","Taxable","Tax"],...Object.entries(H2).map(([k,a])=>[...k.split("|"),...a.map(r2)])]};
 d.innerHTML=`<h2>GSTR-1 working</h2><p>Month <input type="month" value="${month}"> <button data-x>Close</button></p><p>Built from saved tax invoices and credit or debit notes. This is a working sheet, not an upload file. Check it before filing.</p>${[...new Set(warn)].map(w=>`<p>⚠ ${esc(w)}</p>`).join("")}`+Object.entries(T).map(([n,r])=>`<h3>${n} (${r.length-1})</h3><div><table>${r.map((x,i)=>`<tr>${x.map(v=>i?`<td>${esc(v)}</td>`:`<th>${v}</th>`).join("")}</tr>`).join("")}</table></div><button data-c="${n}">Download CSV</button>`).join("");}
bar.querySelector("button").onclick=()=>{build();d.showModal()};
d.onchange=e=>{month=e.target.value;build()};
d.onclick=e=>{if("x" in e.target.dataset)d.close();const n=e.target.dataset.c;if(!n)return;
 const csv=T[n].map(r=>r.map(v=>{let s=String(v??"");if(/^[=+\-@]/.test(s)&&isNaN(s))s="'"+s;return`"${s.replace(/"/g,'""')}"`}).join(",")).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv"}));a.download=`GSTR1-${n.replace(/ /g,"-")}-${month}.csv`;a.click()};
})();
