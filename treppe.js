/* Steile Fußwege bekommen Holzstufen mit Handläufen. Lage aus der Karte, Stufenmaß geschätzt. */
export function treppen(k,wege,hoeheK,innen,Z0){const P=[],C=[],F=[[.40,.28,.17],[.30,.21,.13],[.24,.17,.11]];
 const quad=(a,b,c,d,f)=>{for(const v of[a,b,c,c,b,d,c,b,a,d,b,c]){P.push(v[0],v[2],-v[1]);C.push(...F[f])}};
 for(const[br,art,bru,,q]of wege){if(bru||!(br<2.2&&(art===1||art===3)))continue;const w=Math.max(.8,br/2);let rest=0;
  for(let i=0;i+3<q.length;i+=2){const ax=k.ox+q[i]/10,ay=k.oy+q[i+1]/10,bx=k.ox+q[i+2]/10,by=k.oy+q[i+3]/10,L=Math.hypot(bx-ax,by-ay);if(!L)continue;const dx=(bx-ax)/L,dy=(by-ay)/L,nx=-dy,ny=dx,T=.34;
   let s=rest;for(;s<L;s+=T){const x=ax+dx*s,y=ay+dy*s;if(x<k.ox||x>=k.ox+1000||y<k.oy||y>=k.oy+1000||innen(x,y))continue;
    const h0=hoeheK(k,x,y),h1=hoeheK(k,x+dx*T,y+dy*T),m=hoeheK(k,x+dx*T/2,y+dy*T/2),st=(h1-h0)/T;if(Math.abs(st)<.45||m+Z0<.3)continue;
    const o=m+.2,u=Math.min(h0,h1)-.1,p=(t,v,h)=>[x+dx*t+nx*v,y+dy*t+ny*v,h],v0=st>0?0:T;
    quad(p(0,-w,o),p(0,w,o),p(T,-w,o),p(T,w,o),0);/* Setzstufe an der talseitigen Kante */quad(p(v0,-w,u),p(v0,w,u),p(v0,-w,o),p(v0,w,o),1);
    /* Handlauf und Pfosten mit Querschnitt, sonst sieht man sie von vorn nicht */for(const e of[-w-.08,w+.08]){quad(p(0,e,h0+1.05),p(T,e,h1+1.05),p(0,e,h0+.94),p(T,e,h1+.94),2);quad(p(0,e-.055,h0+1.05),p(0,e+.055,h0+1.05),p(T,e-.055,h1+1.05),p(T,e+.055,h1+1.05),0);if((Math.round(s/T)&3)===0){quad(p(0,e,u),p(.1,e,u),p(0,e,h0+1),p(.1,e,h0+1),2);quad(p(.05,e-.05,u),p(.05,e+.05,u),p(.05,e-.05,h0+1),p(.05,e+.05,h0+1),1)}}}
   rest=s-L}}
 return P.length?{P:new Float32Array(P),C:new Float32Array(C)}:null}
