/* Gelände unter Fahrbahnen glätten: das 10-m-Raster ergibt sonst Buckel, Kanten und ausgefranste Ränder.
   h in Dezimetern, 201×201 Werte im 5-m-Abstand; an den Kachelrändern läuft die Korrektur aus, damit keine Stufe entsteht. */
export function glaetten(k,W,innen){const N=200,h=k.h,o=h.slice(),sw=new Float32Array((N+1)**2),sz=new Float32Array((N+1)**2),mw=new Float32Array((N+1)**2);
const roh=(x,y)=>{const u=Math.max(0,Math.min(99.999,x/10)),v=Math.max(0,Math.min(99.999,y/10)),i=u|0,j=v|0,a=u-i,b=v-j,p=j*2*(N+1)+i*2,s=o[p],e=o[p+2],n=o[p+2*(N+1)],m=o[p+2*(N+1)+2];return b>a?s+b*(n-s)+a*(m-n):s+a*(e-s)+b*(m-e)};
/* in Brückennähe nichts verschieben, sonst entsteht am Anschluss eine Stufe */const BP=[];for(const[,,bru,,q]of W)if(bru)for(let i=0;i+3<q.length;i+=2)for(let t=0;t<=1;t+=.1)BP.push([q[i]/10+(q[i+2]-q[i])*t/10,q[i+1]/10+(q[i+3]-q[i+1])*t/10]);
const bruecke=(x,y)=>{let d=99;for(const[a,b]of BP){const e=Math.hypot(a-x,b-y);if(e<d)d=e}return Math.max(0,Math.min(1,(d-15)/30))};
for(const[br,art,bru,,q]of W){if(bru)continue;/* schmale Wege nur glätten, wo sie eine echte Kante haben (Steilhang) */const schmal=br<3.5||art===1||art===3;const S=[];
 for(let i=0;i+3<q.length;i+=2){const ax=q[i]/10,ay=q[i+1]/10,dx=q[i+2]/10-ax,dy=q[i+3]/10-ay,L=Math.hypot(dx,dy);if(!L)continue;const m=Math.ceil(L/4);for(let s=S.length?1:0;s<=m;s++){const x=ax+dx*s/m,y=ay+dy*s/m;S.push([x,y,roh(x,y)])}}
 if(schmal&&!S.some((p,i)=>i&&Math.abs(p[2]-S[i-1][2])>18))continue;
 for(let r=0;r<2;r++){const z=S.map(a=>a[2]);for(let i=0;i<S.length;i++){let s=0,g=0;const R=Math.min(5,i,S.length-1-i);for(let d=-R;d<=R;d++){const w=R+1-Math.abs(d);s+=z[i+d]*w;g+=w}S[i][2]=s/g}}
 const voll=br/2+6,aus=voll+6;
 for(const[x,y,z]of S){if(x<-aus||y<-aus||x>1000+aus||y>1000+aus||innen(x+k.ox,y+k.oy))continue;for(let j=Math.max(0,Math.ceil((y-aus)/5));j<=Math.min(N,(y+aus)/5|0);j++)for(let i=Math.max(0,Math.ceil((x-aus)/5));i<=Math.min(N,(x+aus)/5|0);i++){const d=Math.hypot(i*5-x,j*5-y),w=d<=voll?1:Math.max(0,(aus-d)/6);if(!w)continue;const p=j*(N+1)+i,g=w/(1+d*d/9);sw[p]+=g;sz[p]+=g*z;if(w>mw[p])mw[p]=w}}}
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const p=j*(N+1)+i;if(!sw[p]||o[p]<=3)continue;const rand=Math.min(i,j,N-i,N-j)/6;h[p]=Math.round(o[p]+(sz[p]/sw[p]-o[p])*mw[p]*Math.min(1,rand)*bruecke(i*5,j*5))}}
