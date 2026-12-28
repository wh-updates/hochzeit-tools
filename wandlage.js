/* Läden so auf ihre Wand schieben, dass Schaufenster und Schild nicht über die Hausecke ragen */
export function ladenLage(D){
const W=[];for(const g of D.B)for(const[t,rg]of g){if(t!=='W'||!rg[0])continue;const r=rg[0];let a,b,m=0;for(let i=0;i<r.length;i+=3)for(let j=i+3;j<r.length;j+=3){const e=Math.hypot(r[i]-r[j],r[i+1]-r[j+1]);if(e>m){m=e;a=i;b=j}}if(m>4)W.push([r[a]/10,r[a+1]/10,r[b]/10,r[b+1]/10])}
for(const s of D.SH||[]){if(s[8]!==undefined)continue;const[x,y,,an,,,br]=s,nx=Math.cos(an),ny=Math.sin(an),tx=-ny,ty=nx,iv=[];
for(const[ax,ay,bx,by]of W){const d1=(ax-x)*nx+(ay-y)*ny,d2=(bx-x)*nx+(by-y)*ny;if(Math.abs(d1)>.35||Math.abs(d2)>.35)continue;const u=(ax-x)*tx+(ay-y)*ty,v=(bx-x)*tx+(by-y)*ty;iv.push([Math.min(u,v),Math.max(u,v)])}
iv.sort((p,q)=>p[0]-q[0]);let lo,hi;for(const[u,v]of iv){if(lo===undefined||u>hi+.3){if(lo!==undefined&&hi>=-.5)break;lo=u;hi=v}else hi=Math.max(hi,v)}
if(lo===undefined||lo>.5||hi<-.5)continue;const l=hi-lo;let b=br,m;if(l<b){b=Math.max(2.4,l);m=(lo+hi)/2}else m=Math.max(lo+b/2,Math.min(hi-b/2,0));
s[0]=x+tx*m;s[1]=y+ty*m;s[6]=b}}
