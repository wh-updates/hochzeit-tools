import{ORT}from'./ortk.js';
/* Mietwohnungen in den Ortsteilen: Tür, Schild, anmieten, alte behalten oder freigeben */
export const ORTE_WG=ORT?{}:{wg_lb:{n:'Lauterbach',preis:360,p:[1458.5,-1269.8],a:2.814},wg_pa:{n:'Pastitz',preis:260,p:[193.4,1080.3],a:-.186},wg_nd:{n:'Neuendorf',preis:280,p:[-1206.2,-1700.5],a:1.258}};
export function baueWg(X,{P,W,UI,AUF,RM,fassade,betreten}){const{T,sc,H}=X;
const miete=()=>Object.keys(P.wg||{}).reduce((s,k)=>s+(ORTE_WG[k]?.preis||0),0);
const tafel=(txt,w,h,bg,fg)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.font=`700 ${c.height*.42}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';const z=txt.split('|');z.forEach((t,i)=>g.fillText(t,256,c.height*(i+.5)/z.length,490));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t})};
const schilder={},zeig=()=>{for(const k in schilder){const m=!!P.wg?.[k];schilder[k][0].visible=!m;schilder[k][1].visible=m}};
for(const[k,o]of Object.entries(ORTE_WG)){W.tuer(k,`Wohnung ${o.n}`,...o.p);const f=fassade(...o.p),g=new T.Group(),z=H(...o.p);g.position.set(f.x,z,-f.y);g.rotation.y=f.n+Math.PI/2;
const tuer=new T.Mesh(new T.PlaneGeometry(1.15,2.25),new T.MeshStandardMaterial({color:0x2f4a5c}));tuer.position.set(0,1.125,.06);const griff=new T.Mesh(new T.SphereGeometry(.045,10,8),new T.MeshStandardMaterial({color:0xd8c15a}));griff.position.set(.4,1.05,.1);
const frei=new T.Mesh(new T.PlaneGeometry(1.2,.7),tafel(`Zu vermieten|${o.preis} € im Monat`,1.2,.7,'#f4f1e4','#8a1f1f')),meins=new T.Mesh(new T.PlaneGeometry(1,.3),tafel('Krüger',1,.3,'#c9a04a','#1c1a16'));frei.position.set(1.55,2.55,.3);meins.position.set(0,2.45,.07);g.add(tuer,griff,frei,meins);sc.add(g);schilder[k]=[frei,meins]}
zeig();
function mieten(k,alt){const wg=P.wg=P.wg||{},neu=wg[k]={moebel:[],ort:{},wand:[]};if(alt){Object.assign(neu,wg[alt]);delete wg[alt]}P.mietsumme=300+miete();zeig();UI.sichern(true);UI.zu();AUF.toast(alt?`Umgezogen nach ${ORTE_WG[k].n}, ${ORTE_WG[alt].n} ist freigegeben`:`Du hast jetzt eine Wohnung in ${ORTE_WG[k].n}`,4200);setTimeout(()=>{UI.zu();hinein(k)},250)}
const frage=k=>{const o=ORTE_WG[k];UI.laden(`Wohnung ${o.n}`,()=>{const alte=Object.keys(P.wg||{});return[{n:alte.length?'Mieten, alte behalten':'Wohnung mieten',info:`${o.preis} € im Monat, erste Miete sofort`,preis:o.preis,f:()=>mieten(k)},...alte.map(a=>({n:`Mieten, ${ORTE_WG[a].n} freigeben`,info:`Möbel ziehen mit um. ${o.preis} € im Monat, erste Miete sofort`,preis:o.preis,f:()=>mieten(k,a)}))]})};
const sperrt=k=>k in ORTE_WG&&!P.wg?.[k];
function hinein(k){if(k in ORTE_WG){if(!P.wg?.[k])return frage(k);RM.wg(k,`Wohnung ${ORTE_WG[k].n}`);return RM.hinein('wohnung')}RM.wg(null);return RM.hinein(k)}
window.__wg={RM,mieten};return{hinein,sperrt,frage,miete,zeig,orte:()=>Object.entries(ORTE_WG).map(([k,o])=>[`Wohnung ${o.n}${P.wg?.[k]?'':' (frei)'}`,...o.p])}}
