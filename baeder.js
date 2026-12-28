/* Bäderarchitektur nach Fotos: weiße Villen mit Holzbalkonen über alle Geschosse, Giebel und Ecktürmchen an der Straßenseite */
import{ORT}from'./ortk.js';
export function baederstil(X){if(!['sellin','binz','goehren','sassnitz','baabe'].includes(ORT))return null;
const{D,T}=X,Z=25,netzS=new Map();
for(const w of D.W){if(!/residential|living|pedestrian|primary|secondary|tertiary|unclassified|footway/.test(w[0]))continue;const p=w[2];for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)/4)||1;for(let j=0;j<=n;j++){const x=ax+(bx-ax)*j/n,y=ay+(by-ay)*j/n,k=Math.floor(x/Z)+'|'+Math.floor(y/Z);if(!netzS.has(k))netzS.set(k,[]);netzS.get(k).push([x,y,w[1]/2,/footway/.test(w[0])?.5:1])}}}
const strasse=(x,y)=>{let best=null,bd=32;const i=Math.floor(x/Z),j=Math.floor(y/Z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of netzS.get((i+a)+'|'+(j+b))||[]){const d=Math.hypot(q[0]-x,q[1]-y)/q[3];if(d<bd){bd=d;best=q}}return best};
const wahl=new Map();
return{villa:bi=>(bi*7919)%10<8,
/* jede Wand merken, die zur Straße zeigt; die größte gewinnt */
wand(p,z0,bi){let h=0;for(const a of p)h=Math.max(h,a.y-z0);if(h<5||h>16)return;const u=p.filter(a=>a.y-z0<.4);if(u.length<2)return;let a=u[0],b=u[1],m=0;for(const c of u)for(const d of u){const e=(c.x-d.x)**2+(c.z-d.z)**2;if(e>m){m=e;a=c;b=d}}const L=Math.sqrt(m);if(L<5.5||L>40)return;
let nx=0,ny=0;p.forEach((c,i)=>{const d=p[(i+1)%p.length];nx+=(-c.z+d.z)*(c.y+d.y);ny+=(c.y-d.y)*(c.x+d.x)});const l=Math.hypot(nx,ny);if(!l)return;nx/=l;ny/=l;
const mx=(a.x+b.x)/2,my=-(a.z+b.z)/2,s=strasse(mx,my);if(!s)return;const dx=s[0]-mx,dy=s[1]-my,d=Math.hypot(dx,dy);if(d<s[2]+1.6||(dx*nx+dy*ny)/d<.6)return;
const wert=L*(dx*nx+dy*ny)/d/(1+d/40),alt=wahl.get(bi);if(!alt||wert>alt.wert)wahl.set(bi,{wert,mx,my,nx,ny,L,h,z0})},
bauen(feld,lack){const holz=lack({roughness:.7}),dach=lack({roughness:.6,side:T.DoubleSide}),W=0xf7f5ee;
for(const[bi,w]of wahl){const{mx,my,nx,ny,h,z0}=w,L=Math.min(w.L,26),tx=-ny,ty=nx,ry=Math.atan2(ty,tx),f=feld(holz,mx,my),
P=(s,o,z)=>[mx+tx*s+nx*o,z0+z,-(my+ty*s+ny*o)],kasten=(s,o,z,sl,sh,st,k=W)=>{const q=P(s,o,z);f.box(q[0],q[1],q[2],sl,sh,st,k,ry)};
const breit=L*(bi%3===0?.92:.62),etagen=[];/* Läden bleiben frei: keine Stützen vor Schaufenster und Schild */if((D.SH||[]).some(s=>{const u=(s[0]-mx)*tx+(s[1]-my)*ty,o=(s[0]-mx)*nx+(s[1]-my)*ny;return Math.abs(u)<L/2+2&&Math.abs(o)<2.5}))continue;for(let z=3.05;z<h-1.9&&etagen.length<3;z+=2.95)etagen.push(z);if(!etagen.length)continue;
const n=Math.max(2,Math.round(breit/2.3)),top=etagen.at(-1)+2.55;
for(const z of etagen){kasten(0,.7,z,breit,.16,1.4);kasten(0,1.36,z+1.02,breit,.09,.09);kasten(0,1.36,z+.2,breit,.06,.06);
for(let s=-breit/2+.12;s<breit/2;s+=.24)kasten(s,1.36,z+.6,.05,.82,.04);for(const e of[-1,1]){kasten(e*breit/2,.7,z+1.02,.09,.09,1.4);kasten(e*breit/2,.72,z+.6,.05,.82,1.3)}}
for(let i=0;i<=n;i++){const s=-breit/2+breit*i/n;kasten(s,1.32,top/2,.13,top,.13);for(const z of etagen)for(const e of[-1,1]){const A=P(s+e*.55,1.32,z+2.5),B=P(s,1.32,z+1.95);f.rohr(A,B,.045,W,.045,4)}}
kasten(0,.74,top+.08,breit+.3,.16,1.55,0xe9e5da);
/* Giebel mit Zierwerk */
const gb=Math.min(breit*.55,6.5),gh=gb*.34,a=P(-gb/2,1.5,top+.16),b=P(gb/2,1.5,top+.16),c=P(0,1.5,top+.16+gh),V=q=>new T.Vector3(...q),fd=feld(dach,mx,my);
fd.tri(V(a),V(b),V(c),new T.Color(W));for(const[p,q]of[[a,c],[c,b]])f.rohr(p,q,.1,0x8a8f93,.1,5);f.rohr(c,P(0,1.5,top+gh+.75),.04,W,.02,5);
if(L>11&&bi%4===1)for(const e of[-1,1]){const s=e*(L/2-.3),m=P(s,.2,0);f.rohr([m[0],z0+2.9,m[2]],[m[0],z0+h+.6,m[2]],1.15,W,1.15,8).rohr([m[0],z0+h+.6,m[2]],[m[0],z0+h+2.7,m[2]],1.45,0x6c7378,.04,8).rohr([m[0],z0+h+2.7,m[2]],[m[0],z0+h+3.4,m[2]],.05,0x3c4245,.02,5);for(const z of etagen){const g=P(s,1.36,z+1.1);f.box(g[0],g[1],g[2],.6,1.2,.12,0x39505c,ry)}}}
return wahl.size}}}
