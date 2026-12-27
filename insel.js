/* Inselleben: Strandkörbe und Badegäste, Imbissstände, Cafétische, Hafenfest/Flohmarkt, Möwen als Diebe, Bus-Wartende */
import {netz} from './stadt.js';
let K=null;
const frei=(GR,x,y,r=1,steg=false)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const i=Math.floor(x+a+1900),j=Math.floor(y+b+2100);if(i<0||j<0||i>=3800)return false;const z=GR[j*3800+i];if(z===undefined||z&16||(!steg&&z&64)||(z&7)===6)return false}return true};
const nahFrei=(GR,x,y,r=1,weit=14,steg=false,ok=()=>true)=>{for(let d=0;d<weit;d+=1.5)for(let a=0;a<6.28;a+=d?1.5/d:7){const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;if(frei(GR,u,v,r,steg)&&ok(u,v))return[u,v]}return null};
/* vor dem Aufbau: Standorte festlegen und als Hindernisse eintragen */
export function inselSperren(D,GR){const IN=D.IN||{},belegt=[],ok=(p,m)=>belegt.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>m);
/* nie auf Fahrbahnen oder vor Ladentüren */
const fahr=(D.W||[]).filter(w=>!/foot|path|steps|cycle|pedestrian/.test(w[0])),gast=(D.SH||[]).filter(t=>/ice_cream|cafe|restaurant|bakery|fast_food|pub|bar/.test(t[5]));
const strasse=(u,v,r)=>fahr.some(w=>{const P_=w[2],g=w[1]/2+r+.6;for(let i=1;i<P_.length;i++){const[ax,ay]=P_[i-1],dx=P_[i][0]-ax,dy=P_[i][1]-ay,t=Math.max(0,Math.min(1,((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(u-ax-t*dx,v-ay-t*dy)<g)return true}return false});
const tuer=(u,v)=>gast.some(t=>Math.hypot(u-t[0],v-t[1])<5);
const nimm=(x,y,m,r,w,st,weg)=>{const p=nahFrei(GR,x,y,r,w,st,(u,v)=>!strasse(u,v,r)&&!(weg&&tuer(u,v)));if(!p||!ok(p,m))return null;belegt.push(p);return p},fu=(art,p)=>D.FU.push([art,p[0],p[1],0,'',2]);
K={koerbe:[],tuecher:[],staende:[],tische:[],fest:null,festArt:''};
if(IN.F){const[fx,fy,art]=IN.F,p=nimm(fx,fy,0,3,160)||nimm(fx,fy,0,3,160,true);if(p){K.fest=p;K.festArt=art;K.zelte=[];for(const[a,b]of[[-6,4],[6,4],[-6,-5],[6,-5],[0,8]]){const q=nimm(p[0]+a,p[1]+b,4,1,14,true);if(q){K.zelte.push(q);fu('zelt',q)}}}}
for(const[x,y,art]of IN.I||[]){const p=nimm(x,y,6,1);if(p){K.staende.push([p[0],p[1],art]);fu('stand',p)}}
for(const[x,y]of IN.C||[]){const p=nimm(x,y,7,2,undefined,false,true);if(p){K.tische.push(p);fu('tisch',p)}}
/* Strand: Gruppen verteilt, abwechselnd Korb und Handtuch */
let n=0;for(const[x,y]of IN.S||[]){if(n>=60)break;if(!frei(GR,x,y,1)||!ok([x,y],6.5))continue;belegt.push([x,y]);if(n%3<2){K.koerbe.push([x,y]);fu('korb',[x,y])}else K.tuecher.push([x,y]);n++}}
export function baueInsel(X,o){const{T,sc,H,D}=X,R=Math.random,std=()=>o.std(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}),C=c=>new T.Color(c),plaetze=[];
/* Netz im eigenen Koordinatensystem: x vor, y hoch, z quer */
const form=f=>{const n=netz(T);f((x,y,z,w,h,d,c,r=0)=>n.box(x,y,z,w,h,d,C(c),r));return n.bau()};
const setz=(geo,x,y,h,schatten=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,H(x,y),-y);m.rotation.y=h;m.castShadow=schatten;sc.add(m);return m};
const platz=(x,y,h,art,pose,extra={})=>{const p={x,y,h,art,pose,...extra};plaetze.push(p);return p};
const lokal=(x,y,h,a,b)=>[x+Math.cos(h)*a-Math.sin(h)*b,y+Math.sin(h)*a+Math.cos(h)*b];
const see=(x,y)=>{let gx=H(x+6,y)-H(x-6,y),gy=H(x,y+6)-H(x,y-6);return Math.hypot(gx,gy)<.02?-1.57:Math.atan2(-gy,-gx)};
const korb=[0x2f5c8a,0xb23a3a,0x2f7d5a].map(c=>form(b=>{b(0,.42,0,.62,.12,1.15,0xd8c9a0);b(-.36,.8,0,.12,.95,1.2,c);b(-.02,.72,.6,.7,.9,.08,c);b(-.02,.72,-.6,.7,.9,.08,c);b(-.06,1.32,0,.72,.08,1.28,0xf1efe8);b(.06,1.37,0,.5,.06,1.28,c);b(0,.18,0,.66,.34,1.18,0x8a6a42)}));
K.koerbe.forEach(([x,y],i)=>{const h=see(x,y);setz(korb[i%3],x,y,h);platz(...lokal(x,y,h,.02,.25),h,'korb','sitz');if(i%3===0)platz(...lokal(x,y,h,.02,-.25),h,'korb','sitz')});
const tuch=[0xe2574c,0x3f86c6,0xf2b134,0x4aa66a].map(c=>form(b=>{b(0,.04,0,1.9,.03,.85,c);b(.5,.06,0,.14,.02,.85,0xf4f2ea);b(-.5,.06,0,.14,.02,.85,0xf4f2ea);b(.3,.14,.7,.3,.24,.22,0x2f5c8a)}));
K.tuecher.forEach(([x,y],i)=>{const h=see(x,y);setz(tuch[i%4],x,y,h,false);platz(x,y,h,'tuch','lieg');if(i%2===0){const[a,c]=lokal(x,y,h,2.6,.5);platz(a,c,h+1.57,'spiel','spiel',{ball:true});platz(...lokal(a,c,h+1.57,3,0),h-1.57,'spiel','spiel')}});
const ball=new T.Mesh(new T.SphereGeometry(.14,12,8),new T.MeshStandardMaterial({color:0xf2d23a,roughness:.5}));ball.visible=false;sc.add(ball);
/* Schilder mit Schrift */
const schild=(text,farbe,x,y,h,hoch,w=1.7)=>{const c=document.createElement('canvas');c.width=512;c.height=112;const k=c.getContext('2d');k.fillStyle=farbe;k.fillRect(0,0,512,112);k.fillStyle='#fff';k.font='700 60px Arial,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(text,256,60,490);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,w*.22),new T.MeshBasicMaterial({map:t}));m.position.set(x,H(x,y)+hoch,-y);m.rotation.y=h+1.5708;const r=m.clone();r.rotation.y=Math.PI;m.add(r);r.position.set(0,0,0);sc.add(m);return m};
/* Imbiss */
const bude=c=>form(b=>{b(0,.55,0,.9,1.05,2,0xf1efe8);b(.05,1.12,0,1.05,.08,2.1,0x8a6a42);for(const z of[-.95,.95])b(-.35,1.6,z,.08,1.1,.08,0x777c82);for(let i=0;i<8;i++)b(.05,2.22,-.98+i*.28,1.45,.1,.28,i%2?c:0xf4f2ea)}),buden={fisch:bude(0x1f5f8a),eis:bude(0xd0566f)};
const towards=(x,y)=>{let b=null,e=1e9;for(const w of D.W)for(let i=1;i<w[2].length;i++){const[ax,ay]=w[2][i-1],[bx,by]=w[2][i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(qx-x,qy-y);if(d<e){e=d;b=[qx,qy]}}return b&&e<60?Math.atan2(b[1]-y,b[0]-x):-1.57};
for(const[x,y,art]of K.staende){const h=towards(x,y);setz(buden[art],x,y,h);schild(art==='eis'?'Eis':'Fischbrötchen',art==='eis'?'#b8405a':'#1f5f8a',...lokal(x,y,h,.8,0),h,2.05);platz(...lokal(x,y,h,-.75,0),h,'verkauf','steh');platz(...lokal(x,y,h,1.15,0),h+3.14,'schlange','steh');platz(...lokal(x,y,h,2,.1),h+3.14,'schlange','steh')}
/* Café */
const tisch=form(b=>{b(0,.72,0,.7,.05,.7,0xe8e4da);b(0,.36,0,.07,.72,.07,0x555a60);for(const s of[-1,1]){b(s*.72,.45,0,.42,.05,.42,0x8a6a42);b(s*.92,.75,0,.05,.6,.42,0x8a6a42);b(s*.72,.22,0,.34,.42,.34,0x555a60)}b(0,1.5,0,.04,1.55,.04,0x777c82);b(0,2.3,0,1.7,.07,1.7,0xc9483c);b(0,2.37,0,1,.07,1,0xf1efe8);b(.18,.8,.1,.09,.12,.09,0xf4f2ea);b(-.2,.79,-.08,.2,.07,.2,0xc9a15a)});
for(const[x,y]of K.tische){const h=towards(x,y)+1.57;setz(tisch,x,y,h);platz(...lokal(x,y,h,-.72,0),h,'cafe','sitz');platz(...lokal(x,y,h,.72,0),h+3.14,'cafe','sitz')}
/* Hafenfest / Flohmarkt */
let banner=null,wimpel=null;const titel=()=>K.festArt==='hafen'&&(o.tag()%2)?'Hafenfest':'Flohmarkt',banner2={};
if(K.fest){const[fx,fy]=K.fest,zelt=[0x1f5f8a,0xc9483c,0x2f7d5a,0xf2b134,0x6b4a8a].map(c=>form(b=>{b(0,.75,0,1.2,.08,2,0xc9a878);for(const[a,z]of[[-.55,-.95],[.55,-.95],[-.55,.95],[.55,.95]]){b(a,.37,z,.08,.74,.08,0x6b5a40);b(a,1.4,z,.06,1.3,.06,0x777c82)}b(0,2.1,0,1.45,.1,2.25,c);b(0,2.22,0,.9,.14,1.6,c);for(let i=0;i<6;i++)b((i%3-1)*.3,.92,-.75+i*.3,.22,.14+((i*7)%3)*.07,.2,[0xb23a3a,0x2f5c8a,0xd8c9a0,0x2a2624][i%4])}));
 (K.zelte||[]).forEach(([x,y],i)=>{const h=Math.atan2(fy-y,fx-x);setz(zelt[i%5],x,y,h);platz(...lokal(x,y,h,-.8,0),h,'verkauf','steh',{fest:1});platz(...lokal(x,y,h,1.2,.4),h+3.14,'fest','steh');platz(...lokal(x,y,h,1.4,-.7),h+2.8,'fest','steh')});
 wimpel=setz(form(b=>{for(const s of[-1,1])b(0,1.9,s*5,.1,3.8,.1,0x777c82);for(let i=0;i<24;i++){const z=-4.8+i*.42;b(0,3.62-Math.sin((i+.5)/24*3.14)*.5,z,.02,.22,.26,[0xc9483c,0xf2b134,0x1f5f8a,0x2f7d5a][i%4])}}),fx,fy,0,false);
 for(const n of['Hafenfest','Flohmarkt'])banner2[n]=schild(n,'#1f3f66',fx,fy,1.57,2.85,2.6)}
/* Bushaltestellen */
for(const f of D.FU)if(f[0]==='bus')for(const s of[-.9,.9]){const h=towards(f[1],f[2]),x=f[1]+Math.cos(h+1.57)*s-Math.cos(h)*.3,y=f[2]+Math.sin(h+1.57)*s-Math.sin(h)*.3;if(frei(o.GR,x,y,0))platz(x,y,h,'bus','steh')}
/* wann ist wo etwas los */
const aktiv=(p,s,regen)=>{const nass=regen>.15;switch(p.art){case'korb':case'tuch':case'spiel':return!nass&&s>=9&&s<19;case'cafe':return s>=8&&s<23&&!nass;case'verkauf':return s>=(p.fest?10:9)&&s<(p.fest?20:21);case'schlange':return s>=10&&s<21&&!nass;case'fest':return s>=10&&s<20;case'bus':return s>=6&&s<22}return true};
/* Möwen und Snacks */
const moewe=new T.Group(),mk=form(b=>{b(0,0,0,.42,.13,.14,0xf2f2ef);b(.24,.05,0,.14,.11,.1,0xf6f6f3);b(.34,.04,0,.09,.035,.035,0xd9a52a)}),mf=form(b=>b(0,0,.25,.16,.02,.5,0xb4bcc4)),fl=new T.Mesh(mf,mat),fr=new T.Mesh(mf,mat);fr.scale.z=-1;moewe.add(new T.Mesh(mk,mat),fl,fr);moewe.visible=false;sc.add(moewe);
let flug=null,snack=null,klau=20+R()*30,bt=0;
const stuerz=(ziel,text,danach)=>{if(flug)return;const a=R()*6.28;flug={t:0,a:[Math.cos(a)*14,9,Math.sin(a)*14],ziel,text,danach,da:false};moewe.visible=true};
function tick(now,dt,px,py){const s=std();
 if(K.fest){const n=titel();for(const k in banner2)banner2[k].visible=k===n;wimpel.visible=s>=8&&s<22}
 /* Ball zwischen zwei Spielern */
 ball.visible=false;for(let i=0;i<plaetze.length-1;i++){const a=plaetze[i];if(!a.ball)continue;const b=plaetze[i+1];if(!a.da||!b.da||Math.hypot(a.x-px,a.y-py)>60)continue;const u=Math.abs((now*.00055)%2-1);ball.visible=true;ball.position.set(a.x+(b.x-a.x)*u,H(a.x,a.y)+1.1+Math.sin(u*3.14)*1.1,-(a.y+(b.y-a.y)*u));break}
 if(snack){snack.t-=dt;if(snack.klau&&snack.t<snack.ab&&!flug){const art=snack.art;snack.klau=false;stuerz(()=>[o.pos()[0],o.pos()[1],1.5],`Eine Möwe hat dir ${art} geklaut!`,()=>{snack=null})}else if(snack.t<0){o.toast('Lecker!');snack=null}}
 klau-=dt;if(klau<0){klau=25+R()*40;const opfer=plaetze.filter(p=>p.da&&(p.art==='cafe'||p.art==='tuch')&&Math.hypot(p.x-px,p.y-py)<30);if(opfer.length){const p=opfer[R()*opfer.length|0];stuerz(()=>[p.x,p.y,p.pose==='lieg'?.3:1.1],null,()=>o.ruf(p,'He! Mein Brötchen!'))}}
 if(flug){flug.t+=dt;const[zx,zy,zh]=flug.ziel(),u=flug.t/1.6,w=u<1?1-u:u-1,hoch=H(zx,zy)+zh;moewe.position.set(zx+flug.a[0]*w*(u<1?1:-1),hoch+flug.a[1]*w*w,-(zy+flug.a[2]*w*(u<1?1:-1)));moewe.rotation.y=Math.atan2(flug.a[2],-flug.a[0]);const f=Math.sin(now*.02)*.7;fl.rotation.x=-f;fr.rotation.x=f;
  if(u>=1&&!flug.da){flug.da=true;if(flug.text)o.toast(flug.text,2600);flug.danach?.()}if(u>2){flug=null;moewe.visible=false}}}
function aktion(px,py,fuss,v){if(!fuss||snack||Math.abs(v)>.8)return null;const s=std();if(s<9||s>=21)return null;for(const[x,y,art]of K.staende)if(Math.hypot(px-x,py-y)<3.2){const preis=art==='eis'?2:4,was=art==='eis'?'Eis':'Fischbrötchen';if(o.geld()<preis)return null;return{t:`${was}: ${preis} €`,f:()=>{if(!o.zahle(preis))return;snack={t:9,ab:2+R()*5,art:art==='eis'?'das Eis':'das Fischbrötchen',klau:R()<.4};o.toast(`${was} gekauft`)}}}return null}
/* Foto vom Fest: einmal am Tag eine kleine Veröffentlichung */
function foto(px,py,hd){if(!K.fest)return;const dx=K.fest[0]-px,dy=K.fest[1]-py,d=Math.hypot(dx,dy),s=std();if(d>28||d<3||s<10||s>=20||(dx*Math.cos(hd)+dy*Math.sin(hd))/d<.6||o.P.festFoto===o.tag())return;o.P.festFoto=o.tag();o.plus(25);o.toast(`Foto vom ${titel()}: Die Inselzeitung zahlt 25 €`,3200)}
return{plaetze,aktiv,tick,aktion,foto,ort:K}}
