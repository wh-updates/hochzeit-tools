/* acht Automodelle: gerundete Karosserien mit eigenem Gesicht (aus entwurf/a.html) */
import {netz} from './stadt.js';
const cache=new Map();let R_T=null,G=null,N=null,bau=null;
function werk(T){
const kurve=p=>x=>{if(x<=p[0][0])return p[0][1];const n=p.length;if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,m=k=>k===0||k===n-1?0:(p[k+1][1]-p[k-1][1])/(p[k+1][0]-p[k-1][0]),a=t*t,b=a*t;return(2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m(i)+(3*a-2*b)*p[i+1][1]+(b-a)*h*m(i+1)};
const lack=c=>new T.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.3,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide}),glas=new T.MeshPhysicalMaterial({color:0x26343f,metalness:.2,roughness:.04,clearcoat:1,side:T.DoubleSide}),gummi=new T.MeshStandardMaterial({color:0x141416,roughness:.85}),chrom=new T.MeshStandardMaterial({color:0xd5d9dd,metalness:1,roughness:.18}),licht=new T.MeshStandardMaterial({color:0xfdfbe8,roughness:.1,metalness:.4,emissive:0x55503a}),rot=new T.MeshStandardMaterial({color:0xa3121a,roughness:.2,emissive:0x2a0000});
function netzF(nu,nv,f,mats,wahl,G){const P=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)P.push(...f(i/nu,j/nv));const ix=mats.map(()=>[]);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const o=i*(nv+1)+j,q=o+nv+1;ix[wahl?wahl((i+.5)/nu,(j+.5)/nv):0].push(o,q,q+1,o,q+1,o+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix.flat());let s=0;ix.forEach((l,k)=>{g.addGroup(s,l.length,k);s+=l.length});g.computeVertexNormals();const m=new T.Mesh(g,mats);m.userData.netz=1;G.add(m);return m}
const sp=(v,n)=>Math.sign(v)*Math.pow(Math.abs(v),2/n);
function auto(d){G=new T.Group();const L=lack(d.farbe),L2=lack(d.dach??d.farbe),o=kurve(d.oben),u=kurve(d.unten??[[-2.2,.38],[-1.7,.24],[1.7,.24],[2.2,.36]]),x0=d.oben[0][0],x1=d.oben.at(-1)[0],r=d.r??.34,rx=d.rx??[-1.35,1.35];
const breit=x=>{const t=(x-(x0+x1)/2)/((x1-x0)/2),e=t>0?(d.vr??d.rund??5):(d.rund??5);return d.w*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),e)),1/e)*(t>0?(d.vr_w??d.stumpf_?1:1):1)*(t>0&&d.stumpf?Math.max(1,0):1)*.985+(t>0?(d.stumpf??0)*Math.pow(t,8):0)};
const haut=(x,a)=>{const lo=u(x),hi=o(x),m=(lo+hi)/2,h=(hi-lo)/2,n=d.n??3.4;const t=(x-(x0+x1)/2)/((x1-x0)/2),ev=t>0?(d.ve??9):9,eng=Math.max(t>0?(d.blunt??0):0,Math.pow(Math.max(0,1-Math.pow(Math.abs(t),ev)),.22));let y=m+h*sp(Math.sin(a),n)*eng,z=breit(x)*sp(Math.cos(a),n);for(const c of rx){const q=Math.abs(x-c),R=r+.07;if(q<R){const bog=r+Math.sqrt(R*R-q*q);if(y<bog&&Math.abs(z)>d.w*.45)y=bog}}return[x,y,z]};
netzF(N.bu,N.bv,(s,t)=>haut(x0+(x1-x0)*(.5-.5*Math.cos(s*Math.PI)),t*Math.PI*2),[L],null,G);
/* Radläufe */
for(const c of rx)for(const s of[-1,1]){const tor=new T.Mesh(new T.TorusGeometry(r+.075,d.lauf??.035,10,40,Math.PI),d.lauf?gummi:L);tor.position.set(c,r,s*(breit(c)-.015));G.add(tor);const tief=new T.Mesh(new T.CylinderGeometry(r+.06,r+.06,.3,32,1,true,Math.PI/2,Math.PI),gummi);tief.userData.innen=1;tief.rotation.x=Math.PI/2;tief.position.set(c,r,s*(d.w-.32));G.add(tief);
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
for(let i=0;i<X_.length-1;i++){const x=(X_[i]+X_[i+1])/2,frei=gx(x)-o(x);for(let j=0;j<m-1;j++){const bd=sp_[i].band[j];let k=0;if(frei>=.12){if(bd>=1&&bd<=3){if(x>a+cs&&x<e-.16&&!pfo.some(q=>Math.abs(x-q)<.06)){const rand=bd!==2||x<a+cs+R||x>e-.16-R||pfo.some(q=>Math.abs(x-q)<.06+R*.01);k=rand?2:1}else if(x>a+cs&&x<e-.16&&!pfo.some(q=>Math.abs(x-q)<.035))k=2}
else if(bd===5){const v=x>c+.05&&x<e-.07,h=x<b-.06&&x>a+.09&&!d.zu;if(v||h){const rand=v?(x<c+.05+R||x>e-.07-R):(x<a+.09+R||x>b-.06-R);k=rand?2:1}}}
const u=i*m+j,w=u+m;ix[k].push(u,w,w+1,u,w+1,u+1)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix.flat());let s0=0;ix.forEach((l,k)=>{g.addGroup(s0,l.length,k);s0+=l.length});g.computeVertexNormals();const me=new T.Mesh(g,[L2,glas,gummi]);me.userData.netz=1;G.add(me)}}
/* Sitze fürs Cabrio */
if(d.offen){const i=new T.Mesh(new T.BoxGeometry(1.25,.02,d.w*1.45),gummi);i.position.set(-.35,o(-.35)+.012,0);G.add(i);for(const s of[-.36,.36]){const l=new T.Mesh(new T.CapsuleGeometry(.14,.24,6,14),new T.MeshStandardMaterial({color:0x9a6236,roughness:.6}));l.scale.set(.6,1,1.3);l.position.set(-.55,o(-.55)+.2,s);l.rotation.z=.2;G.add(l)}const sch=new T.Mesh(new T.CylinderGeometry(d.w*1.02,d.w*1.12,.4,32,1,true,Math.PI*.3,Math.PI*.4),glas);sch.material=glas;sch.position.set(.42-d.w*.93,o(.45)+.2,0);G.add(sch)}
const kugel=(x,y,z,sx,sy,sz,m)=>{const k=new T.Mesh(new T.SphereGeometry(1,24,16),m);k.scale.set(sx,sy,sz);k.position.set(x,y,z);G.add(k);return k};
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
if(d.reling)for(const s of[-1,1]){const b=new T.Mesh(new T.CapsuleGeometry(.025,1.7,4,8),chrom);b.rotation.z=Math.PI/2;b.position.set((d.kab[1]+d.kab[2])/2,d.h+.075,s*d.w*.55);G.add(b)}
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
for(const k of[1,2,3,4,7]){const d=E[k];Object.assign(d,{blunt:.84,ve:40,vr:9,rund:8,n:4.8,r:Math.max(d.r??0,.37),lauf:d.lauf??.04});const l=d.oben.length-1;d.oben[l]=[d.oben[l][0],d.oben[l][1]+.06];d.oben[0]=[d.oben[0][0],d.oben[0][1]+.04]}
Object.assign(E[0],{vr:3.6,rund:4.4,n:3.4,r:.33});Object.assign(E[5],{vr:8,blunt:.8,ve:40,r:.36});Object.assign(E[6],{rund:5,vr:3.6,n:3.4,r:.36});
return{auto,E,mats:{lack,glas,gummi,chrom,licht,rot}}}
/* Reihenfolge: Knutschkugel, Kompakt, Limousine, Kombi, SUV, Kleinbus, Roadster, Pick-up */
export const AUTOS=8,MISCH=[1,3,2,1,4,3,5,1,2,4,0,6,1,7,6,2];
const STUFE={'-1':{bu:30,bv:20,ku:28,kv:22,pu:8,pv:2},0:{bu:52,bv:28,ku:48,kv:30,pu:12,pv:3},1:{bu:72,bv:40,ku:90,kv:48,pu:18,pv:4},2:{bu:150,bv:72,ku:150,kv:90,pu:34,pv:10}};
export function autoG(T,k,fein=1){const key=k+'/'+fein;if(cache.has(key))return cache.get(key);if(!bau)bau=werk(T);N=STUFE[fein];const d=bau.E[k],M=bau.mats,F=bau.auto(d),g=F.G;g.updateMatrixWorld(true);
const kar=netz(T),rest=netz(T),st=netz(T),br=netz(T),bl=[netz(T),netz(T)],P=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),mitte=new T.Vector3(0,.8,0);
g.traverse(m=>{if(!m.isMesh)return;const geo=m.geometry.index?m.geometry:m.geometry,mats=[].concat(m.material),ix=geo.index?geo.index.array:[...Array(geo.attributes.position.count).keys()],pos=geo.attributes.position;
/* Wicklung nach außen drehen */
let dreh=!!m.userData.innen;if(m.userData.netz){let sum=0;for(let i=0;i<ix.length;i+=3){A.fromBufferAttribute(pos,ix[i]).applyMatrix4(m.matrixWorld);B.fromBufferAttribute(pos,ix[i+1]).applyMatrix4(m.matrixWorld);C.fromBufferAttribute(pos,ix[i+2]).applyMatrix4(m.matrixWorld);P.copy(A).add(B).add(C).divideScalar(3).sub(mitte);n.copy(B).sub(A).cross(C.sub(A));sum+=n.dot(P)}dreh=sum<0}
const gruppen=geo.groups.length&&Array.isArray(m.material)?geo.groups:[{start:0,count:ix.length,materialIndex:0}];
for(const gr of gruppen){if(!gr.count)continue;const mat=mats[gr.materialIndex],teil=Array.from(ix.slice(gr.start,gr.start+gr.count));if(dreh)for(let i=0;i<teil.length;i+=3){const t=teil[i+1];teil[i+1]=teil[i+2];teil[i+2]=t}
const h=new T.BufferGeometry();h.setAttribute('position',pos);let no=geo.attributes.normal;if(m.userData.netz&&dreh){no=no.clone();for(let i=0;i<no.array.length;i++)no.array[i]=-no.array[i]}h.setAttribute('normal',no);h.setIndex(teil);
let z=0;for(const i of teil)z+=pos.getZ(i);z=z/teil.length+m.matrixWorld.elements[14];
const nur=d.dach===undefined,farbe=mat.color.getHex();
if(mat.userData.kar||(mat.userData.dach&&nur))kar.geo(h,m.matrixWorld,0xffffff);else if(mat===M.licht||mat.userData.led)st.geo(h,m.matrixWorld,0xe9eef0);else if(mat===M.rot)br.geo(h,m.matrixWorld,0x8c1414);else if(mat.userData.orange)bl[z<0?0:1].geo(h,m.matrixWorld,0x9a5a14);else rest.geo(h,m.matrixWorld,farbe)}});
/* hintere Blinker und Kennzeichen */
const hx=F.xa+.1,hy=F.o(hx)-.26;for(const[i,s]of[[0,-1],[1,1]]){const e=new T.BoxGeometry(.05,.05,.11),mm=new T.Matrix4().makeTranslation(hx-.05,hy,s*d.w*.66);bl[i].geo(e,mm,0x9a5a14)}
const vy=Math.min(.43,F.o(F.xe-.1)-.12),vx=F.vorn(vy,0),kz=(x,y,dx)=>{rest.geo(new T.BoxGeometry(.03,.12,.52),new T.Matrix4().makeTranslation(x,y,0),0xf4f4f0);rest.geo(new T.BoxGeometry(.032,.11,.05),new T.Matrix4().makeTranslation(x,y,-dx*.235),0x2146a8)};
kz(vx+.02,vy,-1);kz(F.xa+.02,hy-.14,1);
const haut=F.haut,quer=x=>{const q=[];for(let i=0;i<9;i++)q.push(haut(x,i/8*1.5708));q[6]=haut(x,.72);q[7]=haut(x,1.12);return q};
const r=d.r??.34,rx=d.rx??[-1.35,1.35],out={kar:kar.bau(),rest:rest.bau(),st:st.bau(),br:br.bau(),bl:bl.map(q=>q.bau()),quer,haut,rad:{x:[rx[1],rx[0]],y:r,z:d.w-.13,s:r/.315},laenge:F.xe-F.xa,kz:{v:[vx+.04,vy],h:[F.xa-.001,hy-.14]},o:F.o,farbe:d.farbe};
cache.set(key,out);return out}
export function mitRaedern(T,n,rG,rad){const e=new T.Vector3(),q=new T.Quaternion();for(const x of rad.x)for(const s of[1,-1]){q.setFromAxisAngle(e.set(0,1,0),s>0?0:Math.PI);n.geo(rG,new T.Matrix4().compose(new T.Vector3(x,rad.y,s*rad.z),q,new T.Vector3(rad.s,rad.s,rad.s)),0xffffff)}return n}

/* ---------- 34 zivile Modelle von grab3d.com (CC0 1.0), umgewandelt nach autos.json ---------- */
let MD=null;const mc=new Map();
export function setzeModelle(d){MD=d}
const b64=(s,K)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new K(u.buffer)};
export const modellNr=n=>MD.findIndex(m=>m.name===n);
/* parken duerfen nur Wagen, die in eine Parkluecke passen */
const PARK_NEIN=/race-car|dune-buggy/;
export function parkbar(){return MD.map((m,i)=>i).filter(i=>MD[i].laenge<5.05&&!PARK_NEIN.test(MD[i].name))}
/* gemischte Reihenfolge, je Startwert anders */
export function mische(l,s){const a=l.slice();let z=(s>>>0)||1;for(let i=a.length-1;i>0;i--){z=(Math.imul(z,1664525)+1013904223)>>>0;const j=(z>>>8)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const anzahl=()=>MD.length;
export function modell(T,i,fein=1){const L=fein>=1?0:fein===0?1:2,key=i+'/'+L;if(mc.has(key))return mc.get(key);const m=MD[i],d=m.lods[L];
const v=b64(d.v,Int16Array),no=b64(d.n,Int8Array),ix=b64(d.i,Uint16Array),gr=b64(d.g,Uint8Array),ci=b64(d.c,Uint8Array);
const teile=[0,1,2,3,4,5].map(()=>({p:[],n:[],c:[]})),fest={0:[255,255,255],2:[204,213,216],3:[65,2,2],4:[82,26,2],5:[82,26,2]};
for(let t=0;t<gr.length;t++){const g=gr[t],q=teile[g],f=fest[g]||m.pal.slice(ci[t]*3,ci[t]*3+3);for(let e=0;e<3;e++){const a=ix[t*3+e]*3;q.p.push(v[a]/1000,v[a+1]/1000,v[a+2]/1000);q.n.push(no[a],no[a+1],no[a+2]);q.c.push(f[0],f[1],f[2])}}
/* fehlen Scheinwerfer oder Ruecklichter, kommen kleine Leuchten dazu */
const kiste=(q,x,y,z,f)=>{const b=new T.BoxGeometry(.04,.08,.2).toNonIndexed(),P=b.attributes.position,N=b.attributes.normal;for(let k=0;k<P.count;k++){q.p.push(P.getX(k)+x,P.getY(k)+y,P.getZ(k)+z);q.n.push(N.getX(k)*127,N.getY(k)*127,N.getZ(k)*127);q.c.push(...f)}};
for(const s of[-1,1]){const z=s*m.breite*.3;if(teile[2].p.length<60)kiste(teile[2],m.kz.v[0]-.04,.68,z,fest[2]);if(teile[3].p.length<60)kiste(teile[3],m.kz.h[0]+.04,.78,z,fest[3]);if(teile[s<0?4:5].p.length<30)kiste(teile[s<0?4:5],m.kz.h[0]+.04,.68,z,fest[4])}
const geo=q=>{const g=new T.BufferGeometry(),n=q.p.length/3;g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(q.n),3,true));g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(q.c),3,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.computeBoundingSphere();return g};
const out={kar:geo(teile[0]),rest:geo(teile[1]),st:geo(teile[2]),br:geo(teile[3]),bl:[geo(teile[4]),geo(teile[5])],rad:m.rad,laenge:m.laenge,kz:m.kz,farbe:m.farbe,name:m.name,offen:/convertible|dune-buggy/.test(m.name)};
mc.set(key,out);return out}
