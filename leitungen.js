/* Drähte an den vorhandenen Masten (Lage der Masten aus OpenStreetMap, Höhe und Durchhang geschätzt):
   Masten dicht am Gleis einer elektrifizierten Strecke tragen Ausleger und Fahrdraht, alle anderen drei Leiterseile zum Nachbarmast */
export function leitungen(T,sc,D,H,GH){const M=(D.FU||[]).filter(f=>f[0]==='mast').map(f=>({x:f[1],y:f[2],n:[]}));if(!M.length)return;
const P=[],l=(a,b)=>P.push(a[0],a[2],-a[1],b[0],b[2],-b[1]);
const gleis=(x,y)=>{let best=null,bd=8;for(const r of D.rail)for(let i=1;i<r.length;i++){const[ax,ay]=r[i-1],[bx,by]=r[i],dx=bx-ax,dy=by-ay,q=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/q)),px=ax+dx*t,py=ay+dy*t,d=Math.hypot(x-px,y-py);if(d<bd){bd=d;const n=Math.sqrt(q);best={x:px,y:py,c:dx/n,s:dy/n,d}}}return best};
for(const m of M)m.g=gleis(m.x,m.y);
const ober=M.filter(m=>m.g&&m.g.d>1.2);
if(ober.length>=20){for(const m of ober){const g=m.g,z=GH(g.x,g.y,g.c,g.s);l([m.x,m.y,H(m.x,m.y)+6.9],[g.x,g.y,z+6.4]);l([m.x,m.y,H(m.x,m.y)+5.6],[g.x,g.y,z+5.6]);l([g.x,g.y,z+6.4],[g.x,g.y,z+5.6])}
for(const r of D.rail)for(let i=1;i<r.length;i++){const[ax,ay]=r[i-1],[bx,by]=r[i],L=Math.hypot(bx-ax,by-ay),n=Math.ceil(L/12)||1,c=(bx-ax)/(L||1),s=(by-ay)/(L||1);let alt=null;for(let j=0;j<=n;j++){const x=ax+(bx-ax)*j/n,y=ay+(by-ay)*j/n;const da=ober.some(m=>Math.abs(m.g.x-x)<45&&Math.abs(m.g.y-y)<45&&Math.hypot(m.g.x-x,m.g.y-y)<45);const p=da?[x,y,GH(x,y,c,s)+5.55]:null;if(p&&alt)l(alt,p);alt=p}}}
/* Leitungen folgen einer Straßenseite: Querungen nur, wenn es nichts anderes gibt */
const S=[];for(const[k,,p]of D.W)if(/trunk|primary|secondary|tertiary|residential/.test(k))for(let i=1;i<p.length;i++)S.push([p[i-1],p[i]]);
const vz=(ax,ay,bx,by,px,py)=>Math.sign((bx-ax)*(py-ay)-(by-ay)*(px-ax)),quert=(a,b)=>S.some(([[cx,cy],[dx,dy]])=>Math.abs(cx-a.x)<90&&Math.abs(cy-a.y)<90&&vz(a.x,a.y,b.x,b.y,cx,cy)!==vz(a.x,a.y,b.x,b.y,dx,dy)&&vz(cx,cy,dx,dy,a.x,a.y)!==vz(cx,cy,dx,dy,b.x,b.y));
const frei=M.filter(m=>!(ober.length>=20&&m.g)),paare=[],strecken=[];
for(let i=0;i<frei.length;i++)for(let j=i+1;j<frei.length;j++){const d=Math.hypot(frei[i].x-frei[j].x,frei[i].y-frei[j].y);if(d>6&&d<55)paare.push([d+(quert(frei[i],frei[j])?40:0),frei[i],frei[j],d])}
paare.sort((a,b)=>a[0]-b[0]);
for(const[,a,b,d]of paare){const w=Math.atan2(b.y-a.y,b.x-a.x),geht=(m,v)=>m.n.length<2&&m.n.every(o=>Math.cos(o-v)<-.2);if(!geht(a,w)||!geht(b,w+Math.PI))continue;a.n.push(w);b.n.push(w+Math.PI);strecken.push([a,b,d])}
/* zwei einzelne Masten sind keine Leitung */
const kette=new Map(),wurzel=m=>{while(kette.has(m))m=kette.get(m);return m},zahl=new Map();for(const[a,b]of strecken){const p=wurzel(a),q=wurzel(b);if(p!==q)kette.set(p,q)}for(const[a]of strecken)zahl.set(wurzel(a),(zahl.get(wurzel(a))||0)+1);
for(const[a,b,d]of strecken){if(zahl.get(wurzel(a))<2)continue;
const ux=-(b.y-a.y)/d,uy=(b.x-a.x)/d,za=H(a.x,a.y)+7.45,zb=H(b.x,b.y)+7.45;for(const o of[-.45,0,.45]){let alt=null;for(let k=0;k<=6;k++){const t=k/6,p=[a.x+(b.x-a.x)*t+ux*o,a.y+(b.y-a.y)*t+uy*o,za+(zb-za)*t-4*t*(1-t)*d*.012];if(alt)l(alt,p);alt=p}}}
if(!P.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));sc.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x23262a})))}
