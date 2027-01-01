/* Echte Hauswände aus dem Gebäudemodell: Türen stehen nur darauf, nie frei und nie zur Fahrbahn */
export function baueWaende(D,zelle,{raus=()=>false}={}){
const G=12,feld=()=>new Map(),SG=feld(),DA=feld(),rein=(m,x0,y0,x1,y1,o)=>{for(let i=Math.floor(x0/G);i<=Math.floor(x1/G);i++)for(let j=Math.floor(y0/G);j<=Math.floor(y1/G);j++){const k=i+'|'+j;let l=m.get(k);if(!l)m.set(k,l=[]);l.push(o)}};
for(const bd of D.B){if(!bd.length)continue;const a0=bd[0][1][0];if(raus(a0[0]/10,a0[1]/10))continue;
 for(const[t,R]of bd){const a=R[0],n=a.length/3;
  if(t==='R'){const p=[];for(let i=0;i<n;i++)p.push([a[i*3]/10,a[i*3+1]/10]);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);rein(DA,Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),p);continue}
  let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){lo=Math.min(lo,a[i*3+2]);hi=Math.max(hi,a[i*3+2])}if(hi-lo<23)continue;
  for(let i=0;i<n;i++){const j=(i+1)%n;if(a[i*3+2]>lo+4||a[j*3+2]>lo+4)continue;const x=a[i*3]/10,y=a[i*3+1]/10,u=a[j*3]/10,v=a[j*3+1]/10,l=Math.hypot(u-x,v-y);if(l<1.5)continue;rein(SG,Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v),{x,y,u,v,l,hh:hi-lo})}}}
const innen=(x,y)=>{for(const p of DA.get(Math.floor(x/G)+'|'+Math.floor(y/G))||[]){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}if(c)return true}return false};
/* Fahrbahn oder Wasser? */
const nass=(x,y)=>{const k=zelle(x,y)&7;return k===3||k===6};
/* Außennormale: genau eine Seite liegt im Haus */
const aussen=s=>{if(s.n!==undefined)return s.n;const mx=(s.x+s.u)/2,my=(s.y+s.v)/2,nx=-(s.v-s.y)/s.l,ny=(s.u-s.x)/s.l,p=innen(mx+nx*.45,my+ny*.45),m=innen(mx-nx*.45,my-ny*.45);return s.n=p===m?null:p?[-nx,-ny]:[nx,ny]};
/* Ist vor der Stelle Platz für eine Tür samt Stufe? */
const frei=(x,y,n)=>{const tx=-n[1],ty=n[0];for(const v of[.35,.8,1.3])for(const q of[-.7,0,.7]){const X=x+n[0]*v+tx*q,Y=y+n[1]*v+ty*q;if(innen(X,Y)||nass(X,Y))return false;if(v>1&&!q&&zelle(X,Y)&16)return false}return true};
const platz=(px,py,max=200,stoert=()=>0)=>{let best=null,bw=1e9;for(let r=12;r<=max+G&&!(best&&bw<r-G);r+=G){const gesehen=new Set();for(let i=Math.floor((px-r)/G);i<=Math.floor((px+r)/G);i++)for(let j=Math.floor((py-r)/G);j<=Math.floor((py+r)/G);j++)for(const s of SG.get(i+'|'+j)||[]){if(gesehen.has(s))continue;gesehen.add(s);if(s.hh<27)continue;const n=aussen(s);if(!n)continue;const rand=Math.min(.5,.8/s.l),t0=((px-s.x)*(s.u-s.x)+(py-s.y)*(s.v-s.y))/s.l/s.l;
 for(const d of[0,-.6,.6,-1.2,1.2,-1.9,1.9,-2.6,2.6,-3.5,3.5,-4.5,4.5]){const t=Math.max(rand,Math.min(1-rand,t0+d/s.l)),x=s.x+(s.u-s.x)*t,y=s.y+(s.v-s.y)*t,w=Math.hypot(px-x,py-y)+((px-x)*n[0]+(py-y)*n[1]<-.5?3:0)+stoert(x,y,n);if(w>=bw||w>max||!frei(x,y,n))continue;bw=w;best={x:x+n[0]*.04,y:y+n[1]*.04,n:Math.atan2(n[1],n[0]),w}}}}return best};
return{platz,innen,nass,segmente:SG}}
