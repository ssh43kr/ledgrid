(()=>{
if(MOD!=="gst")return;
const PDF="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
const r=n=>Math.round(n*100)/100;
// OCR often confuses O/0, I/1, S/5, B/8, Z/2: fix by position and accept only if the check digit passes
function fixGstin(raw){const num={O:"0",D:"0",I:"1",L:"1",Z:"2",S:"5",B:"8",G:"6"},al={0:"O",1:"I",2:"Z",5:"S",8:"B",6:"G"};
 const g=[...raw].map((c,i)=>i<2||(i>6&&i<11)?num[c]||c:(i>1&&i<7)||i===11?al[c]||c:c);g[13]="Z";const s=g.join("");return gstinOk(s)?s:""}
function parse(text){
 const lines=text.split("\n").map(x=>x.trim()).filter(Boolean),up=text.toUpperCase(),own=(co().gstin||"").toUpperCase();
 const found=(up.match(/\b[0-9OILZSB]{2}[A-Z0-9]{13}\b/g)||[]).map(x=>gstinOk(x)?x:fixGstin(x)).filter(x=>x&&x!==own);
 const amounts=l=>(l.replace(/(\d) (\d{2})\s*$/,"$1.$2").replace(/\d+(\.\d+)?\s*%/g,"").match(/\d[\d,]*(\.\d{1,2})?/g)||[]).map(x=>+x.replace(/,/g,""));
 const pick=(re,not)=>{let v=0;lines.forEach(l=>{if(re.test(l)&&!(not&&not.test(l))){const a=amounts(l);if(a.length)v=a[a.length-1]}});return v};
 let cgst=pick(/C\s?GS[T7I]/i),sgst=pick(/[S5]\s?GS[T7I]|UTGS[T7]/i),igst=pick(/\b[I1l|]\s?GS[T7]/i);
 const total=pick(/grand\s*total|total\s*amount|invoice\s*(total|value)|net\s*(amount|payable)|amount\s*payable/i,/words/i)||pick(/\btotal\b/i,/sub|tax|qty|words/i);
 const taxable=pick(/taxable|sub\s*-?\s*total/i)||(total?r(total-cgst-sgst-igst):0);
 const dm=text.match(/\b(\d{1,2})[-\/. ]([A-Za-z]{3}|\d{1,2})[-\/. ,]+(\d{4}|\d{2})\b/);let date="";
 if(dm){const m=+dm[2]||"janfebmaraprmayjunjulaugsepoctnovdec".indexOf(dm[2].toLowerCase())/3+1;if(m>=1&&m<=12&&+dm[1]<=31)date=`${dm[3].length<4?"20"+dm[3]:dm[3]}-${String(m).padStart(2,"0")}-${dm[1].padStart(2,"0")}`}
 const no=(text.match(/(?:invoice|bill|inv)\s*(?:no|number|#)\s*[.:#-]*\s*([A-Z0-9][A-Z0-9\/-]*)/i)||[])[1]||"";
  if(cgst&&!sgst&&!igst)sgst=cgst;else if(sgst&&!cgst&&!igst)cgst=sgst;
 // If the tax lines were not read, the difference between total and taxable is the GST
 const diff=r(total-taxable);if(!cgst&&!sgst&&!igst&&taxable>0&&diff>1&&diff<=taxable*.41){const st=(found[0]||"").slice(0,2),mine=own.slice(0,2)||(/[S5]\s?GS[T7]/i.test(up)?st:"");if(st&&mine&&st!==mine)igst=diff;else{cgst=r(diff/2);sgst=r(diff-cgst)}}
 // Supplier name: company suffix, "For ..." signature, trade word, website, then the first plain heading. Never the buyer block
 const buyer=lines.findIndex(l=>/^\W*(to\b|bill(ed)? to|buyer|m\/s)/i.test(l)),mine=(co().name||"").toLowerCase();
 const seller=lines.filter((l,i)=>(buyer<0||i<buyer||i>buyer+5||/^\W*for\b/i.test(l))&&!(mine&&l.toLowerCase().includes(mine)));
 const grab=re=>{for(const l of seller){const m=l.match(re);if(m)return m[1]}return""};
 const plain=seller.find((l,i)=>(buyer<0||i<buyer)&&/[A-Za-z]{3}/.test(l)&&!/@|%|\d{3}|state|code|gstin|invoice|bill|original|www|http|address|regd|registered|date|tax|place|cin\b|pan\b/i.test(l))||"";
 const site=(text.match(/www\s*\.\s*(?!gst)([a-z0-9-]{3,})\s*\./i)||[])[1];
 const name=(grab(/((?:[A-Z&][A-Za-z0-9&.'()-]*[ \t]+){1,6}(?:PRIVATE LIMITED|Private Limited|PVT\.? ?LTD\.?|Pvt\.? ?Ltd\.?|LIMITED|Limited|LTD\.?|Ltd\.?|LLP))/)||grab(/^\W*[Ff]or[,: ]+((?!the\b)[A-Z][A-Za-z0-9&.' -]{3,40})/)||grab(/^([A-Z][A-Za-z&.' ]*(?:Traders|TRADERS|Enterprises|ENTERPRISES|Stores|STORES|Agency|AGENCY|Agencies|Courier|COURIER|Express|EXPRESS|Industries|INDUSTRIES|Motors|MOTORS|Services|SERVICES))\b/)||(site?site.toUpperCase():"")||plain).replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.)]+$/g,"").replace(/^for[,: ]+/i,"");
 return{gstin:found[0]||"",no,date,taxable,cgst,sgst,igst,total,name}}
// Keep the app's own reader and add to it: the voucher and purchase pages need tax, rate, state and ledger
const base=window.parseBill;
window.parseBill=text=>{const a=base(text),b=parse(text),out={...a};
 ["gstin","no","date","taxable","total"].forEach(k=>{if(b[k])out[k]=b[k]});
 const tax=r(b.cgst+b.sgst+b.igst);if(tax>0)out.tax=tax;
 if(out.tax&&out.taxable){const p=out.tax/out.taxable*100,near=[5,12,18,28,40].find(x=>Math.abs(x-p)<.4);if(near)out.rate=near}
 const known=creditors().find(l=>out.gstin&&l.gstin===out.gstin);if(known){out.ledger=known.id;out.name=known.name}else if(b.name)out.name=b.name;else delete out.name;
 return out};
window.saveScanSupplier=()=>{const n=document.getElementById("sc_name").value.trim(),g=sc.res.gstin||"";if(!n){alert("Type the supplier name first.");return}
 const l=led(n,"Sundry Creditors",gstinOk(g)?g:"");if(l.group!=="Sundry Creditors"){alert("A ledger with this name exists in another group.");return}
 sc.res.name=l.name;sc.res.ledger=l.id;if(sc.tgt==="pur"&&pur)pur.party=l.id;else if(vd&&vd.lines.length>=2)vd.lines[1].l=l.id;save();render()};
window.billFromScan=()=>{const b=parse(sc.txt),m=creditors().find(l=>b.gstin&&l.gstin===b.gstin)||creditors().find(l=>l.id===sc.res?.ledger);if(sc.res?.name)b.name=sc.res.name;rows.push({...b,party:m?.id||"",file:"Scanned bill",url:sc.img,conf:sc.conf||0,text:sc.txt});openBills()};
let ocr;
async function engine(){await loadJS("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");return ocr||(ocr=await Tesseract.createWorker("eng"))}
// Enlarge, make grey and stretch contrast; binary=true also turns it black and white
function prep(img,binary){const k=Math.min(3,Math.max(1,2200/img.width)),c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;
 const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
 let mean=0;for(let i=0;i<p.length;i+=4)mean+=p[i]=.3*p[i]+.59*p[i+1]+.11*p[i+2];mean/=p.length/4;
 for(let i=0;i<p.length;i+=4){const v=binary?(p[i]>mean*.82?255:0):Math.max(0,Math.min(255,(p[i]-128)*1.3+128));p[i]=p[i+1]=p[i+2]=v}x.putImageData(d,0,0);return c}
async function read(img){const w=await engine();let a=(await w.recognize(prep(img))).data;if(a.confidence<75){const b=(await w.recognize(prep(img,true))).data;if(b.confidence>a.confidence)a=b}return a}
window.ocrImage=async(src,tag)=>{sc.busy=tag+"…";const e=document.getElementById("sc_st");if(e)e.textContent=sc.busy;const a=await read(await createImageBitmap(src));sc.conf=Math.round(a.confidence);return a.text};
async function extract(file){
 if(!/pdf$/i.test(file.name)){const img=await createImageBitmap(file),a=await read(img);return[{text:a.text,conf:a.confidence}]}
 await loadJS(PDF+"pdf.min.js");pdfjsLib.GlobalWorkerOptions.workerSrc=PDF+"pdf.worker.min.js";
 const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,out=[];
 for(let n=1;n<=doc.numPages;n++){const pg=await doc.getPage(n),items=(await pg.getTextContent()).items,rows={};
  items.forEach(t=>{const y=Math.round(t.transform[5]/4);(rows[y]=rows[y]||[]).push(t)});
  const text=Object.keys(rows).sort((a,b)=>b-a).map(y=>rows[y].sort((a,b)=>a.transform[4]-b.transform[4]).map(t=>t.str).join(" ")).join("\n");
  if(text.replace(/\s/g,"").length>40){out.push({text,conf:100});continue}
  const v=pg.getViewport({scale:2.5}),c=document.createElement("canvas");c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise;const a=await read(c);out.push({text:a.text,conf:a.confidence})}
 return out}
let rows=[],busy="";
const creditors=()=>L().filter(l=>l.group==="Sundry Creditors");
function led(name,group,gstin){let l=L().find(x=>x.name.toLowerCase()===name.toLowerCase());if(!l){l={id:uid(),co:db.cur,name,group,open:0};db.ledgers.push(l)}if(gstin&&!l.gstin)l.gstin=gstin;return l}
window.newSupplier=(name="",gstin="")=>{const n=(prompt("Supplier name",name)||"").trim();if(!n)return;const g=(prompt("Supplier GSTIN (leave blank if unregistered)",gstin)||"").trim().toUpperCase();
 if(g&&!gstinOk(g)){alert("That GSTIN is mistyped. Supplier not created.");return}const l=led(n,"Sundry Creditors",g);if(l.group!=="Sundry Creditors"){alert("A ledger with this name exists in another group.");return}save();render();return l};
function problems(b){const p=[];if(!b.party)p.push("choose supplier");if(!b.no)p.push("invoice number");if(!b.date)p.push("date");if(!(b.total>0))p.push("total");
 if(Math.abs(b.taxable+b.cgst+b.sgst+b.igst-b.total)>1)p.push("amounts do not add up");
 if(V().some(v=>v.ref&&v.ref.toLowerCase()===b.no.toLowerCase()&&v.lines.some(x=>x.l===b.party))||rows.some(o=>o!==b&&!o.done&&o.no&&o.no===b.no&&o.party===b.party&&rows.indexOf(o)<rows.indexOf(b)))p.push("duplicate bill");return p}
async function upload(files){for(const file of files){busy=`Reading ${file.name}…`;draw();
  try{for(const pg of await extract(file)){const b=parse(pg.text),m=creditors().find(l=>b.gstin&&l.gstin===b.gstin)||creditors().find(l=>pg.text.toLowerCase().includes(l.name.toLowerCase()));
    rows.push({...b,party:m?.id||"",file:file.name,url:URL.createObjectURL(file),conf:Math.round(pg.conf),text:pg.text})}}
  catch(e){rows.push({file:file.name,error:"Could not read this file. Try a clear JPG, PNG or PDF, with internet on."})}}
 busy="";draw()}
function post(){rows.filter(b=>!b.done&&!b.error).forEach(b=>{if(problems(b).length)return;const lines=[],dr=(n,g,a)=>a&&lines.push({l:led(n,g).id,dr:a>0?a:0,cr:a<0?-a:0});
  dr("Purchase","Purchase Accounts",b.taxable);dr("Input CGST","Duties & Taxes",b.cgst);dr("Input SGST","Duties & Taxes",b.sgst);dr("Input IGST","Duties & Taxes",b.igst);dr("Round Off","Indirect Expenses",r(b.total-b.taxable-b.cgst-b.sgst-b.igst));
  lines.push({l:b.party,dr:0,cr:b.total});db.vouchers.push({id:uid(),co:db.cur,date:b.date,type:"Purchase",no:nextNo("Purchase"),ref:b.no,narr:"Supplier bill "+b.no,lines});b.done=true;save()});render();draw()}
function tally(kind){const vs=V().filter(v=>v.ref),by=Object.fromEntries(L().map(l=>[l.id,l])),used=[...new Set(vs.flatMap(v=>v.lines.map(x=>x.l)))].map(i=>by[i]);
 const msg=s=>`<TALLYMESSAGE xmlns:UDF="TallyUDF">${s}</TALLYMESSAGE>`;
 const body=kind==="ledgers"?used.map(l=>msg(`<LEDGER NAME="${xe(l.name)}" ACTION="Create"><NAME>${xe(l.name)}</NAME><PARENT>${xe(l.group)}</PARENT>${l.gstin?`<PARTYGSTIN>${xe(l.gstin)}</PARTYGSTIN>`:""}</LEDGER>`)):
  vs.map(v=>msg(`<VOUCHER VCHTYPE="Purchase" ACTION="Create" OBJVIEW="Accounting Voucher View"><DATE>${v.date.replace(/-/g,"")}</DATE><VOUCHERTYPENAME>Purchase</VOUCHERTYPENAME><REFERENCE>${xe(v.ref)}</REFERENCE><PARTYLEDGERNAME>${xe(by[v.lines.at(-1).l].name)}</PARTYLEDGERNAME><NARRATION>${xe(v.narr)}</NARRATION>${v.lines.map(x=>`<ALLLEDGERENTRIES.LIST><LEDGERNAME>${xe(by[x.l].name)}</LEDGERNAME><ISDEEMEDPOSITIVE>${x.dr?"Yes":"No"}</ISDEEMEDPOSITIVE><AMOUNT>${x.dr?-x.dr:x.cr}</AMOUNT></ALLLEDGERENTRIES.LIST>`).join("")}</VOUCHER>`));
 dl(`tally-bill-${kind}.xml`,`<ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>${kind==="ledgers"?"All Masters":"Vouchers"}</REPORTNAME></REQUESTDESC><REQUESTDATA>${body.join("")}</REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`,"text/xml")}
async function suppliers(file){try{await loadJS("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");
  const wb=XLSX.read(await file.arrayBuffer()),a=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:""});
  const h=a.findIndex(x=>x.some(c=>/gstin|gst ?(no|number)/i.test(c))),head=(a[h]||[]).map(String),g=head.findIndex(c=>/gstin|gst ?(no|number)/i.test(c)),n=head.findIndex((c,i)=>i!==g&&/name|supplier|party|ledger|particular/i.test(c));
  if(h<0||n<0)throw 0;let ok=0,skip=0;
  a.slice(h+1).forEach(x=>{const name=String(x[n]).trim(),id=String(x[g]).trim().toUpperCase();if(!name||!gstinOk(id)){if(name)skip++;return}
   const l=led(name,"Sundry Creditors",id);l.group==="Sundry Creditors"&&l.gstin===id?ok++:skip++});
  rows.filter(b=>!b.done&&!b.error&&!b.party).forEach(b=>b.party=creditors().find(l=>b.gstin&&l.gstin===b.gstin)?.id||"");
  save();render();busy="";draw();alert(`${ok} suppliers ready. ${skip} rows skipped (bad GSTIN or name already used differently).`)}
 catch(e){alert("Could not read the list. It needs a heading row with Name and GSTIN columns.")}}
const d=document.createElement("dialog");d.id="bd";d.setAttribute("aria-label","Bill Desk");document.body.appendChild(d);
function card(b,i){if(b.error)return`<fieldset><legend>${esc(b.file)}</legend><p>${b.error}</p></fieldset>`;const p=problems(b),inp=(k,t,type="number")=>`<label>${t}<input type="${type}" step="0.01" data-i="${i}" data-k="${k}" value="${esc(String(b[k]))}" ${b.done?"disabled":""}></label>`;
 return`<fieldset><legend>${esc(b.file)} ${b.conf?"· read confidence "+b.conf+"%":""}</legend><p><b>${b.done?"✓ Posted":p.length?"Check: "+p.join(", "):"✓ Ready to post"}</b> · <a href="${b.url}" target="_blank">View bill</a></p><div class="bdg"><label>Supplier<select data-i="${i}" data-k="party"><option value="">Select supplier</option>${creditors().map(l=>`<option value="${l.id}" ${l.id===b.party?"selected":""}>${esc(l.name)}</option>`).join("")}</select></label>${b.done?"":`<button data-new="${i}">+ New supplier</button>`}${inp("no","Invoice no","text")}${inp("date","Date","date")}${inp("taxable","Taxable")}${inp("cgst","CGST")}${inp("sgst","SGST")}${inp("igst","IGST")}${inp("total","Total")}</div><details><summary>Text read from bill</summary><pre>${esc(b.text)}</pre></details></fieldset>`}
function draw(){const ready=rows.filter(b=>!b.done&&!b.error&&!problems(b).length).length;
 d.innerHTML=`<h2>Bill Desk: ${esc(co().name)}</h2><p><label>Upload purchase bills (select many) <input type="file" id="bd_f" multiple accept="image/*,.pdf" ${busy?"disabled":""}></label></p><p><label>Supplier list, once (Excel or CSV with Name and GSTIN columns) <input type="file" id="bd_s" accept=".xlsx,.xls,.csv"></label></p><p role="status">${busy||"One bill per photo or PDF page. Compare every bill with the original before posting."}</p>${rows.map(card).join("")}
 <p><button class="btn" data-post ${ready&&!busy?"":"disabled"}>Post ${ready} ready bills</button> ${V().some(v=>v.ref)?'<button class="btn alt" data-t="ledgers">1. Tally ledgers XML</button> <button class="btn alt" data-t="vouchers">2. Tally vouchers XML</button> ':""}<button class="btn alt" data-x>Close</button></p>`}
d.onchange=e=>{const t=e.target;if(t.id==="bd_f")return upload([...t.files]);if(t.id==="bd_s")return t.files[0]&&suppliers(t.files[0]);const b=rows[t.dataset.i];if(!b)return;b[t.dataset.k]=t.type==="number"?+t.value:t.value;draw()};
d.onclick=e=>{const t=e.target.dataset;if("x" in t)d.close();else if("post" in t)post();else if(t.t)tally(t.t);else if("new" in t){const b=rows[t.new],l=newSupplier(b.name,b.gstin);if(l){b.party=l.id;draw()}}};
window.openBills=()=>{if(!co())return openFlow();draw();d.showModal()};
})();
