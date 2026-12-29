(()=>{
const can=!!window.showSaveFilePicker;let handle=null;window.saveStatus="Not saved to a file yet";
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function check(){try{
 const idb=await req(indexedDB.open("bitomancy"));
 handle=idb.objectStoreNames.contains("kv")?await req(idb.transaction("kv").objectStore("kv").get("h_"+MOD)):null;idb.close();
 saveStatus=!handle?"Not saved to a file yet":(await handle.queryPermission({mode:"readwrite"}))==="granted"?"Saving to "+handle.name:"Click anywhere to resume saving to "+handle.name}catch(e){}}
window.saveNow=async()=>{if(!can){exp();try{localStorage.setItem("bm_bk_"+MOD,1)}catch(e){}return}
 if(handle)await dbResume();else await dbConnect();await check()};
// The browser asks for permission again after reopening, and only allows that from a click
addEventListener("click",()=>{if(handle&&saveStatus.startsWith("Click"))dbResume().then(check)},true);
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();saveNow()}});
const d=document.createElement("dialog");d.id="cloud";d.setAttribute("aria-label","Save on this computer");
d.innerHTML=`<h2>Save your books on this computer</h2><p>${can?"Choose a new file once. The app then keeps it up to date while it is open.":"This browser downloads a copy each time you save. Press Ctrl+S after making changes."}</p><p>Already have a saved file? Choose Later, then upload it under Import anything. Do not pick it here, or it will be overwritten.</p><button class="btn" data-a="s">${can?"Choose where to save":"Download a copy"}</button> <button class="btn alt">Later</button>`;
document.body.appendChild(d);
d.onclick=e=>{const b=e.target.closest("button");if(!b)return;d.close();try{localStorage.setItem("bm_asked_"+MOD,1)}catch(x){}if(b.dataset.a)saveNow()};
setTimeout(async()=>{await check();setInterval(check,3000);let asked;try{asked=localStorage.getItem("bm_asked_"+MOD)}catch(e){}
 if(!handle&&!asked&&!document.getElementById("site")&&!document.querySelector("dialog[open]"))d.showModal()},1200);
})();
