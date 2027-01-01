/* Wo ein Weg laut Karte durch ein Haus führt: Durchgang ausschneiden, mit Seitenwänden und Decke, und begehbar machen.
   P (x, Höhe, -y), C Farbe, U wuv je Ecke; DA: 1-m-Raster der Dachflächen; g: Kollisionsraster */
export function durchgang(k,wege,DA,g,P,C,U,hoeheK){const G=[];
 const dach=(x,y)=>{const i=Math.floor(x-k.ox),j=Math.floor(y-k.oy);return i>=0&&j>=0&&i<1000&&j<1000&&DA[j*1000+i]>0};
 for(const[br,art,bru,,q]of wege){if(bru)continue;const hw=Math.max(1.15,Math.min(br/2+.15,3)),hh=art?2.7:br>=3?4.2:2.9;
  for(let i=0;i+3<q.length;i+=2){const ax=k.ox+q[i]/10,ay=k.oy+q[i+1]/10,bx=k.ox+q[i+2]/10,by=k.oy+q[i+3]/10,L=Math.hypot(bx-ax,by-ay);if(!L)continue;const dx=(bx-ax)/L,dy=(by-ay)/L,n=Math.ceil(L/.5);
   let a=-1,e=0;for(let j=0;j<=n+1;j++){const s=L*j/n,in_=j<=n&&dach(ax+dx*s,ay+dy*s);if(in_){if(a<0)a=s;e=s}else if(a>=0){if(e-a>=1){const x=ax+dx*a,y=ay+dy*a,l=e-a,yb=Math.max(hoeheK(k,x,y),hoeheK(k,x+dx*l,y+dy*l));G.push({x,y,dx,dy,l,hw,yb,top:yb+hh,y0:Math.min(hoeheK(k,x,y),hoeheK(k,x+dx*l,y+dy*l))-.3})}a=-1}}}}
 if(!G.length)return null;
 const Z=new Map();for(const q of G){const m=q.hw+1,xa=Math.min(q.x,q.x+q.dx*q.l)-m,xe=Math.max(q.x,q.x+q.dx*q.l)+m,ya=Math.min(q.y,q.y+q.dy*q.l)-m,ye=Math.max(q.y,q.y+q.dy*q.l)+m;
  for(let i=Math.floor(xa/20);i<=Math.floor(xe/20);i++)for(let j=Math.floor(ya/20);j<=Math.floor(ye/20);j++){const n=i+'_'+j;(Z.get(n)||Z.set(n,[]).get(n)).push(q)}
  /* begehbar */for(let s=-1;s<=q.l+1;s+=.4)for(let t=-q.hw+.2;t<=q.hw-.2+1e-6;t+=.4){const i=Math.floor(q.x+q.dx*s-q.dy*t-k.ox),j=Math.floor(q.y+q.dy*s+q.dx*t-k.oy);if(i>=0&&j>=0&&i<1000&&j<1000&&g[j*1000+i]&16)g[j*1000+i]=4}}
 const NP=[],NC=[],NU=[],ecke=v=>{NP.push(v[0],v[1],v[2]);NC.push(v[3],v[4],v[5]);NU.push(v[6],v[7])};
 /* Vieleck an einer Ebene teilen: [draußen (f>0), drinnen] */
 const teile=(p,f)=>{const a=[],b=[];for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],fu=f(u),fv=f(v);(fu>0?a:b).push(u);if(fu>0!==fv>0){const t=fu/(fu-fv),m=u.map((w,j)=>w+(v[j]-w)*t);a.push(m);b.push(m)}}return[a,b]};
 const nv=P.length/3;for(let i=0;i+2<nv;i+=3){const ecken=[0,1,2].map(j=>{const o=i+j;return[P[o*3],P[o*3+1],P[o*3+2],C[o*3],C[o*3+1],C[o*3+2],U[o*2],U[o*2+1]]});
  const xs=ecken.map(v=>v[0]),ys=ecken.map(v=>-v[2]),nah=new Set();for(let a=Math.floor(Math.min(...xs)/20);a<=Math.floor(Math.max(...xs)/20);a++)for(let b=Math.floor(Math.min(...ys)/20);b<=Math.floor(Math.max(...ys)/20);b++)for(const q of Z.get(a+'_'+b)||[])nah.add(q);
  let st=[ecken];for(const q of nah){const s=v=>(v[0]-q.x)*q.dx+(-v[2]-q.y)*q.dy,t=v=>-(v[0]-q.x)*q.dy+(-v[2]-q.y)*q.dx,neu=[];
   for(const p of st){let rest=p;const weg=[];for(const f of[v=>-.9-s(v),v=>s(v)-q.l-.9,v=>-q.hw-t(v),v=>t(v)-q.hw,v=>v[1]-q.top]){const[a,b]=teile(rest,f);if(a.length>2)weg.push(a);rest=b;if(rest.length<3)break}
    if(rest.length<3)neu.push(p);else{neu.push(...weg);/* Höhe der herausgeschnittenen Mauer */for(const v of rest)if(!(v[1]<=q.h))q.h=v[1]}}st=neu}
  for(const p of st)for(let j=1;j+1<p.length;j++){ecke(p[0]);ecke(p[j]);ecke(p[j+1])}}
 for(const q of G){/* niedrige Häuser: nichts darf oben herausragen; wo nichts geschnitten wurde, steht auch keine Wand */if(!(q.h>q.yb+1.2))continue;q.top=Math.min(q.top,q.h);const p=(s,t,h)=>[q.x+q.dx*s-q.dy*t,h,-(q.y+q.dy*s+q.dx*t)],fl=(a,b,c,d,f)=>{for(const v of[a,b,c,c,b,d,c,b,a,d,b,c])ecke([...v,f,f*.93,f*.82,-2,0])};
  for(const t of[-q.hw,q.hw])fl(p(0,t,q.y0),p(q.l,t,q.y0),p(0,t,q.top),p(q.l,t,q.top),.22);
  fl(p(0,-q.hw,q.top),p(q.l,-q.hw,q.top),p(0,q.hw,q.top),p(q.l,q.hw,q.top),.12)}
 return{P:new Float32Array(NP),C:new Float32Array(NC),U:new Float32Array(NU)}}
