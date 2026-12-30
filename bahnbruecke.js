/* Eisenbahnbrücken über Straßen (D.OB.ub = [[x1,y1,x2,y2],…]): Gleis bleibt oben, die Straße führt darunter durch */
const RAMPE=.018,WEIT=60;
export function bahnbruecken(X){const{T,H0,D}=X,L=(D.OB?.ub||[]).map(([x1,y1,x2,y2])=>{const l=Math.hypot(x2-x1,y2-y1),c=(x2-x1)/l,s=(y2-y1)/l,x=(x1+x2)/2,y=(y1+y2)/2,h=l/2+.1;
const z=Math.max(H0(x+c*(h+6),y+s*(h+6)),H0(x-c*(h+6),y-s*(h+6)))+.55;return{x,y,c,s,h,z,a:Math.atan2(s,c)}});
X.UB=(px,py)=>{let m=-1e9;for(const q of L){const dx=px-q.x,dy=py-q.y,u=Math.abs(dx*q.c+dy*q.s),v=Math.abs(dy*q.c-dx*q.s),d=Math.max(0,u-q.h);if(v<2.6&&d<WEIT)m=Math.max(m,q.z-RAMPE*d)}return m};
X.ubNah=(px,py)=>L.some(q=>Math.hypot(px-q.x,py-q.y)<14);
return{liste:L,bauen(netz,lack,sc){if(!L.length)return;const b=netz(T);for(const q of L){const P=(u,v)=>[q.x+q.c*u-q.s*v,q.y+q.s*u+q.c*v],kiste=(u,v,y,lu,ho,br,f)=>{const[a,c]=P(u,v);b.box(a,y,-c,lu,ho,br,f,q.a)};
kiste(0,0,q.z-.2,q.h*2+.5,.3,3.4,0x6f6a62);for(const v of[-1.65,1.65]){kiste(0,v,q.z-.12,q.h*2+.5,.46,.18,0x3f4a44);kiste(0,v*1.02,q.z+1.05,q.h*2+.5,.06,.06,0x4b5054);for(let u=-q.h;u<=q.h+.01;u+=q.h/3)kiste(u,v*1.02,q.z+.55,.06,1,.06,0x4b5054)}
for(const e of[-1,1]){const[a,c]=P(e*(q.h+.45),0),fuss=H0(q.x,q.y)-.3;kiste(e*(q.h+.45),0,(fuss+q.z-.35)/2,.9,q.z-.35-fuss,4.6,0x9a6a52);kiste(e*(q.h+.45),0,q.z-.32,1.1,.14,4.8,0xc9c4ba);
/* Damm unter der Anrampung */for(let d=.9;d<WEIT;d+=2){const u=e*(q.h+d+1),g=H0(...P(u,0))-.2,o=q.z-RAMPE*(d+1)-.05;if(o-g>.3){kiste(u,0,(g+o)/2,2.05,o-g,3.2,0x6b6250)}}}}
const m=new T.Mesh(b.bau(),lack({roughness:.85}));m.castShadow=m.receiveShadow=true;sc.add(m)}}}
