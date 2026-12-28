/* Echte Ampeln, Ortstafeln und die Tankstellen der Orte (Standorte aus OpenStreetMap) */
import{ORT}from'./ortk.js';
import {netz} from './stadt.js';
const seite=(o,a)=>[o[0]+o[3]*a,o[1]-o[2]*a]; /* rechts neben der Fahrtrichtung */
/* vor dem Aufbau der Hindernisse: Masten und Zapfsäulen als Hindernis vormerken */
export function strasseSperren(D,GR){
/* Leitpfosten an freien Landstraßen: alle 50 m, nur ohne Gehweg und ohne Häuser in der Nähe */
{const Z=28,haus=new Set(D.B.map(b=>Math.floor(b[0][1][0][0]/10/Z)+'|'+Math.floor(b[0][1][0][1]/10/Z))),kl=(x,y)=>{const i=Math.floor(x+1900),j=Math.floor(y+2100);return i<0||j<0||i>=3800||j>=3600?99:GR[j*3800+i]},frei=(x,y)=>{const i=Math.floor(x/Z),j=Math.floor(y/Z);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(haus.has((i+a)+'|'+(j+b)))return false;return true};
for(const[k,w,p,,mi,m]of D.W){if(mi||m!=='A'||!/primary|secondary|tertiary/.test(k)||w<5.5)continue;let e=20;for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],l=Math.hypot(bx-ax,by-ay);if(l<.1)continue;const c=(bx-ax)/l,s=(by-ay)/l;for(;e<l;e+=50)for(const v of[-1,1]){const x=ax+c*e-s*v*(w/2+.9),y=ay+s*e+c*v*(w/2+.9),g=kl(x,y),h=kl(x-s*v*1.5,y+c*v*1.5);if(g&48||[3,4,5,6].includes(g&7)||(h&7)===5||(h&7)===3||!frei(x,y))continue;D.FU.push(['leit',x,y,Math.atan2(s,c)+(v>0?Math.PI:0),'',2])}e-=l}}}
for(const a of D.AM||[]){const[x,y]=seite(a,a[4]+.55);D.FU.push(['s_ampel',x,y,0,'',2])}
for(const a of D.OT||[]){const[x,y]=seite(a,a[4]+.9);D.FU.push(['s_ort',x,y,0,'',2])}
for(const[tx,ty,h]of D.TS||[])for(const u of[-2.2,2.2]){const x=tx+Math.cos(h)*u,y=ty+Math.sin(h)*u;for(let a=-.5;a<=.5;a+=.5)for(let b=-.5;b<=.5;b+=.5){const i=Math.floor(x+a+1900),j=Math.floor(y+b+2100);if(i>=0&&j>=0&&i<3800&&j<3600)GR[j*3800+i]|=16}}}
export function baueStrasse(X,o){
const{T,sc,D,H}=X,n=netz(T),P=(x,y,h)=>[x,h,-y];
const stab=(x,y,h0,h1,r,c)=>n.rohr(P(x,y,h0),P(x,y,h1),r,c,r,8);
const schild=(w,h,cw,ch,mal)=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;mal(c.getContext('2d'),cw,ch);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.5}))};
const stelle=(m,x,y,h,fx,fy)=>{m.position.set(x,h,-y);m.rotation.y=Math.atan2(-fy,-fx)+Math.PI/2;sc.add(m)};
/* ---------- Ortstafeln ---------- */
for(const a of D.OT||[]){const[x,y]=seite(a,a[4]+.9),z=H(x,y),fx=a[2],fy=a[3],name=a[5];for(const s of[-.55,.55])stab(x+fy*s,y-fx*s,z,z+1.5,.035,0x8c9195);
const tafel=weg=>schild(1.5,.95,384,244,(k,w,h)=>{k.fillStyle='#ffd500';k.fillRect(0,0,w,h);k.strokeStyle='#111';k.lineWidth=8;k.strokeRect(10,10,w-20,h-20);k.fillStyle='#111';k.textAlign='center';k.textBaseline='middle';k.font='700 56px Arial';if(weg){k.font='700 40px Arial';k.fillText('Rügen',w/2,62);k.fillRect(20,110,w-40,4);k.font='700 56px Arial';k.fillText(name,w/2,172,w-50);k.strokeStyle='#c1121c';k.lineWidth=16;k.beginPath();k.moveTo(28,h-24);k.lineTo(w-28,24);k.stroke()}else{k.fillText(name,w/2,104,w-50);k.font='400 30px Arial';k.fillText('Kreis Vorpommern-Rügen',w/2,176,w-60)}});
stelle(tafel(false),x-fx*.02,y-fy*.02,z+1.75,fx,fy);stelle(tafel(true),x+fx*.02,y+fy*.02,z+1.75,-fx,-fy)}
/* ---------- Ampeln ---------- */
const FARBE=[[0xff2a1f,0x3a0c0a],[0xffc414,0x3a2d08],[0x2bff6a,0x083a18]],lampen=[0,1].map(()=>FARBE.map(f=>new T.MeshBasicMaterial({color:f[1]}))),kugel=new T.CircleGeometry(.11,16);
const AM=(D.AM||[]).map(a=>({x:a[0],y:a[1],fx:a[2],fy:a[3],hw:a[4],g:Math.abs(a[2])>=Math.abs(a[3])?0:1,a:0}));
for(const q of AM){const x=q.x+q.fy*(q.hw+.55),y=q.y-q.fx*(q.hw+.55),z=H(x,y);stab(x,y,z,z+2.6,.055,0x3c4044);n.box(x,z+3.05,-y,.24,.94,.34,0x1b1d20,Math.atan2(q.fy,q.fx));
for(let i=0;i<3;i++){const m=new T.Mesh(kugel,lampen[q.g][i]);stelle(m,x-q.fx*.135,y-q.fy*.135,z+3.33-i*.28,q.fx,q.fy)}}
const phase=(g,t)=>{const p=(t/1000+(g?12:0))%24;return p<9?2:p<11?1:0};let stand=[-1,-1];
/* ---------- Tankstellen der Orte ---------- */
for(const[tx,ty,h,name,dach]of D.TS||[]){const c=Math.cos(h),s=Math.sin(h),an=(u,v)=>[tx+c*u-s*v,ty+s*u+c*v],z=H(tx,ty),box=(u,v,y,a,b,d,f)=>{const[x,w]=an(u,v);n.box(x,z+y,-w,a,b,d,f,h)};
if(!dach){for(const u of[-3.6,3.6])for(const v of[-1.9,1.9]){const[x,y]=an(u,v);stab(x,y,z,z+4.1,.09,0xd8dcde)}
box(0,0,4.3,9,.45,5.2,0xf3f4f2);box(0,0,4.02,9.06,.14,5.26,0xc1121c)}
for(const u of[-2.2,2.2]){box(u,0,.08,1.1,.16,.8,0xb8b8b2);box(u,0,.9,.55,1.5,.42,0x2a2e33);box(u,0,1.72,.6,.2,.46,0xc1121c)}
const[mx,my]=an(6.2,0);stab(mx,my,z,z+4.4,.09,0x8c9195);const t=schild(1.5,2,256,340,(k,w,hh)=>{k.fillStyle='#10324f';k.fillRect(0,0,w,hh);k.fillStyle='#fff';k.textAlign='center';k.font='700 46px Arial';k.fillText(name,w/2,62,w-20);k.font='700 34px Arial';for(const[i,t]of[['Super','1,79'],['E10','1,73'],['Diesel','1,69']].entries()){k.textAlign='left';k.fillText(t[0],22,140+i*66);k.textAlign='right';k.fillText(t[1],w-22,140+i*66)}});
t.material.side=T.DoubleSide;stelle(t,mx,my,z+3.6,c,s)}
const M=new T.Mesh(n.bau(),X.S.lack({roughness:.6}));M.castShadow=M.receiveShadow=true;sc.add(M);
const vor=AM.map(()=>null);
return{
/* Haltelinien, an denen gerade nicht gefahren werden darf */
rot:()=>AM.filter(q=>q.a<2),ampeln:AM,
tick(now,px,py,hd,v,kfz){const s=[phase(0,now),phase(1,now)];for(const g of[0,1])if(s[g]!==stand[g]){stand[g]=s[g];for(let i=0;i<3;i++)lampen[g][i].color.setHex(FARBE[i][(2-i)===s[g]?0:1])}
AM.forEach((q,i)=>{q.a=s[q.g];const dx=px-q.x,dy=py-q.y;if(Math.abs(dx)>12||Math.abs(dy)>12){vor[i]=null;return}const l=dx*q.fx+dy*q.fy,quer=Math.abs(dx*q.fy-dy*q.fx);
if(kfz&&vor[i]!==null&&vor[i]<0&&l>=0&&quer<q.hw+.5&&v>2&&q.a===0&&Math.cos(hd)*q.fx+Math.sin(hd)*q.fy>.6)o.rot();vor[i]=l})}}}
