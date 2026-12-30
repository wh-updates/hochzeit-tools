/* Spielmenü bildschirmfüllend: links die Rubriken, rechts große Kacheln; Auswahllisten als Schalterleisten */
export function spielMenue(set){
const css=document.createElement('style');css.textContent=`
#set.sm{box-sizing:border-box;width:100vw;inset:0;display:grid;grid-template:auto 1fr auto/minmax(150px,23vw) 1fr;gap:12px 22px;padding:calc(14px + env(safe-area-inset-top,0px)) max(22px,env(safe-area-inset-right,0px)) 12px max(22px,env(safe-area-inset-left,0px));overflow:hidden;background:linear-gradient(105deg,#070b10f5 0 24%,#0b1219e6 55%,#14212ccc);backdrop-filter:blur(9px);transition:opacity .22s,transform .22s,visibility .22s}
#set.sm.zu{opacity:0;transform:scale(1.04);visibility:hidden}
#set.sm>header{grid-column:1/-1;font-size:clamp(24px,4.4vw,46px);font-weight:900;font-style:italic;letter-spacing:.06em;text-transform:uppercase;border-bottom:2px solid #ffc21a;padding-bottom:8px;text-shadow:0 3px 14px #000}
#set.sm>nav{grid-column:1;grid-row:2;display:flex;flex-direction:column;gap:6px;overflow:auto;scrollbar-width:none;min-height:0}
#set.sm>nav button{flex:none;text-align:left;font-size:clamp(15px,1.8vw,22px);font-weight:800;text-transform:uppercase;letter-spacing:.05em;background:transparent;border:0;border-left:4px solid transparent;border-radius:0;padding:8px 14px;color:#aebdc8}
#set.sm>nav button.an{background:linear-gradient(90deg,#ffc21a,#ffc21a00);color:#fff;border-left-color:#fff;transform:translateX(6px)}
#set.sm>section{grid-column:2;grid-row:2;display:none;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));grid-auto-rows:max-content;gap:12px;align-content:start;overflow:auto;scrollbar-width:none;min-height:0;padding:2px}
#set.sm>section.an{display:grid;animation:smrein .25s ease-out}
@keyframes smrein{from{opacity:0;transform:translateX(30px)}}
#set.sm section>*{margin:0}
#set.sm section>button,#set.sm section>.orte button{min-height:58px;font-size:17px;font-weight:700;border:1px solid #ffffff22;border-radius:6px;background:linear-gradient(160deg,#2b3a47,#151d24);box-shadow:0 6px 18px #0007}
#set.sm section>button:hover,#set.sm section>.orte button:hover,#set.sm .chips button:hover{border-color:#ffc21a;filter:brightness(1.2)}
#set.sm section>.orte{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#set.sm section>label{grid-column:1/-1;display:grid;gap:6px;font-weight:800;text-transform:uppercase;letter-spacing:.05em}
#set.sm label>select{display:none}
#set.sm .chips{display:flex;flex-wrap:wrap;gap:6px}
#set.sm .chips button{min-height:44px;padding:6px 16px;border:1px solid #ffffff22;border-radius:4px;background:#1b252e;text-transform:none;letter-spacing:0;font-weight:600}
#set.sm .chips button.an{background:#ffc21a;color:#0b0f13;border-color:#ffc21a}
#set.sm>small{grid-column:1/-1;grid-row:3;opacity:.55;font-size:11px;max-height:2.6em;overflow:hidden}
@media (max-height:520px){#set.sm>header{font-size:22px}#set.sm>nav button{font-size:14px;padding:5px 10px}#set.sm section>button,#set.sm section>.orte button{min-height:48px;font-size:15px}}`;document.head.append(css);
const nav=document.createElement('nav'),abt=[];let jetzt=0;
const waehle=i=>{jetzt=i;abt.forEach((a,k)=>{a.s.classList.toggle('an',k===i);a.b.classList.toggle('an',k===i)})};
const neu=name=>{const s=document.createElement('section'),b=document.createElement('button'),i=abt.length;b.textContent=name;b.onclick=()=>waehle(i);nav.append(b);set.append(s);abt.push({s,b});return abt[i]};
const chips=l=>{const s=l.querySelector('select');if(!s||l.querySelector('.chips'))return;const d=document.createElement('div');d.className='chips';const zeig=()=>[...d.children].forEach((b,i)=>b.classList.toggle('an',s.options[i]?.value===s.value));
 for(const o of s.options){const b=document.createElement('button');b.type='button';b.textContent=o.textContent;b.onclick=e=>{e.preventDefault();if(s.value===o.value)return;s.value=o.value;zeig();s.dispatchEvent(new Event('change'))};d.append(b)}l.append(d);zeig()};
function ordne(){const k=[...set.children].filter(e=>e!==nav&&!['SECTION','HEADER','SMALL'].includes(e.tagName));let a=abt.at(-1);
 for(const e of k){if(e.tagName==='H2'){a=neu(e.textContent);e.remove();continue}(a||=neu('Spiel')).s.append(e)}
 set.querySelectorAll('section label').forEach(chips);if(abt.length&&!set.querySelector('section.an'))waehle(jetzt)}
set.classList.add('sm');set.querySelector('header')?.after(nav);if(!nav.parentNode)set.prepend(nav);ordne();
new MutationObserver(ordne).observe(set,{childList:true});
new MutationObserver(()=>{if(!set.classList.contains('zu'))set.querySelectorAll('section label').forEach(l=>{const s=l.querySelector('select'),d=l.querySelector('.chips');if(s&&d)[...d.children].forEach((b,i)=>b.classList.toggle('an',s.options[i]?.value===s.value))})}).observe(set,{attributes:true,attributeFilter:['class']});
addEventListener('keydown',e=>{if(set.classList.contains('zu')||!abt.length||!['PageDown','PageUp'].includes(e.code))return;e.preventDefault();waehle((jetzt+(e.code==='PageDown'?1:abt.length-1))%abt.length)})}
