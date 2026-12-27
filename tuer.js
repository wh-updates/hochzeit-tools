/* Türen zum Ein- und Aussteigen und Betreten: Tür auf, Figur geht durch, Tür zu */
export function baueTuerSzene(X){const{T,sc}=X,dunkel=new T.MeshBasicMaterial({color:0x101114}),
m=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...o}),holz=m(0x6d4429),rahmen=m(0xe9e4d8),griff=m(0xd8c08a,{metalness:.7,roughness:.3}),glas=m(0x8fb4c4,{transparent:true,opacity:.55,roughness:.1,metalness:.4}),metall=m(0x9aa0a6,{metalness:.6}),busblau=m(0x1c5c96),rot=m(0x8c2f26);
const quader=(g,x,y,z,sx,sy,sz,mat)=>{const q=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);q.position.set(x,y,z);g.add(q);return q};
let S=null;
/* Bausatz in Türkoordinaten: x quer, y hoch, z nach außen */
function bausatz(art,b,h,farbe){const g=new T.Group(),fl=[];quader(g,0,h/2,-.015,b,h,.02,dunkel);
 if(art!=='auto')for(const s of[-1,1])quader(g,s*(b/2+.035),h/2,.01,.07,h+.07,.07,rahmen);
 if(art!=='auto')quader(g,0,h+.035,.01,b+.14,.07,.07,rahmen);
 if(art==='glas'||art==='bus'){for(const s of[-1,1]){const f=new T.Group();f.position.set(s*b/4,0,.04);quader(f,0,h/2,0,b/2,h,.02,glas);for(const e of[-1,1])quader(f,e*(b/4-.02),h/2,0,.04,h,.035,art==='bus'?busblau:metall);for(const y of[.04,h-.04])quader(f,0,y,0,b/2,.08,.035,art==='bus'?busblau:metall);g.add(f);fl.push({f,s})}}
 else{const f=new T.Group();f.position.set(-b/2,0,.02);const mat=art==='auto'?farbe:art==='zug'?rot:holz;
  if(art==='auto'){quader(f,b/2,h*.29,.02,b,h*.58,.05,mat);quader(f,b/2,h*.78,.02,b*.9,h*.38,.02,glas);quader(f,b/2,h-.02,.02,b,.05,.05,mat);for(const e of[.03,b-.03])quader(f,e,h*.78,.02,.06,h*.44,.05,mat)}
  else{quader(f,b/2,h/2,.02,b,h,.05,mat);for(const y of[h*.28,h*.72])quader(f,b/2,y,.05,b*.66,h*.3,.012,mat)}
  quader(f,b*.86,h*(art==='auto'?.5:.46),.07,.12,.04,.04,griff);g.add(f);fl.push({f,dreh:true})}
 return{g,auf(k){for(const q of fl){if(q.dreh)q.f.rotation.y=-k*(art==='auto'?1.15:1.7);else q.f.position.x=q.s*(b/4+k*b*.42)}}}}
const kl=v=>Math.max(0,Math.min(1,v)),weich=v=>{v=kl(v);return v*v*(3-2*v)};
/* o: art, x,y,z (Schwelle), n (Richtung nach außen), b, h, eltern+lokal (bei Fahrzeugen), farbe, raus, start|ziel [x,y], fertig */
function los(o){if(S)ende(true);const k=bausatz(o.art,o.b,o.h,o.farbe);
 if(o.eltern){k.g.position.set(...o.lokal);k.g.rotation.set(0,o.seite>0?0:Math.PI,0);o.eltern.add(k.g)}else{k.g.position.set(o.x,o.z,-o.y);k.g.rotation.y=o.n+Math.PI/2;sc.add(k.g)}
 const c=Math.cos(o.n),s=Math.sin(o.n),vor=[o.x+c*.75,o.y+s*.75],innen=[o.x-c*.55,o.y-s*.55];
 S={o,k,t:0,vor,innen,pos:o.raus?innen.slice():(o.start||vor).slice(),h:o.n+(o.raus?0:Math.PI)}}
function ende(still){if(!S)return;const s=S;S=null;s.k.g.removeFromParent();s.k.g.traverse(q=>q.geometry?.dispose());if(!still)s.o.fertig?.()}
/* Zeitplan in Sekunden: hinein: hingehen .5, öffnen .45, durchgehen .8, schließen .4 */
function tick(dt){if(!S)return null;const q=S,o=q.o;q.t+=dt;const t=q.t;let auf,a,b,u,duck=0,da=true,h;
 const zu=o.ziel||q.vor;
 if(!o.raus){auf=weich((t-.45)/.45)-weich((t-1.65)/.4);
  if(t<.55){a=o.start||q.vor;b=q.vor;u=kl(t/.55)}else{a=q.vor;b=q.innen;u=kl((t-.85)/.75);if(o.art==='auto')duck=weich((t-.9)/.45);da=t<1.62}
  h=o.n+Math.PI}
 else{auf=weich(t/.45)-weich((t-1.45)/.4);
  if(t<1.2){a=q.innen;b=q.vor;u=kl((t-.4)/.75);if(o.art==='auto')duck=1-weich((t-.55)/.55);da=t>.3;h=o.n}else{a=q.vor;b=zu;u=kl((t-1.2)/.5);h=Math.hypot(b[0]-a[0],b[1]-a[1])>.2&&u<1?Math.atan2(b[1]-a[1],b[0]-a[0]):o.n}}
 q.k.auf(auf);const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,d=Math.hypot(x-q.pos[0],y-q.pos[1]),v=Math.min(1.6,d/Math.max(.004,dt));q.pos=[x,y];
 const dreh=Math.atan2(Math.sin(h-q.h),Math.cos(h-q.h));q.h+=dreh*Math.min(1,dt*12);
 const r={an:da,x,y,z:o.z-(o.tief||0),h:q.h,v,dt,blick:0,spr:duck?{h:duck,l:0,arm:0,vor:duck*.6,hoch:0}:null,tuer:o};
 if(t>=(o.raus?1.9:2.1)){ende();}return r}
/* Kamera schräg vor der Tür */
function kamera(cam,o){const c=Math.cos(o.n),s=Math.sin(o.n),w=o.weit||4.2,x=o.x+c*w-s*w*.45,y=o.y+s*w+c*w*.45;cam.position.set(x,o.z+(o.auge||1.9),-y);cam.up.set(0,1,0);cam.lookAt(o.x,o.z+.9,-o.y);cam.fov=cam.aspect<1?68:52}
return{los,tick,kamera,aktiv:()=>!!S,ab:()=>ende(true)}}
