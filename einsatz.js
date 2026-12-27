/* Einsatzfahrzeuge nach deutscher Bauart: Rettungswagen (Kofferaufbau) und Hilfeleistungs-Löschfahrzeug.
   x vorne, y oben, z rechts; Räder stehen auf y=0. userData: blau (Leuchten), raeder */
import {netz} from './stadt.js';
const cache=new Map();
export function einsatzwagen(T,feuer){
if(!cache.has(feuer))cache.set(feuer,bau(T,feuer));
const g=cache.get(feuer).clone();g.userData={blau:[],raeder:[]};
g.traverse(o=>{if(o.name==='blau'){o.material=o.material.clone();g.userData.blau.push(o)}if(o.name==='rad')g.userData.raeder.push(o)});return g}

function bau(T,feuer){const g=new T.Group();
const M=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.35,metalness:.2,...o});
const lack=new T.MeshPhysicalMaterial({color:feuer?0xb7130f:0xf4f3ee,roughness:.32,metalness:.15,clearcoat:1,clearcoatRoughness:.08}),
glas=M(0x18242c,{roughness:.04,metalness:.6}),schwarz=M(0x17181a,{roughness:.8,metalness:0}),grau=M(0x53585d,{roughness:.55}),alu=M(0xc8ccd0,{roughness:.3,metalness:.85}),
rot=M(0xc8140e),gelb=M(0xd9f23a,{emissive:0x333a00}),weiss=M(0xf4f3ee),lampe=M(0xfdfbe8,{emissive:0x8a866a,roughness:.1}),ruck=M(0xa3121a,{emissive:0x3a0000}),orange=M(0xe58a12,{emissive:0x3a1e00});
const add=(geo,m,x=0,y=0,z=0)=>{const k=new T.Mesh(geo,m);k.position.set(x,y,z);k.castShadow=true;k.receiveShadow=true;g.add(k);return k};
const kasten=(m,x,y,z,l,h,d,r=0)=>{if(!r)return add(new T.BoxGeometry(l,h,d),m,x,y,z);
 const s=new T.Shape(),a=l/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);
 const e=new T.ExtrudeGeometry(s,{depth:d-.08,bevelEnabled:true,bevelThickness:.04,bevelSize:.03,bevelSegments:2,curveSegments:5});e.translate(0,0,-(d-.08)/2);return add(e,m,x,y,z)};
const flaeche=(pts,breite,m,bev=.05)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));const e=new T.ExtrudeGeometry(s,{depth:breite-2*bev,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:3});e.translate(0,0,-(breite-2*bev)/2);return add(e,m)};
/* Fensterscheibe auf beiden Seiten */
const seitenfenster=(pts,halb)=>{for(const s of[-1,1]){const sh=new T.Shape(pts.map(p=>new T.Vector2(...p)));const e=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});add(e,glas,0,0,s>0?halb-.008:-halb-.012)}};
const tex=(text,b,h,vg,hg,px)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/b);const q=c.getContext('2d');if(hg){q.fillStyle=hg;q.fillRect(0,0,c.width,c.height)}q.fillStyle=vg;q.font=`900 ${px||c.height*.72}px Arial,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(text,256,c.height*.54,500);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2})};
const schild=(m,b,h,x,y,z,ry=0)=>{const k=add(new T.PlaneGeometry(b,h),m,x,y,z);k.rotation.y=ry;k.castShadow=false;return k};
const beide=(m,b,h,x,y,halb)=>{schild(m,b,h,x,y,halb);schild(m,b,h,x,y,-halb,Math.PI)};
/* Rad: Reifen mit gerundeter Schulter, Felge mit Radmuttern */
const R=feuer?.55:.4,RB=feuer?.34:.26;
const prof=[[R*.6,-RB/2],[R*.88,-RB/2],[R*.98,-RB*.36],[R,-RB*.2],[R,RB*.2],[R*.98,RB*.36],[R*.88,RB/2],[R*.6,RB/2]].map(p=>new T.Vector2(...p));
const reifen=new T.LatheGeometry(prof,28).rotateX(Math.PI/2),felge=new T.CylinderGeometry(R*.62,R*.62,RB*.82,24).rotateX(Math.PI/2),nabe=new T.CylinderGeometry(R*.2,R*.24,RB+.05,14).rotateX(Math.PI/2),mutter=new T.CylinderGeometry(.028,.028,RB*.9,6).rotateX(Math.PI/2),ring=new T.TorusGeometry(R*.5,.022,6,28);
const rad=(x,z)=>{const r=new T.Group();r.name='rad';r.position.set(x,R,z);const s=Math.sign(z);for(const[geo,m]of[[reifen,schwarz],[felge,alu],[nabe,grau]]){const k=new T.Mesh(geo,m);k.castShadow=true;r.add(k)}const t=new T.Mesh(ring,grau);t.position.z=s*RB*.42;r.add(t);for(let i=0;i<8;i++){const k=new T.Mesh(mutter,schwarz);k.position.set(Math.cos(i*.785)*R*.34,Math.sin(i*.785)*R*.34,s*.02);r.add(k)}g.add(r);
 /* Radlauf */const l=add(new T.TorusGeometry(R+.09,.07,6,20,Math.PI),schwarz,x,R,z-s*.02);l.scale.z=feuer?1.6:1.3};
const blau=(x,y,z,l,h,d)=>{const k=add(new T.BoxGeometry(l,h,d),new T.MeshBasicMaterial({color:0x2a6bff}),x,y,z);k.name='blau';k.castShadow=false};
const spiegel=(x,y,halb)=>{for(const s of[-1,1]){kasten(schwarz,x,y,s*(halb+.22),.1,.05,.42);kasten(schwarz,x-.02,y-.14,s*(halb+.42),.1,.42,.2,.03)}};
const tuerfuge=(x,y0,y1,halb)=>{for(const s of[-1,1])kasten(schwarz,x,(y0+y1)/2,s*halb,.018,y1-y0,.012)};

if(!feuer){ /* Rettungswagen: 6,4 m lang, Fahrerhaus mit kurzer Haube, hoher Koffer */
const W=2.06,h=W/2;
flaeche([[.72,.48],[3.08,.48],[3.2,.62],[3.2,1.05],[3.05,1.24],[2.42,1.43],[1.86,2.24],[1.6,2.36],[.72,2.36]],W,lack,.09);
seitenfenster([[.95,1.47],[2.24,1.47],[1.78,2.14],[.95,2.14]],h);
{const f=add(new T.PlaneGeometry(.9,W-.24),glas,2.158,1.84,0);f.rotation.set(0,0,0);f.rotateY(Math.PI/2);f.rotateX(-.62);f.scale.set((W-.24)/.9,.9/(W-.24),1)}
tuerfuge(.9,.6,2.2,h);tuerfuge(2.34,.6,1.44,h);for(const s of[-1,1])kasten(schwarz,1.1,1.33,s*h,.17,.045,.025);
spiegel(2.3,1.6,h);
/* Koffer */
const K=2.36,k=K/2;kasten(lack,-1.33,1.86,0,4.0,2.16,K,.1);kasten(grau,-1.33,.74,0,4.02,.1,K-.03);
for(const s of[-1,1]){const z=s*(k+.006);kasten(rot,-1.33,1.52,z,3.96,.3,.008);kasten(gelb,-1.33,1.3,z,3.96,.1,.008);kasten(rot,1.6,1.1,s*(h+.004),2.1,.2,.008);
 kasten(grau,.0,1.78,s*(k+.002),.022,1.9,.01);kasten(grau,-.95,1.78,s*(k+.002),.022,1.9,.01);
 kasten(glas,-.47,2.3,s*(k+.008),.62,.4,.008);kasten(schwarz,-.83,1.82,s*(k+.02),.04,.2,.03);
 for(const x of[-2.9,-2.0,.35])kasten(orange,x,2.82,s*(k+.01),.16,.08,.02)}
beide(tex('RETTUNGSDIENST',2.2,.3,'#c8140e'),2.2,.3,-1.9,2.3,k+.016);
{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.translate(64,64);q.fillStyle='#0b4ea2';for(let i=0;i<3;i++){q.fillRect(-15,-60,30,120);q.rotate(Math.PI/3)}q.fillStyle='#fff';q.fillRect(-3,-42,6,84);q.strokeStyle='#fff';q.lineWidth=5;q.beginPath();for(let i=0;i<60;i++){const y=34-i*1.1;i?q.lineTo(Math.sin(i*.3)*12,y):q.moveTo(0,y)}q.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;beide(new T.MeshStandardMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}),.56,.56,-2.82,1.95,k+.018)}
beide(tex('112',.6,.3,'#c8140e'),.55,.28,.45,2.3,k+.016);
/* Heck: zwei Türen mit Warnmarkierung, Trittstufe, Rückleuchten */
{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#d9f23a';q.fillRect(0,0,256,256);q.fillStyle='#c8140e';for(let i=-8;i<10;i++){q.beginPath();q.moveTo(128,i*50);q.lineTo(384,i*50+256);q.lineTo(384,i*50+281);q.lineTo(128,i*50+25);q.lineTo(-128,i*50+281);q.lineTo(-128,i*50+256);q.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;schild(new T.MeshStandardMaterial({map:t}),K-.3,1.1,-3.372,1.42,0,-Math.PI/2)}
kasten(grau,-3.375,1.86,0,.01,1.9,.022);for(const s of[-1,1]){kasten(glas,-3.37,2.34,s*.55,.012,.42,.7);kasten(ruck,-3.37,.93,s*(k-.14),.05,.2,.16);kasten(orange,-3.37,2.78,s*(k-.2),.05,.1,.22)}
kasten(alu,-3.5,.56,0,.3,.07,K-.2);
/* Front */
kasten(schwarz,3.2,.86,0,.05,.28,1.2);for(let i=0;i<3;i++)kasten(alu,3.23,.78+i*.08,0,.012,.018,1.1);
kasten(grau,3.17,.55,0,.16,.22,W-.04,.05);for(const s of[-1,1]){kasten(lampe,3.19,.98,s*.76,.08,.16,.36,.03);kasten(orange,3.14,.98,s*.96,.08,.14,.08);blau(3.25,.86,s*.36,.03,.07,.2)}
kasten(rot,3.205,1.12,0,.012,.09,W-.3);
{const m=tex('RETTUNGSDIENST',1.5,.18,'#c8140e');const f=schild(m,1.4,.17,2.76,1.34,0,Math.PI/2);f.rotateX(-1.28)}
/* Sondersignal */
for(const x of[.55,-3.18]){kasten(grau,x,2.99,0,.3,.07,x>0?1.9:2.1);for(const s of[-1,1])blau(x,3.07,s*(x>0?.72:.86),.28,.11,.34)}
for(const z of[-.3,.3])kasten(weiss,-1.4,3.0,z,.9,.12,.36,.05);
for(const x of[2.42,-2.25])for(const s of[-1,1])rad(x,s*(x>0?h-.1:k-.14));
kasten(schwarz,-.2,.5,0,5.4,.24,1.3);for(const s of[-1,1]){kasten(grau,-.35,.55,s*(h+.02),2.7,.3,.2,.04);kasten(alu,1.55,.4,s*(h+.04),.9,.05,.26)}
}else{ /* HLF: 7,6 m, Mannschaftskabine, Geräteräume mit Rollläden, Steckleiter auf dem Dach */
const W=2.48,h=W/2;
flaeche([[.55,.78],[3.62,.78],[3.78,.92],[3.8,1.72],[3.66,2.86],[3.42,3.02],[.55,3.02]],W,lack,.12);
{const f=add(new T.PlaneGeometry(W-.22,1.02),glas,3.748,2.24,0);f.rotateY(Math.PI/2);f.rotateX(-.12)}kasten(schwarz,3.77,2.24,0,.03,1.04,.05);
seitenfenster([[2.42,1.86],[3.5,1.86],[3.42,2.7],[2.42,2.7]],h);seitenfenster([[.8,1.86],[2.14,1.86],[2.14,2.7],[.8,2.7]],h);
for(const x of[.72,2.26,2.36,3.56])tuerfuge(x,.95,2.82,h);for(const s of[-1,1])for(const x of[1.95,2.55]){kasten(schwarz,x,1.62,s*(h+.01),.2,.05,.035);kasten(alu,x,.66,s*(h-.05),.6,.06,.3);kasten(alu,x+.35,1.75,s*(h+.04),.035,.9,.035)}
spiegel(3.55,2.2,h);
/* Aufbau mit fünf Rollläden */
kasten(lack,-1.68,2.0,0,4.2,2.0,W,.06);
for(const s of[-1,1]){const z=s*(h+.012);for(const[x,b,y0,y1]of[[-.25,1.16,.98,2.84],[-1.68,1.5,1.66,2.84],[-3.1,1.18,.98,2.84]]){const H=y1-y0;kasten(alu,x,(y0+y1)/2,z-s*.008,b,H,.014);for(let y=y0+.09;y<y1-.05;y+=.095)kasten(grau,x,y,z,b-.03,.014,.006);kasten(schwarz,x,y0+.13,z+s*.012,b*.5,.035,.02)}
 kasten(alu,-1.68,3.02,s*(h-.03),4.2,.06,.07);
 for(const x of[-2.9,-1.7,-.5,1.4])kasten(orange,x,.86,s*(h+.02),.14,.07,.02)}
/* Konturmarkierung und Schrift */
for(const s of[-1,1]){const z=s*(h+.022);kasten(weiss,-1.68,.92,z,4.16,.14,.006);kasten(gelb,-1.68,.82,z,4.16,.06,.006);kasten(weiss,2.15,1.34,z,2.9,.14,.006);kasten(gelb,2.15,1.23,z,2.9,.06,.006)}
beide(tex('FEUERWEHR',1.7,.3,'#ffffff'),1.6,.28,1.5,1.62,h+.03);beide(tex('PUTBUS',.9,.2,'#ffffff'),.8,.18,3.0,1.55,h+.03);beide(tex('112',.6,.3,'#ffffff'),.55,.28,-1.68,1.4,h+.03);
/* Heck: Pumpenraum, Warnschraffen, Leiter zum Dach */
{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#d9f23a';q.fillRect(0,0,256,256);q.fillStyle='#c8140e';for(let i=-8;i<10;i++){q.beginPath();q.moveTo(128,i*50);q.lineTo(384,i*50+256);q.lineTo(384,i*50+281);q.lineTo(128,i*50+25);q.lineTo(-128,i*50+281);q.lineTo(-128,i*50+256);q.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;schild(new T.MeshStandardMaterial({map:t}),W-.2,.55,-3.815,1.3,0,-Math.PI/2)}
kasten(alu,-3.8,2.2,0,.02,1.15,W-.5);for(let y=1.7;y<2.75;y+=.095)kasten(grau,-3.815,y,0,.006,.014,W-.53);
for(const z of[.62,.98])kasten(alu,-3.87,2.05,z,.035,2.0,.035);for(let y=1.15;y<3.05;y+=.27)kasten(alu,-3.87,y,.8,.03,.03,.36);
for(const s of[-1,1]){kasten(ruck,-3.82,.92,s*(h-.2),.05,.18,.28);blau(-3.79,2.92,s*(h-.16),.14,.16,.2)}
/* Front */
kasten(weiss,3.83,1.28,0,.02,.22,W-.14);schild(tex('FEUERWEHR',1.6,.2,'#c8140e'),1.6,.2,3.845,1.28,0,Math.PI/2);
kasten(schwarz,3.8,1.56,0,.05,.22,1.3);for(let i=0;i<3;i++)kasten(alu,3.83,1.5+i*.06,0,.012,.016,1.22);
kasten(grau,3.72,.82,0,.3,.42,W,.07);for(const s of[-1,1]){kasten(lampe,3.89,.82,s*.86,.04,.16,.34,.03);kasten(orange,3.87,1.02,s*1.08,.06,.1,.14);blau(3.86,1.56,s*.9,.05,.09,.22)}
/* Sondersignalbalken */
kasten(grau,3.05,3.07,0,.34,.06,2.1);for(const s of[-1,1])blau(3.05,3.16,s*.82,.34,.14,.46);kasten(weiss,3.05,3.14,0,.26,.1,.9);
/* Dach: vierteilige Steckleiter, Saugschläuche, Kästen */
for(const z of[-.72,-.3]){kasten(alu,-1.7,3.24,z,3.9,.07,.035)}for(let x=-3.55;x<.2;x+=.27)kasten(alu,x,3.24,-.51,.04,.035,.42);for(const x of[-3.0,-.4])for(const z of[-.72,-.3])kasten(grau,x,3.12,z,.05,.18,.05);
for(const z of[.22,.46,.7]){const s=add(new T.CylinderGeometry(.09,.09,3.5,10),schwarz,-1.7,3.13,z);s.rotation.z=Math.PI/2;for(const x of[-3.45,.05])kasten(alu,x,3.13,z,.14,.21,.21,.05)}
for(const x of[3.0,-2.6])for(const s of[-1,1])rad(x,s*(h-.16));
for(const s of[-1,1])rad(-1.75,s*(h-.16));
kasten(schwarz,-.1,.72,0,6.9,.3,1.5);
}
/* Kennzeichen */
const kz=tex(feuer?'RÜG FW 44':'VR RD 83',.52,.11,'#14161a','#f4f4f0',70);schild(kz,.52,.11,feuer?3.88:3.27,feuer?.66:.56,0,Math.PI/2);schild(kz,.52,.11,feuer?-3.84:-3.385,feuer?.92:.92,0,-Math.PI/2);
return g}
