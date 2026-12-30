/* Anonyme Spielstatistik für den eigenen Webspace: nur Zuwächse, alle 60 s */
export function zaehler(P,ort){
if(location.protocol!=='https:'||/claude|anthropic/.test(location.hostname)||['localhost','127.0.0.1'].includes(location.hostname))return;
let id;try{id=localStorage.getItem('pb_wer');if(!/^[a-f0-9]{16}$/.test(id||'')){id=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('pb_wer',id)}}catch{return}
const F={rad:'km',fuss:'fuss',auto:'auto',zug:'zug',boot:'boot',stuerze:'stuerze',fotos:'fotos',haltest:'haltest'},GR={rad:3000,fuss:1000,auto:6000,zug:3000,boot:2000,stuerze:20,fotos:40,haltest:10};
const stand=()=>Object.fromEntries(Object.entries(F).map(([k,q])=>[k,+P.stat[q]||0]));let alt=stand(),t=Date.now();
const send=()=>{const neu=stand(),jetzt=Date.now(),sek=Math.min(90,(jetzt-t)/1e3);if(sek<20)return;const e={id,ort:ort||'putbus',ger:matchMedia('(pointer:coarse)').matches?'handy':'pc',sek:Math.round(sek)};
 /* Sprünge (anderer Spielstand geladen) zählen nicht */for(const k in F){const d=neu[k]-alt[k];e[k]=d>0&&d<=GR[k]?Math.round(d):0}alt=neu;t=jetzt;try{fetch('./update.php?zaehl=1',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(e)}).catch(()=>{})}catch{}};
let weg=false;setInterval(()=>{if(!document.hidden)send()},6e4);setTimeout(send,25e3);
addEventListener('visibilitychange',()=>{if(document.hidden){send();weg=true}else if(weg){weg=false;t=Date.now();alt=stand()}})}
