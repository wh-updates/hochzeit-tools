/* Formen für Autos, Bus und Bahn: gewölbte Karosserien, Räder mit Felgen, Lok mit Gestänge */
import {netz} from './stadt.js';
/* weiche Kurve durch Stützpunkte, ohne Überschwingen */
export const kurve=p=>{const n=p.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*p[i+1][1]+(b-a)*h*m[i+1]}};
const reihe=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),mix=(a,b,t)=>a+(b-a)*t;
/* Fläche f(u,v) mit weichen Normalen; s<0 dreht sie um; k: Farbe oder Funktion (u,v,P) */
export function flaeche(T,n,us,vs,f,k,s=1){const a=us.length,b=vs.length,P=[],p=new Float32Array(a*b*3),N=new Float32Array(a*b*3),C=new Float32Array(a*b*3),c=new T.Color(),ix=[];for(let i=0;i<a;i++)for(let j=0;j<b;j++){const q=f(us[i],vs[j]),e=(i*b+j)*3;P.push(q);p.set(q,e);c.set(typeof k==='function'?k(us[i],vs[j],q):k);C[e]=c.r;C[e+1]=c.g;C[e+2]=c.b}
const A=new T.Vector3(),B=new T.Vector3();for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const o=i*b+j,q=o+b;for(const t of s>0?[[o,q,q+1],[o,q+1,o+1]]:[[o,q+1,q],[o,o+1,q+1]]){const[x,y,z]=t;A.set(P[y][0]-P[x][0],P[y][1]-P[x][1],P[y][2]-P[x][2]);B.set(P[z][0]-P[x][0],P[z][1]-P[x][1],P[z][2]-P[x][2]);A.cross(B);if(A.lengthSq()<1e-13)continue;ix.push(x,y,z);for(const w of t){N[w*3]+=A.x;N[w*3+1]+=A.y;N[w*3+2]+=A.z}}}
for(let i=0;i<a*b;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let e=0;e<3;e++)N[i*3+e]/=l}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(ix);n.geo(g,null,0xffffff);return n}
/* Drehkörper um eine Achse: pts [Längs, Radius] entlang x ab (x,y,z) */
export function dreh(T,n,x,y,z,pts,k,seg=20,achse='x'){return flaeche(T,n,pts.map((_,i)=>i),reihe(0,Math.PI*2,seg),(i,a)=>{const[l,r]=pts[i],c=Math.cos(a)*r,s=Math.sin(a)*r;return achse==='x'?[x+l,y+c,z+s]:achse==='y'?[x+s,y+l,z+c]:[x+c,y+s,z+l]},typeof k==='function'?(i)=>k(i):k,-1)}
/* ---------- Rad: Achse z, Außenseite +z ---------- */
export function radG(T,o={}){const{r=.315,b=.2,seg=22,sp=5,fe=.62,hell=0xb4b9bd,dunkel=0x3b3f43}=o,n=netz(T),R=r*fe,h=b/2;
dreh(T,n,0,0,0,[[-h,R],[-h,r*.9],[-h*.72,r*.985],[0,r],[h*.72,r*.985],[h,r*.9],[h*1.02,R*1.06],[h*.9,R]],i=>i<1?0x101113:[0x17181a,0x17181a,0x141517,0x141517,0x17181a,0x1d1f21,0x26282a][i-1],seg,'z');
dreh(T,n,0,0,0,[[h*.9,R],[h*1.02,R*.97],[h*.86,R*.87],[h*.1,R*.85],[h*.1,.001]],i=>[hell,hell,hell,dunkel,dunkel][i],seg,'z');
for(let i=0;i<sp;i++){const a=i/sp*6.2832,c=Math.cos(a),s=Math.sin(a);for(const w of sp>7?[0]:[-.17,.17]){const e=Math.cos(a+w),q=Math.sin(a+w);n.rohr([c*R*.14,s*R*.14,h*.82],[e*R*.9,q*R*.9,h*.86],R*.085,hell,R*.075,5)}}
dreh(T,n,0,0,0,[[h*.4,R*.26],[h*.98,R*.23],[h*1.04,R*.12],[h*1.05,.001]],hell,10,'z');return n.bau()}
/* ---------- Personenwagen ---------- */
const TYP={
kompakt:{yo:[[-2.04,.86],[-1.9,.95],[-1.3,.975],[.7,.965],[1.05,.945],[1.45,.885],[1.8,.8],[1.98,.72],[2.05,.665]],glas:[[-1.93,.96],[-1.46,1.40],[.3,1.42],[1.06,.94]],dach:[[-1.46,1.40],[-.9,1.475],[-.3,1.49],[.3,1.42]],wr:.6,fen:[[.13,.455],[.485,.845]],heck:.26},
kombi:{yo:[[-2.04,.84],[-1.95,.94],[-1.3,.965],[.7,.96],[1.05,.94],[1.45,.89],[1.8,.81],[1.98,.73],[2.05,.67]],glas:[[-2.0,.95],[-1.72,1.40],[.26,1.42],[1.04,.94]],dach:[[-1.72,1.40],[-1.1,1.47],[-.3,1.485],[.26,1.42]],wr:.61,fen:[[.07,.27],[.295,.55],[.575,.865]],heck:.22},
kasten:{yo:[[-2.05,.9],[-1.98,1.0],[-1.3,1.02],[.9,1.02],[1.25,1.0],[1.6,.92],[1.88,.83],[2.0,.75],[2.05,.69]],glas:[[-2.03,1.0],[-1.96,1.74],[.62,1.76],[1.3,1.0]],dach:[[-1.96,1.74],[-1.1,1.81],[-.2,1.82],[.62,1.76]],wr:.74,fen:[[.62,.885]],heck:.3}};
const RX=[1.3,-1.33],RA=.375,RY=.315;
export function wagenG(T,art,fein=1){const t=TYP[art],yo=kurve(t.yo),W=kurve([[-2.05,.70],[-1.93,.80],[-1.65,.865],[-.6,.888],[.9,.888],[1.4,.875],[1.72,.845],[1.92,.79],[2.05,.69]]),yu=kurve([[-2.05,.36],[-1.86,.27],[-1.5,.2],[1.4,.19],[1.85,.21],[2.05,.28]]);
const bogen=x=>{for(const r of RX){const d=Math.abs(x-r);if(d<RA)return RY+Math.sqrt(RA*RA-d*d)}return 0};
/* Querschnitt: v 0 Schweller … 8 Mitte oben */
const quer=x=>{const w=W(x),u=yu(x),o=yo(x),s=o-.055,m=u+(s-u)*.52,b=bogen(x);const q=[[.93,u],[.975,u+.05],[.988,mix(u,m,.45)],[1.005,m],[1.0,mix(m,s,.62)],[.99,s-.035],[.955,s],[.84,mix(s,o,.72)],[0,o+.028]];return q.map(([a,y],i)=>[x,i<5?Math.max(y,b):y,a*w])};
const HAUT=(x,v,off=0)=>{const q=quer(x),i=Math.min(7,Math.floor(v)),f=v-i,a=q[i],b=q[i+1],y=mix(a[1],b[1],f),z=mix(a[2],b[2],f);let ny=-(b[2]-a[2]),nz=b[1]-a[1];const l=Math.hypot(ny,nz)||1,e=.02,dw=(W(x+e)-W(x-e))/(2*e);return[x+off*(-dw),y+off*ny/l,z+off*nz/l]};
const xs=[...new Set([...reihe(-2.05,2.05,(fein<0?9:[16,26,40][fein])),...RX.flatMap(r=>[r-RA-.001,r+RA+.001,...reihe(-1,1,(fein<0?4:[8,12,18][fein])).map(k=>r+Math.sin(k*1.5707)*RA*.9999)]),-1.98,1.99].map(x=>+x.toFixed(4)))].sort((a,b)=>a-b),vs=[0,1,2,3,4,5,6,7,8];
const K=netz(T),R=netz(T),S2=[1,-1],F=0xffffff,sw=0x15181b,mal=(f,s)=>(u,v)=>{const p=f(u,v);return[p[0],p[1],p[2]*s]};
for(const s of S2)flaeche(T,K,xs,vs,mal((x,v)=>quer(x)[v],s),F,s);
for(const x of[2.05,-2.05])flaeche(T,K,[1,-1],vs,(s,v)=>{const q=quer(x)[v];return[x,q[1],q[2]*s]},F,x>0?1:-1);
/* Radhäuser und Unterboden */
for(const r of RX)if(fein>=0)for(const s of S2){flaeche(T,R,reihe(0,Math.PI,12),[0,1],(a,v)=>[r+Math.cos(a)*RA,RY+Math.sin(a)*RA,s*mix(W(r+Math.cos(a)*RA)*.985,.56,v)],0x0d0e10,s);R.box(r,.46,s*.55,RA*2,.62,.02,0x0b0c0e);flaeche(T,R,reihe(.04,Math.PI-.04,14),[0,1],(a,v)=>{const x=r+Math.cos(a)*(RA+v*.022),y=RY+Math.sin(a)*(RA+v*.022);return[x,y,s*(W(x)*1.005+.004-v*.004)]},0x202327,s)}
R.box(0,.235,0,3.7,.05,1.36,0x0d0e10);
/* Dachaufbau */
const[[rb,yb],[rt,yt],[ft],[fb,yf]]=t.glas,da=kurve(t.dach),SE=(u,q)=>{const xb=mix(rb,fb,u),xo=mix(rt,ft,u),zb=W(xb)*.875,yB=yo(xb)-.012,yo_=da(xo)-.035;return[mix(xb,xo,q),mix(yB,yo_,q),mix(zb,t.wr,q)+.028*Math.sin(Math.PI*q)]},us=reihe(0,1,(fein<0?3:[8,12,18][fein])),qs=reihe(0,1,fein<0?1:4),ps=reihe(-1,1,(fein<0?2:[6,8,12][fein]));
for(const s of S2)flaeche(T,K,us,qs,mal(SE,s),F,s);
const DACH=(u,p)=>{const x=mix(rt,ft,u),k=Math.abs(p),r=1-Math.pow(k,5);return[x+(1-p*p)*.05*(2*u-1),da(x)-.035+.055*r,t.wr*p]};flaeche(T,K,us,reihe(-1,1,(fein<0?6:[10,14,20][fein])),DACH,F,-1);
const FR=(p,q,off=0)=>{const a=SE(1,q),w=1-p*p;return[a[0]+w*mix(.13,.05,q)+off,a[1]+.055*(1-Math.abs(p)**5)*q+off*.8,a[2]*p]},HE=(p,q,off=0)=>{const a=SE(0,q),w=1-p*p;return[a[0]-w*.05-off,a[1]+.055*(1-Math.abs(p)**5)*q+off*.6,a[2]*p]};
flaeche(T,K,ps,qs,FR,F,-1);flaeche(T,K,ps,qs,HE,F,1);
/* Scheiben: unten dunkel, oben spiegelt der Himmel */
const gl=(lo,hi)=>(u,q)=>q<.5?lo:hi,GL=new T.Color(0x0c1115),GH=new T.Color(0x3d505d),gf=new T.Color(),glas=(u,q)=>gf.copy(GL).lerp(GH,Math.pow(Math.max(0,q),1.7));
flaeche(T,R,ps.map(p=>p*.9),reihe(.035,.955,fein<0?1:4),(p,q)=>FR(p,q,.008),glas,-1);flaeche(T,R,ps.map(p=>p*.86),reihe(t.heck,.93,fein<0?1:3),(p,q)=>HE(p,q,.008),glas,1);
const g0=t.fen[0][0]-.012,g1=t.fen.at(-1)[1]+.012;for(const s of S2){flaeche(T,R,reihe(g0,g1,fein<0?1:8),reihe(.045,.93,fein<0?1:3),mal((u,q)=>{const p=SE(u,q);p[2]+=.005;return p},s),0x101215,s);if(fein>=0)for(const[a,b]of t.fen)flaeche(T,R,reihe(a,b,5),reihe(.08,.9,4),mal((u,q)=>{const p=SE(u,q);p[2]+=.009;return p},s),glas,s)}
if(fein<0){for(const x of RX)for(const s of S2)R.rohr([x,RY,s*.62],[x,RY,s*.86],RY,0x17181a,RY,9).rohr([x,RY,s*.86],[x,RY,s*.875],.19,0xa9aeb2,.19,7);for(const s of S2)R.box(2.05,.575,s*.55,.03,.09,.28,0xeef2f3).box(-2.03,.77,s*.64,.04,.14,.24,0x8c1414);R.box(2.05,.38,0,.03,.12,1,sw).box(0,.235,0,3.7,.05,1.36,0x0d0e10);return{kar:K.bau(),rest:R}}
/* Zierleiste, Türfugen, Griffe, Spiegel */
const fl=(x0,x1,v0,v1,off,k,N=R,a=3,b=3)=>{for(const s of S2)flaeche(T,N,reihe(x0,x1,a),reihe(v0,v1,b),mal((x,v)=>HAUT(x,v,off),s),k,s)};
const fu=art==='kasten'?[.98,.02,-1.02]:[.82,-.16,-.98];for(const x of fu)fl(x-.006,x+.006,.6,5.9,.003,0x17191c,R,1,6);fl(fu[2],fu[0],.55,.62,.003,0x17191c,R,6,1);fl(-1.72,1.7,5.55,5.68,.004,0x2a2e32,R,fein?12:6,1);
if(fein)fl(fu[2]+.02,fu[0]-.04,.02,.75,.006,0x1b1d20,R,6,2);
for(const s of S2){for(const x of[fu[1]+.17,fu[2]+.17]){const p=HAUT(x,5);K.box(x,p[1]-.075,s*(p[2]+.018),.17,.024,.03,F)}const mx=art==='kasten'?1.0:.78,my=yo(mx)+.075;R.rohr([mx,my-.03,s*.84],[mx,my,s*.93],.022,sw);K.geo(new T.SphereGeometry(1,fein?12:8,fein?8:6),new T.Matrix4().makeScale(.075,.07,.115).setPosition(mx+.01,my+.02,s*1.0),F);R.box(mx-.055,my+.02,s*1.0,.012,.1,.17,0x59666f)}
/* Front und Heck */
R.box(2.046,.575,0,.03,.085,.76,sw).box(2.056,.575,0,.022,.01,.72,0x9ba0a4).box(2.04,.35,0,.035,.12,1.05,sw).box(2.05,.35,0,.03,.012,.98,0x44494e);for(const s of S2)R.box(1.99,.36,s*.62,.06,.09,.14,sw);
R.box(2.062,.455,0,.014,.115,.54,0xf4f4f0).box(2.068,.455,.245,.012,.1,.04,0x2146a8).box(-2.058,.6,0,.014,.115,.54,0xf4f4f0).box(-2.064,.6,-.245,.012,.1,.04,0x2146a8);for(const e of[-.13,-.07,.03,.09,.15]){R.box(2.069,.455,e,.012,.066,.032,0x14161a).box(-2.065,.6,-e,.012,.066,.032,0x14161a)}
dreh(T,R,2.066,.575,0,[[0,.05],[.012,.046],[.014,.001]],0xc4c9cc,14);R.box(-2.03,.38,0,.05,.16,1.2,sw).rohr([-2.0,.29,.45],[-2.09,.29,.45],.032,0x8b9094,.032,8);
fl(1.7,2.0,3.35,5.25,.004,0x22272b);const ST=netz(T),BR=netz(T);for(const s of S2){R.box(2.049,.575,s*.535,.02,.115,.31,0x22272b);ST.box(2.058,.58,s*.545,.014,.07,.25,F)}for(const s of S2){flaeche(T,ST,reihe(1.76,1.985,3),reihe(3.7,4.95,3),mal((x,v)=>HAUT(x,v,.009),s),F,s)}
if(art==='kasten'){fl(-2.04,-1.95,2.6,5.4,.004,0x3a0d0d)}else fl(-2.035,-1.74,3.5,5.35,.004,0x3a0d0d);
for(const s of S2){flaeche(T,BR,reihe(-2.03,art==='kasten'?-1.97:-1.79,3),reihe(3.8,5.05,3),mal((x,v)=>HAUT(x,v,.009),s),F,s);BR.box(-2.05,.77,s*.6,.02,.1,.2,F)}BR.box(rt-.045,da(rt)-.02,0,.03,.022,.42,F);
const BL=S2.map(e=>-e).map(s=>{const q=netz(T);for(const[a,b,c,d]of[[1.64,1.72,3.8,4.6],[-1.78,-1.72,4,4.8]])flaeche(T,q,reihe(a,b,1),reihe(c,d,1),mal((x,v)=>HAUT(x,v,.01),s),F,s);q.box(1.99,.45,s*.66,.04,.04,.1,F);return q.bau()});
/* Wischer, Antenne, Dachreling */
if(fein){for(const e of[-.5,.12]){const a=FR(e/.8,.03,.02),b=FR((e+.42)/.8,.2,.022);R.rohr(a,b,.009,0x0b0c0e,.007,5)}K.box(rt+.22,da(rt+.22)+.045,0,.16,.05,.035,F,0,.2);if(art==='kombi')for(const s of S2){const X0=rt+.15,X1=ft-.15;for(let i=0;i<6;i++){const u=X0+(X1-X0)*i/6,v=X0+(X1-X0)*(i+1)/6;R.rohr([u,da(u)+.012,s*.52],[v,da(v)+.012,s*.52],.014,0x55595d,.014,6)}}}
return{kar:K.bau(),rest:R,restB:R.bau(),st:ST.bau(),br:BR.bau(),bl:BL,quer,yo,W,haut:HAUT}}
/* alle Räder rollender Wagen in einem Netz */
export function radfeld(X,geo,mat,plaetze){const{T,sc,Q}=X,m=new T.InstancedMesh(geo,mat,plaetze*4),A=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion(),p=new T.Vector3(),e=new T.Vector3(1,1,1),nul=new T.Matrix4().makeScale(0,0,0);m.frustumCulled=false;m.castShadow=Q>0;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<plaetze*4;i++)m.setMatrixAt(i,nul);sc.add(m);const an=new Uint8Array(plaetze);
return{setz(i,g,weg,lenk=0){const rad=g.userData.rad;if(!g.visible){if(an[i]){for(let k=0;k<4;k++)m.setMatrixAt(i*4+k,nul);an[i]=0;m.instanceMatrix.needsUpdate=true}return}an[i]=1;g.updateMatrix();const w=weg/(rad?rad.y:RY);if(rad)e.setScalar(rad.s);else e.setScalar(1);for(let k=0;k<4;k++){const r=k&1?1:-1,v=k<2;E.set(0,(v?lenk:0)+(r>0?0:Math.PI),0);E.z=r>0?-w%6.2832:w%6.2832;q.setFromEuler(E);p.set((rad?rad.x:RX)[v?0:1],rad?rad.y:RY,r*(rad?rad.z:.765));A.compose(p,q,e).premultiply(g.matrix);m.setMatrixAt(i*4+k,A)}m.instanceMatrix.needsUpdate=true},netz:m}}
export const mitRaedern=(T,n,rG)=>{for(const x of RX)for(const s of[1,-1])n.geo(rG,new T.Matrix4().makeRotationY(s>0?0:Math.PI).setPosition(x,RY,s*.765),0xffffff);return n};
/* ---------- Linienbus, 11 m Niederflur ---------- */
export const BUSX=[3.35,-2.75];
export function busG(T,fein){const n=netz(T),g=netz(T),li=netz(T),br=netz(T),S2=[1,-1],ws=0xf4f4f1,bl=0x1c5c96,gb=0xf0b423,sw=0x14171a,R=.5,A=.6,B=1.25,mal=(f,s)=>(u,v)=>{const p=f(u,v);return[p[0],p[1],p[2]*s]};
/* Grundriss: vorn und hinten gerundet; q Höhe */
const vorn=(z,y)=>5.42-.2*Math.pow(Math.abs(z)/B,3)-.16*Math.pow(Math.max(0,(y-1)/1.95),2),hint=z=>-5.3+.1*Math.pow(Math.abs(z)/B,4),zs=reihe(-1,1,fein?16:10);
const seite=(y0,y1,k,off=0,N=n,x0=-5.18,x1=5.19,m=22,SS=S2)=>{const xs=[...new Set([...reihe(x0,x1,m),...BUSX.flatMap(r=>[r-A-.002,r+A+.002,...reihe(-1,1,12).map(t=>r+Math.sin(t*1.5707)*A*.9999)])])].filter(x=>x>=x0-1e-6&&x<=x1+1e-6).sort((a,b)=>a-b);for(const s of SS)flaeche(T,N,xs,[0,1],mal((x,v)=>{let b=0;for(const r of BUSX)if(Math.abs(x-r)<A)b=R+Math.sqrt(A*A-(x-r)**2);return[x,Math.max(b,mix(y0,y1,v)),B+off]},s),k,s)};
const TUEREN=[[4.08,5.14],[-.82,.82]],FL=[[-5.18,-.82],[.82,4.08],[5.14,5.19]];for(const[y0,y1,k]of[[.3,.62,bl],[.62,.68,gb],[.68,1.3,ws],[1.3,1.36,0x0f1317],[2.44,2.5,0x0f1317],[2.5,2.68,ws]]){seite(y0,y1,k,0,n,-5.18,5.19,22,[-1]);for(const[a,b]of y0<2.4?FL:[[-5.18,5.19]])seite(y0,y1,k,0,n,a,b,Math.max(2,Math.round((b-a)*2.2)),[1])}
/* Dachrundung */
const dq=[[B,2.68],[1.235,2.76],[1.17,2.85],[1.03,2.92],[.8,2.96],[0,2.985]];for(const s of S2)flaeche(T,n,reihe(-5.18,5.05,8),dq.map((_,i)=>i),mal((x,i)=>[x,dq[i][1],dq[i][0]],s),i=>ws,s);
/* Front */
const front=(y0,y1,k,off=0,N=n,p0=-1,p1=1,m=4)=>flaeche(T,N,reihe(p0,p1,fein?16:10),reihe(y0,y1,m),(p,y)=>[vorn(p*B,y)+off,y,p*B],k,-1);front(.3,.62,bl);front(.62,.68,gb);front(.68,1.16,ws);for(const q of[-1,1])front(1.16,2.5,ws,0,n,q<0?-1:.95,q<0?-.95:1,2);front(2.5,2.9,sw,.004,n,-.93,.93);front(2.5,2.96,ws);
const GL=new T.Color(0x0b1014),GH=new T.Color(0x455a68),t=new T.Color(),gk=(a,b)=>(u,y)=>t.copy(GL).lerp(GH,Math.pow(Math.max(0,Math.min(1,(y-a)/(b-a))),1.8));
front(1.16,1.2,sw,.004,n,-.95,.95);front(1.2,2.5,gk(1.2,2.5),.004,g,-.95,.95,5);/* Frontscheibe durchsichtig */
/* Heck */
const heck=(y0,y1,k,off=0,p0=-1,p1=1,N=n)=>flaeche(T,N,reihe(p0,p1,10),reihe(y0,y1,3),(p,y)=>[hint(p*B)-off,y,p*B],k,1);heck(.3,.62,bl);heck(.62,.68,gb);heck(.68,1.62,ws);heck(2.45,2.96,ws);for(const q of[-1,1])heck(1.62,2.45,ws,0,q<0?-1:.78,q<0?-.78:1);heck(1.62,2.45,gk(1.62,2.45),.01,-.78,.78,g);heck(.8,1.4,0x2a2e32,.006,-.6,.6);for(let i=0;i<7;i++)n.box(-5.312,.86+i*.08,0,.02,.02,1.44,0x101214);
flaeche(T,n,reihe(-1,1,8),[0,1],(p,v)=>[mix(hint(p*B),-5.18,v),2.96+.02*v*(1-p*p),p*B*.8],ws,1);
/* Ecken schließen */
for(const s of S2){flaeche(T,n,[0,1],reihe(.3,2.96,6),(u,y)=>[mix(5.19,vorn(B,y),u),y,s*B*(y>2.68?mix(1,.86,(y-2.68)/.28):1)],(u,y)=>y<.6?bl:ws,s);flaeche(T,n,[0,1],reihe(.3,2.96,6),(u,y)=>[mix(-5.18,hint(B),u),y,s*B*(y>2.68?mix(1,.86,(y-2.68)/.28):1)],(u,y)=>y<.6?bl:ws,-s)}
/* Scheiben mit Stegen, eigene Fläche: abends leuchten sie */
const scheibe=(x0,x1,y0,y1,s,N=g)=>flaeche(T,N,[x0,x1],reihe(y0,y1,3),(x,y)=>[x,y,s*(B+.012)],gk(y0,y1),s);
const LI=[[4.55,5.1],[3.05,4.45],[1.55,2.95],[.05,1.45],[-1.45,-.05],[-2.95,-1.55],[-4.45,-3.05],[-5.1,-4.55]],RE=[[2.7,4.0],[.95,2.6],[-2.35,-.95],[-3.75,-2.45],[-5.1,-3.85]];for(const[a,b]of LI){scheibe(a,b,1.36,2.44,-1);if(b-a>1)n.box((a+b)/2,2.12,-B-.014,b-a-.04,.02,.012,sw)}for(const[a,b]of RE){scheibe(a,b,1.36,2.44,1);if(b-a>1.3)n.box((a+b)/2,2.12,B+.014,b-a-.04,.02,.012,sw)}
/* Pfosten zwischen den Scheiben */
for(const[L,z]of[[LI,-1],[RE,1]]){const l=L.slice().sort((p,q)=>p[0]-q[0]);if(z>0)l.push(...TUEREN);l.sort((p,q)=>p[0]-q[0]);let x=-5.18;for(const[a,b]of[...l,[5.19,5.19]]){if(a-x>.005)n.box((x+a)/2,1.9,z*(B-.004),a-x,1.1,.02,0x0f1317);x=Math.max(x,b)}}
/* Türen: zwei Flügel je Einstieg, eigene Netze, sie schieben sich nach außen und zur Seite auf */
const tueren=[];for(const[a,b]of TUEREN){const m=(a+b)/2;for(const[c,d,ri]of[[a+.02,m-.008,-1],[m+.008,b-.02,1]]){const f=netz(T),gl=netz(T),z=B+.004,w=d-c,x=(c+d)/2;for(const e of[c+.025,d-.025])f.box(e,1.42,z,.05,2.08,.035,sw);for(const[y,h]of[[.42,.14],[1.3,.06],[2.43,.08]])f.box(x,y,z,w,h,.035,sw);f.box(x,.88,z-.004,w-.08,.8,.02,bl);flaeche(T,gl,[c+.05,d-.05],reihe(1.33,2.39,3),(x_,y)=>[x_,y,z+.004],gk(1.33,2.39),1);const h=ri<0?d-.09:c+.09;f.rohr([h,.95,z+.04],[h,1.6,z+.04],.014,gb,.014,6);tueren.push({f,gl,ri,w})}n.box(m,.33,B+.01,b-a,.05,.06,0x8c9195).box(m,2.53,B-.01,b-a,.07,.03,0x14171a)}
/* Schwung in Blau am Heck, Klappen, Fugen */
for(const s of S2)flaeche(T,n,reihe(0,1,48),[0,1],(u,v)=>{const x=-5.17+3.4*u;let y0=.68;for(const r of BUSX)if(Math.abs(x-r)<A+.04)y0=Math.max(y0,R+Math.sqrt(Math.max(0,(A+.04)**2-(x-r)**2)));const h=Math.max(y0,.68+.62*Math.pow(1-u,1.6));return[x,v?h:y0,s*(B+.006)]},bl,s);/* Schwung endet am Radlauf */for(const s of S2)for(const x of[-4.4,-3.55,-1.6,1.2,2.3])if(!(s>0&&Math.abs(x)<1.3))n.box(x,.74,s*(B+.003),.012,.86,.01,0x9ba0a3);
/* Radläufe, Unterboden */
for(const r of BUSX)for(const s of S2){flaeche(T,n,reihe(0,Math.PI,14),[0,1],(a,v)=>[r+Math.cos(a)*A,R+Math.sin(a)*A,s*mix(B,.8,v)],0x0b0c0e,s);n.box(r,.6,s*.79,A*2,1.05,.02,0x0a0b0d);flaeche(T,n,reihe(0,Math.PI,16),[0,1],(a,v)=>[r+Math.cos(a)*(A+.03*v),R+Math.sin(a)*(A+.03*v),s*(B+.008)],0x1c1f22,s)}n.box(0,.33,0,10.2,.06,2.3,0x0d0e10);
/* Dachaufbauten */
const huckel=(x0,x1,b,h)=>flaeche(T,n,reihe(x0,x1,8),reihe(-1,1,8),(x,p)=>{const e=Math.min(1,Math.min(x-x0,x1-x)/.25);return[x,2.96+h*Math.sqrt(Math.max(0,e))*(1-Math.pow(Math.abs(p),5)),p*b]},0xe2e3e0,-1);huckel(.6,3.3,.85,.27);huckel(-4.6,-2.6,.8,.2);n.box(-.9,3.0,0,.8,.05,.7,0xc7cac9);for(let i=0;i<5;i++)n.box(1.2+i*.35,3.232,0,.05,.012,.9,0x585d61);
/* Leuchten, Spiegel, Wischer, Schilder */
for(const s of S2){const p=.76*s;flaeche(T,n,reihe(.6,.95,4),reihe(.64,1.0,3),(q,y)=>[vorn(q*B,y)+.008,y,q*B*s],0x1a1e22,-s);for(const[q,r]of[[.7,.085],[.86,.085]])dreh(T,li,vorn(q*B,.82)+.0,.82,q*B*s,[[.0,r],[.03,r*.9],[.034,.001]],0xffffff,14);flaeche(T,n,reihe(.62,.92,3),[.4,.5],(q,y)=>[vorn(q*B,y)+.01,y,q*B*s],0xd98a1e,-s);
for(const y of[1.02,1.3,1.55])dreh(T,y<1.5?br:n,-5.27,y,s*1.08,[[-.05,.001],[-.045,.075],[-.02,.09]],y<1.5?0xffffff:0xd98a1e,12);n.rohr([5.15,2.62,s*1.1],[5.62,2.55,s*1.3],.026,sw,.026,8).rohr([5.62,2.55,s*1.3],[5.6,2.42,s*1.34],.026,sw,.026,8);n.geo(new T.SphereGeometry(1,12,8),new T.Matrix4().makeScale(.07,.23,.12).setPosition(5.6,2.22,s*1.36),sw);n.box(5.545,2.22,s*1.36,.02,.36,.17,0x6b7780);n.rohr([vorn(.1,1.2)+.03,1.2,s*.12],[vorn(s*.8,1.75)+.03,1.85,s*.75],.013,0x08090a,.01,5)}
n.box(5.44,.5,0,.02,.12,.54,0xf4f4f0).box(-5.32,.52,0,.02,.12,.54,0xf4f4f0).box(5.36,.36,0,.12,.1,2.1,sw).box(-5.27,.36,0,.12,.1,2.2,sw);
/* Innenraum: Boden, Wände, Decke, Sitzreihen, Fahrerplatz, Haltestangen */
const inn=netz(T),stoff=0x24406e,hell=0xd9d8d3,boden=0x4a4d52;inn.box(-.05,.34,0,10.3,.04,2.4,boden).box(-.3,2.72,0,9.6,.03,1.9,hell);
for(const s of S2)for(const[a,b]of s>0?[[-5.12,-.84],[.84,4.06]]:[[-5.12,5.1]]){let l=[[a,b]];for(const rx of BUSX){const nl=[];for(const[p,q]of l){if(rx+A<=p||rx-A>=q)nl.push([p,q]);else{if(rx-A>p)nl.push([p,rx-A]);if(rx+A<q)nl.push([rx+A,q]);inn.box(rx,1.14,s*1.02,A*2,.06,.42,hell)}}l=nl}for(const[p,q]of l)inn.box((p+q)/2,.83,s*(B-.035),q-p,.95,.02,hell)}
const sitz=(x,z,y=.82)=>{inn.box(x,y-.22,z,.12,.4,.12,0x55595f).box(x,y,z,.44,.09,.44,stoff).box(x-.21,y+.36,z,.08,.66,.44,stoff).box(x-.21,y+.74,z,.06,.1,.3,gb)};
/* Sitzreihen und Fahrerplatz kommen aus dem grab3d-Businnenraum, hier nur die Rückbank */
const reihen=[-4.4,-3.62,-2.84,-2.06,-1.28,1.5,2.28,3.06].map(x=>[x,BUSX.some(r=>Math.abs(x-r)<.8)?.66:x<-3.4?.54:.34]);
for(const z of[-.92,-.46,0,.46,.92])sitz(-5.0,z,1.14);
for(const x of[-3.4,-.95,.95,2.55,3.95])for(const z of[-.24,.24])inn.rohr([x,.36,z],[x,2.7,z],.018,gb,.018,8);for(const z of[-.24,.24])inn.rohr([-3.4,2.3,z],[3.95,2.3,z],.016,gb,.016,8);
return{n,g,li:li.bau(),br:br.bau(),inn,tueren,reihen}}
/* ---------- Lok 99 4633: vier gekuppelte Achsen, Wasserkästen, rotes Fahrwerk ---------- */
export const LOKX=[1.95,.95,-.05,-1.05],LOKR=.425;
export function lokG(T,fein){const n=netz(T),li=netz(T),s=0x24282c,m=0x30353a,r=0xa81f1a,ms=0xc49a3c,st=0xaab0b4,S2=[1,-1],D=fein?26:18,V=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z),ku=(x,y,z,k,R)=>n.geo(new T.SphereGeometry(R,8,6),V(x,y,z),k);
/* Rahmen und Pufferbohlen */
for(const e of S2){n.box(-.1,.66,e*.4,6.5,.34,.05,r);n.box(-.2,1.0,e*.93,5.9,.05,.36,m)}n.box(3.22,.68,0,.1,.42,1.9,r).box(-3.38,.68,0,.1,.42,1.9,r);
for(const x of[3.27,-3.43]){const v=Math.sign(x);dreh(T,n,x,.62,0,v>0?[[0,.09],[.22,.08],[.23,.2],[.27,.2],[.29,.12],[.292,.001]]:[[-.292,.001],[-.29,.12],[-.27,.2],[-.23,.2],[-.22,.08],[0,.09]],m,14);for(const z of[-.42,.42]){n.rohr([x,.72,z],[x+v*.1,.62,z],.03,s,.03,7);n.rohr([x+v*.1,.62,z],[x+v*.1,.36,z],.03,s,.03,7)}for(const z of S2){n.box(x-.15*v,.36,z*.86,.3,.03,.26,m);n.rohr([x-.15*v,.36,z*.97],[x-.15*v,.98,z*.97],.014,st,.014,5)}}
/* Kessel, Rauchkammer, Tür */
const ky=1.72;dreh(T,n,0,ky,0,[[-1.0,.56],[2.0,.56],[2.0,.6],[2.72,.6],[2.76,.57],[2.76,.5]],i=>i<2?s:0x101113,D);dreh(T,n,2.76,ky,0,[[0,.5],[.02,.5],[.07,.42],[.12,.25],[.14,.001]],0x15171a,D);for(const x of[-.5,.25,1.0,1.75])dreh(T,n,x,ky,0,[[-.02,.565],[-.02,.572],[.02,.572],[.02,.565]],st,D);
for(const a of[-.35,.35])n.rohr([2.83,ky+a*.6,-.46],[2.9,ky+a*.5,.02],.018,s,.014,6);ku(2.93,ky,0,st,.05);n.rohr([2.94,ky-.12,0],[2.94,ky+.12,0],.012,st,.012,6);for(let i=0;i<14;i++){const a=i/14*6.283;ku(2.775,ky+Math.cos(a)*.535,Math.sin(a)*.535,m,.02)}
/* Schornstein, Dome, Glocke, Pfeife */
dreh(T,n,2.4,2.24,0,[[0,.25],[.05,.2],[.1,.165],[.62,.185],[.66,.22],[.74,.235],[.79,.225],[.79,.18],[.5,.15]],0x131517,18,'y');dreh(T,n,1.35,2.2,0,[[0,.34],[.08,.28],[.34,.27],[.46,.22],[.52,.1],[.53,.001]],s,18,'y');dreh(T,n,.45,2.2,0,[[0,.33],[.08,.27],[.28,.26],[.4,.2],[.45,.001]],s,18,'y');dreh(T,n,1.9,2.32,0,[[.02,.001],[.0,.12],[.03,.11],[.14,.07],[.18,.05],[.19,.001]].slice(1),ms,12,'y');n.rohr([1.9,2.25,0],[1.9,2.34,0],.02,s);n.rohr([-.42,2.25,.16],[-.42,2.5,.16],.022,ms,.03,8);for(const z of[-.09,.09])n.rohr([-.15,2.24,z],[-.15,2.44,z],.04,ms,.03,8);
/* Wasserkästen mit Nieten, Handläufe */
for(const e of S2){n.box(.62,1.42,e*.83,2.75,.82,.52,s).box(.62,1.845,e*.83,2.77,.035,.55,m);dreh(T,n,1.45,1.86,e*.83,[[0,.13],[.05,.13],[.06,.11],[.07,.001]],m,12,'y');const N=fein?15:0;for(let i=0;i<N;i++)for(const y of[1.06,1.78])n.box(-.68+i*.186,y,e*1.092,.025,.025,.012,0x2c3034);for(const x of[-.72,.3,1.96])for(let j=0;j<(fein?6:0);j++)n.box(x,1.14+j*.115,e*1.092,.025,.025,.012,0x2c3034);n.rohr([-.6,1.95,e*.98],[2.0,1.95,e*.98],.015,st,.015,6);for(const x of[-.5,.7,1.9])n.rohr([x,1.86,e*.98],[x,1.95,e*.98],.012,st,.012,5);n.rohr([2.05,2.06,e*.52],[2.72,2.06,e*.52],.014,st,.014,6);
/* Leitungen */n.rohr([-.7,2.16,e*.36],[2.1,2.16,e*.36],.022,e>0?0x7a4a2a:m,.022,6);n.rohr([2.1,2.16,e*.36],[2.35,1.2,e*.66],.03,m,.03,6);
/* Zylinder und Steuerung */dreh(T,n,2.15,.5,e*.86,[[0,.001],[0,.2],[.06,.21],[.08,.235],[.74,.235],[.76,.21],[.82,.2],[.84,.08],[.9,.05],[.9,.001]],i=>i>1&&i<5?s:m,16);dreh(T,n,2.2,.83,e*.84,[[0,.001],[0,.12],[.7,.12],[.7,.001]],s,12);n.rohr([1.2,.5,e*.9],[2.2,.5,e*.9],.026,st,.026,8).box(1.65,.6,e*.88,1.0,.04,.07,st).box(1.65,.4,e*.88,1.0,.04,.07,st).box(1.12,.72,e*.88,.07,.5,.09,m).rohr([.2,.86,e*.9],[2.2,.83,e*.86],.018,st,.018,6);
/* Führerhaus */const x0=-2.72,x1=-.82;n.box(x1-.02,1.47,e*.77,.04,.94,.5,s).box(x1-.02,2.51,e*.77,.04,.1,.5,s).box(x1-.02,2.2,e*.97,.04,.54,.12,s).box(x1-.02,2.2,e*.545,.04,.54,.05,s).box((x0+x1)/2,1.45,e*1.06,x1-x0,.9,.04,s).box((x0+x1)/2,2.58,e*1.06,x1-x0,.16,.04,s).box(x0+.1,2.2,e*1.06,.2,.72,.04,s).box(x1-.1,2.2,e*1.06,.2,.72,.04,s).box((x0+x1)/2-.02,1.92,e*1.09,1.5,.05,.08,0x8a5c34);n.box(x0,1.78,e*.77,.04,1.56,.5,s);n.box(x0-.004,2.25,e*.7,.052,.4,.3,0x5c7684);n.rohr([x1+.02,1.1,e*1.1],[x1+.02,2.3,e*1.1],.014,ms,.014,6)}
n.box(-.84,2.5,0,.04,.3,1.1,s).box(-2.72,1.78,0,.04,1.56,1.2,s).box(-1.77,1.02,0,1.9,.05,2.1,m).box(-.86,1.9,0,.03,1.0,1.1,0x2a1e18);for(const[y,z,R]of[[2.2,.1,.08],[2.25,-.16,.065],[1.9,.25,.05]])dreh(T,n,-.9,y,z,[[-.03,.001],[-.03,R*.85],[-.02,R],[0,R]],i=>i<2?0xeee9da:ms,12);n.rohr([-.92,1.95,-.3],[-1.05,2.05,.3],.018,r,.018,6);
const dach=(a)=>[Math.sin(a)*1.2,2.36+Math.cos(a*.98)*.42];flaeche(T,n,[-2.95,-.6],reihe(-1.12,1.12,12),(x,a)=>{const[z,y]=dach(a);return[x,y+.06,z]},m,-1);flaeche(T,n,[-2.95,-.6],reihe(-1.12,1.12,12),(x,a)=>{const[z,y]=dach(a);return[x,y+.02,z]},0x3a3128,1);for(const[x,v]of[[-2.95,-1],[-.6,1]])flaeche(T,n,reihe(-1.12,1.12,12),[0,1],(a,t)=>{const[z,y]=dach(a);return[x,y+.02+.04*t,z]},m,v);for(const x of[-2.72,-.82])flaeche(T,n,reihe(-1.0,1.0,10),[0,1],(a,t)=>{const[z,y]=dach(a);return[x+(x<-1?-.02:.02),t?y+.03:2.5,z*.95]},s,x<-1?-1:1);n.box(-1.75,2.86,0,.7,.08,.6,s);
/* Kohlenkasten mit Kohle */n.box(-3.05,1.5,0,.64,1.0,1.9,s);let sd=7;const Z=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<(fein?46:16);i++)n.geo(new T.IcosahedronGeometry(.07+Z()*.06,0),new T.Matrix4().makeRotationFromEuler(new T.Euler(Z()*3,Z()*3,0)).setPosition(-3.05+(Z()-.5)*.5,2.0+Z()*.1,(Z()-.5)*1.65),Z()<.5?0x0a0b0c:0x1b1d20);
/* Luftpumpe rechts */dreh(T,n,2.02,1.08,.98,[[0,.001],[0,.1],[.28,.1],[.3,.06],[.36,.06],[.38,.1],[.66,.1],[.68,.001]],0x2a2e32,12,'y');
/* Laternen */for(const[x,y,z,v]of[[3.0,2.42,0,1],[3.3,1.12,.72,1],[3.3,1.12,-.72,1],[-3.44,1.12,.72,-1],[-3.44,1.12,-.72,-1]]){n.box(x-v*.06,y,z,.2,.24,.2,s).box(x-v*.06,y+.15,z,.12,.07,.12,s);dreh(T,li,x+v*.045,y,z,v>0?[[0,.085],[.02,.08],[.022,.001]]:[[-.022,.001],[-.02,.08],[0,.085]],0xffffff,12)}n.rohr([2.8,2.25,0],[2.9,2.33,0],.03,s);
/* Schilder */
return{n,li:li.bau()}}
/* Lokachse: Speichenräder mit Gegengewicht, Kurbelzapfen; Versatz 90 Grad links/rechts */
export function achseG(T,o={}){const{R=LOKR,z=.42,sp=11,k=0xa81f1a,kurbel=true}=o,n=netz(T),st=0xb4babd;n.rohr([0,0,-z],[0,0,z],.055,0x3a3e42,.055,8);for(const s of[1,-1]){dreh(T,n,0,0,s*z,s>0?[[-.05,R*.8],[-.05,R*1.07],[-.03,R*1.07],[-.02,R],[.06,R*.985],[.06,R*.8],[-.05,R*.8]]:[[.05,R*.8],[-.06,R*.8],[-.06,R*.985],[.02,R],[.03,R*1.07],[.05,R*1.07],[.05,R*.8]],0x858a8e,24,'z');dreh(T,n,0,0,s*z,[[-.045,R*.9],[-.045,R*.72],[.045,R*.72],[.045,R*.9]].reverse(),k||0x2a2d30,24,'z');const a0=s>0?0:Math.PI/2;for(let i=0;i<sp;i++){const a=i/sp*6.283;n.rohr([0,0,s*(z+.01)],[Math.cos(a)*R*.76,Math.sin(a)*R*.76,s*(z+.01)],.03,k||0x2a2d30,.022,5)}n.rohr([0,0,s*(z-.06)],[0,0,s*(z+.1)],.1,k||0x2a2d30,.09,12);if(kurbel){for(let i=-2;i<=2;i++){const a=a0+Math.PI+i*.2;n.box(Math.cos(a)*R*.6,Math.sin(a)*R*.6,s*(z+.02),.13,.1,.07,k,0,a+1.57)}n.rohr([Math.cos(a0)*.19,Math.sin(a0)*.19,s*z],[Math.cos(a0)*.19,Math.sin(a0)*.19,s*(z+.3)],.05,st,.045,10)}}return n.bau()}
/* Personenwagen der Kleinbahn mit offenen Bühnen */
export function kbWagenG(T,farbe,fein){const n=netz(T),g=netz(T),S2=[1,-1],cr=0xe8dcb8,sw=0x262a2e,L=3.45,B=1.02,h=0x63402a,GL=new T.Color(0x12191e),GH=new T.Color(0x54697a),t=new T.Color();
n.box(0,.78,0,8.3,.16,1.86,sw);for(const s of S2){n.box(0,.66,s*.82,8.3,.2,.06,sw);n.box(0,1.24,s*B,L*2,.78,.05,farbe).box(0,2.02,s*(B-.012),L*2,.8,.04,cr).box(0,1.645,s*(B+.02),L*2,.05,.05,farbe).box(0,2.4,s*(B+.012),L*2,.08,.04,farbe).box(0,.885,s*(B+.012),L*2,.05,.04,cr);
/* Bretterfugen */for(let x=-L+.23;x<L;x+=fein?.23:.46)n.box(x,1.26,s*(B+.026),.012,.7,.006,0x15171a);
const N=7,w=.68;for(let i=0;i<N;i++){const x=(i-(N-1)/2)*.95;n.box(x,2.03,s*(B+.012),w+.1,.68,.03,h);flaeche(T,g,[x-w/2,x+w/2],reihe(1.75,2.31,3),(X,y)=>[X,y,s*(B+.031)],(X,y)=>t.copy(GL).lerp(GH,Math.pow((y-1.75)/.56,1.7)),s);n.box(x,2.17,s*(B+.034),w,.022,.012,h)}
/* Sprengwerk, Kästen, Stufen */n.rohr([-2,.62,s*.72],[-.7,.4,s*.72],.022,sw,.022,5).rohr([-.7,.4,s*.72],[.7,.4,s*.72],.022,sw,.022,5).rohr([.7,.4,s*.72],[2,.62,s*.72],.022,sw,.022,5).box(s*.35,.52,s*.55,.8,.3,.35,0x2a2e32);
for(const e of S2){n.box(e*3.85,.42,s*.95,.55,.03,.22,sw).box(e*3.85,.62,s*.95,.55,.03,.2,sw);for(const x of[3.62,4.08])n.rohr([e*x,.4,s*.86],[e*x,.8,s*.9],.014,sw,.014,5);
/* Bühnengeländer */n.rohr([e*4.12,.86,s*.96],[e*4.12,2.5,s*.96],.026,sw,.026,8);n.rohr([e*3.62,.95,s*1.0],[e*3.62,2.0,s*1.03],.013,0xc49a3c,.013,6);for(let i=0;i<5;i++)n.rohr([e*4.12,.86,s*(.28+i*.16)],[e*4.12,1.7,s*(.28+i*.16)],.011,sw,.011,4);n.rohr([e*4.12,1.7,s*.24],[e*4.12,1.7,s*.96],.02,0x3a3e42,.02,6)}}
for(const e of S2){n.box(e*L,1.65,0,.05,1.55,2.02,farbe).box(e*(L+.03),1.62,0,.03,1.45,.66,h).box(e*(L+.05),1.98,0,.02,.6,.48,0x2a3942);for(const z of S2)n.box(e*(L+.03),2.0,z*.68,.02,.55,.36,0x2a3942);dreh(T,n,e*4.15,.62,0,e>0?[[0,.09],[.1,.08],[.11,.19],[.15,.19],[.17,.001]]:[[-.17,.001],[-.15,.19],[-.11,.19],[-.1,.08],[0,.09]],sw,12);dreh(T,n,e*4.17,1.75,.52,[[-.02,.001],[-.02,.07],[.02,.07],[.02,.001]],0x7a1410,10);n.rohr([e*4.12,1.0,-.1],[e*4.12,1.82,-.1],.018,sw,.018,6);dreh(T,n,e*4.12,1.82,-.1,[[-.01,.14],[.01,.14],[.01,.12],[-.01,.12],[-.01,.14]],0x3a3e42,14,'y')}
/* Tonnendach mit Lüftern */
const da=a=>[Math.sin(a)*1.32,2.02+Math.cos(a)*.78];const as=reihe(-.93,.93,fein?14:8);flaeche(T,n,[-4.25,4.25],as,(x,a)=>{const[z,y]=da(a);return[x,y,z*1.05]},0x6b7075,-1);flaeche(T,n,[-4.25,4.25],as,(x,a)=>{const[z,y]=da(a);return[x,y-.05,z*1.04]},0x8d7b5e,1);for(const e of S2){flaeche(T,n,as,[0,1],(a,v)=>{const[z,y]=da(a);return[e*4.25,y-.05*v,z*1.05]},0x54595d,-e);flaeche(T,n,as,[0,1],(a,v)=>{const[z,y]=da(a);return[e*(L+.012),v?Math.max(2.4,y-.03):2.38,z*.98]},farbe,e)}for(const x of[-2.6,-.9,.9,2.6])dreh(T,n,x,2.79,0,[[0,.07],[.1,.07],[.1,.14],[.16,.12],[.19,.001]],0x54595d,12,'y');
/* Drehgestelle */
for(const e of S2){const x=e*2.55;for(const s of S2){n.box(x,.44,s*.6,1.5,.13,.06,sw).box(x,.33,s*.62,.36,.1,.09,0x2b2f33);for(const a of[-.5,.5])n.box(x+a,.38,s*.62,.2,.2,.1,0x2f3337);for(const a of[-.12,0,.12])n.rohr([x+a,.35,s*.63],[x+a,.55,s*.63],.035,0x3a3e42,.035,7)}n.box(x,.5,0,.3,.14,1.3,sw)}
return{n,g}}
export const KBACHSEN=[3.05,2.05,-2.05,-3.05];
