(()=>{
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const safe=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),iso=d=>d.toLocaleDateString("en-CA"),day=d=>d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
// QRMP GSTR-3B is due on the 22nd in these state codes and the 24th elsewhere
const EARLY="22 23 24 26 27 29 30 31 32 33 34 35 36 37".split(" ");
function items(b){return all().filter(x=>x.who.includes(b.type)).map(x=>{if(!x.t.startsWith("Quarterly GSTR-3B"))return x;
 const d=new Date(x.date);d.setDate(EARLY.includes(b.g.slice(0,2))?22:24);return{...x,date:d,t:"Quarterly GSTR-3B"}})}
function alerts(){const done=get("bm_filed",{}),now=new Date();now.setHours(0,0,0,0);
 return get("bm_biz",[]).flatMap(b=>items(b).map(x=>({b,x,left:Math.round((x.date-now)/864e5),key:[b.g,iso(x.date),x.t].join("|")})).filter(a=>a.left<=b.days&&a.left>=-30&&!done[a.key])).sort((p,q)=>p.left-q.left)}
const when=a=>a.left<0?-a.left+" days past":a.left?"in "+a.left+" days":"today";
async function notify(list){if(!list.length||!("Notification" in window)||Notification.permission!=="granted"||get("bm_told","")===iso(new Date()))return;
 const title=list.length+" compliance alerts",o={body:list.slice(0,3).map(a=>`${a.b.name}: ${a.x.t} (${when(a)})`).join("\n"),icon:"icon-192.png",tag:"due"};
 try{const r=await navigator.serviceWorker?.getRegistration();r?await r.showNotification(title,o):new Notification(title,o);put("bm_told",iso(new Date()))}catch(e){}}
const host=document.getElementById("alerts");
function calendar(){const t=iso(new Date()),ev=get("bm_biz",[]).flatMap(b=>items(b).filter(x=>iso(x.date)>=t).map((x,i)=>["BEGIN:VEVENT",`UID:${b.g}-${iso(x.date)}-${i}@ledgrid`,"DTSTAMP:20261229T000000Z","DTSTART;VALUE=DATE:"+iso(x.date).replace(/-/g,""),"SUMMARY:"+(b.name+": "+x.t).replace(/([,;\\])/g,"\\$1"),"BEGIN:VALARM",`TRIGGER:-P${b.days}D`,"ACTION:DISPLAY","DESCRIPTION:Tax due","END:VALARM","END:VEVENT"].join("\r\n")));
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ledgrid//EN",...ev,"END:VCALENDAR"].join("\r\n")],{type:"text/calendar"}));a.download="my-alerts.ics";a.click()}
function draw(){const biz=get("bm_biz",[]),list=alerts(),msg=list.slice(0,8).map(a=>`${a.b.name}: ${a.x.t}, due ${day(a.x.date)}`).join("\n");
 host.innerHTML=`<h2>My alerts (${list.length})</h2><p><input id="a_g" maxlength="15" placeholder="GSTIN" aria-label="GSTIN"> <input id="a_n" placeholder="Business name" aria-label="Business name"> <select id="a_t" aria-label="Filer type"><option value="m">Monthly</option><option value="q">Quarterly (QRMP)</option><option value="c">Composition</option></select> <label>warn <select id="a_d"><option value="3">3</option><option value="7" selected>7</option><option value="15">15</option><option value="30">30</option></select> days before</label> <button data-add>Set alert</button></p><p id="a_m" role="status"></p>
 ${biz.map((b,i)=>`<small>${safe(b.name)} (${b.g}) <button data-del="${i}">Remove</button></small> `).join("")}
 <ul>${list.map((a,i)=>`<li class="${a.left<0?"late":"soon"}"><b>${safe(a.b.name)}</b>: ${a.x.t}<br><small>${day(a.x.date)}, ${when(a)}</small> <button data-done="${i}">Mark done</button></li>`).join("")||"<li>Nothing due in your warning period.</li>"}</ul>
 ${biz.length?`<p><button data-ics>Add my alerts to calendar</button> <button data-push>Turn on browser notifications</button> ${list.length?`<a href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Share on WhatsApp</a>`:""}</p>`:""}<p><small>Alerts use regular due dates up to December 2027. They do not check the GST portal, so mark each item done yourself.</small></p>`;
 host.onclick=e=>{const t=e.target.dataset;
  if("add" in t){const q=s=>host.querySelector(s),g=q("#a_g").value.toUpperCase().trim();if(!gstinOk(g)){q("#a_m").textContent="This GSTIN is mistyped or invalid.";return}
   put("bm_biz",[...biz.filter(b=>b.g!==g),{g,name:q("#a_n").value.trim()||g,type:q("#a_t").value,days:+q("#a_d").value}])}
  else if("del" in t)put("bm_biz",biz.filter((_,i)=>i!=t.del));
  else if("done" in t)put("bm_filed",{...get("bm_filed",{}),[list[t.done].key]:iso(new Date())});
  else if("ics" in t)return calendar();
  else if("push" in t){if(!("Notification" in window))return;Notification.requestPermission().then(()=>notify(alerts()));return}
  else return;draw()}}
if(host){draw();notify(alerts())}
else{const bar=document.createElement("a");bar.id="duebar";bar.href="compliance.html";bar.style.cssText="position:fixed;top:8px;right:8px;z-index:25;background:#f2a93b;color:#14213d;padding:6px 12px;border-radius:6px;font-weight:700";document.body.appendChild(bar);
 const tick=()=>{const l=alerts(),set=get("bm_biz",[]).length;bar.textContent=set?l.length+" due date alerts":"Set due date alerts";notify(l)};tick();setInterval(tick,60000)}
})();
