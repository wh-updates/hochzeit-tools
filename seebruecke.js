/* Seebrücken nach Fotos: Plankendeck auf Pfählen, weißes Geländer, Laternen; Sellin mit Tauchgondel */
import{ORT}from'./ortk.js';
const HOCH={sellin:4.5,binz:3.2,goehren:3.2};

/* Umrisse der Brücken ausfüllen: im Raster steht nur der Rand, die Plattform dazwischen wäre sonst Wasser */
export function brueckenFuellen(D,GR){/* Brücken und Treppen über Gebäuden hinweg: oben ist frei */for(const[art,b,p]of D.OB?.br||[])for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[cx,cy]=p[i],l=Math.hypot(cx-ax,cy-ay)||1,r=(b||2)/2+.6;for(let t=0;t<=l;t+=.5)for(let u=-r;u<=r;u+=.5){const x=Math.floor(ax+(cx-ax)*t/l-(cy-ay)/l*u+1900),y=Math.floor(ay+(cy-ay)*t/l+(cx-ax)/l*u+2100);if(x>=0&&y>=0&&x<3800&&y<3600){GR[y*3800+x]&=~48;/* auf dem Deck steht niemand im Wasser */if(art!=='gleis'&&(GR[y*3800+x]&7)===6&&Math.abs(u)<=(b||2)/2+.3)GR[y*3800+x]|=64}}/* keine Gaube und kein Schornstein durch die Stufen */if(D.DOR)D.DOR=D.DOR.filter(q=>{const t=((q[0]-ax)*(cx-ax)+(q[1]-ay)*(cy-ay))/l,u=((q[1]-ay)*(cx-ax)-(q[0]-ax)*(cy-ay))/l;return t<-1||t>l+1||Math.abs(u)>r+.6})}
for(const p of D.piers){if(p.length<4||Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])>.5)continue;let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
for(let y=Math.max(-2099,Math.floor(y0));y<=Math.min(1498,y1);y++){const v=y+.5,s=[];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if((a[1]>v)!==(b[1]>v))s.push(a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1]))}s.sort((a,b)=>a-b);for(let i=0;i+1<s.length;i+=2)for(let x=Math.ceil(s[i]-.5);x+.5<s[i+1];x++){if(Math.abs(x)>1898)continue;const k=(y+2100)*3800+x+1900;if(HOCH[ORT]||(GR[k]&7)===6)GR[k]=GR[k]&16|69}}}}
export function brueckenFeld(X){const{D,H0,zelle,PLAT}=X;if(!HOCH[ORT])return null;
const lang=p=>p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0),SEE=.22-D.Z0,top=SEE+HOCH[ORT];
/* längster Steg und alles, was daran hängt */
const teile=[D.piers.reduce((a,b)=>lang(b)>lang(a)?b:a)];
for(let neu=true;neu;){neu=false;for(const p of D.piers)if(!teile.includes(p)&&p.some(q=>teile.some(t=>t.some(r=>Math.hypot(q[0]-r[0],q[1]-r[1])<30)))){teile.push(p);neu=true}}
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of teile)for(const[x,y]of p){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
x0=Math.floor(x0)-4;y0=Math.floor(y0)-4;const W=Math.ceil(x1)+4-x0,N=Math.ceil(y1)+4-y0,zel=new Float32Array(W*N),weg=new Float32Array(W*N).fill(1e9),q=[];
for(let j=0;j<N;j++)for(let i=0;i<W;i++)zel[j*W+i]=zelle(x0+i+.5,y0+j+.5)&64?1:0;
const nachbarn=[[1,0],[-1,0],[0,1],[0,-1]];
for(let j=1;j<N-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(!zel[k])continue;for(const[a,b]of nachbarn){const x=x0+i+a+.5,y=y0+j+b+.5;if(!zel[k+b*W+a]&&H0(x,y)>SEE+.6){weg[k]=0;q.push(k);break}}}
for(let n=0;n<q.length;n++){const k=q[n];for(const[a,b]of nachbarn){const m=k+b*W+a;if(zel[m]&&weg[m]>weg[k]+1){weg[m]=weg[k]+1;q.push(m)}}}
const drin=(x,y)=>{const i=Math.floor(x)-x0,j=Math.floor(y)-y0;return i>=0&&j>=0&&i<W&&j<N&&zel[j*W+i]>0};
/* Deck waagerecht auf Pfählen, auch über Strand und Düne; nur wenn der Zugang tiefer liegt, führt eine Rampe hinauf */
let wu=-1,hw=-1e9;for(let j=0;j<N;j++)for(let i=0;i<W;i++){if(!zel[j*W+i])continue;const h=H0(x0+i+.5,y0+j+.5);if(h>hw){hw=h;wu=j*W+i}}
const ab=new Float32Array(W*N).fill(1e9),r=[wu];ab[wu]=0;
for(let n=0;n<r.length;n++){const k=r[n];for(const[a,b]of nachbarn){const m=k+b*W+a;if(zel[m]&&ab[m]>ab[k]+1){ab[m]=ab[k]+1;r.push(m)}}}
let hz=new Float32Array(W*N);for(let k=0;k<W*N;k++)hz[k]=Math.min(top,Math.max(SEE+.9,hw)+Math.min(ab[k],1e4)*.14);
/* Höhen nach außen fortsetzen, damit die Kanten nicht absacken */
const gilt=new Uint8Array(W*N);for(let k=0;k<W*N;k++)gilt[k]=zel[k];
for(let it=0;it<80;it++){const neu=[];for(let j=1;j<N-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(gilt[k])continue;let s=0,c=0;for(const m of[k-1,k+1,k-W,k+W])if(gilt[m]){s+=hz[m];c++}if(c)neu.push([k,s/c])}for(const[k,h]of neu){hz[k]=h;gilt[k]=1}}
const hoehe=(x,y)=>{const u=x-x0-.5,v=y-y0-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;let s=0,g=0;for(const[di,dj,w]of[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]]){const I=i+di,J=j+dj;if(I<0||J<0||I>=W||J>=N||!gilt[J*W+I]||w<=0)continue;s+=hz[J*W+I]*w;g+=w}return Math.max(H0(x,y),g>0?s/g:SEE+.9)};
PLAT.push((x,y)=>drin(x,y)?hoehe(x,y):null);
const nah=(x,y,r)=>{for(let a=-r;a<=r;a+=2)for(let b=-r;b<=r;b+=2)if(drin(x+a,y+b))return true;return false};
return X.BRUECKE={teile,drin,hoehe,nah,top,SEE,x0,y0,W,N,
/* Gebäude, das über dem Wasser steht */
haus:(x,y)=>nah(x,y,6)&&H0(x,y)<SEE+1,gondel:(x,y)=>ORT==='sellin'&&Math.hypot(x-288,y-308)<14}}

const GO=ORT==='goehren'?1:0,GEL=GO?0x73684f:0xf1efe8;
export function brueckenBau(X,BRUECKE,{feld,holz,weiss}){const{D,H0}=X,{teile,drin,hoehe,top,SEE,x0,y0,W,N}=BRUECKE;
const planke=[0x9c8567,0x8f795d,0xa48d6e,0x957e61],V=(x,y,h)=>new X.T.Vector3(x,h,-y),F=n=>new X.T.Color(n);
const geschl=p=>Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.5;
const inUmriss=(p,x,y)=>{if(!geschl(p)){for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l));if(Math.hypot(ax+dx*t-x,ay+dy*t-y)<2.4)return true}return false}
let in_=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])in_=!in_;return in_};
const nahUmriss=(x,y)=>teile.some(p=>{if(inUmriss(p,x,y))return true;for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l));if(Math.hypot(ax+dx*t-x,ay+dy*t-y)<3)return true}return false});
/* Deck mit geraden Kanten: Umrisse füllen, fein geteilt, damit die Rampe glatt bleibt */
const flaeche=(A,B,C,n)=>{const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),m=Math.max(d(A,B),d(B,C),d(C,A));if(m>2.5&&n<9){const[P,Q,R]=d(A,B)===m?[A,B,C]:d(B,C)===m?[B,C,A]:[C,A,B],M=[(P[0]+Q[0])/2,(P[1]+Q[1])/2];flaeche(P,M,R,n+1);flaeche(M,Q,R,n+1);return}
const x=(A[0]+B[0]+C[0])/3,y=(A[1]+B[1]+C[1])/3,v=[A,B,C].map(([a,b])=>V(a,b,hoehe(a,b)+.012)),kreuz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(kreuz<0)v.reverse();feld(holz,x,y).tri(v[0],v[1],v[2],F(planke[0]))};
for(const p of teile){if(geschl(p)){const r=p.slice(0,-1);for(const t of X.T.ShapeUtils.triangulateShape(r.map(q=>new X.T.Vector2(q[0],q[1])),[]))flaeche(r[t[0]],r[t[1]],r[t[2]],0)}
else for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l*1.75,ny=(bx-ax)/l*1.75,A=[ax+nx,ay+ny],B=[ax-nx,ay-ny],C=[bx-nx,by-ny],E=[bx+nx,by+ny];flaeche(A,B,C,0);flaeche(A,C,E,0)}}
/* Planken je Meterfeld, Pfähle im Raster */
for(let j=0;j<N;j++)for(let i=0;i<W;i++){const x=x0+i+.5,y=y0+j+.5;if(!drin(x,y))continue;const f=feld(holz,x,y),E=[[x-.5,y-.5],[x+.5,y-.5],[x+.5,y+.5],[x-.5,y+.5]].map(([a,b])=>{return V(a,b,Math.max(hoehe(a,b),H0(x,y)))}),k=F(planke[(i+j)%4]);
if(!nahUmriss(x,y)){f.tri(E[0],E[1],E[2],k);f.tri(E[0],E[2],E[3],k)}
const h=hoehe(x,y),rand=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!drin(x+a,y+b)&&H0(x+a,y+b)<h-.35);
for(const[a,b]of rand){const rx=x+a*.5,ry=y+b*.5;if(!nahUmriss(x,y))f.box(rx,h-.22,-ry,a?.14:1.04,.42,a?1.04:.14,0x6e5a44,0)}
if((i%4===0&&j%4===0&&nahUmriss(x,y))||(rand.length&&(i+j)%4===0&&!nahUmriss(x,y))){const g=Math.min(H0(x,y),SEE)-1.5;if(h-g>1)f.rohr([x,g,-y],[x,h-.2,-y],.17+GO*.2,GO?0x6b3f33:0x5a4a38,.15+GO*.22,GO?10:7)}}
/* Plankenfugen quer zur Brücke */
{const a=teile[0],o=a.reduce((m,q)=>H0(q[0],q[1])>H0(m[0],m[1])?q:m),e=a.reduce((m,q)=>Math.hypot(q[0]-o[0],q[1]-o[1])>Math.hypot(m[0]-o[0],m[1]-o[1])?q:m),l=Math.hypot(e[0]-o[0],e[1]-o[1])||1,ux=(e[0]-o[0])/l,uy=(e[1]-o[1])/l,w=Math.atan2(uy,ux);
for(let t=0;t<l;t+=.6)for(let s=-14;s<=14;s++){const x=o[0]+ux*t-uy*s,y=o[1]+uy*t+ux*s;if(teile.some(p=>[-.5,0,.5].every(d=>inUmriss(p,x-uy*d,y+ux*d))))feld(holz,x,y).box(x,hoehe(x,y)+.03,-y,.09,.02,1.02,0x4d3d2c,w)}}
/* Geländer und Laternen entlang der Umrisse */
for(const p of teile)for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],l=Math.hypot(bx-ax,by-ay);if(!geschl(p))continue;for(let t=0;t<l;t+=.6){const x=ax+(bx-ax)*t/l,y=ay+(by-ay)*t/l;if(H0(x,y)<hoehe(x,y)-1&&H0(x,y)>SEE)(X.wz||=[]).push([x,y,.3])}}
for(const p of teile){const zu=Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.5;let weit=0;
for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],l=Math.hypot(bx-ax,by-ay);if(l<.3)continue;const ux=(bx-ax)/l,uy=(by-ay)/l;
for(const s of zu?[0]:[-1.5,1.5]){const n=Math.ceil(l/2);let vor=null;for(let k=0;k<=n;k++){const t=l*k/n,x=ax+ux*t-uy*s,y=ay+uy*t+ux*s,h=hoehe(x,y);
if(H0(x,y)>h-.35){vor=null;continue}const f=feld(weiss,x,y);f.rohr([x,h-.1,-y],[x,h+1.05,-y],.055+GO*.04,GEL,.055+GO*.04,6);
if(vor){const[u,v,w]=vor;f.rohr([u,w-.18,-v],[x,h-.18,-y],.2+GO*.1,GO?0x9a968c:0x6e5a44,.2+GO*.1,5);f.rohr([u,w+1.05,-v],[x,h+1.05,-y],.05+GO*.02,GEL,.05+GO*.02,6);f.rohr([u,w+.55,-v],[x,h+.55,-y],.03+GO*.03,GEL,.03+GO*.03,5)}
vor=[x,y,h]}}
for(let t=16-weit;t<l;t+=16){const x=ax+ux*t-uy*(zu?0:1.5),y=ay+uy*t+ux*(zu?0:1.5),h=hoehe(x,y),f=feld(weiss,x,y);if(GO){f.rohr([x,h,-y],[x,h+4.6,-y],.075,0x93a0a8,.06,8).rohr([x,h+4.5,-y],[x+ux*1.3,h+4.6,-y-uy*1.3],.04,0x93a0a8,.04,6).rohr([x+ux*1.3,h+4.15,-y-uy*1.3],[x+ux*1.3,h+4.4,-y-uy*1.3],.42,0xf2f1ea,.16,14).rohr([x+ux*1.3,h+4.4,-y-uy*1.3],[x+ux*1.3,h+4.62,-y-uy*1.3],.2,0xe4e6e4,.08,12);continue}f.rohr([x,h,-y],[x,h+3.2,-y],.075,0x2f3a44,.055,8).rohr([x,h+3.2,-y],[x,h+3.55,-y],.19,0xf4efd8,.19,8).rohr([x,h+3.55,-y],[x,h+3.75,-y],.25,0x2f3a44,.03,8)}
weit=(weit+l)%16}}
/* Tauchgondel: Führungsmast, Glocke mit Bullaugen und Kuppel */
if(ORT==='sellin'){const x=287,y=309,h=top,f=feld(weiss,x,y),z=-y;
f.rohr([x,SEE-4,z],[x,h+7.5,z],.55,0xe9ecee,.45,14).rohr([x,h+7.5,z],[x,h+8,z],.8,0x2f4a63,.1,14);
f.rohr([x,h+.6,z],[x,h+3.4,z],3.1,0x5f7f96,3.1,28).rohr([x,h+.35,z],[x,h+.6,z],3.35,0xe9ecee,3.35,28).rohr([x,h+3.4,z],[x,h+3.65,z],3.35,0xe9ecee,3.35,28);
for(let k=0;k<5;k++){const a=k/5,b=(k+1)/5;f.rohr([x,h+3.65+1.9*Math.sin(a*1.45),z],[x,h+3.65+1.9*Math.sin(b*1.45),z],3.1*Math.cos(a*1.45),0x6d8da3,3.1*Math.cos(b*1.45),28)}
for(let k=0;k<12;k++){const a=k/12*6.283,c=Math.cos(a),s=Math.sin(a);f.rohr([x+c*3,h+2,z+s*3],[x+c*3.2,h+2,z+s*3.2],.52,0xe9ecee,.52,14).rohr([x+c*3.12,h+2,z+s*3.12],[x+c*3.24,h+2,z+s*3.24],.38,0x1d3242,.38,14)}}}
