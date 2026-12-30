(()=>{
const SNAP="bitomancy_snap_"+MOD,HIDE="bitomancy_guide_hidden";
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
// One safety copy a day, taken when the app opens
let snap=null;try{snap=JSON.parse(get(SNAP))}catch(e){}
const day=new Date().toLocaleDateString("en-CA");
if(HAD&&(!snap||snap.day!==day))put(SNAP,JSON.stringify({day,data:db}));
const steps=()=>MOD==="gst"?[
["Add your business",!!db.companies.length,"companies"],
["Add a bank or party ledger",!!co()&&L().some(l=>/Bank|Sundry/.test(l.group)),"ledgers"],
["Record your first entry",!!co()&&!!V().length,"voucher"],
["Check the trial balance",!!get("bm_tb"),"tb"],
["Keep a backup copy",!!get("bm_bk_"+MOD),"data"]]:[
["Create a tax profile",!!(db.itp&&db.itp.length),"itax"],
["Enter income and compare regimes",!!get("bm_cmp"),"itax"],
["Check TDS",!!get("bm_tds"),"tds"],
["See due dates",!!get("bm_cal"),"calendar"],
["Keep a backup copy",!!get("bm_bk_"+MOD),"data"]];
const box=document.createElement("aside");box.id="guide";
const css=document.createElement("style");
css.textContent="#guide{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:min(300px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:var(--card);border:2px solid var(--acc);border-radius:10px;padding:10px;z-index:20}#guide button{font:inherit;cursor:pointer;background:none;color:var(--ink);border:0;padding:5px 0;text-align:left}#guide ol{margin:6px 0;padding-left:22px}#guide .done{text-decoration:line-through;color:var(--mut)}@media print{#guide{display:none}}";
document.head.appendChild(css);document.body.appendChild(box);
let last="";
function draw(){
 if(page==="tb")put("bm_tb",1);if(page==="tds")put("bm_tds",1);if(page==="calendar")put("bm_cal",1);
 if(page==="itax"&&db.itp&&db.itp.length)put("bm_cmp",1);
 box.hidden=!!document.getElementById("site");
 const s=steps(),n=s.filter(x=>x[1]).length,next=s.find(x=>!x[1]),closed=get(HIDE)==="1";
 const html=`<button data-o class="btn">Bill Desk: bulk scan and Tally</button><br><button data-f class="btn">Upload files step by step</button><br><a href="billing.html">Billing</a> · <a href="register.html">Register check</a> · <a href="compliance.html">Due dates</a><br><button data-d>Save to a file on my computer</button><br><small>${esc(window.saveStatus||"")}</small><br>${MOD==="gst"?"<button data-i>Open insights</button><br><button data-a>Automation and CA alerts</button><br>":""}`+`<button data-t><b>${next?`Next: ${next[0]}`:"Setup complete"}</b> (${n} of ${s.length}) ${closed?"▸":"▾"}</button>`+(closed?"":`<progress max="${s.length}" value="${n}" style="width:100%"></progress><ol>${s.map(x=>`<li><button data-p="${x[2]}" class="${x[1]?"done":""}">${x[0]}</button></li>`).join("")}</ol><button data-b>Download backup now</button>${snap?`<br><button data-s>Download safety copy from ${snap.day}</button>`:""}`);
 if(html!==last)box.innerHTML=last=html;
}
const file=(d,name)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:"application/json"}));a.download=name;a.click()};
box.onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if("f" in b.dataset)openFlow();
 else if("d" in b.dataset)saveNow();
 else if("o" in b.dataset)openBills();
 else if("i" in b.dataset)openInsights();
 else if("a" in b.dataset)openAuto();
 else if(b.dataset.p)go(b.dataset.p);
 else if("t" in b.dataset)put(HIDE,get(HIDE)==="1"?"0":"1");
 else if("b" in b.dataset){exp();put("bm_bk_"+MOD,1)}
 else file(snap.data,`ledgrid-${MOD}-${snap.day}.json`);
 draw()};
draw();setInterval(draw,1500);
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js");
})();
