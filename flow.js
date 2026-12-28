(()=>{
const gst=MOD==="gst",names=gst?["Business","Upload","Review","Checks","Finish"]:["Start","Upload","Review","Compare","Finish"];
let at=0,busy=false,result="";
const d=document.createElement("dialog");d.id="flow";d.setAttribute("aria-label","Step-by-step upload");document.body.appendChild(d);
const btn=(a,t,c="")=>`<button class="btn ${c}" data-a="${a}">${t}</button> `;
const pending=()=>[...(si.rows||[]),...(ap.rows||[])].filter(r=>!r.done&&!r.dup).length;
function checks(){
 if(!co())return[];
 const b=bal(),v=V(),out=[],add=(ok,t,p)=>out.push({ok,t,p});
 add(Math.abs(L().reduce((s,l)=>s+b[l.id],0))<0.01,"Trial balance agrees","tb");
 add(!L().some(l=>/Cash|Bank/.test(l.group)&&b[l.id]<-0.004),"No negative cash or bank balance","ledgers");
 const k=v.map(x=>[x.date,x.type,x.lines.reduce((s,y)=>s+y.dr,0),x.lines.map(y=>y.l).join()].join());
 const dup=k.length-new Set(k).size;add(!dup,dup?`${dup} possible duplicate entries`:"No duplicate entries found","daybook");
 add(!v.some(x=>x.date>today()),"No future-dated entries","daybook");
 const due=L().filter(l=>l.group==="Sundry Debtors"&&b[l.id]>0.004).length;add(!due,due?`${due} customers owe you money`:"No customer payments pending","remind");
 add(!pending(),pending()?`${pending()} uploaded rows wait for review`:"No uploaded rows waiting",pending()?"autopilot":"daybook");
 return out}
function body(){
 if(at===0)return gst?(co()?`<p>Books open for <b>${esc(co().name)}</b>.</p>${btn("next","Continue")}`:`<p>Name your business to start.</p><p><label>Business name <input id="fw_n"></label></p><p><label>State <select id="fw_s">${STATES.map(s=>`<option>${s}</option>`).join("")}</select></label></p>${btn("co","Create and continue")}`):`<p>Keep your Form 16, salary slips and investment proofs ready.</p>${btn("next","Continue")}`;
 if(at===1)return busy?`<p role="status">Reading your files. Keep this page open.</p><progress style="width:100%"></progress>`:`<div id="fw_drop"><p><b>Drop files here</b> or choose them.</p><p class="mut">${gst?"Bank statements, bills, invoices, Excel, CSV, PDF, photos or ZIP. Clear rows are booked automatically.":"Form 16, salary slips and proofs as PDF, photo, Word or Excel."}</p><input type="file" multiple id="fw_f" aria-label="Choose files"></div><p>${btn("next","Skip upload","alt")}</p>`;
 if(at===2)return`<p>${result||"Nothing uploaded in this session."}</p>${gst?btn("go:autopilot",`Review rows (${pending()})`,"alt")+btn("go:daybook","See entries","alt"):btn("go:import","Check the amounts found","alt")}${btn("next","Continue")}`;
 if(at===3)return gst?`<ul>${checks().map(c=>`<li class="${c.ok?"ok":"bad"}">${c.ok?"✓":"!"} ${esc(c.t)} ${c.ok?"":btn("go:"+c.p,"Fix","alt")}</li>`).join("")}</ul>${btn("next","Continue")}`:`<p>Compare the old and new regimes using your figures.</p>${btn("go:itax","Open comparison","alt")}${btn("next","Continue")}`;
 return`<p>Save your work, then open what you need.</p>${btn("bk","Download backup")}${(gst?[["report","Financial report"],["gstr1","GSTR-1 working"],["gst","GST summary"],["calendar","Due dates"]]:[["itax","Tax estimate"],["tds","TDS"],["calendar","Due dates"]]).map(x=>btn("go:"+x[0],x[1],"alt")).join("")}`}
function draw(){d.innerHTML=`<ol class="steps">${names.map((n,i)=>`<li ${i===at?'aria-current="step"':""}><button data-a="at:${i}" ${i&&gst&&!co()?"disabled":""}>${n}</button></li>`).join("")}</ol><h2>${names[at]}</h2>${body()}<p>${btn("close","Close","alt")}</p>`}
async function upload(files){
 const list=[...files];if(!list.length||busy)return;busy=true;draw();
 const before=gst?V().length:0;
 try{await takeFiles(list);result=gst?`${list.length} file(s) read. ${V().length-before} entries booked automatically, ${pending()} rows to review. Check booked entries against your documents.`:`${list.length} file(s) read. Check the amounts before applying them.`}
 catch(e){result="Upload failed. Try a PDF, Excel or CSV file."}
 busy=false;at=2;draw()}
d.onclick=e=>{const a=e.target.closest("button")?.dataset.a;if(!a)return;
 if(a==="close")return d.close();
 if(a.startsWith("go:")){d.close();return go(a.slice(3))}
 if(a==="bk"){exp();try{localStorage.setItem("bm_bk_"+MOD,1)}catch(x){}return}
 if(a==="co"){const n=d.querySelector("#fw_n").value.trim();if(!n)return d.querySelector("#fw_n").focus();const c={id:uid(),name:n,gstin:"",state:d.querySelector("#fw_s").value};db.companies.push(c);db.cur=c.id;save();render();at=1}
 else if(a==="next")at++;else at=+a.slice(3);
 draw()};
d.onchange=e=>{if(e.target.id==="fw_f")upload(e.target.files)};
d.ondragover=e=>e.preventDefault();
d.ondrop=e=>{e.preventDefault();if(at===1)upload(e.dataTransfer.files)};
window.openFlow=()=>{document.getElementById("site")?.remove();at=gst&&co()?1:0;draw();d.showModal()};
if(location.search.includes("start"))openFlow();
})();
