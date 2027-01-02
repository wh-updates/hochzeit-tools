/* Rammen: Autos als starre Körper in der Ebene. Stoßgesetz mit Masse, Drehträgheit und Reibung im Berührpunkt,
   danach rutscht der Wagen mit Reifenreibung aus, dreht sich, prallt an Wänden ab und schiebt andere Autos weiter. */
export const MASSE={auto:1400,bus:12500};
const G=9.81,E_=.12,MU_K=.35;
export function baueRamm(X,o){const{S,D}=X,aktiv=new Set(),K=new Map();
/* Jolt erst laden, wenn jemand fährt; bis dahin (oder ohne WebAssembly) rechnet die Ebene */let P3=null,laedt=false;const lade3=()=>{if(laedt)return;laedt=true;import('./physik3d.js').then(m=>m.baue3D()).then(x=>P3=x).catch(e=>console.warn('Jolt',e))};
const traeg=(m,l,b)=>m*(l*l+b*b)/12;
/* Hülle um die verschiedenen Fahrzeugarten: fahrender Verkehr, Parker (Instanzen), eigene Fahrzeuge, Streifenwagen */
const huelle=(q,art,vo,hi,b,m)=>{let k=K.get(q);if(!k){k={q,art,vo,hi,b,m,I:traeg(m,vo+hi,b*2),vx:0,vy:0,w:0,ruhe:9,an:false};K.set(q,k)}return k};
const lies=k=>{const q=k.q;if(k.art==='park'){k.x=q[0];k.y=q[1];k.h=q[2]}else{k.x=q.x;k.y=q.y;k.h=q.h;if(!k.an){const v=q.v||0;k.vx=Math.cos(q.h)*v;k.vy=Math.sin(q.h)*v;k.w=0}}return k};
const schreib=k=>{const q=k.q;if(k.art!=='eigen'){q.dz=k.dz||0;q.rx=k.rx||0;q.rz=k.rz||0}if(k.art==='park'){q[0]=k.x;q[1]=k.y;q[2]=k.h;S.parkSetz(q)}else{q.x=k.x;q.y=k.y;q.h=k.h;if(k.art==='eigen')o.setzen(q)}};
const mitte=k=>{const u=(k.vo-k.hi)/2;return[k.x+Math.cos(k.h)*u,k.y+Math.sin(k.h)*u,(k.vo+k.hi)/2]};
/* Trennachsen zweier Rechtecke: Normale von a nach b, Tiefe, Berührpunkt */
const beruehrt=(a,b)=>{const[ax,ay,al]=mitte(a),[bx,by,bl]=mitte(b),dx=bx-ax,dy=by-ay;if(Math.hypot(dx,dy)>al+bl+a.b+b.b)return null;const ca=Math.cos(a.h),sa=Math.sin(a.h),cb=Math.cos(b.h),sb=Math.sin(b.h);let t=1e9,nx=0,ny=0;
for(const[ux,uy]of[[ca,sa],[-sa,ca],[cb,sb],[-sb,cb]]){const p=dx*ux+dy*uy,r=al*Math.abs(ca*ux+sa*uy)+a.b*Math.abs(ca*uy-sa*ux)+bl*Math.abs(cb*ux+sb*uy)+b.b*Math.abs(cb*uy-sb*ux),d=r-Math.abs(p);if(d<=0)return null;if(d<t){t=d;const s=p<0?-1:1;nx=ux*s;ny=uy*s}}
let n=0,px=0,py=0;const eck=(X_,Y_,c,s,l,w,x,y,c2,s2,l2,w2)=>{for(const i of[-1,1])for(const j of[-1,1]){const ex=X_+c*l*i-s*w*j,ey=Y_+s*l*i+c*w*j,u=(ex-x)*c2+(ey-y)*s2,v=(ey-y)*c2-(ex-x)*s2;if(Math.abs(u)<l2+.05&&Math.abs(v)<w2+.05){px+=ex;py+=ey;n++}}};
eck(ax,ay,ca,sa,al,a.b,bx,by,cb,sb,bl,b.b);eck(bx,by,cb,sb,bl,b.b,ax,ay,ca,sa,al,a.b);if(!n){px=(ax+nx*a.b+bx-nx*b.b)/2;py=(ay+ny*a.b+by-ny*b.b)/2;n=1}
return{nx,ny,t,x:px/n,y:py/n,ax,ay,bx,by}};
/* Stoß zwischen a und b; gibt die Annäherungsgeschwindigkeit zurück */
const stoss=(a,b,c)=>{const rax=c.x-c.ax,ray=c.y-c.ay,rbx=c.x-c.bx,rby=c.y-c.by,vx=b.vx-b.w*rby-a.vx+a.w*ray,vy=b.vy+b.w*rbx-a.vy-a.w*rax,vn=vx*c.nx+vy*c.ny,ma=a.fest?1e9:a.m,mb=b.fest?1e9:b.m;let rel=0;
if(vn<0){const ka=rax*c.ny-ray*c.nx,kb=rbx*c.ny-rby*c.nx,j=-(1+(vn<-1.5?E_:0))*vn/(1/ma+1/mb+ka*ka/(a.fest?1e9:a.I)+kb*kb/(b.fest?1e9:b.I));const tx=-c.ny,ty=c.nx,vt=vx*tx+vy*ty,jt=Math.max(-MU_K*j,Math.min(MU_K*j,-vt/(1/ma+1/mb)*.6)),ix=j*c.nx+jt*tx,iy=j*c.ny+jt*ty;
a.vx-=ix/ma;a.vy-=iy/ma;b.vx+=ix/mb;b.vy+=iy/mb;if(!a.fest)a.w-=(rax*iy-ray*ix)/a.I;if(!b.fest)b.w+=(rbx*iy-rby*ix)/b.I;rel=-vn}
/* Überlappung auflösen, der Leichtere weicht mehr */
const s=ma+mb,t=Math.min(c.t,.5);a.x-=c.nx*t*mb/s;a.y-=c.ny*t*mb/s;b.x+=c.nx*t*ma/s;b.y+=c.ny*t*ma/s;return rel};
const wecke=k=>{if(!k.an){k.an=true;aktiv.add(k);if(k.art==='park')o.parkFrei(k.q);if(k.art==='verkehr'||k.art==='streife')k.q.rm=k;k.ruhe=0}if(P3&&k.art!=='eigen')P3.auf(k)};
/* Stoßgesetz anwenden und das Ergebnis an den 3D-Körper weitergeben */
const stoss3=(a,b,c)=>{const v=[a,b].map(k=>[k.vx,k.vy,k.x,k.y]),rel=stoss(a,b,c);[a,b].forEach((k,i)=>{if(k.koerper)P3.stoss(k,k.vx-v[i][0],k.vy-v[i][1],c.x,c.y,k.x-v[i][2],k.y-v[i][3])});return rel};
const RAND=[[1,0],[1,1],[1,-1],[0,1],[0,-1],[-1,0],[-1,1],[-1,-1],[.5,1],[.5,-1],[-.5,1],[-.5,-1]];
const wand=(k,x,y,h)=>{const c=Math.cos(h),s=Math.sin(h);let n=0,nx=0,ny=0,px=0,py=0;for(const[u,q]of RAND){const a=u>0?u*k.vo:u*k.hi,b=q*k.b,X_=x+c*a-s*b,Y_=y+s*a+c*b;const g=o.sperre(X_,Y_);if(g){n++;nx+=g[0];ny+=g[1];px+=X_;py+=Y_}}if(!n)return null;let l=Math.hypot(nx,ny);if(l<.01){nx=x-px/n;ny=y-py/n;l=Math.hypot(nx,ny)||1}return{n,nx:nx/l,ny:ny/l,x:px/n,y:py/n}};
const lauf=(k,dt)=>{const c=Math.cos(k.h),s=Math.sin(k.h),g=G*o.griff(k.x,k.y),v=Math.hypot(k.vx,k.vy);
/* Reifen: quer voll, längs mit angezogener Bremse etwas weniger */
if(v>1e-3){const l=k.vx*c+k.vy*s,q=k.vy*c-k.vx*s,al=Math.min(Math.abs(l),(k.art==='park'||k.art==='eigen'?.45:.7)*g*dt*Math.abs(l)/v),aq=Math.min(Math.abs(q),.72*g*dt*Math.abs(q)/v),l2=l-Math.sign(l)*al,q2=q-Math.sign(q)*aq;k.vx=l2*c-q2*s;k.vy=l2*s+q2*c}
const aw=.72*g*(k.vo+k.hi)*.25*k.m/k.I*dt;k.w=Math.abs(k.w)<aw?0:k.w-Math.sign(k.w)*aw;k.w=Math.max(-5,Math.min(5,k.w));
const x=k.x+k.vx*dt,y=k.y+k.vy*dt,h=k.h+k.w*dt,w0=wand(k,k.x,k.y,k.h),w=wand(k,x,y,h);k.fest=false;
if(w&&(!w0||w.n>w0.n)){const rx=w.x-k.x,ry=w.y-k.y,vx=k.vx-k.w*ry,vy=k.vy+k.w*rx,vn=vx*w.nx+vy*w.ny;if(vn<0){const kr=rx*w.ny-ry*w.nx,j=-1.18*vn/(1/k.m+kr*kr/k.I);k.vx+=j*w.nx/k.m;k.vy+=j*w.ny/k.m;k.w=(k.w+kr*j/k.I)*.7;if(vn<-3)o.knall(-vn,k.x,k.y)}k.fest=true;k.wx=w.nx;k.wy=w.ny}else{k.x=x;k.y=y;k.h=h}
k.ruhe=Math.hypot(k.vx,k.vy)<.08&&Math.abs(k.w)<.05?k.ruhe+dt:0};
const nachbarn=(x,y,ohne)=>{const l=[];for(const a of o.verkehr())if(a!==ohne&&!a.aus&&!a.rmAus&&Math.abs(a.x-x)<16&&Math.abs(a.y-y)<16)l.push(lies(huelle(a,a.modus!==undefined?'streife':'verkehr',2.15,2.15,.9,MASSE.auto)));
for(const c of D.CARS)if(Math.abs(c[0]-x)<16&&Math.abs(c[1]-y)<16){const L=(c.len||4.3)/2;l.push(lies(huelle(c,'park',L,L,.9,MASSE.auto)))}
for(const w of o.eigene())if(w!==ohne&&!w.A.wasser&&w.g.visible&&Math.abs(w.x-x)<18&&Math.abs(w.y-y)<18)l.push(lies(huelle(w,'eigen',w.A.vo,w.A.hi,w.A.b,MASSE[w.art]||1400)));return l};
/* je Bild: ich = eigenes Fahrzeug (oder null) */
let laut=0;function tick(ich,dt){let hart=null;laut-=dt;if(ich)lade3();if(ich&&!ich.A.wasser){const c=Math.cos(ich.h),s=Math.sin(ich.h),m=MASSE[ich.art]||1400,P={x:ich.x,y:ich.y,h:ich.h,vo:ich.A.vo,hi:ich.A.hi,b:ich.A.b,m,I:traeg(m,ich.A.vo+ich.A.hi,ich.A.b*2),vx:c*ich.v,vy:s*ich.v,w:ich.v/ich.A.L*Math.tan(ich.d||0)};let da=false;const v0=ich.v;
for(const k of nachbarn(ich.x,ich.y,ich)){const b=beruehrt(P,k);if(!b)continue;const vor=Math.hypot(k.vx,k.vy);if(!k.an&&vor<.05&&Math.abs(ich.v)<.12&&b.t<.12)continue;da=true;wecke(k);/* klemmt der andere an einer Wand, gibt er nicht nach */k.fest=k.fest&&(b.nx*k.wx+b.ny*k.wy)<-.3;const rel=stoss3(P,k,b);k.fest=false;if(rel>.15)k.ruhe=0;if(rel>1.2&&laut<=0){laut=.35;o.knall(rel,b.x,b.y)}if(rel>1.2&&(!hart||rel>hart.rel))hart={rel,k,schuld:Math.abs(v0)>vor*.8};if(rel>2.5)k.wrack=true}
if(da){const v=P.vx*c+P.vy*s,x=P.x,y=P.y;ich.v=Math.sign(v0)*v<0&&Math.abs(v0)>.5?v*.4:v;if(o.passt(ich,x,y,ich.h)){ich.x=x;ich.y=y}}}
/* Autos untereinander, dann ausrutschen lassen */
for(const k of aktiv)for(const n of nachbarn(k.x,k.y,k.q)){if(n===k||n.q===ich||aktiv.has(n)&&n.nr<k.nr||k.koerper&&n.koerper)continue;/* zwei 3D-Körper regelt Jolt */const b=beruehrt(k,n);if(!b)continue;const r=Math.hypot(k.vx-n.vx,k.vy-n.vy);if(r<.25&&b.t<.04)continue;wecke(n);const rel=stoss3(k,n,b);if(rel>.15)n.ruhe=0;if(rel>2.5)n.wrack=true;if(rel>1.5&&laut<=0){laut=.3;o.knall(rel*.7,b.x,b.y)}schreib(n)}
P3?.schritt(dt,o.sperre);for(const k of aktiv){if(k.koerper){k.ruhe=Math.hypot(k.vx,k.vy)<.12&&Math.abs(k.w)<.08&&(k.dz<.06||!k.steht)?k.ruhe+dt:0}else lauf(k,dt);schreib(k);if(k.ruhe>.35){if(k.koerper){P3.ab(k);schreib(k)}k.an=false;aktiv.delete(k);k.vx=k.vy=k.w=0;k.fest=false;if(k.art==='park')o.parkFest(k.q);if(k.art==='verkehr'||k.art==='streife'){const a=k.q;a.rm=null;a.v=0;if(k.art==='verkehr'&&k.wrack){a.wrack=performance.now();k.wrack=false}}}}
return hart}
return{tick,aktiv,huelle,beruehrt,drei:()=>P3}}
