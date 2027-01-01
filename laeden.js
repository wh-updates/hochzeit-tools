/* Geschäfte außerhalb der Ortskarten (Namen und Art nach OSM): Front mit Eingang an der Hauswand zur Straße
   (Lage des Eingangs geschätzt), Tankstellen mit Dach und Zapfsäulen. */
export async function baueLaeden(T,I){
const DATEN=await fetch('./umland/laeden.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}));
const{matt}=I,kiste=I.quader;
/* z = aus der Wand heraus */
const G={fenster:kiste([[1,1.9,.06,0,1.35,.06,0x223240],[1.06,.08,.1,0,2.34,.08,0xf1eee6],[1.06,.12,.14,0,.36,.08,0x8f9296],[.04,1.9,.08,-.5,1.35,.08,0xf1eee6],[.04,1.9,.08,.5,1.35,.08,0xf1eee6],[.02,1.9,.08,0,1.35,.08,0xf1eee6]]),
 tuer:kiste([[1.15,2.35,.08,0,1.17,.09,0x3c4a55],[.9,2.1,.04,0,1.08,.14,0x2a3b4a],[.04,.5,.05,.3,1.1,.18,0xc9ced2],[1.5,.1,.6,0,.05,.3,0x9b968c]]),
 markise:kiste([[1,.08,.9,0,2.62,.5,0xffffff],[1,.22,.04,0,2.49,.95,0xffffff]]),
 eis:kiste([[.08,.9,.08,0,.45,0,0x55504a],[.34,.3,.34,0,1.05,0,0xc98f4a],[.2,.28,.2,0,.78,0,0xc98f4a],[.36,.3,.36,0,1.32,0,0xf2a7bd],[.26,.24,.26,0,1.57,0,0xfaf0d0]]),
 dach:kiste([[9,.45,6,0,4.6,0,0xf1f0ec],[9.1,.16,6.1,0,4.36,0,0xc23b2e],[.28,4.4,.28,-3.2,2.2,0,0xd5d5d2],[.28,4.4,.28,3.2,2.2,0,0xd5d5d2]]),
 saeule:kiste([[.9,.16,.5,0,.08,0,0x9b968c],[.6,1.5,.38,0,.9,0,0xe8e8e4],[.62,.32,.4,0,1.5,0,0xc23b2e],[.3,.24,.42,0,1.1,0,0x1b2126]]),
 preis:kiste([[.22,3.2,.22,0,1.6,0,0x6f767b],[1.5,2,.18,0,4,0,0xf1f0ec]])};
const bunt=new T.MeshStandardMaterial({roughness:.8});
const ROT={gast:[0x7a3b2e,0x2f5d50,0x33507a,0x8a6a2f],eis:[0xd9698c,0x4aa3b5],laden:[0x35506b,0x6b3550,0x4d6b35],super:[0xb23a2e]};
const GRUND={super:['#c8102e','#fff'],tank:['#1d4e89','#fff'],gast:['#3c2a1e','#f6ead2'],eis:['#f7d7e2','#7a2244'],laden:['#f4f2ea','#22282e']};
/* gr: Gruppe der Kachel, liste: [x,y,art,name], o: {h, waende:[[ax,ay,bx,by]], strassen, g-Zugriff: haus(x,y), bahn(x,y), sperre(x,y)} */
function kachel(gr,liste,o){const{h,waende,strassen,haus,bahn,sperre}=o;/* vor Fronten und unter dem Tankstellendach stehen keine Bäume */const fe=[],tu=[],ma=[],eis=[],da=[],sa=[],pr=[],schild=[],belegt=[];
 const zurStr=(x,y)=>{let d=1e9,q=null;for(const s of strassen){if(s.br<3.4)continue;for(let i=1;i<s.pts.length;i++){const[ax,ay]=s.pts[i-1],[bx,by]=s.pts[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),e=Math.hypot(x-ax-dx*t,y-ay-dy*t);if(e<d){d=e;q=[ax+dx*t,ay+dy*t,Math.atan2(dy,dx),s.br]}}}return[d,q]};
 for(const[x,y,art,name]of liste){
  if(art==='tank'){const[,q]=zurStr(x,y);let cx=x,cy=y,w=q?q[2]:0;const frei=(px,py)=>{for(let a=-4.5;a<=4.5;a+=1.5)for(let b=-3;b<=3;b+=1.5){const u=px+Math.cos(w)*a-Math.sin(w)*b,v=py+Math.sin(w)*a+Math.cos(w)*b;if(bahn(u,v)||haus(u,v))return false}return true};
   let ok=frei(cx,cy);for(let d=3;d<=21&&!ok;d+=3)for(let k=0;k<12&&!ok;k++){const px=x+Math.cos(k*.524)*d,py=y+Math.sin(k*.524)*d;if(frei(px,py)){cx=px;cy=py;ok=true}}if(!ok)continue;
   o.lichte(cx,cy,11);const g=h(cx,cy),P=(a,b)=>[cx+Math.cos(w)*a-Math.sin(w)*b,cy+Math.sin(w)*a+Math.cos(w)*b];da.push({x:cx,y:cy,h:g,r:w});for(const a of[-1.6,1.6]){const[u,v]=P(a,0);sa.push({x:u,y:v,h:g,r:w});sperre(u,v,.5)}for(const a of[-3.2,3.2]){const[u,v]=P(a,0);sperre(u,v,.3)}
   let[u,v]=P(6,0);if(bahn(u,v)||haus(u,v))[u,v]=P(-6,0);if(!bahn(u,v)&&!haus(u,v)){pr.push({x:u,y:v,h:g,r:w});sperre(u,v,.3);for(const s of[1,-1])schild.push({x:u+Math.sin(w)*.1*s,y:v-Math.cos(w)*.1*s,h:g+4.4,an:w-s*Math.PI/2,b:1.4,name,art})}continue}
  /* Hauswand in der Nähe, deren Außenseite zur Straße zeigt */
  let best=null,bw=1e9;for(const[ax,ay,bx,by]of waende){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);if(L<2.2)continue;const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(L*L))),d=Math.hypot(x-ax-dx*t,y-ay-dy*t);if(d>18)continue;
   for(const v of[1,-1]){const nx=-dy/L*v,ny=dx/L*v,mx=(ax+bx)/2,my=(ay+by)/2;if(haus(mx+nx*1.4,my+ny*1.4))continue;const[ds]=zurStr(mx+nx*1.5,my+ny*1.5),w=d+.4*Math.min(ds,40)-.1*Math.min(L,12);if(w<bw&&!belegt.some(([u,q])=>Math.hypot(u-mx,q-my)<3)){bw=w;best={mx,my,nx,ny,L}}}}
  if(!best)continue;const{mx,my,nx,ny,L}=best;belegt.push([mx,my]);const br=Math.min(L-.3,art==='super'?12:5.5),r=Math.atan2(nx,-ny),an=Math.atan2(ny,nx),g=h(mx+nx*.5,my+ny*.5),tx=-ny,ty=nx,
   P=(u,v)=>({x:mx+tx*u+nx*v,y:my+ty*u+ny*v,h:g,r});
  tu.push(P(br>3?br/2-.75:0,0));if(br>3){const fb=br-1.7;fe.push({...P(-.85,0),sx:fb})}
  if(art!=='tank'&&art!=='super'&&br>2.4){const c=ROT[art];ma.push({...P(0,0),sx:br,f:c[(Math.abs(mx*7+my*3)|0)%c.length]})}
  if(art==='super')ma.push({...P(0,0),sx:br,f:ROT.super[0]});
  if(art==='eis'){const p=P(br/2+.4,1.1);if(!bahn(p.x,p.y)){eis.push(p)}}
  o.lichte(mx+nx*3,my+ny*3,5);schild.push({x:mx+nx*.16,y:my+ny*.16,h:g+(art==='super'?3.35:3.05),an,b:Math.min(br,art==='super'?7:3.6),name,art})}
 const M=new T.Matrix4(),V=new T.Vector3(),C=new T.Color();
 const inst=(geo,mat,l)=>{const m=I.inst(gr,geo,mat,l);if(m)l.forEach((f,i)=>{if(f.sx){m.getMatrixAt(i,M);M.scale(V.set(f.sx,1,1));m.setMatrixAt(i,M)}});return m};
 inst(G.fenster,matt,fe);inst(G.tuer,matt,tu);inst(G.eis,matt,eis);inst(G.dach,matt,da);inst(G.saeule,matt,sa);inst(G.preis,matt,pr);
 {const m=inst(G.markise,bunt,ma);if(m)ma.forEach((f,i)=>m.setColorAt(i,C.set(f.f)))}
 if(!schild.length)return null;
 /* ein Bild je Kachel für alle Namen */
 const Z=Math.ceil(schild.length/2),cv=document.createElement('canvas');cv.width=1024;cv.height=Math.min(2048,Z*64);const k=cv.getContext('2d'),zh=cv.height/Z,P=[],U=[],Ix=[];k.textAlign='center';k.textBaseline='middle';
 schild.forEach((s,i)=>{const px=(i%2)*512,py=(i>>1)*zh,[hg,vg]=GRUND[s.art];k.fillStyle=hg;k.fillRect(px,py,512,zh);let f=Math.min(44,zh*.72);do k.font=`700 ${f}px Arial`;while(k.measureText(s.name).width>490&&--f>10);k.fillStyle=vg;k.fillText(s.name,px+256,py+zh/2);
  const tx=-Math.sin(s.an),ty=Math.cos(s.an),hb=s.b/2,hh=s.b/16,n=P.length/3;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(s.x+tx*hb*u,s.h+hh*v,-(s.y+ty*hb*u));U.push((px+(u+1)*256)/1024,1-(py+(v<0?zh:0))/cv.height)}Ix.push(n,n+1,n+2,n,n+2,n+3)});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(Ix);geo.computeVertexNormals();
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const mat=new T.MeshStandardMaterial({map:tex,roughness:.6,side:T.DoubleSide});gr.add(new T.Mesh(geo,mat));return{dispose(){tex.dispose();mat.dispose()}}}
/* Eine Haustür je Gebäude, an der Wand zur nächsten Straße, auf ein Fenstermaß ausgerichtet (Lage geschätzt) */
const blatt=f=>kiste([[1.34,2.5,.05,0,1.25,.07,0xe9e5da],[1.08,2.3,.05,0,1.15,.1,f],[.86,.62,.02,0,1.82,.13,0x2a3947],[.06,.14,.05,.38,1.08,.15,0xc9ced2],[1.6,.14,.55,0,.07,.28,0x9b968c],[1.6,.09,.35,0,2.62,.2,0x7d7a73]]),
 HT=[0x5a3a24,0x2f4a3a,0x33475e,0x6e2f28,0xb9b4a6].map(blatt);
/* va: Ecken der Kachel (x,y,z in dm, u, v); o: {ox,oy,strassen,haus,aus(x,y)} */
function tueren(gr,va,nv,o){const{ox,oy,strassen,haus,aus}=o,P=new Map(),par=[],id=(i)=>{const k=va[i*5]*100000+va[i*5+1];let n=P.get(k);if(n===undefined){n=par.length;P.set(k,n);par.push(n)}return n},wurzel=n=>{while(par[n]!==n)n=par[n]=par[par[n]];return n},K=[];
 for(let i=0;i+2<nv;i+=3){const n=[id(i),id(i+1),id(i+2)];for(const m of[n[1],n[2]])par[wurzel(m)]=wurzel(n[0]);
  if(va[i*5+3]<0)continue;for(const[a,b]of[[0,1],[1,2],[2,0]]){const A=(i+a)*5,B=(i+b)*5;if(Math.abs(va[A+2]-va[B+2])<6&&Math.hypot(va[A]-va[B],va[A+1]-va[B+1])>=18)K.push([n[a],A,B])}}
 const H=new Map();for(const[n,A,B]of K){const w=wurzel(n),z=Math.min(va[A+2],va[B+2]);let h=H.get(w);if(!h)H.set(w,h={z,l:[]});h.z=Math.min(h.z,z);h.l.push([A,B,z])}
 const G=new Map(),zk=(x,y)=>Math.floor(x/30)+'_'+Math.floor(y/30);for(const s of strassen)for(let i=1;i<s.pts.length;i++){const[ax,ay]=s.pts[i-1],[bx,by]=s.pts[i],k=zk((ax+bx)/2,(ay+by)/2);(G.get(k)||G.set(k,[]).get(k)).push([ax,ay,bx,by])}
 const nah=(x,y)=>{let d=60;const i=Math.floor(x/30),j=Math.floor(y/30);for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)for(const[ax,ay,bx,by]of G.get((i+a)+'_'+(j+b))||[]){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(x-ax-dx*t,y-ay-dy*t))}return d};
 const L=HT.map(()=>[]);let nr=0;
 for(const h of H.values()){let best=null,bw=1e9;for(const[A,B,z]of h.l){if(z>h.z+12)continue;const ax=ox+va[A]/10,ay=oy+va[A+1]/10,bx=ox+va[B]/10,by=oy+va[B+1]/10,l=Math.hypot(bx-ax,by-ay);
    /* Tür im Raster der Fenster (2,6 m) */
    const u0=va[A+3]/10,u1=va[B+3]/10;if(Math.abs(u1-u0)<1.5)continue;const um=(u0+u1)/2,us=1.3+2.6*Math.round((um-1.3)/2.6),t=(us-u0)/(u1-u0),d=.75/l;if(t<d||t>1-d)continue;
    const x=ax+(bx-ax)*t,y=ay+(by-ay)*t;for(const v of[1,-1]){const nx=-(by-ay)/l*v,ny=(bx-ax)/l*v;if(haus(x+nx*1.3,y+ny*1.3))continue;if(!haus(x-nx*1.3,y-ny*1.3))continue;const w=nah(x+nx*2,y+ny*2)-Math.min(l,14)*.2;if(w<bw){bw=w;best={x,y,nx,ny,h:Math.min(va[A+2],va[B+2])/10}}}}
  if(!best||aus(best.x,best.y))continue;const{x,y,nx,ny}=best;L[nr++%HT.length].push({x:x+nx*.02,y:y+ny*.02,h:best.h-o.z0,r:Math.atan2(nx,-ny)})}
 return L.map((l,i)=>I.inst(gr,HT[i],matt,l)).filter(Boolean)}
return{daten:DATEN,kachel,tueren}}
