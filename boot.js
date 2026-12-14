const guide=document.getElementById('guide');
const status=document.getElementById('status');
const pause=document.getElementById('pause');
const hint=guide.textContent;
new MutationObserver(()=>{
 let value=status.textContent;
 guide.textContent=value.includes('読み込めません')?value:hint;
}).observe(status,{childList:true,characterData:true,subtree:true});
addEventListener('keydown',ev=>{
 if(ev.code!=='Space'||ev.repeat||pause.disabled||ev.target!==document.body)return;
 ev.preventDefault();pause.click();
});
window.startSeaFallback();
