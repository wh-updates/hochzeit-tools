import {tropfen} from './regen.js';
/* acht Automodelle: gerundete Karosserien mit eigenem Gesicht (aus entwurf/a.html) */
import {netz} from './stadt.js';
const cache=new Map();let R_T=null,G=null,N=null,bau=null;
function werk(T){
const kurve=p=>x=>{if(x<=p[0][0])return p[0][1];const n=p.length;if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,m=k=>k===0||k===n-1?0:(p[k+1][1]-p[k-1][1])/(p[k+1][0]-p[k-1][0]),a=t*t,b=a*t;return(2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m(i)+(3*a-2*b)*p[i+1][1]+(b-a)*h*m(i+1)};
const lack=c=>tropfen(new T.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.3,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide})),glas=new T.MeshPhysicalMaterial({color:0x26343f,metalness:.2,roughness:.04,clearcoat:1,side:T.DoubleSide}),gummi=new T.MeshStandardMaterial({color:0x141416,roughness:.85}),chrom=new T.MeshStandardMaterial({color:0xd5d9dd,metalness:1,roughness:.18}),licht=new T.MeshStandardMaterial({color:0xfdfbe8,roughness:.1,metalness:.4,emissive:0x55503a}),rot=new T.MeshStandardMaterial({color:0xa3121a,roughness:.2,emissive:0x2a0000});
function netzF(nu,nv,f,mats,wahl,G){const P=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)P.push(...f(i/nu,j/nv));const ix=mats.map(()=>[]);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const o=i*(nv+1)+j,q=o+nv+1;ix[wahl?wahl((i+.5)/nu,(j+.5)/nv):0].push(o,q,q+1,o,q+1,o+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix.flat());let s=0;ix.forEach((l,k)=>{g.addGroup(s,l.length,k);s+=l.length});g.computeVertexNormals();const m=new T.Mesh(g,mats);m.userData.netz=1;G.add(m);return m}
const sp=(v,n)=>Math.sign(v)*Math.pow(Math.abs(v),2/n);
function auto(d){G=new T.Group();const L=lack(d.farbe),L2=lack(d.dach??d.farbe),o=kurve(d.oben),u=kurve(d.unten??[[-2.2,.38],[-1.7,.24],[1.7,.24],[2.2,.36]]),x0=d.oben[0][0],x1=d.oben.at(-1)[0],r=d.r??.34,rx=d.rx??[-1.35,1.35];
const breit=x=>{const t=(x-(x0+x1)/2)/((x1-x0)/2),vo=t>0,e=vo?(d.vr??d.rund??5):(d.rund??5),spitz=vo?(e<4?.56:.74):(e<4?.66:.8);return d.w*.985*(spitz+(1-spitz)*Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(t)),e*.7)),1/2.2))+(t>0?(d.stumpf??0)*Math.pow(t,8):0)};
const haut=(x,a)=>{const lo=u(x),hi=o(x),m=(lo+hi)/2,h=(hi-lo)/2,n=d.n??3.4;const t=(x-(x0+x1)/2)/((x1-x0)/2),ev=t>0?(d.ve??9):9,eng=Math.max(t>0?(d.blunt??0):0,Math.pow(Math.max(0,1-Math.pow(Math.abs(t),ev)),.22));let y=m+h*sp(Math.sin(a),n)*eng,z=breit(x)*sp(Math.cos(a),n);for(const c of rx){const q=Math.abs(x-c),R=r+.045;if(q<R){const bog=r+Math.sqrt(R*R-q*q);if(y<bog&&Math.abs(z)>d.w*.45)y=bog}}return[x,y,z]};
netzF(N.bu,N.bv,(s,t)=>haut(x0+(x1-x0)*(.5-.5*Math.cos(s*Math.PI)),t*Math.PI*2),[L],null,G);
for(const[x,vz]of[[x1,1],[x0,-1]]){const m=N.bv,P=[x+vz*.012,(u(x)+o(x))/2,0],ix=[];for(let j=0;j<m;j++)P.push(...haut(x,j/m*Math.PI*2));for(let j=0;j<m;j++){const k=(j+1)%m;ix.push(0,...(vz>0?[1+k,1+j]:[1+j,1+k]))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const me=new T.Mesh(g,[L]);me.userData.netz=1;G.add(me)}
/* Radläufe */
for(const c of rx)for(const s of[-1,1]){const tor=new T.Mesh(new T.TorusGeometry(r+.05,d.lauf??.024,...(N.ts||[10,40]),Math.PI),gummi);tor.position.set(c,r,s*(breit(c)-.02));G.add(tor);const tief=new T.Mesh(new T.CylinderGeometry(r+.045,r+.045,.3,N.zs||32,1,true,Math.PI/2,Math.PI),gummi);tief.userData.innen=1;tief.rotation.x=Math.PI/2;tief.position.set(c,r,s*(d.w-.32));G.add(tief);
}
/* Kabine */
if(d.kab){const[a,b,c,e]=d.kab,hoch=d.h,gx=x=>x<b?o(a)+(hoch-o(a))*Math.max(0,Math.sin((x-a)/(b-a)*Math.PI/2))**(d.hk??.8):x>c?o(e)+(hoch-o(e))*Math.max(0,Math.cos((x-c)/(e-c)*Math.PI/2))**(d.vk??1):hoch+.035*Math.sin((x-b)/(c-b)*Math.PI);
const f=(s,t)=>{const x=a+(e-a)*s,fuss=o(x)-.07,top=Math.max(fuss+.001,gx(x)),th=t*Math.PI,cv=Math.cos(th),sv=Math.sin(th),n=d.kn??4.5,y=fuss+(top-fuss)*Math.pow(sv,2/n),hoe=(y-fuss)/(hoch-fuss),z=sp(cv,n)*(breit(x)*(d.kw??.93))*(1-(d.tumb??.2)*hoe);return[x,y,z]};
/* Scheiben: die Gitterlinien liegen genau auf den Fensterkanten, dadurch keine Treppen mehr */
{const n=d.kn??4.5,kw=d.kw??.93,tu=d.tumb??.2,cs=d.cs??.3,R=.028,pfo=d.saeulen??[0];
const xs=[a+cs,a+cs+R,e-.16,e-.16-R,c+.05,c+.05+R,e-.07,e-.07-R,a+.09,a+.09+R,b-.06,b-.06-R];for(const q of pfo)xs.push(q-.06,q-.035,q+.035,q+.06);
const nx=Math.round(N.ku*.7);for(let i=0;i<=nx;i++)xs.push(a+(e-a)*i/nx);const X_=[...new Set(xs.filter(x=>x>=a&&x<=e))].sort((p,q)=>p-q);
const teile=[Math.ceil(N.kv/16),1,Math.ceil(N.kv/8),1,Math.ceil(N.kv/16),Math.ceil(N.kv/8)];
const reihen=x=>{const fuss=o(x)-.07,top=Math.max(fuss+.001,gx(x)),th=y=>Math.asin(Math.pow(Math.min(1,Math.max(0,(y-fuss)/(top-fuss))),n/2));
const y1=o(x)+.035,y2=Math.max(y1,Math.min(top-.09,hoch-.11)),k=[0,th(y1),th(y1+R),th(y2-R),th(y2)];
const zz=t=>{const y=fuss+(top-fuss)*Math.pow(Math.sin(t),2/n);return sp(Math.cos(t),n)*breit(x)*kw*(1-tu*(y-fuss)/(hoch-fuss))},lim=breit(x)*kw*(1-tu)*.9;let lo=0,hi=Math.PI/2;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(zz(m)>lim)lo=m;else hi=m}k.push(Math.max(hi,th(o(x)+.06)),Math.PI/2);
for(let i=1;i<k.length;i++)k[i]=Math.max(k[i],k[i-1]);const t=[0],band=[];for(let i=0;i<6;i++)for(let j=1;j<=teile[i];j++){t.push(k[i]+(k[i+1]-k[i])*j/teile[i]);band.push(i)}
const all=t.concat(t.slice(0,-1).reverse().map(v=>Math.PI-v));return{p:all.map(v=>{const cv=Math.cos(v),sv=Math.abs(Math.sin(v)),y=fuss+(top-fuss)*Math.pow(sv,2/n),z=sp(cv,n)*breit(x)*kw*(1-tu*(y-fuss)/(hoch-fuss));return[x,y,z]}),band:band.concat(band.slice().reverse())}};
const sp_=X_.map(reihen),m=sp_[0].p.length,P=[],ix=[[],[],[]];for(const r of sp_)for(const q of r.p)P.push(...q);
for(let i=0;i<X_.length-1;i++){const x=(X_[i]+X_[i+1])/2,frei=gx(x)-o(x);for(let j=0;j<m-1;j++){const bd=sp_[i].band[j];let k=0;if(frei>=.12){if(bd>=1&&bd<=3){if(x<(d.blech??-99)){}else if(x>a+cs&&x<e-.16&&!pfo.some(q=>Math.abs(x-q)<.06)){const rand=bd!==2||x<a+cs+R||x>e-.16-R||pfo.some(q=>Math.abs(x-q)<.06+R*.01);k=rand?2:1}else if(x>(d.blech??-99)&&x>a+cs&&x<e-.16&&!pfo.some(q=>Math.abs(x-q)<.035))k=2}
else if(bd===5){const v=x>c+.05&&x<e-.07,h=x<b-.06&&x>a+.09&&!d.zu&&d.blech===undefined;if(v||h){const rand=v?(x<c+.05+R||x>e-.07-R):(x<a+.09+R||x>b-.06-R);k=rand?2:1}}}
const u=i*m+j,w=u+m;ix[k].push(u,w,w+1,u,w+1,u+1)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix.flat());let s0=0;ix.forEach((l,k)=>{g.addGroup(s0,l.length,k);s0+=l.length});g.computeVertexNormals();const me=new T.Mesh(g,[L2,glas,gummi]);me.userData.netz=1;G.add(me)}}
/* Sitze fürs Cabrio */
if(d.offen){const i=new T.Mesh(new T.BoxGeometry(1.25,.02,d.w*1.45),gummi);i.position.set(-.35,o(-.35)+.012,0);G.add(i);for(const s of[-.36,.36]){const l=new T.Mesh(new T.CapsuleGeometry(.14,.24,6,14),new T.MeshStandardMaterial({color:0x9a6236,roughness:.6}));l.scale.set(.6,1,1.3);l.position.set(-.55,o(-.55)+.2,s);l.rotation.z=.2;G.add(l)}const sch=new T.Mesh(new T.CylinderGeometry(d.w*1.02,d.w*1.12,.4,32,1,true,Math.PI*.3,Math.PI*.4),glas);sch.material=glas;sch.position.set(.42-d.w*.93,o(.45)+.2,0);G.add(sch)}
const kugel=(x,y,z,sx,sy,sz,m)=>{const k=new T.Mesh(new T.SphereGeometry(1,...(N.ks||[24,16])),m);k.scale.set(sx,sy,sz);k.position.set(x,y,z);G.add(k);return k};
/* Front, Heck, Spiegel, Griffe */
const xh=x0+.12,n_=d.n??3.4;
const drin=(x,y,z)=>{const lo=u(x),hi=o(x),m=(lo+hi)/2,h=(hi-lo)/2,t=(x-(x0+x1)/2)/((x1-x0)/2),ev=d.ve??9,eng=Math.max(d.blunt??0,Math.pow(Math.max(0,1-Math.pow(Math.abs(t),ev)),.22)),w=breit(x);return w>0&&Math.pow(Math.abs(y-m)/(h*eng||1e-3),n_)+Math.pow(Math.abs(z)/w,n_)<=1};
const vorn=(y,z)=>{for(let x=x1+.001;x>x1-.9;x-=.004)if(drin(x,y,z))return x;return x1-.9};
/* Flächen, die sich an die Nase schmiegen: f(u,v) liefert [z,y] */
const auf=(f,m,off=.012,nu=N.pu,nv=N.pv)=>netzF(nu,nv,(a,b)=>{const[z,y]=f(a,b);return[vorn(y,z)+off,y,z]},[m],null,G);
const oval=(cz,cy,rz,ry,m,off,k=2,dreh=0)=>auf((a,b)=>{const w=a*6.2832,c=sp(Math.cos(w),k)*rz*b,s_=sp(Math.sin(w),k)*ry*b;return[cz+c*Math.cos(dreh)-s_*Math.sin(dreh),cy+c*Math.sin(dreh)+s_*Math.cos(dreh)]},m,off);
const band=(z0,z1,y,dick,m,off,bogen=0)=>auf((a,b)=>{const z=z0+(z1-z0)*a,q=(2*a-1);return[z,y(z)+(b-.5)*dick+bogen*q*q]},m,off);
const matt=c=>new T.MeshStandardMaterial({color:c,roughness:.5,metalness:.3,side:T.DoubleSide}),schwarz=matt(0x0c0d0f),silber=matt(0xaeb3b8),orange=matt(0xff9a1a),led=new T.MeshStandardMaterial({color:0xffffff,emissive:0xbfd4ff,side:T.DoubleSide});
[chrom,licht,gummi,schwarz].forEach(m=>m.side=T.DoubleSide);const Y=v=>()=>v,W2=d.w;
L.userData.kar=1;L2.userData.dach=1;led.userData.led=1;orange.userData.orange=1;
const front={
glatt(){for(const s of[-1,1]){oval(s*.54,.66,.17,.06,schwarz,.016,3);oval(s*.54,.66,.145,.042,licht,.03,3);oval(s*.64,.5,.045,.028,orange,.02)}band(-.3,.3,Y(.62),.075,schwarz,.016);band(-.28,.28,Y(.62),.012,silber,.028);band(-.42,.42,Y(.4),.07,schwarz,.016)},
kugel(){for(const s of[-1,1]){const z=s*.43,y=.68;oval(z,y,.175,.175,schwarz,.022);oval(z,y,.15,.15,chrom,.03);oval(z,y,.115,.115,licht,.045);oval(z,y,.04,.04,chrom,.055);oval(s*.55,.47,.05,.05,orange,.02)}band(-.4,.4,Y(.45),.035,chrom,.025,.09);band(-.5,.5,Y(.33),.09,chrom,.045,.03);oval(0,.64,.06,.06,chrom,.02)},
kompakt(){for(const s of[-1,1]){oval(s*.54,.68,.24,.065,schwarz,.014,2.6,s*.38);oval(s*.55,.685,.17,.036,led,.024,2.4,s*.38);oval(s*.56,.39,.1,.05,schwarz,.014,4);oval(s*.56,.39,.06,.022,led,.022,4)}auf((a,b)=>{const hb=.25+.2*b;return[(2*a-1)*hb,.33+.2*b]},schwarz,.014);for(let i=1;i<4;i++)band(-.3-i*.03,.3+i*.03,Y(.33+i*.05),.012,silber,.022);oval(0,.66,.05,.05,chrom,.02)},
limo(){oval(0,.57,.33,.11,chrom,.016,5);oval(0,.57,.3,.085,schwarz,.026,5);for(let i=-6;i<=6;i++)auf((a,b)=>[i*.045+(a-.5)*.012,.5+b*.14],chrom,.036,2,10);for(const s of[-1,1]){oval(s*.59,.63,.16,.062,chrom,.016,5);for(const q of[-1,1])oval(s*.59+q*.065,.63,.05,.045,licht,.028)}band(-.75,.75,Y(.34),.03,chrom,.025)},
kombi(){band(-.78,.78,Y(.69),.085,schwarz,.012);band(-.76,.76,Y(.715),.016,led,.024);for(const s of[-1,1]){oval(s*.56,.675,.14,.022,led,.026,5);auf((a,b)=>[s*(.5+a*.2+b*.05),.3+b*.2],schwarz,.016);auf((a,b)=>[s*(.55+a*.1+b*.05),.34+b*.12],silber,.022,6,6)}oval(0,.41,.33,.075,schwarz,.016,6);band(-.3,.3,Y(.41),.014,silber,.024)},
suv(){oval(0,.82,.36,.15,silber,.016,8);oval(0,.82,.335,.122,schwarz,.026,8);for(let i=-3;i<=3;i++)oval(i*.085,.82,.02,.108,silber,.036,6);for(const s of[-1,1]){oval(s*.66,.87,.15,.12,schwarz,.016,7);oval(s*.66,.91,.11,.035,led,.028,6);oval(s*.66,.83,.075,.05,licht,.028,4);oval(s*.66,.6,.08,.08,schwarz,.02);oval(s*.66,.6,.045,.045,licht,.03)}auf((a,b)=>[(2*a-1)*(.34+.2*b),.42+b*.17],silber,.03);band(-.82,.82,Y(.6),.04,gummi,.025)},
bus(){auf((a,b)=>{const z=(2*a-1)*.78;return[z,.5+b*(.06+.62*Math.pow(1-Math.abs(2*a-1),1.3))]},L2,.014,60,10);for(const s of[-1,1]){oval(s*.56,.8,.175,.175,schwarz,.022);oval(s*.56,.8,.15,.15,chrom,.03);oval(s*.56,.8,.112,.112,licht,.046);oval(s*.56,.57,.06,.04,orange,.03,4)}oval(0,.92,.12,.12,chrom,.032);oval(0,.92,.09,.09,L,.044);band(-.78,.78,Y(.43),.1,chrom,.05)},
roadster(){oval(0,.37,.3,.09,chrom,.016,2.2);oval(0,.37,.27,.07,schwarz,.028,2.2);for(let i=-4;i<=4;i++)oval(i*.055,.37,.007,.065,silber,.038);for(const s of[-1,1]){const z=s*.62,y=o(1.78)+.01,k=new T.Mesh(new T.SphereGeometry(.13,28,16),L);k.scale.set(1.9,.8,1);k.position.set(1.72,y,z);G.add(k);const g_=new T.Mesh(new T.SphereGeometry(.09,24,14),licht);g_.scale.set(.6,1,1);g_.position.set(1.95,y+.01,z);G.add(g_);const ri=new T.Mesh(new T.TorusGeometry(.092,.012,8,30),chrom);ri.rotation.y=Math.PI/2;ri.position.set(1.962,y+.01,z);G.add(ri);oval(s*.45,.4,.06,.022,orange,.02,3)}band(-.12,.12,Y(.5),.02,chrom,.02)},
pickup(){oval(0,.8,.5,.17,chrom,.02,10);oval(0,.8,.46,.135,schwarz,.03,10);for(let i=0;i<3;i++)band(-.44,.44,Y(.73+i*.068),.022,chrom,.042);for(const s of[-1,1])for(const[y,m]of[[.93,licht],[.8,licht],[.68,orange]]){oval(s*.7,y,.085,.055,schwarz,.026,8);oval(s*.7,y,.062,.036,m,.038,8)}band(-.86,.86,Y(.53),.13,chrom,.05);const R_=(a,b)=>{const k=new T.Mesh(new T.CylinderGeometry(.035,.035,a.distanceTo(b),12),gummi);k.position.copy(a).add(b).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());G.add(k)},V=(x,y,z)=>new T.Vector3(x,y,z),X=vorn(.6,0)+.17;for(const z of[-.36,.36])R_(V(X,.45,z),V(X,.98,z));R_(V(X,.98,-.36),V(X,.98,.36));R_(V(X,.7,-.36),V(X,.7,.36))}};
front[d.gesicht]();
for(const s of[-1,1]){kugel(xh-.035,o(xh)-.14,s*d.w*.66,.07,d.rl?.1:.07,d.rl?.05:.15,rot);if(d.kab){const mx=d.kab[3]-.2;kugel(mx,o(mx)+.08,s*(d.w+.07),.08,.065,.11,L);kugel(mx-.04,o(mx)+.02,s*(d.w-.01),.03,.02,.07,gummi)}for(const gx_ of d.griffe??[-.1])kugel(gx_,o(gx_)-.1,s*(breit(gx_)*.992),.085,.017,.015,chrom)}
kugel(x0+.1,(u(x0+.1)+o(x0+.1))/2-(o(x0+.1)-u(x0+.1))*.22,0,.11,.075,d.w*.66,d.chrom?chrom:gummi);
if(d.pritsche){const m=new T.Mesh(new T.BoxGeometry(1.5,.04,d.w*1.62),gummi);m.position.set(-1.35,o(-1.35)+.005,0);G.add(m);for(const s of[-1,1]){const b=new T.Mesh(new T.CapsuleGeometry(.045,1.45,4,10),L);b.rotation.z=Math.PI/2;b.position.set(-1.35,o(-1.35)+.06,s*d.w*.84);G.add(b)}}

return{G,o,u,vorn,haut,xa:x0,xe:x1}}
const E=[
{titel:'1  Knutschkugel',gesicht:'kugel',ve:4,vr:2.4,farbe:0x8fd0c6,dach:0xf4f0e2,w:.76,rx:[-1.0,1.05],r:.3,oben:[[-1.65,.72],[-1.3,.9],[0,.88],[.75,.85],[1.3,.76],[1.65,.6]],kab:[-1.45,-.75,.15,.82],h:1.5,rund:3.4,n:2.8,kn:2.8,rl:1,chrom:1,felge:2,saeulen:[-.45],tumb:.26,hk:.6,vk:.8,griffe:[-.15]},
{titel:'2  Kompakt-Schrägheck',gesicht:'kompakt',ve:8,vr:4,farbe:0xc22b25,w:.89,oben:[[-2.05,.9],[-1.5,.99],[0,.96],[1.1,.9],[1.7,.79],[2.08,.66]],kab:[-1.95,-1.35,.18,1.12],h:1.47,saeulen:[-.28,-1.2],griffe:[-.05,-.95],hk:.7},
{titel:'3  Limousine',gesicht:'limo',ve:22,vr:7,blunt:.55,farbe:0x1f3a5f,w:.9,rx:[-1.5,1.5],oben:[[-2.4,.82],[-2.05,.97],[-1.35,.98],[0,.95],[1.1,.9],[1.9,.8],[2.35,.66]],unten:[[-2.4,.4],[-1.9,.24],[1.9,.24],[2.35,.36]],kab:[-1.55,-.7,.25,1.2],h:1.43,saeulen:[-.22],griffe:[-.02,-.85],sp:10,chrom:1,hk:.9},
{titel:'4  Kombi',gesicht:'kombi',ve:14,vr:5,farbe:0x56636b,w:.9,rx:[-1.45,1.45],oben:[[-2.35,.9],[-1.9,.98],[0,.96],[1.1,.91],[1.85,.8],[2.3,.66]],kab:[-2.28,-1.95,.2,1.18],h:1.48,saeulen:[-.25,-1.15],griffe:[-.02,-.92],reling:1,hk:.55,sp:7},
{titel:'5  SUV',gesicht:'suv',ve:40,vr:11,blunt:.7,farbe:0x3f5a3a,dach:0x16181a,w:.95,r:.4,rx:[-1.4,1.4],lauf:.06,unten:[[-2.2,.55],[-1.7,.38],[1.7,.38],[2.2,.52]],oben:[[-2.22,1.0],[-1.8,1.14],[0,1.12],[1.15,1.07],[1.8,.98],[2.2,.82]],kab:[-2.15,-1.75,.15,1.1],h:1.76,kn:5,n:4,rund:6,saeulen:[-.3,-1.15],griffe:[-.05,-.95],reling:1,tumb:.17,gh:.16,gy:.74,gw:.48,hk:.55},
{titel:'6  Kleinbus (Retro)',gesicht:'bus',ve:12,vr:4.5,farbe:0xe07b24,dach:0xf5efdd,w:.9,rx:[-1.3,1.5],oben:[[-2.15,1.02],[-1.8,1.1],[1.6,1.1],[2.0,1.0],[2.15,.82]],unten:[[-2.15,.46],[-1.7,.3],[1.7,.3],[2.15,.46]],kab:[-2.12,-1.95,1.6,2.08],h:2.0,kw:.97,tumb:.1,rund:6,n:5,kn:4,saeulen:[-.95,.1,1.05],cs:.25,rl:1,chrom:1,felge:2,hk:.5,vk:.6,griffe:[.55],gw:.1,lx:.1,ly:.86},
{titel:'7  Roadster',gesicht:'roadster',ve:5,vr:2.6,farbe:0xf0c019,w:.9,rx:[-1.25,1.4],offen:1,oben:[[-2.05,.72],[-1.5,.93],[-.9,.86],[0,.82],[.6,.87],[1.45,.78],[2.15,.56]],unten:[[-2.05,.34],[-1.6,.21],[1.7,.21],[2.15,.3]],n:2.7,rund:3.6,sp:10,lx:.3,ly:.6,gy:.38,griffe:[-.4]},
{titel:'8  Pick-up',gesicht:'pickup',ve:40,vr:12,blunt:.75,farbe:0x6a2f86,w:.94,r:.4,rx:[-1.55,1.45],lauf:.055,pritsche:1,unten:[[-2.45,.55],[-2,.38],[1.9,.38],[2.3,.5]],oben:[[-2.45,1.02],[-2.2,1.1],[0,1.08],[1.2,1.06],[1.9,.98],[2.3,.82]],kab:[-.62,-.42,.45,1.25],h:1.82,n:4.5,rund:7,kn:5,saeulen:[-.45],cs:.1,griffe:[-.25],gh:.17,gy:.74,gw:.5,tumb:.16,hk:.5}];

/* sachlichere Karosserien: stumpfe Front und Heck, flache Flanken, größere Räder */
for(const k of[1,2,3,4,7]){const d=E[k];Object.assign(d,{ve:40,vr:9,rund:8,n:4.8,r:Math.min(d.r??.33,.36),lauf:d.lauf??.024,blunt:.9});const l=d.oben.length-1;d.oben[l]=[d.oben[l][0],d.oben[l][1]+.13];d.oben[l-1]=[d.oben[l-1][0],d.oben[l-1][1]+.05];d.oben[0]=[d.oben[0][0],d.oben[0][1]+.08]}
Object.assign(E[0],{vr:3.6,rund:4.4,n:3.4,r:.33});Object.assign(E[5],{vr:8,blunt:.8,ve:40,r:.36});Object.assign(E[6],{rund:5,vr:3.6,n:3.4,r:.36});
return{auto,E,mats:{lack,glas,gummi,chrom,licht,rot}}}
/* Reihenfolge: Knutschkugel, Kompakt, Limousine, Kombi, SUV, Kleinbus, Roadster, Pick-up */
export const AUTOS=8,MISCH=[1,3,2,1,4,3,5,1,2,4,0,6,1,7,6,2];
const STUFE={'-1':{bu:30,bv:20,ku:28,kv:22,pu:8,pv:2},0:{bu:52,bv:28,ku:48,kv:30,pu:12,pv:3},1:{bu:72,bv:40,ku:90,kv:48,pu:18,pv:4},2:{bu:150,bv:72,ku:150,kv:90,pu:34,pv:10},
e1:{bu:48,bv:26,ku:40,kv:24,pu:10,pv:2,ks:[10,7],ts:[6,20],zs:14},e0:{bu:28,bv:18,ku:18,kv:16,pu:5,pv:1,ks:[7,5],ts:[4,12],zs:10},'e-1':{bu:18,bv:12,ku:8,kv:16,pu:3,pv:1,ks:[5,3],ts:[3,8],zs:6}};
export function autoG(T,k,fein=1){const key=(k.neu||k)+'/'+fein;if(cache.has(key))return cache.get(key);if(!bau)bau=werk(T);N=STUFE[fein];const d=k.neu?k:bau.E[k],M=bau.mats,F=bau.auto(d),g=F.G;g.updateMatrixWorld(true);
const kar=netz(T),rest=netz(T),st=netz(T),br=netz(T),bl=[netz(T),netz(T)],gl=netz(T),P=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),mitte=new T.Vector3(0,.8,0);
g.traverse(m=>{if(!m.isMesh)return;const geo=m.geometry.index?m.geometry:m.geometry,mats=[].concat(m.material),ix=geo.index?geo.index.array:[...Array(geo.attributes.position.count).keys()],pos=geo.attributes.position;
/* Wicklung nach außen drehen */
let dreh=!!m.userData.innen;if(m.userData.netz){let sum=0;for(let i=0;i<ix.length;i+=3){A.fromBufferAttribute(pos,ix[i]).applyMatrix4(m.matrixWorld);B.fromBufferAttribute(pos,ix[i+1]).applyMatrix4(m.matrixWorld);C.fromBufferAttribute(pos,ix[i+2]).applyMatrix4(m.matrixWorld);P.copy(A).add(B).add(C).divideScalar(3).sub(mitte);n.copy(B).sub(A).cross(C.sub(A));sum+=n.dot(P)}dreh=sum<0}
const gruppen=geo.groups.length&&Array.isArray(m.material)?geo.groups:[{start:0,count:ix.length,materialIndex:0}];
for(const gr of gruppen){if(!gr.count)continue;const mat=mats[gr.materialIndex],teil=Array.from(ix.slice(gr.start,gr.start+gr.count));if(dreh)for(let i=0;i<teil.length;i+=3){const t=teil[i+1];teil[i+1]=teil[i+2];teil[i+2]=t}
const h=new T.BufferGeometry();h.setAttribute('position',pos);let no=geo.attributes.normal;if(m.userData.netz&&dreh){no=no.clone();for(let i=0;i<no.array.length;i++)no.array[i]=-no.array[i]}h.setAttribute('normal',no);h.setIndex(teil);
let z=0;for(const i of teil)z+=pos.getZ(i);z=z/teil.length+m.matrixWorld.elements[14];
const nur=d.dach===undefined,farbe=mat.color.getHex();
if(mat.userData.kar||(mat.userData.dach&&nur))kar.geo(h,m.matrixWorld,0xffffff);else if(mat===M.licht||mat.userData.led)st.geo(h,m.matrixWorld,0xe9eef0);else if(mat===M.glas&&d.neu)gl.geo(h,m.matrixWorld,farbe);else if(mat===M.rot)br.geo(h,m.matrixWorld,0x8c1414);else if(mat.userData.orange)bl[z<0?0:1].geo(h,m.matrixWorld,0x9a5a14);else rest.geo(h,m.matrixWorld,farbe)}});
/* hintere Blinker und Kennzeichen */
const hx=F.xa+.1,hy=F.o(hx)-.26;for(const[i,s]of[[0,-1],[1,1]]){const e=new T.BoxGeometry(.05,.05,.11),mm=new T.Matrix4().makeTranslation(hx-.05,hy,s*d.w*.66);bl[i].geo(e,mm,0x9a5a14)}
const vy=Math.min(.43,F.o(F.xe-.1)-.12),vx=F.vorn(vy,0),kz=(x,y,dx)=>{rest.geo(new T.BoxGeometry(.03,.12,.52),new T.Matrix4().makeTranslation(x,y,0),0xf4f4f0);rest.geo(new T.BoxGeometry(.032,.11,.05),new T.Matrix4().makeTranslation(x,y,-dx*.235),0x2146a8)};
kz(vx+.02,vy,-1);kz(F.xa+.02,hy-.14,1);
const haut=F.haut,quer=x=>{const q=[];for(let i=0;i<9;i++)q.push(haut(x,i/8*1.5708));q[6]=haut(x,.72);q[7]=haut(x,1.12);return q};
const r=d.r??.34,rx=d.rx??[-1.35,1.35],out={kar:kar.bau(),rest:rest.bau(),st:st.bau(),br:br.bau(),bl:bl.map(q=>q.bau()),quer,haut,rad:{x:[rx[1],rx[0]],y:r,z:d.w-.13,s:r/.315},gl:d.neu?gl.bau():null,laenge:F.xe-F.xa,kz:{v:[vx+.04,vy],h:[F.xa-.001,hy-.14]},o:F.o,farbe:d.farbe};
cache.set(key,out);return out}
export function mitRaedern(T,n,rG,rad){const e=new T.Vector3(),q=new T.Quaternion();for(const x of rad.x)for(const s of[1,-1]){q.setFromAxisAngle(e.set(0,1,0),s>0?0:Math.PI);n.geo(rG,new T.Matrix4().compose(new T.Vector3(x,rad.y,s*rad.z),q,new T.Vector3(rad.s,rad.s,rad.s)),0xffffff)}return n}

/* ---------- 34 zivile Modelle von grab3d.com (CC0 1.0), umgewandelt nach autos.json ---------- */
/* "Executive Sedan", "Hot Hatchback", "Retro City Car", "Electric Fastback" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0; verändert: vereinfacht, Räder und Innenraum ersetzt */
let MD=null;const mc=new Map();
export function setzeModelle(d){MD=d}
const b64=(s,K)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new K(u.buffer)};
export const modellNr=n=>MD.findIndex(m=>m.name===n);
/* parken duerfen nur Wagen, die in eine Parkluecke passen */
const PARK_NEIN=/race-car|dune-buggy|lowrider|rally-car|muscle-car/;
export function parkbar(){return MD.map((m,i)=>i).filter(i=>MD[i].laenge<5.05&&!PARK_NEIN.test(MD[i].name))}
/* im Verkehr nur Alltagswagen */
export const alltag=()=>MD.map((m,i)=>i).filter(i=>!PARK_NEIN.test(MD[i].name));
/* gemischte Reihenfolge, je Startwert anders */
export function mische(l,s){const a=l.slice();let z=(s>>>0)||1;for(let i=a.length-1;i>0;i--){z=(Math.imul(z,1664525)+1013904223)>>>0;const j=(z>>>8)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const anzahl=()=>MD.length;
/* zusammenhängende Scheiben: Ebene, Umriss (konvex) und Grenzen */
function scheiben(P){const n=P.length/9,par=[...Array(n).keys()],f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a},wo=new Map();
for(let t=0;t<n;t++)for(let e=0;e<3;e++){const k=t*9+e*3,key=Math.round(P[k]*100)+','+Math.round(P[k+1]*100)+','+Math.round(P[k+2]*100),v=wo.get(key);if(v===undefined)wo.set(key,t);else par[f(t)]=f(v)}
const G=new Map();for(let t=0;t<n;t++){const r=f(t);(G.get(r)||G.set(r,[]).get(r)).push(t)}
const out=[];for(const L of G.values()){let N=[0,0,0],M=[0,0,0],m=0;for(const t of L){const k=t*9,u=[P[k+3]-P[k],P[k+4]-P[k+1],P[k+5]-P[k+2]],v=[P[k+6]-P[k],P[k+7]-P[k+1],P[k+8]-P[k+2]];N[0]+=u[1]*v[2]-u[2]*v[1];N[1]+=u[2]*v[0]-u[0]*v[2];N[2]+=u[0]*v[1]-u[1]*v[0];for(let e=0;e<9;e++)M[e%3]+=P[k+e];m+=3}
const l=Math.hypot(...N);if(l<.04)continue;N=N.map(x=>x/l);M=M.map(x=>x/m);let U=Math.abs(N[1])<.9?[N[2],0,-N[0]]:[1,0,0];const lu=Math.hypot(...U);U=U.map(x=>x/lu);const V=[N[1]*U[2]-N[2]*U[1],N[2]*U[0]-N[0]*U[2],N[0]*U[1]-N[1]*U[0]],Q=[];
for(const t of L)for(let e=0;e<3;e++){const k=t*9+e*3,d=[P[k]-M[0],P[k+1]-M[1],P[k+2]-M[2]];Q.push([d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2]])}
Q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const kreuz=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),halb=A=>{const h=[];for(const q of A){while(h.length>1&&kreuz(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h},H=halb(Q).concat(halb(Q.slice().reverse()));if(H.length<3)continue;
const E=H.map((a,i)=>{const b=H[(i+1)%H.length],x=-(b[1]-a[1]),y=b[0]-a[0],w=Math.hypot(x,y)||1,nx=[0,1,2].map(j=>(x*U[j]+y*V[j])/w);return[...nx,nx[0]*M[0]+nx[1]*M[1]+nx[2]*M[2]+(x*a[0]+y*a[1])/w+.008]});out.push({N,M,E})}
return out}
/* die Teile der Karosserie entfernen, die dicht hinter einer Scheibe liegen */
function loch(K,L){let{p,n,c}=K;for(const S_ of L){const o={p:[],n:[],c:[]},{N,M,E}=S_;for(let k=0;k<p.length;k+=9){let poly=[0,3,6].map(e=>[p[k+e],p[k+e+1],p[k+e+2],n[k+e],n[k+e+1],n[k+e+2],c[k+e],c[k+e+1],c[k+e+2]]);const dazu=P=>{for(let i=1;i+1<P.length;i++)for(const q of[P[0],P[i],P[i+1]]){o.p.push(q[0],q[1],q[2]);o.n.push(q[3],q[4],q[5]);o.c.push(q[6],q[7],q[8])}};
const tief=poly.map(q=>(q[0]-M[0])*N[0]+(q[1]-M[1])*N[1]+(q[2]-M[2])*N[2]),ri=poly.reduce((s,q)=>s+q[3]*N[0]+q[4]*N[1]+q[5]*N[2],0)/381;if(ri<.6||Math.max(...tief)>.07||Math.min(...tief)<-.12){dazu(poly);continue}
const weg=[];for(const[x,y,z,d]of E){if(!poly.length)break;const rein=[],raus=[];for(let i=0;i<poly.length;i++){const P=poly[i],Q=poly[(i+1)%poly.length],dp=P[0]*x+P[1]*y+P[2]*z-d,dq=Q[0]*x+Q[1]*y+Q[2]*z-d;(dp>=0?rein:raus).push(P);if(dp>=0!==dq>=0){const f=dp/(dp-dq),H=P.map((v,j)=>v+(Q[j]-v)*f);rein.push(H);raus.push(H)}}if(raus.length>2)weg.push(raus);poly=rein}
for(const w of weg)dazu(w)}p=o.p;n=o.n;c=o.c}return{p,n,c}}
/* Diese Typen hatten zackige Fensterrahmen: eigene glatte Karosserie mit ausgesparten Fenstern, gleiche Länge, Farbe und Radstand */
const VAN={unten:[[-2.4,.48],[-1.9,.3],[1.9,.3],[2.4,.44]],w:.93,n:4.8,kn:5,rund:8,ve:40,vr:8,blunt:.82,tumb:.11,kw:.96,gesicht:'kompakt'};
const NEU={'sedan':[2,{gesicht:'kompakt'}],'1990s-sedan':[2,{}],'station-wagon':[3,{reling:0}],
'minivan':[null,{...VAN,oben:[[-2.4,.98],[-2,1.08],[0,1.07],[1,1.05],[1.8,.99],[2.41,.84]],kab:[-2.34,-2.12,.45,1.55],h:1.83,saeulen:[-.45,-1.45],griffe:[.35,-.6]}],
'1980s-van':[null,{...VAN,oben:[[-2.46,1.0],[-2.1,1.1],[1.2,1.1],[2,1.02],[2.47,.9]],kab:[-2.42,-2.26,1.25,2.08],h:2.05,saeulen:[-.85,.45],hk:.5,vk:.7,griffe:[.65]}],
'1990s-delivery-van':[null,{...VAN,oben:[[-2.43,1.0],[-2.1,1.1],[1.1,1.1],[1.9,1.01],[2.44,.88]],kab:[-2.4,-2.28,1.15,2.02],h:2.18,saeulen:[.45],blech:.45,hk:.45,vk:.8,griffe:[.65]}]};
Object.assign(NEU,{'compact-car':[1,{}],'hatchback':[1,{}],'1980s-hatchback':[1,{gesicht:'kombi'}],'1990s-compact-car':[1,{}],'1990s-hatchback':[1,{}],'electric-car':[1,{gesicht:'kombi'}],
'1980s-sedan':[2,{}],'1990s-taxi':[2,{schild:1}],'taxi':[2,{schild:1,gesicht:'kompakt'}],'1980s-station-wagon':[3,{}],'1990s-station-wagon':[3,{gesicht:'limo'}],
'suv':[4,{}],'1990s-suv':[4,{reling:0}],'1990s-off-roader':[4,{gesicht:'pickup'}],'1990s-minivan':NEU.minivan});
const SPORT={w:.93,n:4.8,rund:8,ve:40,vr:8,blunt:.82,gesicht:'kompakt',oben:[[-2.2,.9],[-1.75,.96],[0,.9],[.9,.88],[1.7,.8],[2.2,.69]],unten:[[-2.2,.42],[-1.7,.25],[1.7,.25],[2.2,.34]],kab:[-1.6,-.72,.08,1.05],h:1.3,saeulen:[-.5],griffe:[-.2],hk:.85};
Object.assign(NEU,{'1980s-sports-car':[null,SPORT],'1990s-sports-car':[null,{...SPORT,gesicht:'limo'}],'sports-car':[null,SPORT],'coupe':[null,{...SPORT,h:1.36,gesicht:'limo'}],'muscle-car':[null,{...SPORT,h:1.36,gesicht:'kombi'}],'lowrider':[2,{}],'rally-car':[1,{gesicht:'suv'}],'1990s-pickup-truck':[7,{}]});
/* die vier Vinish-Typen hatten Löcher in der Haut (Dachkante, Säulen, Schweller) */
Object.assign(NEU,{'executive-sedan':[2,{}],'hot-hatchback':[1,{gesicht:'kompakt'}],'retro-city-car':[1,{}],'electric-fastback':[2,{gesicht:'kompakt'}]});
/* Vorlage in der Länge an das Modell anpassen */
function streck(d,l){const f=l/(d.oben.at(-1)[0]-d.oben[0][0]),P=p=>p&&p.map(([x,y])=>[x*f,y]),Z=p=>p&&p.map(x=>x*f);return{...d,oben:P(d.oben),unten:P(d.unten),kab:Z(d.kab),saeulen:Z(d.saeulen),griffe:Z(d.griffe),blech:d.blech===undefined?undefined:d.blech*f}}
function ersatz(T,m,fein){const[basis,extra]=NEU[m.name];if(!bau)bau=werk(T);const d=streck({...(basis===null?{}:bau.E[basis]),...extra,neu:m.name,farbe:m.farbe,dach:undefined,rx:[...m.rad.x].sort((a,b)=>a-b),r:(extra.h??(basis===null?0:bau.E[basis].h))>1.7?.355:.325,lauf:.026,blunt:.9,gesicht:'glatt'},m.laenge-.04);
const F=autoG(T,d,'e'+fein),[a,,c,e]=d.kab,ve=d.h>1.7?c+(e-c)*.25:e-.3,zb=d.w*(d.kw??.93)-.1,o=F.o;
/* Deckel der unteren Karosserie in der Kabine öffnen, damit man in den Innenraum sieht */
const P=F.kar.attributes.position,I=F.kar.index?F.kar.index.array:null,nI=I?I.length:P.count,bleibt=[];for(let k=0;k<nI;k+=3){const v=[0,1,2].map(j=>I?I[k+j]:k+j);if(v.every(q=>{const x=P.getX(q),y=P.getY(q);return x>a+.12&&x<ve&&Math.abs(P.getZ(q))<zb&&y>o(x)-.12&&y<o(x)+.02}))continue;bleibt.push(...v)}
const k0=F.kar.clone();k0.setIndex(bleibt);const kar=k0.toNonIndexed();kar.computeBoundingSphere();
const gP=F.gl.attributes.position,gb=[1e9,-1e9,0,0];for(let q=0;q<gP.count;q++){gb[0]=Math.min(gb[0],gP.getX(q));gb[1]=Math.max(gb[1],gP.getX(q));gb[2]=Math.max(gb[2],gP.getY(q));gb[3]=Math.max(gb[3],Math.abs(gP.getZ(q)))}
/* geschlossener Laderaum: Innenraum nur vorn */
if(d.blech!==undefined)gb[0]=d.blech;
/* Kleinbusse: Armaturenbrett hinter den Scheibenfuß ziehen */
if(d.h>1.7)gb[1]-=.28;
/* Radkästen nach innen schließen, beim Kastenwagen Trennwand zum Laderaum */
const zu=netz(T),M4=new T.Matrix4(),RR=d.r+.05;for(const x of d.rx)for(const q of[-1,1]){zu.geo(new T.CircleGeometry(RR,fein>0?20:8,0,Math.PI),M4.makeTranslation(x,d.r,q*(d.w-.27)),0x0c0d0f);zu.geo(new T.CircleGeometry(RR,fein>0?20:8,0,Math.PI),M4.makeRotationY(Math.PI).setPosition(x,d.r,q*(d.w-.27)),0x0c0d0f)}
if(d.blech!==undefined){const h=d.h-o(d.blech)+.35;zu.geo(new T.BoxGeometry(.04,h,d.w*1.5),M4.makeTranslation(d.blech,d.h-.2-h/2,0),0x25272a)}
if(d.schild){const x=(d.kab[1]+d.kab[2])/2;zu.geo(new T.BoxGeometry(.24,.15,.56),M4.makeTranslation(x,d.h+.09,0),0xf2e9c4)}
const ohne=vereine(T,[F.rest,zu.bau()],['position','normal','color','uv']),rest=vereine(T,[ohne,F.gl],['position','normal','color','uv']);
return{gl:F.gl,ohne,gb,kar,rest,st:F.st,br:F.br,bl:F.bl,rad:F.rad,laenge:F.laenge,kz:F.kz,farbe:m.farbe,name:m.name,offen:false}}
export function modell(T,i,fein=1){const L=fein>=1?0:fein===0?1:2,key=i+'/'+L;if(mc.has(key))return mc.get(key);const m=MD[i],d=m.lods[L];
if(NEU[m.name]&&!m.gen){const o=ersatz(T,m,fein>=1?1:fein===0?0:-1);mc.set(key,o);return o}
const v=b64(d.v,Int16Array),no=b64(d.n,Int8Array),ix=b64(d.i,Uint16Array),gr=b64(d.g,Uint8Array),ci=b64(d.c,Uint8Array);
const teile=[0,1,2,3,4,5].map(()=>({p:[],n:[],c:[]})),fest={0:[255,255,255],2:[204,213,216],3:[65,2,2],4:[82,26,2],5:[82,26,2]};
for(let t=0;t<gr.length;t++){const g=gr[t],q=teile[g],f=fest[g]||m.pal.slice(ci[t]*3,ci[t]*3+3);for(let e=0;e<3;e++){const a=ix[t*3+e]*3;q.p.push(v[a]/1000,v[a+1]/1000,v[a+2]/1000);q.n.push(no[a],no[a+1],no[a+2]);q.c.push(f[0],f[1],f[2])}}
/* fehlen Scheinwerfer oder Ruecklichter, kommen kleine Leuchten dazu */
const kiste=(q,x,y,z,f)=>{const b=new T.BoxGeometry(.04,.08,.2).toNonIndexed(),P=b.attributes.position,N=b.attributes.normal;for(let k=0;k<P.count;k++){q.p.push(P.getX(k)+x,P.getY(k)+y,P.getZ(k)+z);q.n.push(N.getX(k)*127,N.getY(k)*127,N.getZ(k)*127);q.c.push(...f)}};
for(const s of[-1,1]){const z=s*m.breite*.3;if(teile[2].p.length<60)kiste(teile[2],m.kz.v[0]-.04,.68,z,fest[2]);if(teile[3].p.length<60)kiste(teile[3],m.kz.h[0]+.04,.78,z,fest[3]);if(teile[s<0?4:5].p.length<30)kiste(teile[s<0?4:5],m.kz.h[0]+.04,.68,z,fest[4])}
const geo=q=>{const g=new T.BufferGeometry(),n=q.p.length/3;g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(q.n),3,true));g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(q.c),3,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.computeBoundingSphere();return g};
/* Scheiben vom Rest trennen: durchsichtig, dahinter der Innenraum */
const R=teile[1],ohne={p:[],n:[],c:[]},gl={p:[],n:[],c:[]},gb=[1e9,-1e9,0,0];for(let k=0;k<R.p.length;k+=9){const y=(R.p[k+1]+R.p[k+4]+R.p[k+7])/3,g=R.c[k]<8&&R.c[k+1]>7&&R.c[k+1]<13&&R.c[k+2]>10&&R.c[k+2]<16&&y>.8,z=g?gl:ohne;for(let e=0;e<9;e++){z.p.push(R.p[k+e]);z.n.push(R.n[k+e]);z.c.push(R.c[k+e])}if(g)for(let e=0;e<9;e+=3){gb[0]=Math.min(gb[0],R.p[k+e]);gb[1]=Math.max(gb[1],R.p[k+e]);gb[2]=Math.max(gb[2],R.p[k+e+1]);gb[3]=Math.max(gb[3],Math.abs(R.p[k+e+2]))}}
if(m.innen)gb.splice(0,4,...m.innen);
/* die einfachen Sitze des Modells weichen dem neuen Innenraum */
if(gb[1]>gb[0]){const o={p:[],n:[],c:[]},a=Math.min(gb[0],gb[1]-2.2),drin=k=>ohne.p[k]>a&&ohne.p[k]<gb[1]-.05&&ohne.p[k+1]>.34&&ohne.p[k+1]<gb[2]-.02&&Math.abs(ohne.p[k+2])<gb[3]-.07;for(let k=0;k<ohne.p.length;k+=9){if(drin(k)&&drin(k+3)&&drin(k+6))continue;for(let e=0;e<9;e++){o.p.push(ohne.p[k+e]);o.n.push(ohne.n[k+e]);o.c.push(ohne.c[k+e])}}ohne.p=o.p;ohne.n=o.n;ohne.c=o.c}
/* die Karosserie ist in Gürtelhöhe zugedeckelt: diesen Deckel in der Kabine öffnen */
if(gb[1]>gb[0]){const K=teile[0],o={p:[],n:[],c:[]},a=Math.min(gb[0],gb[1]-2.2);for(let k=0;k<K.p.length;k+=9){const P=K.p,x=(P[k]+P[k+3]+P[k+6])/3,y=(P[k+1]+P[k+4]+P[k+7])/3,z=(P[k+2]+P[k+5]+P[k+8])/3,ny=(K.n[k+1]+K.n[k+4]+K.n[k+7])/381;if(Math.abs(ny)>.75&&x>a+.02&&x<gb[1]-.08&&Math.abs(z)<gb[3]-.02&&y>.3&&y<gb[2]-.2)continue;for(let e=0;e<9;e++){o.p.push(K.p[k+e]);o.n.push(K.n[k+e]);o.c.push(K.c[k+e])}}teile[0]=o}
/* manche Karosserien sind hinter den Scheiben geschlossen: dort echte Öffnungen ausschneiden */
{const L_=scheiben(gl.p);teile[0]=loch(teile[0],L_);const o=loch(ohne,L_);ohne.p=o.p;ohne.n=o.n;ohne.c=o.c}
const out={gl:geo(gl),ohne:geo(ohne),gb,kar:geo(teile[0]),rest:geo(teile[1]),st:geo(teile[2]),br:geo(teile[3]),bl:[geo(teile[4]),geo(teile[5])],rad:m.rad,laenge:m.laenge,kz:m.kz,farbe:m.farbe,name:m.name,offen:/convertible|dune-buggy/.test(m.name)};
mc.set(key,out);return out}

/* ---------- Innenräume (grab3d.com, CC0) und bewegliche Türen ---------- */
let bodenM=null,ID=null;const ic=new Map();let innenM=null,scheibeM=null;
export function setzeInnen(d){ID=d}
export function innenStoff(T){return innenM||(innenM=new T.MeshStandardMaterial({vertexColors:true,color:0xb4b4b4,roughness:.85,envMapIntensity:.5,side:T.DoubleSide,emissive:0xffdf9e,emissiveIntensity:0}))}
export function scheibenStoff(T){return scheibeM||(scheibeM=new T.MeshPhysicalMaterial({color:0x8aa0ae,roughness:.08,metalness:.1,envMapIntensity:1.4,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}))}
/* Innenraum für die Ferne: Sitze, Rückbank und Armaturenbrett in wenigen Dreiecken, damit man auch weit weg durch die Scheiben sieht */
let fernM=null;export function innenFern(T,M){const key='fern/'+M.name;let g=ic.get(key);if(!g){let[a,b,top,w]=M.gb;if(b-a<1.3)a=b-2.2;if(top<1)top=1.4;const teile=[],box=(sx,sy,sz,x,y,z)=>{const q=new T.BoxGeometry(sx,sy,sz).toNonIndexed();q.translate(x,y,z);teile.push(q)},h=Math.min(.62,(top-.4)*.6),m=(a+b)/2;
box(b-a-1.1,.04,w*2-.4,m+.35,.5,0);for(const s of[-1,1]){box(.14,h-.1,.4,m+.05,.5+h/2-.05,s*w*.45);box(.1,.16,.2,m+.04,.5+h+.04,s*w*.45)}box(.16,h*.75,w*1.6,a+.75,.52+h*.38,0);box(.3,.2,w*1.7,b-.2,.34+h*.55,0);g=vereine(T,teile,['position','normal']);g.computeBoundingSphere();ic.set(key,g)}
return[g,fernM||(fernM=new T.MeshStandardMaterial({color:0xa9855f,roughness:.9}))]}
let dunkelM=null;export function dunkelStoff(T){return dunkelM||(dunkelM=new T.MeshStandardMaterial({color:0x26343f,roughness:.12,metalness:.3,side:T.DoubleSide}))}
export function innenTeil(T,name){if(ic.has(name))return ic.get(name);const d=ID[name],p=b64(d.p,Int16Array),c=b64(d.c,Uint8Array),i=b64(d.i,Uint32Array),P=new Float32Array(p.length),C=new Float32Array(c.length);for(let k=0;k<p.length;k++){P[k]=p[k]/1000;C[k]=c[k]/255}let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(i,1));g=g.toNonIndexed();g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.computeBoundingSphere();ic.set(name,g);return g}
/* Autoinnenraum mit Originaltextur, in die Kabine des Modells eingepasst; lange Kabinen bekommen eine zweite Rückbank */
let AT=null;
function autoTeile(T){if(AT)return AT;return AT=ID.auto.map(d=>{const p=b64(d.p,Int16Array),P=new Float32Array(p.length);for(let k=0;k<p.length;k++)P[k]=p[k]/1000;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(new T.BufferAttribute(b64(d.i,Uint32Array),1));let map=null;if(d.u){g.setAttribute('uv',new T.BufferAttribute(b64(d.u,Uint16Array),2,true));const im=new Image();map=new T.Texture(im);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;im.onload=()=>map.needsUpdate=true;im.src='data:image/jpeg;base64,'+d.t}g.computeVertexNormals();const m=new T.MeshStandardMaterial({map,color:map?0xffffff:new T.Color(...d.f),roughness:.8,envMapIntensity:.45,side:T.DoubleSide});return[g,m]})}
/* liefert eine Gruppe; masse() liefert dieselben Teile mit Lage für Instanzen */
export function innenAuto(T,M){let[a,b,top,w]=M.gb;if(b-a<1.3)a=b-2.2;if(top<1)top=1.4;
const sx=Math.min(1,(b-a-.13)/2.89),sy=Math.min(.9,(top-.37)/1.36),sz=Math.min(1,(w-.03)/.86),x0=b+.02-1.45*sx,hinten=x0-1.44*sx-a,G=new T.Group();G.userData.ohneKoll=true;
for(const[g,m]of autoTeile(T)){const key=M.name+g.uuid;let q=ic.get(key);if(!q){q=g.clone();q.scale(sx,sy,sz);q.translate(x0,.39,0);if(hinten>.85){const P=q.attributes.position,I=q.index.array,h=[];for(let k=0;k<I.length;k+=3){const x=(P.getX(I[k])+P.getX(I[k+1])+P.getX(I[k+2]))/3,z=Math.abs(P.getZ(I[k])+P.getZ(I[k+1])+P.getZ(I[k+2]))/3;if(x<x0-.62*sx&&z<.72*sz)h.push(I[k],I[k+1],I[k+2])}if(h.length){const r=q.clone();r.setIndex(h);r.translate(-Math.min(hinten,.95),0,0);q=vereine(T,[q.toNonIndexed(),r.toNonIndexed()],Object.keys(q.attributes))}}q.computeBoundingSphere();ic.set(key,q)}const o=new T.Mesh(q,m);o.receiveShadow=false;G.add(o)}
const key='boden/'+M.name;let bg=ic.get(key);if(!bg){bg=new T.BoxGeometry(b-a-.6,.03,w*2-.34);bg.translate((a+b)/2+.2,.45,0);ic.set(key,bg)}G.add(new T.Mesh(bg,bodenM||(bodenM=new T.MeshStandardMaterial({color:0x2a2b2d,roughness:.95}))));return G}
function vereine(T,L,namen){const o=new T.BufferGeometry();for(const n of namen){const N=L[0].attributes[n].itemSize,len=L.reduce((s,g)=>s+g.attributes[n].count*N,0),A=new Float32Array(len);let i=0;for(const g of L){const a=g.attributes[n];for(let k=0;k<a.count;k++)for(let e=0;e<N;e++)A[i++]=a.getComponent(k,e)}o.setAttribute(n,new T.BufferAttribute(A,N))}o.computeBoundingSphere();return o}
/* Geometrie an einer Kiste aufschneiden: [was innen liegt, der Rest] */
export function schneide(T,g,ebenen,nurSeitlich){const namen=['position','normal','color','uv'],A=namen.map(n=>g.attributes[n]),innen=[],aussen=[];
for(let t=0;t<A[0].count;t+=3){let poly=[0,1,2].map(e=>A.flatMap(a=>Array.from({length:a.itemSize},(_,j)=>a.getComponent(t+e,j))));
if(nurSeitlich){const[P,Q,R]=poly,u=[Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]],v=[R[0]-P[0],R[1]-P[1],R[2]-P[2]],nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];if(Math.abs(nz)<.6*Math.hypot(nx,ny,nz)){aussen.push(...poly);continue}}
for(const[nx,ny,nz,d]of ebenen){if(!poly.length)break;const rein=[],raus=[];for(let k=0;k<poly.length;k++){const P=poly[k],Q=poly[(k+1)%poly.length],dp=P[0]*nx+P[1]*ny+P[2]*nz-d,dq=Q[0]*nx+Q[1]*ny+Q[2]*nz-d;(dp>=0?rein:raus).push(P);if(dp>=0!==dq>=0){const f=dp/(dp-dq),M=P.map((v,j)=>v+(Q[j]-v)*f);rein.push(M);raus.push(M)}}
for(let k=1;k+1<raus.length;k++)aussen.push(raus[0],raus[k],raus[k+1]);poly=rein}
for(let k=1;k+1<poly.length;k++)innen.push(poly[0],poly[k],poly[k+1])}
const bau=V=>{const o=new T.BufferGeometry();let off=0;A.forEach((a,i)=>{const N=a.itemSize,F=new Float32Array(V.length*N);V.forEach((v,k)=>{for(let j=0;j<N;j++)F[k*N+j]=v[off+j]});off+=N;o.setAttribute(namen[i],new T.BufferAttribute(F,N))});o.computeBoundingSphere();return o};
return[bau(innen),bau(aussen)]}
