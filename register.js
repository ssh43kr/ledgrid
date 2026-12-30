(()=>{
const n=v=>+String(v??"").replace(/,/g,"")||0,r2=v=>Math.round(v*100)/100;
const esc=v=>String(v??"").replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
function date(v){if(v instanceof Date)return new Date(v.getTime()+432e5);let m=String(v||"").match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return new Date(+m[1],m[2]-1,+m[3],12);
 m=String(v||"").match(/(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);return m&&m[2]<=12?new Date(m[3].length<4?2000+ +m[3]:+m[3],m[2]-1,+m[1],12):null}
function audit(R){
 const issues=[["Document","Check","Detail"]],tds=[["Document","Date","Customer","Taxable","Short paid","Percent of taxable"]],due=[["Document","Date","Customer","Balance","Age in days"]],b2b=[["GSTIN","Customer","Document","Date","Place","Taxable","CGST","SGST","IGST","Value","Table in file"]];
 const flag=(d,c,t="")=>issues.push([d,c,t]),seen={},series={};
 R.forEach(x=>{const no=x["Document no"],g=String(x["Customer GSTIN / ID"]||"").trim().toUpperCase(),tv=n(x["Total taxable value"]),gst=n(x["Total GST"]),val=n(x["Document value"]),bal=n(x["Balance due"]),d=date(x.Date),w=date(x["Working date"]);
  if(seen[no])flag(no,"Duplicate document number");seen[no]=1;const m=String(no).match(/^(.*?)(\d+)$/);if(m)(series[m[1]]=series[m[1]]||{w:m[2].length,a:new Set()}).a.add(+m[2]);
  if(Math.abs(tv+gst+n(x["Round off"])-val)>.05)flag(no,"Document value does not add up");
  const rated=[0,5,12,18,28].reduce((s,p)=>s+n(x[`Taxable @${p}%`])*p/100,0);if(!n(x["Taxable @other rates"])&&Math.abs(rated-gst)>1)flag(no,"GST does not match the rate slabs",`expected ${r2(rated)}, shown ${gst}`);
  if(Math.abs(n(x.CGST)-n(x.SGST))>.001)flag(no,"CGST and SGST differ",`${x.CGST} and ${x.SGST}`);
  if(d&&d>=new Date(2025,8,22)&&(n(x["Taxable @12%"])||n(x["Taxable @28%"])))flag(no,"12% or 28% used after 22 Sep 2025","Confirm the rate");
  if(Math.abs(val-n(x["Amount paid"])-bal)>.05)flag(no,"Paid plus balance differs from value");
  if(g.length===15){if(!gstinOk(g))flag(no,"GSTIN looks mistyped",g);else{if(x["GST return table"]!=="B2B")flag(no,"Customer has a GSTIN but is not in B2B",`${g} is shown as ${x["GST return table"]}`);b2b.push([g,x["Customer name"],no,d?.toLocaleDateString("en-IN"),x["Place of supply"],tv,n(x.CGST),n(x.SGST),n(x.IGST),val,x["GST return table"]])}}
  if(!w)flag(no,"Working date missing or unreadable",x["Working date"]);else if(d){const late=Math.round((d-w)/864e5);if(late>30)flag(no,"Invoice more than 30 days after working date",late+" days");else if(late<0)flag(no,"Working date is after invoice date",-late+" days")}
  if(!String(x["Work order"]||"").trim())flag(no,"Work order not recorded");
  if(bal>.5){const pct=[2,4].find(p=>tv&&Math.abs(bal-tv*p/100)<=2);if(pct)tds.push([no,d?.toLocaleDateString("en-IN"),x["Customer name"],tv,bal,pct]);else due.push([no,d?.toLocaleDateString("en-IN"),x["Customer name"],bal,d?Math.floor((Date.now()-d)/864e5):""])}});
 Object.entries(series).forEach(([p,s])=>{for(let i=1;i<=Math.max(...s.a);i++)if(!s.a.has(i))flag(p+String(i).padStart(s.w,"0"),"Missing from number series","Confirm whether cancelled")});
 const count={};issues.slice(1).forEach(i=>count[i[1]]=(count[i[1]]||0)+1);const sum=(t,i)=>r2(t.slice(1).reduce((s,x)=>s+x[i],0));
 const summary=[["Check","Count or amount"],["Documents",R.length],["Taxable value",r2(R.reduce((s,x)=>s+n(x["Total taxable value"]),0))],["Total GST",r2(R.reduce((s,x)=>s+n(x["Total GST"]),0))],["Possible TDS short payments",sum(tds,4)],["Other balance due",sum(due,3)],...Object.entries(count)];
 return{Summary:summary,Issues:issues,"Possible TDS":tds,Outstanding:due,"B2B candidates":b2b}}
window.auditRegister=audit;
f.onchange=async()=>{try{const wb=XLSX.read(await f.files[0].arrayBuffer(),{cellDates:true}),R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""});
 if(!R.length||!("Document no" in R[0])||!("Total taxable value" in R[0]))throw Error("This file does not have the register columns.");
 const T=audit(R);out.innerHTML='<p><button id="dl">Download Excel report</button></p>'+Object.entries(T).map(([k,a])=>`<details ${k==="Summary"?"open":""}><summary>${k} (${a.length-1})</summary><div class="s"><table>${a.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div></details>`).join("")+"<p>These are flags to verify, not tax conclusions.</p>";
 dl.onclick=()=>{const o=XLSX.utils.book_new();Object.entries(T).forEach(([k,a])=>{const s=XLSX.utils.aoa_to_sheet(a);s["!cols"]=a[0].map((_,i)=>({wch:Math.min(45,Math.max(...a.map(r=>String(r[i]??"").length))+2)}));XLSX.utils.book_append_sheet(o,s,k)});XLSX.writeFile(o,"register-check.xlsx")}}
 catch(e){out.textContent=e.message}};
})();
