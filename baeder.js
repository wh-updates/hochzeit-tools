/* Bäderarchitektur nach Fotos: weiße Villen mit Holzbalkonen über alle Geschosse, Giebel und Ecktürmchen an der Straßenseite */
import{ORT}from'./ortk.js';
export function baederstil(X){if(!['sellin','binz','goehren','sassnitz','baabe'].includes(ORT))return null;
const{D,T}=X,Z=25,netzS=new Map();
for(const w of D.W){if(!/residential|living|pedestrian|primary|secondary|tertiary|unclassified|footway/.test(w[0]))continue;const p=w[2];for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)/4)||1;for(let j=0;j<=n;j++){const x=ax+(bx-ax)*j/n,y=ay+(by-ay)*j/n,k=Math.floor(x/Z)+'|'+Math.floor(y/Z);if(!netzS.has(k))netzS.set(k,[]);netzS.get(k).push([x,y,w[1]/2,/footway/.test(w[0])?.5:1])}}}
const strasse=(x,y)=>{let best=null,bd=32;const i=Math.floor(x/Z),j=Math.floor(y/Z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of netzS.get((i+a)+'|'+(j+b))||[]){const d=Math.hypot(q[0]-x,q[1]-y)/q[3];if(d<bd){bd=d;best=q}}return best};
const wahl=new Map(),orte=[];
return{villa:bi=>(bi*7919)%20<19,/* überwiegend weiß, dazu Creme und blasses Gelb wie an der Strandpromenade */farbe:bi=>['#f8f6f0','#f8f6f0','#f4f2ec','#f8f6f0','#f2ead2','#f6f3ea','#efe3bf','#f8f6f0'][(bi*2654435761>>>9)%8],nah:(x,y)=>orte.some(o=>Math.abs(o[0]-x)<o[2]&&Math.abs(o[1]-y)<o[2]),
/* jede Wand merken, die zur Straße zeigt; die größte gewinnt */
wand(p,z0,bi){let h=0;for(const a of p)h=Math.max(h,a.y-z0);if(h<5||h>16)return;let hg=h;/* Traufe: bei Giebelwänden die untere Dachkante */for(const a of p)if(a.y-z0>h*.45)hg=Math.min(hg,a.y-z0);if(hg<4.6)return;const spitz=h-hg>.7;h=hg;const u=p.filter(a=>a.y-z0<.4);if(u.length<2)return;let a=u[0],b=u[1],m=0;for(const c of u)for(const d of u){const e=(c.x-d.x)**2+(c.z-d.z)**2;if(e>m){m=e;a=c;b=d}}const L=Math.sqrt(m);if(L<5.5||L>40)return;
let nx=0,ny=0;p.forEach((c,i)=>{const d=p[(i+1)%p.length];nx+=(-c.z+d.z)*(c.y+d.y);ny+=(c.y-d.y)*(c.x+d.x)});const l=Math.hypot(nx,ny);if(!l)return;nx/=l;ny/=l;
const mx=(a.x+b.x)/2,my=-(a.z+b.z)/2,s=strasse(mx,my);if(!s)return;const dx=s[0]-mx,dy=s[1]-my,d=Math.hypot(dx,dy);if(d<s[2]+1.6||(dx*nx+dy*ny)/d<.6)return;
const wert=L*(dx*nx+dy*ny)/d/(1+d/40),key=bi+'|'+Math.round(Math.atan2(ny,nx)/1.2),alt=wahl.get(key);/* je Gebäude und Blickrichtung eine Wand, Eckhäuser bekommen also zwei Schauseiten */if(!alt||wert>alt.wert)wahl.set(key,{bi,spitz,wert,mx,my,nx,ny,L,h,z0})},
bauen(feld,lack){const holz=lack({roughness:.7}),dach=lack({roughness:.65,side:T.DoubleSide}),W=0xf7f5ee,G=0x4a4f54,handy=!X.Q,C=k=>new T.Color(k),cW=C(W),cG=C(G),cF=C(0xe4e1d8);
const je=new Map();for(const w of wahl.values()){const l=je.get(w.bi)||[];l.push(w);je.set(w.bi,l)}
for(const[bi,l]of je){l.sort((a,b)=>b.wert-a.wert);const stil=(bi*31+(bi>>3))%5;l.slice(0,2).forEach((w,nr)=>{const{mx,my,nx,ny,h,z0,spitz}=w,L=Math.min(w.L,30),tx=-ny,ty=nx,ry=Math.atan2(ty,tx),f=feld(holz,mx,my),fd=feld(dach,mx,my),
P=(s,o,z)=>[mx+tx*s+nx*o,z0+z,-(my+ty*s+ny*o)],V=q=>new T.Vector3(...q),kasten=(s,o,z,sl,sh,st,k=W)=>{const q=P(s,o,z);f.box(q[0],q[1],q[2],sl,sh,st,k,ry)},quad=(a,b,c,d,k)=>{fd.tri(V(a),V(b),V(c),k);fd.tri(V(a),V(c),V(d),k)};
/* Laden im Erdgeschoss: Loggien beginnen über Schaufenster und Markise, ohne Stützen davor */
const laden=(D.SH||[]).some(s=>{const u=(s[0]-mx)*tx+(s[1]-my)*ty,o=(s[0]-mx)*nx+(s[1]-my)*ny;return Math.abs(u)<L/2+2&&Math.abs(o)<2.5}),st=[];for(let z=laden?3.6:0;z<h-1.9&&st.length<4;z+=2.95)st.push(z);if(st.length<(laden?1:2))return;const tuer=(D.TU||[]).filter(t=>t[4]===bi).map(t=>[(t[0]-mx)*tx+(t[1]-my)*ty,(t[0]-mx)*nx+(t[1]-my)*ny]).filter(t=>Math.abs(t[1])<1&&Math.abs(t[0])<L/2+1).map(t=>t[0]);
orte.push([mx,my,L/2+1.5]);
/* Traufkante über die ganze Schauseite */
kasten(0,.16,h-.16,L,.3,.34);if(!spitz)kasten(0,.24,h+.02,L+.2,.09,.52,G);
/* eine Veranda: Stockwerke mit Brüstung, Rundbögen und Zierfeldern zwischen Stützen */
const veranda=(m,b,giebel,glas,stock=st,t=1.45)=>{const n=Math.max(1,Math.round(b/2.15)),e=b/n,top=stock.at(-1)+2.78,F=t-.1;
stock.forEach((z,i)=>{if(z>0){kasten(m,t/2,z-.03,b+.12,.2,t,W);kasten(m,t+.02,z-.1,b+.24,.12,.08,0xe4e1d8)}
/* Erdgeschoss: vor der Haustür bleibt das Feld offen */if(z===0){for(let k=0;k<n;k++){const c=m-b/2+e*(k+.5);if(tuer.some(q=>Math.abs(q-c)<e/2+.45))continue;kasten(c,F,z+.52,e,.8,.05);kasten(c,F+.035,z+.52,e*.72,.5,.03,0xe9e6dd);kasten(c,F,z+.98,e,.09,.13)}for(const v of[-1,1]){kasten(m+v*b/2,t/2,z+.52,.05,.85,t-.1);kasten(m+v*b/2,t/2,z+.98,.1,.09,t)}}else{/* Brüstung: geschlossen oder Stäbe */const zu=(bi+i)%3>0||handy;if(zu){kasten(m,F,z+.52,b,.8,.05);for(let k=0;k<n;k++)kasten(m-b/2+e*(k+.5),F+.035,z+.52,e*.72,.5,.03,0xe9e6dd)}else for(let q=-b/2+.18;q<b/2;q+=.27)kasten(m+q,F,z+.55,.05,.8,.04);
kasten(m,F,z+.98,b,.09,.13);for(const v of[-1,1]){kasten(m+v*b/2,t/2,z+.52,.05,.85,t-.1);kasten(m+v*b/2,t/2,z+.98,.1,.09,t)}}
/* Bögen */const r=e/2-.09,u=z+2.72-Math.min(r,.72),ho=Math.min(r,.72);for(let k=0;k<n;k++){const c=m-b/2+e*(k+.5);let v=null;for(let q=0;q<=8;q++){const g=Math.PI*q/8,a=[c+Math.cos(g)*r,u+Math.sin(g)*ho*.92];if(v)quad(P(v[0],F,v[1]),P(a[0],F,a[1]),P(a[0],F,z+2.78),P(v[0],F,z+2.78),q&1?cW:cF);v=a}
if(glas&&!(z===0&&tuer.some(q=>Math.abs(q-c)<e/2+.45))){quad(P(c-r,F-.05,z+.98),P(c+r,F-.05,z+.98),P(c+r,F-.05,z+2.75),P(c-r,F-.05,z+2.75),C(0x4a5a63));for(const g of[-r/3,r/3])kasten(c+g,F,z+1.75,.05,1.55,.05);kasten(c,F,z+1.95,e-.15,.05,.05)}}
if(glas)for(const v of[-1,1])quad(P(m+v*(b/2-.03),.05,z+.95),P(m+v*(b/2-.03),F,z+.95),P(m+v*(b/2-.03),F,z+2.75),P(m+v*(b/2-.03),.05,z+2.75),C(0x52626b));
for(let k=0;k<=n;k++)kasten(m-b/2+e*k,F,z+1.39,.14,2.78,.14)});
/* Konsolen unter der untersten Loggia über Läden */if(stock[0]>0)for(let k=0;k<=n;k++){const c=m-b/2+e*k,A=P(c,.05,stock[0]-.42),B=P(c,.75,stock[0]-.12);f.rohr(A,B,.06,W,.06,5)}
kasten(m,t/2,top+.06,b+.1,.16,t);
if(giebel){const g=b/2+.45,gh=Math.min(b*.24,1.9),o=t+.38,z=top+.12;quad(P(m-g,-.1,z),P(m-g,o,z),P(m,o,z+gh),P(m,-.1,z+gh),cG);quad(P(m,-.1,z+gh),P(m,o,z+gh),P(m+g,o,z),P(m+g,-.1,z),cG);
fd.tri(V(P(m-b/2,F-.1,z)),V(P(m+b/2,F-.1,z)),V(P(m,F-.1,z+gh-.12)),cW);for(const v of[-1,1]){const A=P(m+v*g,o,z-.02),B=P(m,o,z+gh-.02);f.rohr(A,B,.1,W,.1,4);const E=P(m+v*b*.3,o-.02,z+.12),K=P(m,o-.02,z+gh*.62);f.rohr(E,K,.05,W,.05,4)}
kasten(m,o-.02,z+.12,b*.62,.09,.07);kasten(m,o-.02,z+gh*.5,.09,gh,.09);const A=P(m,o,z+gh),B=P(m,o,z+gh+.7);f.rohr(A,B,.05,W,.02,5);for(let q=-3;q<=3;q++)if(q)kasten(m+q*b*.07,F-.05,z+gh*.24,.05,gh*.34,.05,0xd9d5ca)}
else{quad(P(m-b/2-.2,-.05,top+.55),P(m+b/2+.2,-.05,top+.55),P(m+b/2+.2,t+.3,top+.12),P(m-b/2-.2,t+.3,top+.12),cG);kasten(m,t+.28,top+.08,b+.4,.12,.06)}};
const oben=st.slice(0,-1),mitte=Math.min(L*.4,5.4);
if(L<8.5)veranda(0,L*.86,true,stil===3);
else if(stil===0||nr){/* durchgehende Loggien, mittlerer Giebel ragt vor */veranda(0,L*.94,false,false,st.length>2?oben:st);veranda(0,mitte,true,false,st,1.75)}
else if(stil===1){/* zwei Giebel außen, Balkone dazwischen */const b=Math.min(L*.3,5.2);for(const v of[-1,1])veranda(v*(L/2-b/2-.15),b,true,bi%2>0);if(L-2*b>3)veranda(0,L-2*b-.5,false,false,st.length>2?oben:st,1.15)}
else if(stil===2)veranda(0,L*.94,false,false);
else if(stil===3){/* verglaste Veranden */veranda(0,Math.min(L*.62,11),true,true)}
else{/* Loggien und ein Eckturm */const v=bi&8?1:-1;veranda(-v*1.1,L-3.4,false,false);const s=v*(L/2-.9),a=P(s,.35,0),un=laden?3.4:0;f.rohr([a[0],z0+un,a[2]],[a[0],z0+h+1.2,a[2]],1.35,W,1.35,8);fd.rohr([a[0],z0+h+1.2,a[2]],[a[0],z0+h+1.45,a[2]],1.65,0x5d6368,1.6,8).rohr([a[0],z0+h+1.45,a[2]],[a[0],z0+h+2.5,a[2]],1.55,0x5d6368,1.25,8).rohr([a[0],z0+h+2.5,a[2]],[a[0],z0+h+3.3,a[2]],1.25,0x666c71,.15,8).rohr([a[0],z0+h+3.3,a[2]],[a[0],z0+h+4.2,a[2]],.05,0x3c4245,.02,5);for(const z of[...st,h-1.1])if(z>un-.1&&z+1.6<h+1.2){kasten(s,1.6,z+1.6,.72,1.35,.1,0x4a5a63);kasten(s,1.63,z+1.6,.06,1.35,.1);kasten(s,1.62,z+2.32,.95,.1,.16)}}
})}
return wahl.size}}}
