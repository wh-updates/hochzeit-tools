import * as T from 'three';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {wetter,sonne} from './wetter.js';
import {boden} from './boden.js';
import {baueStadt} from './stadt.js';
import {baueNatur} from './natur.js';
import {baueRad} from './rad.js';
import {baueLeben} from './leben.js';
import {baueAuftraege} from './auftraege.js';
import {baueVerkehr} from './verkehr.js';
import {baueFuss} from './fuss.js';
import {baueSturz} from './sturz.js';
import {bauePolizei} from './polizei.js';
import {baueSteuerung,bild} from './steuerung.js';
import {schonstart,einfach,sicher} from './start.js';
import {himmel as flachhimmel} from './stil.js';

/* ---------- Einstellungen ---------- */
const $=i=>document.getElementById(i),coarse=matchMedia('(pointer:coarse)').matches;
const lade=(k,d)=>{try{const v=localStorage.getItem('pb_'+k);return v===null?d:JSON.parse(v)}catch{return window['pb_'+k]??d}};
const merke=(k,v)=>{try{localStorage.setItem('pb_'+k,JSON.stringify(v))}catch{}};
if(coarse&&!lade('leicht1',false)){merke('leicht1',true);merke('grafik',0);merke('mini',true);merke('laden',false)}
if(coarse&&!lade('leicht3',false)){merke('leicht3',true);merke('meide',[]);merke('grafik',0);merke('mini',true);merke('not',1);merke('versuche',0);merke('mini0',false);merke('laden',false)}
/* erste Stufe nach Gerät wählen, danach passt sich das Spiel selbst an */
const AUTO=lade('auto',lade('grafik',null)===null||coarse);merke('auto',AUTO);
const geraet=()=>{if(coarse)return 0;let n='';try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext()}catch{return 0}
 const ram=navigator.deviceMemory||8,kerne=navigator.hardwareConcurrency||4;if(/swiftshader|llvmpipe|software|basic render/i.test(n)||ram<=2)return 0;if(/nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|arc\(?tm\)? [ab]\d|apple m\d/i.test(n)&&kerne>=6&&ram>=8)return 2;return kerne<=2?0:1};
const abgestuerzt=lade('laden',false);let Q=lade('grafik',null);if(Q===null){Q=geraet();merke('grafik',Q);if(!Q)merke('mini',true)}
if(abgestuerzt&&Q>0){Q--;merke('grafik',Q)}else if(abgestuerzt){merke('mini',true);merke('not',lade('mini0',false)?2:1);merke('mini0',true)}let stelle='Aufbau',schl=null;const MEIDE=lade('meide',[]);const mini=Q===0&&lade('mini',coarse),STIL=lade('stil',null)??(coarse||!Q?1:0),NOT=coarse||STIL||lade('schlicht',false)?mini?Math.max(1,lade('not',0)):1:mini?lade('not',0):0;
merke('laden',true);
const mon=new Date().getMonth(),auto=mon<2||mon>10?0:mon<5?1:mon<8?2:3,js=lade('zeit',-1),JZ=js<0?auto:js,UH=lade('uhr',12),WE=lade('wetter',0);
/* echte Sonne: Datum je Jahreszeit, Uhrzeit nach Wahl */
const zp=new Date();if(js>=0&&js!==auto)zp.setMonth([0,3,6,9][js],15);if(UH>=0)zp.setHours(UH,0,0,0);const son=sonne(zp),eg=son.el*180/Math.PI,LI=eg>6?0:eg>-3?1:2;
wetter(T,WE,Q);
/* q: Kennwerte je Grafikstufe */
const q=[{px:STIL?1.5:NOT>1?.8:mini?1:1.15,tex:256,weit:mini?STIL?340:240:380,fein:200,schatten:0,baum:STIL?mini?50:80:mini?0:22,cap:STIL?mini?22:40:mini?1:6,hecke:mini?18:32,gras:0,fenster:mini?14:30,kachel:STIL?mini?140:200:mini?25:70,imp:128,post:0},
{px:1.5,tex:1024,weit:900,fein:400,schatten:coarse?1024:2048,baum:55,cap:40,hecke:80,gras:16,fenster:75,kachel:230,imp:256,post:coarse?0:1},
{px:2,tex:1024,weit:1500,fein:520,schatten:4096,baum:85,cap:110,hecke:120,gras:26,fenster:120,kachel:420,imp:512,post:2}][Q];
if(STIL)q.post=0;const pxMax=Math.min(devicePixelRatio,STIL?2:Q?q.px:1.5),pxMin=Math.min(1,devicePixelRatio),pk='px'+Q+NOT+STIL;if(AUTO)q.px=Math.min(pxMax,Math.max(pxMin,lade(pk,q.px)));
const melde=(t,ms)=>{const d=document.createElement('div');d.className='msg';d.textContent=t;document.body.append(d);if(ms)setTimeout(()=>d.remove(),ms);return d};
addEventListener('error',e=>{try{if(gl?.[1].isContextLost())return}catch{}if(e.message)melde('Fehler: '+e.message)});addEventListener('unhandledrejection',e=>melde('Fehler: '+(e.reason?.message||e.reason)));
let ladeNr=0,ende=false;const fort=async t=>{if(ende)await new Promise(()=>{});stelle=t;$('lt').textContent=t;$('lb').style.width=Math.min(100,++ladeNr*10)+'%';await new Promise(r=>setTimeout(r,20))};

/* Eigener Webspace: beim Start nach einer neuen Fassung sehen und sie gleich einspielen */
const eigen=location.protocol==='https:'&&!/claude|anthropic/.test(location.hostname);
if(eigen){$('lt').textContent='Suche nach Neuerungen …';const f=fetch('./update.php?auto=1',{cache:'no-store'}).then(r=>r.json()).catch(()=>null),r=await Promise.race([f,new Promise(r=>setTimeout(()=>r('spaeter'),6000))]);if(r?.neu){merke('laden',false);$('lt').textContent='Neue Fassung '+r.version+' wird geladen …';location.reload();await new Promise(()=>{})}}
/* Kurzer technischer Bericht an den eigenen Webspace: nur Grafikchip, Stelle, Bildrate und Fassung */
let fass='?';fetch('./version.json',{cache:'no-store'}).then(r=>r.json()).then(d=>fass=d.version).catch(()=>{});
const bericht=t=>{if(eigen)try{fetch('./update.php?bericht=1',{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:`${fass} · ${t} · ${gpu} · Stufe ${Q}${mini?'s':''}${NOT}`.slice(0,500)}).catch(()=>{})}catch{}};
/* ---------- Szene ---------- */
/* Grafikspeicher der vorigen Seite kann noch belegt sein: mehrfach versuchen, dann mit Neustart-Knopf melden */
let gl=null;const leinwand=()=>{const c=document.createElement('canvas');const o={antialias:q.post===0&&(!(coarse&&Q===0)||STIL>0&&!lade('schlicht',false)),powerPreference:coarse?'default':'high-performance',alpha:false,stencil:false};return[c,c.getContext('webgl2',o)||c.getContext('webgl2',{antialias:false})]};
{const t0=performance.now(),frist=lade('versuche',0)||coarse?175e3:15e3;for(let i=0;!gl&&performance.now()-t0<frist;i++){const[c,g]=leinwand();if(g&&!g.isContextLost())gl=[c,g];else{const s=(performance.now()-t0)/1000;$('lt').textContent=s<8?'Grafik wird freigegeben …':'Das Gerät sperrt die Grafik nach einem Abbruch für etwa 2 Minuten. Es geht von selbst weiter … '+Math.round(s)+' s';$('lt').style.cssText='display:block;max-width:280px';await new Promise(r=>setTimeout(r,Math.min(4000,500+i*250)))}}$('lt').style.cssText=''}
if(!gl){merke('laden',false);merke('grafik',0);merke('mini',true);const d=melde('Der Browser gibt die Grafik gerade nicht frei. Bitte die Seite schließen und neu öffnen. Hilft das nicht, die App ganz beenden und eine Minute warten.'),b=document.createElement('button');b.textContent='Nochmal versuchen';b.style.cssText='display:block;margin:12px auto 0;background:#fff;color:#111';b.onclick=()=>location.reload();d.append(b);$('ld').querySelector('i').remove();$('lt').textContent='';await new Promise(()=>{})}
const ren=new T.WebGLRenderer({canvas:gl[0],context:gl[1]});
const freigeben=()=>{if(ende)return;ende=true;try{ren.setAnimationLoop(null);ren.dispose();ren.forceContextLoss();ren.domElement.width=ren.domElement.height=1}catch{}};
const neuLaden=()=>{$('set').classList.add('zu');merke('laden',false);freigeben();melde('Wird umgestellt …');setTimeout(()=>location.reload(),700)};
addEventListener('pagehide',freigeben);addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
const truebe=WE===1||WE===2;ren.setPixelRatio(Math.min(devicePixelRatio,q.px));ren.setSize(innerWidth,innerHeight);ren.toneMapping=STIL?T.LinearToneMapping:T.ACESFilmicToneMapping;const B0=STIL?[truebe?.86:.9,.95,1.5][LI]:[1.35+Math.max(0,20-eg)*.018,1.35,1.6][LI];ren.toneMappingExposure=B0;
ren.shadowMap.enabled=!!q.schatten;ren.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const gpu=(()=>{try{const g=ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)).slice(0,70)}catch{return'?'}})();
ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(ende)return;ende=true;ren.setAnimationLoop(null);const vs=lade('versuche',0)+1;merke('versuche',vs);merke('schlicht',true);merke(pk,null);merke('grafik',Math.max(0,Q-1));if(!Q){merke('mini',true);if(mini&&!schl)merke('not',Math.min(2,NOT+1))}if(schl&&!MEIDE.includes(schl))merke('meide',[...MEIDE,schl]);merke('laden',false);const grund=e.statusMessage?' · '+e.statusMessage:'';bericht('ABBRUCH '+stelle+grund+' · umgangen: '+(MEIDE.join(', ')||'nichts'));
 const letzte=!schl&&!Q&&mini&&NOT>1||vs>12,d=melde(letzte?'Die Grafik bricht auf diesem Gerät ab. Bitte schick Claude ein Bildschirmfoto hiervon:':'Problemstelle gefunden. Das Spiel umgeht sie und startet gleich neu …');
 if(letzte){merke('versuche',0);const k=document.createElement('small'),b=document.createElement('button');k.style.cssText='display:block;margin-top:10px';k.textContent=`Stelle: ${stelle}${grund} · Fassung ${fass} · Grafik: ${gpu} · Stufe ${Q}${mini?'s':''}${NOT}`;b.textContent='Nochmal versuchen';b.style.cssText='display:block;margin:12px auto 0;background:#ffc21a;color:#0b0f13';b.onclick=()=>location.reload();d.append(k,b);$('ld')?.remove()}else setTimeout(()=>location.reload(),2500)});
const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,innerWidth/innerHeight,.12,q.weit*1.6);
const nebel=[truebe?0xa9b2ba:STIL?0xb4dcf4:[0xb9cbd9,0xc3d3e0,0xbcd0e2,0xc6cdd2][JZ],0xc9a992,0x0b111b][LI];sc.fog=new T.Fog(nebel,q.weit*.1,q.weit*(truebe?.75:1));if(STIL)sc.fog.color.multiplyScalar(1/B0);sc.background=sc.fog.color.clone();
const el=LI===2?.6:Math.max(son.el,.05),sa=LI===2?2.4:Math.atan2(-Math.cos(son.az),Math.sin(son.az)),bk=LI===1?.889:.819,su=sa/2/Math.PI+.5;
const sd=new T.Vector3(Math.cos(sa)*Math.cos(el),Math.sin(el),Math.sin(sa)*Math.cos(el));
const sun=new T.DirectionalLight(LI===1?0xffb070:LI===2?0x8fa8d8:JZ===0?0xffe0b8:0xfff0da,[(truebe?.45:3.9)*Math.min(1,.55+eg/45),truebe?.7:2.6,.12][LI]);sc.add(sun,sun.target);
if(q.schatten){sun.castShadow=true;sun.shadow.mapSize.set(q.schatten,q.schatten);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;const s=sun.shadow.camera,e=Q===2?70:45;Object.assign(s,{left:-e,right:e,top:e,bottom:-e,near:1,far:500});s.updateProjectionMatrix();}
let sun2=null;if(Q>0&&q.schatten&&!coarse){const s=sun.shadow.camera,e=Q===2?24:20;Object.assign(s,{left:-e,right:e,top:e,bottom:-e});s.updateProjectionMatrix();sun2=new T.DirectionalLight(sun.color,sun.intensity);sun2.castShadow=true;sun2.shadow.mapSize.set(2048,2048);sun2.shadow.bias=-.0008;sun2.shadow.normalBias=.35;Object.assign(sun2.shadow.camera,{left:-190,right:190,top:190,bottom:-190,near:1,far:900});sun2.shadow.camera.updateProjectionMatrix();sun2.shadow.autoUpdate=false;sc.add(sun2,sun2.target)}
const TL=new T.TextureLoader(),laden=[],rohbild=TL.load.bind(TL);TL.load=(u,ok,p,no)=>{let f;laden.push(new Promise(r=>f=r));return rohbild(u,t=>{if(NOT)sicher(t);ok?.(t);f()},p,e=>{no?.(e);f()})};const jpg=(n,srgb=true,rep=true)=>{const t=TL.load('./tex/'+(Q?'':'klein/')+n+'.jpg');if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Q?8:4;return t};
const himmel=STIL?null:jpg(LI===1?'himmel_abend':'himmel_tag',true,false);if(himmel){himmel.wrapS=T.RepeatWrapping;himmel.offset.x=.5+bk-su}const [fHim,wolken]=STIL?flachhimmel(T,STIL,LI,truebe,nebel,B0):[];
const dome=new T.Mesh(new T.SphereGeometry(1,48,24,0,Math.PI*2,0,Math.PI*.53125),new T.MeshBasicMaterial({map:himmel,side:T.DoubleSide,fog:false,depthWrite:false,color:new T.Color().setScalar(LI===2?.03:truebe?.5:.95)}));
dome.scale.set(-q.weit*1.4,q.weit*1.4,q.weit*1.4);dome.renderOrder=-10;dome.frustumCulled=false;
if(STIL){dome.material=fHim;wolken.scale.setScalar(q.weit*1.36);sc.add(wolken)}else dome.material.onBeforeCompile=s=>{s.uniforms.nb={value:new T.Color(nebel)};s.vertexShader='varying float vH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');s.fragmentShader='varying float vH;uniform vec3 nb;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(nb,diffuseColor.rgb,smoothstep(.0,.16,vH)'+(truebe?'*.12':'')+');')};
sc.add(dome);
const scheibe=new T.Mesh(new T.CircleGeometry(q.weit*.012,24),new T.MeshBasicMaterial({color:new T.Color().copy(sun.color).multiplyScalar(14),fog:false,depthWrite:false}));scheibe.renderOrder=-9;scheibe.visible=LI<2&&WE!==1&&WE!==2;scheibe.frustumCulled=false;sc.add(scheibe);

/* ---------- Daten ---------- */
await fort('Karten werden geladen …');
const holJson=async n=>{const r=await fetch('./'+n);if(!r.ok)throw Error(n+' '+r.status);return r.json()};
const [D,RA,ME,HL,FR,FEIN]=await Promise.all([holJson('stadt.json'),holJson('raster.json'),holJson('mensch.json'),holJson('himmelslicht.json'),holJson('frau.json'),Q>0?holJson('feinhoehe.json'):null]);
const rolle=(e,u)=>{const w=e.width,s=Math.round(u*w),d=new e.data.constructor(e.data.length);for(let y=0;y<e.height;y++)for(let x=0;x<w;x++)for(let c=0;c<4;c++)d[(y*w+((x+s)%w+w)%w)*4+c]=e.data[(y*w+x)*4+c];return d};
const ed=new RGBELoader().parse(Uint8Array.from(atob(HL[['tag','abend','nacht'][LI]]),c=>c.charCodeAt(0)).buffer),envT=new T.DataTexture(rolle(ed,su-bk),ed.width,ed.height,T.RGBAFormat,ed.type);envT.minFilter=envT.magFilter=T.LinearFilter;envT.flipY=true;envT.needsUpdate=true;
if(!NOT){envT.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(ren);sc.environment=pm.fromEquirectangular(envT).texture;pm.dispose()}envT.dispose();
const buf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const HD=new Int16Array(buf(RA.H));
const auspack=async s=>!window.DecompressionStream?(await import('three/addons/libs/fflate.module.js')).unzlibSync(new Uint8Array(buf(s))):new Uint8Array(await new Response(new Blob([buf(s)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
const GR=await auspack(RA.R);
const HG=(i,j)=>HD[j*761+i]/100;
/* Geländemodell im 1-m-Raster (ab Mittel) */
let FH=null;if(FEIN){const a=await auspack(FEIN.F),n=3800*3600;FH=new Int16Array(n);for(let j=0,k=0;j<3600;j++){let r=0;for(let i=0;i<3800;i++,k++){const z=a[k]|a[k+n]<<8;r+=(z>>>1)^-(z&1);FH[k]=r+(j?FH[k-3800]:0)}}}
function H0(x,y){if(!FH)return H5(x,y);const a=Math.max(0,Math.min(3798.999,x+1899.5)),b=Math.max(0,Math.min(3598.999,y+2099.5)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*3800+i;return((FH[k]*(1-u)+FH[k+1]*u)*(1-v)+(FH[k+3800]*(1-u)+FH[k+3801]*u)*v)/50}
function H5(x,y){const a=Math.max(0,Math.min(759.999,(x+1900)/5)),b=Math.max(0,Math.min(719.999,(y+2100)/5)),i=a|0,j=b|0,u=a-i,v=b-j,sw=HG(i,j),se=HG(i+1,j),nw=HG(i,j+1),ne=HG(i+1,j+1);return v>u?sw+v*(nw-sw)+u*(ne-nw):sw+u*(se-sw)+v*(ne-se)}
/* Raster 1 m: Bits 0-2 Untergrund, 4 fest, 5 Hecke */
const zelle=(x,y)=>{const i=Math.floor(x+1900),j=Math.floor(y+2100);return i<0||j<0||i>=3800||j>=3600?0:GR[j*3800+i]};
const H=(x,y)=>{const z=zelle(x,y);return z&64?Math.max(H0(x,y),1.05-D.Z0):H0(x,y)+(Q>0&&z&128?.1:0)};
const X={bodenEinfach:MEIDE.some(x=>x.startsWith('P Boden')),rohbild,sicher,vorsicht:lade('schlicht',false),stil:STIL,schlicht:!!NOT,mini,T,H0,WE,eg,sd,FR,sun,zp,truebe,sc,ren,cam,D,RA,H,zelle,q,Q,JZ,LI,jpg,TL,buf,fort,nebel,coarse};
const teile=[],ab=n=>{const l=teile.at(-1);if(l)l[2]=sc.children.length;teile.push([n,sc.children.length,1e9])};ab('Boden');const B=await boden(X);await fort('Häuser werden gebaut …');ab('Häuser');const S=baueStadt(X);await fort('Bäume wachsen …');ab('Bäume');const N=baueNatur(X);await fort('Das Lastenrad wird montiert …');ab('Rad');const RAD=baueRad(X,ME);X.setz=(x,y,an)=>{const i=Math.floor(x+1900),j=Math.floor(y+2100);if(i<0||j<0||i>=3800||j>=3600)return;GR[j*3800+i]=an?GR[j*3800+i]|16:GR[j*3800+i]&~16};X.S=S;X.B=B;await fort('Leute kommen auf die Straße …');ab('Leute');const LEB=baueLeben(X,ME);const VERK=baueVerkehr(X),FUSS=baueFuss(X,{ME,RAD,melden:t=>melde(t,2600)}),STURZ=baueSturz(X,RAD),nach=f=>STURZ.nach(f,dtB);let dtB=0,kv=[0,0],POL=null;

/* ---------- Bedienung ---------- */
let ZULAD=0,MASSE=112,px=0,py=0,hd=0,v=0,delta=0,over=false,sicht=lade('sicht',0),sturz=0,strecke=0,neig=0,rueck=0,buckel=0,letzt=3,moved=false,hdK=0,erst=true,schieb=false,sitzt=null,fuss=false,typ='last',farbe=0,foto=false,rennt=false,ziehT=-1e9,L=2,VX=1.45,punkte=[[1.75,0],[1.45,.3],[1.45,-.3],[.7,.33],[.7,-.33],[-.1,.25],[-.1,-.25],[-.85,0]],schritt=0,gang=3,schmutz=lade('schmutz',0),kratzer=lade('kratzer',0),rutsch=0,rzeit=0,steh=0;const LAD=lade('ladung',25),HAND=lade('schaltung',0),GANG=[2.1,2.7,3.4,4.2,5.2,6.4,7.8];
MASSE=112+LAD;const stick={x:0,y:0},bv={g:0,n:-.1},masse=()=>MASSE=typ==='last'?112+LAD+ZULAD:90+ZULAD;let AUF=null;const strassen=[];for(const w of D.W)if(!w[4])w[2].forEach((p,i)=>strassen.push({x:p[0],y:p[1],w:w[2],i,n:w[3]}));
function go(x,y,h){erst=true;if(h!==undefined){if(sturz){STURZ.ab();sturz=0}px=x;py=y;hd=hdK=bv.g=h;v=0;return}let b,bd=1e9;for(const r of strassen){const d=(r.x-x)**2+(r.y-y)**2;if(d<bd){bd=d;b=r}}const s=b.w[b.i+1]?1:-1,p=b.w[b.i+s];px=b.x;py=b.y;hd=hdK=Math.atan2(p[1]-py,p[0]-px);if(zelle(px,py)&16){px+=Math.cos(hd)*3;py+=Math.sin(hd)*3}v=0;delta=0;sturz=0;STURZ.ab();bv.g=hd;VERK.neuStart()}
const key={},set=$('set');let HUD=null;
const uebersicht=()=>{over=!over;if(!over&&moved){moved=false;go(px,py)}$('rueck').hidden=!over};$('rueck').onclick=uebersicht;
const begehbar=(x,y)=>{for(const[a,b]of[[.27,0],[-.27,0],[0,.27],[0,-.27]]){const z=zelle(x+a,y+b);if(z&48||(z&7)===6&&!(z&64))return false}return true};
const setzeRad=(t,f)=>{typ=t;farbe=f;RAD.setzTyp(t,t==='stadt'?f:undefined);L=t==='last'?2:1.1;VX=t==='last'?1.45:.56;punkte=t==='last'?P_LAST:P_STADT;masse()};
/* Sturz: Fahrer fliegt vom Rad, Fußgänger wird umgeworfen */
const stuerze=(o={})=>{if(sturz||over)return;sturz=99;foto&&kameraZu();sitzt=null;const c=Math.cos(hd),s=Math.sin(hd),av=Math.abs(v);let vx=c*v,vy=s*v,hoch=.4,dreh=.1,nick=0,seite=Math.random()<.5?-1:1;
 if(o.auto){const a=o.auto;vx=vx*.35+a.avx*.8;vy=vy*.35+a.avy*.8;const l=Math.hypot(vx,vy)||1,k=Math.max(1,Math.min(9,l)/l*(l<2?2/l:1));vx*=Math.min(k,9/l);vy*=Math.min(k,9/l);hoch=1.1+Math.min(1.6,l*.16);dreh=-.55;seite=Math.sign(a.avx*s-a.avy*c)||seite}
 else if(o.wand){hoch=.9+av*.09;dreh=.38;nick=Math.min(2.6,av*.36);vx*=.85;vy*=.85}
 else{seite=-(Math.sign(delta)||seite);hoch=-.1;dreh=.12;vx+=s*seite*1.1;vy-=c*seite*1.1}
 if(!fuss){kratzer=Math.min(1,kratzer+(o.auto?.2:.18));merke('kratzer',kratzer);buckel=.05}
 STURZ.los({f:fuss?FUSS.m:RAD.FIG,x:px,y:py,vx,vy,hoch,dreh,auto:o.auto?.auto,rad:fuss?null:{seite,nick,kipp:-neig}});const zuFuss=fuss;STURZ.zurueck(f=>FUSS.g.add(f.mensch));
 STURZ.dann(e=>{sturz=0;v=0;delta=0;neig=0;kv=[0,0];STURZ.blende(e.P,.6,e.rad);if(zuFuss){px=e.x;py=e.y;hd=e.h;for(let r=.4;!begehbar(px,py)&&r<4;r+=.4)for(let a=0;a<6.28;a+=.6)if(begehbar(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r)){px=e.x+Math.cos(a)*r;py=e.y+Math.sin(a)*r;break}}});
 if(o.wand)v=0;rums(av);LEB.schreck?.(px,py,18);AUF?.sturz?.();navigator.userActivation?.hasBeenActive&&navigator.vibrate?.([140,60,80])};
let rac=null;const rums=st=>{try{rac=rac||new(window.AudioContext||window.webkitAudioContext)();if(rac.state!=='running')return;const t=rac.currentTime,b=rac.createBuffer(1,rac.sampleRate*.5|0,rac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*9);const q=rac.createBufferSource(),f=rac.createBiquadFilter(),g=rac.createGain();q.buffer=b;f.type='lowpass';f.frequency.value=620;g.gain.value=Math.min(.7,.3+st*.05);q.connect(f).connect(g).connect(rac.destination);q.start(t);for(const[z,w]of[[1310,.02],[1870,.09],[990,.2]]){const o=rac.createOscillator(),k=rac.createGain();o.frequency.value=z;o.type='triangle';k.gain.setValueAtTime(.06,t+w);k.gain.exponentialRampToValueAtTime(.0006,t+w+.35);o.connect(k).connect(rac.destination);o.start(t+w);o.stop(t+w+.4)}}catch{}};
const absteigen=()=>{if(over||sturz||foto||STURZ.blendet())return;
 if(!fuss){if(Math.abs(v)>2.2)return;const P=STURZ.punkte(RAD.FIG);STURZ.blende(P,.75,true);FUSS.rein(typ,farbe,px,py,hd,typ==='last');const c=Math.cos(hd),s=Math.sin(hd);for(const o of[.75,-.75,1.1,-1.1,1.6,-1.6,0]){const x=px-s*o,y=py+c*o;if(!o||begehbar(x,y)){px=x;py=y;break}}fuss=true;v=0;delta=0;neig=0;bv.g=hd;bv.n=-.1;erst=true;HUD.bild('ab','rad','Aufsteigen')}
 else{const e=FUSS.nah(px,py);if(!e)return;sitzt=null;STURZ.blende(STURZ.punkte(FUSS.m),.75,true);FUSS.weg(e);setzeRad(e.typ,e.farbe);px=e.x;py=e.y;hd=hdK=e.h;v=0;delta=0;fuss=false;rennt=false;erst=true;zg=H(px,py);HUD.bild('ab','f','Absteigen')}};
const kameraAuf=ziel=>{if(over||sturz)return;if(!fuss){v=Math.abs(v)<2.2?0:v;absteigen();if(!fuss)return}sitzt=null;foto=true;v=0;set.classList.add('zu');AUF.zu();if(ziel){bv.g=Math.atan2(ziel[1]-py,ziel[0]-px);bv.n=Math.max(-.35,Math.min(.3,Math.atan2(ziel[2]-H(px,py)-1.66,Math.hypot(ziel[0]-px,ziel[1]-py))))}else bv.n=0;FUSS.sucher(true)},kameraZu=()=>{foto=false;FUSS.sucher(false);erst=true};FUSS.zuKnopf(kameraZu);
/* Umsehen: über das Bild wischen, mit zwei Fingern oder Mausrad zoomen */
{const c=ren.domElement,f=new Map();let ab_=0;c.style.touchAction='none';c.addEventListener('pointerdown',e=>{if(!fuss&&!foto)return;f.set(e.pointerId,[e.clientX,e.clientY]);try{c.setPointerCapture(e.pointerId)}catch{}ab_=0});c.addEventListener('pointermove',e=>{const p=f.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(f.size===2&&foto){const[a,b]=[...f.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ab_)FUSS.zoomSetz((d-ab_)*.25);ab_=d;return}const k=cam.fov/62*(4.2/Math.max(420,Math.min(innerWidth,innerHeight)*1.5));bv.g-=dx*k;bv.n=Math.max(-1.1,Math.min(foto?1.2:.75,bv.n-dy*k));ziehT=performance.now()});
const l=e=>{f.delete(e.pointerId);ab_=0};c.addEventListener('pointerup',l);c.addEventListener('pointercancel',l);c.addEventListener('lostpointercapture',l);addEventListener('wheel',e=>{if(foto)FUSS.zoomSetz(-Math.sign(e.deltaY)*5)},{passive:true})}
const setzen=()=>{sitzt=sitzt?null:LEB.bank(px,py);if(sitzt)LEB.setzeDich(sitzt)},kamera=()=>{sicht=(sicht+1)%2;merke('sicht',sicht)},klingel=()=>LEB.klingel(px,py),menue=()=>{AUF?.zu();set.classList.toggle('zu')};
const hoch=()=>gang=Math.min(6,gang+1),runter=()=>gang=Math.max(0,gang-1);
{const k=document.createElement('header'),x=document.createElement('button');k.append('Putbus 3D',x);x.innerHTML=bild('x','24px');x.setAttribute('aria-label','Menü schließen');x.onclick=menue;set.append(k)}
const titel=t=>{const e=document.createElement('h2');e.textContent=t;set.append(e)},knopf=(t,f,zu,wo=set)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();if(zu)menue()};wo.append(b);return b};
titel('Hinfahren');{const o=document.createElement('div');o.className='orte';set.append(o);const nach=(...a)=>()=>{if(over)uebersicht();go(...a)};knopf('Circus',nach(0,-115),1,o);knopf('Markt',nach(-460,-90),1,o);knopf('Theater',nach(-357,-189),1,o);if(D.station)knopf('Bahnhof',nach(...D.station),1,o);knopf('Hafen',nach(1591,-1387),1,o);knopf('Übersicht',uebersicht,1,o)}
titel('Einstellungen');
const wahl=(t,k,opt,akt)=>{const l=document.createElement('label'),s=document.createElement('select');s.id='s_'+k;l.append(t,s);for(const[w,n]of opt){const o=document.createElement('option');o.value=w;o.textContent=n;s.append(o)}s.value=akt;s.onchange=()=>{if(k==='grafik'&&+s.value===-2){merke('auto',true);merke('meide',[]);merke('grafik',null);merke('schlicht',false);merke('not',0);merke('versuche',0);if(coarse){merke('grafik',0);merke('mini',true)}}else if(k==='grafik'){merke('auto',false);merke('schlicht',false);merke('mini',+s.value<0);merke('not',0);merke('versuche',0);merke('mini0',false);merke(k,Math.max(0,+s.value))}else merke(k,+s.value);try{sessionStorage.setItem('pb_pos',JSON.stringify([px,py,hd]))}catch{}neuLaden()};set.append(l)};
wahl('Grafik','grafik',[[-2,'Automatisch'],[-1,'Sparsam'],[0,'Niedrig'],[1,'Mittel'],[2,'Hoch']],AUTO?-2:mini?-1:Q);wahl('Stil','stil',[[0,'Echt'],[1,'Flach'],[2,'Klötzchen']],STIL);wahl('Jahreszeit','zeit',[[-1,'Nach Datum'],[0,'Winter'],[1,'Frühling'],[2,'Sommer'],[3,'Herbst']],js);wahl('Uhrzeit','uhr',[[-1,'Echte Uhrzeit'],[8,'8 Uhr'],[9,'9 Uhr'],[10,'10 Uhr'],[12,'12 Uhr'],[14,'14 Uhr'],[15,'15 Uhr'],[16,'16 Uhr'],[18,'18 Uhr'],[20,'20 Uhr'],[22,'22 Uhr']],UH);wahl('Wetter','wetter',[[0,'Trocken'],[1,'Regen'],[2,'Schnee'],[3,'Raureif']],WE);
wahl('Ladung','ladung',[[0,'Leer'],[25,'25 kg'],[60,'60 kg'],[100,'100 kg']],LAD);wahl('Schaltung','schaltung',[[0,'Automatik'],[1,'Von Hand']],HAND);titel('Rad');knopf('Mein Lastenrad holen',()=>{if(over)uebersicht();if(!fuss){if(typ==='last')return;v=0;absteigen()}for(const r of FUSS.raeder.filter(r=>r.typ==='last'))FUSS.weg(r);const c=Math.cos(bv.g),s=Math.sin(bv.g);let x=px,y=py;for(const d of[1.6,1.2,-1.6,2.4,-2.4])if(begehbar(px-s*d,py+c*d)){x=px-s*d;y=py+c*d;break}FUSS.rein('last',0,x,y,bv.g,true)},1);knopf('Fotoalbum',()=>FUSS.album(),1);knopf('Waschen und reparieren',()=>{schmutz=kratzer=0;merke('schmutz',0);merke('kratzer',0)},1);if(document.fullscreenEnabled)knopf('Vollbild an oder aus',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})},1);
/* Handy: Querformat. Im Browser geht das nur im Vollbild und nach einem Tippen, die App dreht sich ab 1.3 selbst */
if(coarse&&Math.min(screen.width,screen.height)<700){const wv=/; wv\)/.test(navigator.userAgent),hoch_=()=>innerHeight>innerWidth;let hin=false;const quer=async()=>{if(wv||document.fullscreenElement&&!hoch_())return;try{if(!document.fullscreenElement&&!matchMedia('(display-mode:fullscreen)').matches)await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}try{await screen.orientation.lock('landscape')}catch{if(hoch_()&&!hin){hin=true;melde('Dreh dein Handy ins Querformat. Tut sich nichts, schalte die automatische Drehung ein.',5000)}}};
addEventListener('pointerup',()=>quer(),{once:true,capture:true});if(wv&&hoch_())melde('Fürs Querformat: automatische Drehung am Handy einschalten oder App-Version 1.3 installieren.',7000)}
const info=document.createElement('small');set.append(info);
HUD=baueSteuerung({D,key,hand:!!HAND,tun:{foto:()=>kameraAuf(AUF.motiv()),stick:(x,y)=>{stick.x=x;stick.y=y},klingel,absteigen,setzen,kamera,menue,hoch,runter,karte:uebersicht,auftraege:()=>AUF.liste()}});
AUF=baueAuftraege(X,{ME,RAD,lade,merke,tun:{polizei:()=>POL,kamera:z=>kameraAuf(z),last:kg=>{ZULAD=kg;masse();FUSS.erneuern()},reparieren:()=>{schmutz=kratzer=0;merke('schmutz',0);merke('kratzer',0)},menueZu:()=>set.classList.add('zu')}});
POL=bauePolizei(X,{ME,VERK,toast:AUF.toast,zahle:n=>AUF.zahle(n),gefasst:()=>AUF.gefasst()});let personT=0;X.vorfall=(k,t)=>{POL.melde(k);if(k==='person'&&t>4.4&&performance.now()-personT>2500){personT=performance.now();setTimeout(()=>stuerze({wand:1}),0)}};
const wasd={w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight',' ':'ArrowDown'},kn=e=>wasd[e.key.length===1?e.key.toLowerCase():e.key]||e.key;
addEventListener('keydown',e=>{if(e.target.tagName==='SELECT'||e.key==='Enter'&&e.target.tagName==='BUTTON')return;if(foto){if(e.key==='Escape'||e.key==='p')kameraZu();else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)FUSS.ausloesen()}else if(e.key==='+')FUSS.zoomSetz(8);else if(e.key==='-')FUSS.zoomSetz(-8);return}const k=kn(e);if(k.startsWith('Arrow'))e.preventDefault();key[k]=true;HUD.druck(k,true);if(e.repeat)return;const t={c:[kamera,'kamera'],k:[klingel,'klingel'],e:[hoch,'plus'],q:[runter,'minus'],f:[absteigen,'ab'],p:[()=>kameraAuf(AUF.motiv()),'foto'],b:[setzen,'bank'],m:[uebersicht],j:[()=>AUF.liste(),'auftraege'],Enter:[()=>AUF.handeln()],Escape:[menue]}[e.key];if(t&&!(e.key==='b'&&!sitzt&&!(fuss&&LEB.bank(px,py)))){t[0]();if(t[1])HUD.blitz(t[1])}});addEventListener('keyup',e=>{key[kn(e)]=false;HUD.druck(kn(e),false)});addEventListener('blur',()=>{for(const k in key){key[k]=false;HUD.druck(k,false)}});

/* ---------- Bild ---------- */
let comp=null,blur=null;
if(q.post){const[{EffectComposer},{RenderPass},{ShaderPass},{OutputPass},{GTAOPass}]=await Promise.all(['EffectComposer','RenderPass','ShaderPass','OutputPass','GTAOPass'].map(n=>import('three/addons/postprocessing/'+n+'.js')));
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});comp=new EffectComposer(ren,rt);comp.setPixelRatio(ren.getPixelRatio());comp.setSize(innerWidth,innerHeight);comp.addPass(new RenderPass(sc,cam));
if(q.post>1){const ao=new GTAOPass(sc,cam,innerWidth,innerHeight);ao.updateGtaoMaterial({radius:.6,distanceExponent:1.5,thickness:1.2,scale:1.1,samples:10});ao.blendIntensity=.85;const alt=ao.overrideVisibility;ao.overrideVisibility=function(){alt.call(this);const c=this._visibilityCache;this.scene.traverse(o=>{if(o.userData.ohneAO){if(!c.has(o))c.set(o,o.visible);o.visible=false}})};comp.addPass(ao)}
blur=new ShaderPass({uniforms:{tDiffuse:{value:null},k:{value:0},so:{value:new T.Vector3(.5,.5,0)},sf:{value:sun.color.clone()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float k;uniform vec3 so,sf;varying vec2 u;
void main(){vec2 d=u-vec2(.5,.52);float r=dot(d,d);vec4 c=vec4(0.);for(int i=0;i<8;i++)c+=texture2D(tDiffuse,u-d*(float(i)/8.)*k*r);c/=8.;
if(so.z>.01){vec2 s=(so.xy-u)/26.;float g=0.,w=1.;float j=fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5453);vec2 p=u+s*j;for(int i=0;i<24;i++){vec3 t=texture2D(tDiffuse,clamp(p,.001,.999)).rgb;g+=min(3.,max(0.,max(t.r,max(t.g,t.b))-1.6))*w;w*=.965;p+=s;}c.rgb+=sf*g*.02*so.z;float bl=max(0.,1.-length((u-so.xy)*vec2(1.6,1.))*1.7);c.rgb+=sf*bl*bl*.16*so.z;}
float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=mix(vec3(l),c.rgb,.94);c.rgb*=1.-r*.38;c.rgb=mix(c.rgb,c.rgb*vec3(1.03,1.,.95),smoothstep(.0,.8,l));gl_FragColor=c;}`});comp.addPass(blur);comp.addPass(new OutputPass())}
addEventListener('resize',()=>{ren.setSize(innerWidth,innerHeight);comp?.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

const sp=new T.Vector3();let bel=1;
/* ---------- Fahrphysik ---------- */
const GRAV=9.81,ROLL=[.05,.045,.018,.007,.016,.01,.4,.007],RUETTEL=[.0045,.006,.003,.0012,.004,.0025,0,0];
const P_LAST=[[1.75,0],[1.45,.3],[1.45,-.3],[.7,.33],[.7,-.33],[-.1,.25],[-.1,-.25],[-.85,0]],P_STADT=[[.9,0],[.5,.26],[.5,-.26],[-.1,.25],[-.1,-.25],[-.85,0]];
function treffer(x,y,h){const c=Math.cos(h),s=Math.sin(h);let f=0,he=0,hv=0,nx=0,ny=0;for(const[a,b]of punkte){const X=x+c*a-s*b,Y=y+s*a+c*b,z=zelle(X,Y);if(z&16||(z&7)===6&&!(z&64)){f++;const mx=Math.floor(X)+.5,my=Math.floor(Y)+.5;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(!(zelle(mx+i,my+j)&16)&&(zelle(mx+i,my+j)&7)!==6){nx+=i;ny+=j}}else if(z&32){he++;if(a>VX-.1)hv++}}const l=Math.hypot(nx,ny)||1;return{f,he,hv,nx:nx/l,ny:ny/l}}
/* Gehen: Richtung nach dem Blick, an Wänden entlanggleiten */
function gehe(dt){if(POL.haelt()&&foto)kameraZu();if(foto||POL.haelt()||sturz||STURZ.blendet()){v=0;return}let x=stick.x||(key.ArrowRight?1:0)-(key.ArrowLeft?1:0),y=stick.y||(key.ArrowUp?1:0)-(key.ArrowDown?1:0),l=Math.min(1,Math.hypot(x,y));if(sitzt){v=0;if(l>.3)sitzt=null;return}
 const g=zelle(px,py)&7,soll=l<.08?0:(key.Shift?4.4:.55+l*1.15)*(g===6?.6:1)*(WE===2?.85:1);v+=(soll-v)*Math.min(1,dt*(soll>v?6:9));if(v<.03)v=0;
 if(l>.08){const r=bv.g+Math.atan2(-x,y),d=Math.atan2(Math.sin(r-hd),Math.cos(r-hd));hd+=d*Math.min(1,dt*10);if(performance.now()-ziehT>900&&y>-.35)bv.g+=Math.atan2(Math.sin(hd-bv.g),Math.cos(hd-bv.g))*Math.min(1,dt*(1.1+Math.abs(x)*.9))}
 const dx=Math.cos(hd)*v*dt,dy=Math.sin(hd)*v*dt;if(begehbar(px+dx,py+dy)||!begehbar(px,py)){px+=dx;py+=dy}else if(begehbar(px+dx,py))px+=dx;else if(begehbar(px,py+dy))py+=dy;else v*=.3;
 px=Math.max(-1880,Math.min(1880,px));py=Math.max(-2080,Math.min(1480,py));letzt=g;strecke+=v*dt;gangP+=v*dt*5.4;LEB.leute(px,py,hd,0)}
function fahr(dt){
 if(sturz){v*=Math.exp(-3.2*dt);if(v>.05){const x=px+Math.cos(hd)*v*dt,y=py+Math.sin(hd)*v*dt;if(treffer(x,y,hd).f<=treffer(px,py,hd).f){px=x;py=y}else v=0}if(STURZ.phase()==='heb'){const x=px-Math.cos(hd)*dt*1.4,y=py-Math.sin(hd)*dt*1.4;if(treffer(px,py,hd).f||treffer(px+Math.cos(hd),py+Math.sin(hd),hd).f)if(treffer(x,y,hd).f<=treffer(px,py,hd).f){px=x;py=y}}return}
 if(STURZ.blendet()){v=0;return}
 if(POL.haelt()){v*=Math.exp(-5*dt);if(v<.05)v=0;const x=px+Math.cos(hd)*v*dt,y=py+Math.sin(hd)*v*dt;if(treffer(x,y,hd).f<=treffer(px,py,hd).f){px=x;py=y}delta*=Math.exp(-6*dt);strecke+=v*dt;return}
 const st=(key.ArrowLeft?1:0)-(key.ArrowRight?1:0),av=Math.abs(v),g0=zelle(px,py)&7;
 if(sitzt){v=0;if(key.ArrowUp||key.ArrowDown||st){sitzt=null}return}
 /* Haftung: Laub, nasses Pflaster, Schnee und Reif */
 const gl=WE===2?(g0===3?.42:.5):WE===3?(g0===4?.45:.7):WE===1?(g0===4?.52:g0===1?.45:.78):g0===1&&(JZ===3||JZ===0)?.72:1,amax=(g0===3||g0===5?6.2:5)*gl;
 const dm=Math.min(typ==='last'?.98:.86,Math.atan(L*amax/Math.max(.01,v*v))),ziel=st*dm,rate=(av<1?2.4:4.2)*dt;delta+=Math.max(-rate,Math.min(rate,ziel-delta));
 const c=Math.cos(hd),s=Math.sin(hd),steig=(H(px+c,py+s)-H(px-c,py-s))/2,g=zelle(px,py)&7;
 let F=-MASSE*GRAV*steig;const tret=key.ArrowUp;
 if(schieb){v+=((tret?1.4:key.ArrowDown?-.8:0)-v)*Math.min(1,dt*5);if(Math.abs(v)<.03)v=0;F=0}
 const eff=k=>{const c=av/GANG[k]*60;return av<1.2?Math.max(.35,1.25-k*.16):Math.max(.18,Math.exp(-(((c-72)/42)**2)))};if(!HAND&&!schieb){let b=gang;for(let k=0;k<7;k++)if(eff(k)>eff(b)+.06)b=k;gang=b}
 if(tret&&!schieb)F+=Math.min(270*eff(gang)+40,470*eff(gang)/Math.max(1,av));
 const wd=LEB.wind(px,py),geg=wd.x*c+wd.y*s;
 const wid=MASSE*GRAV*ROLL[g]+.42*Math.max(0,(v-geg))*Math.abs(v-geg)*(schieb?0:1)-(v>.5&&v<geg?.42*(geg-v)**2:0);
 if(schieb){}else if(key.ArrowDown){if(v>.15){F-=Math.min(MASSE*(g===3||g===5?4.4:2.9)*gl,590);rueck=.35}else{rueck-=dt;if(rueck<=0){F=0;v+=(-.9-v)*Math.min(1,dt*4)}else{F=0;v=0}}}
 else if(v<-.05&&!tret&&!schieb){v*=Math.exp(-5*dt);F=0}
 if(Math.abs(v)<.12&&!tret&&!key.ArrowDown){v=0;F=0}
 if(st&&av>4.2)F-=Math.sign(v)*MASSE*1.15*Math.min(1,(av-4.2)/2);/* in Kurven etwas Tempo herausnehmen */
 let a=F/MASSE;const vor=v;v+=a*dt;if(v!==0&&!schieb)v-=Math.sign(v)*Math.min(Math.abs(v),wid/MASSE*dt);if(key.ArrowDown&&vor>0&&v<0)v=0;
 /* Hinterrad verliert Haftung */
 const quer=v*v*Math.abs(Math.tan(delta))/L,haft=(g===3||g===5?6.4:5.2)*gl,brems=key.ArrowDown&&v>2.2&&gl<.8;const wegr=!schieb&&av>2.4&&(quer>haft*.96&&gl<.8||brems);rutsch+=((wegr?(Math.sign(delta)||1)*(brems?.2:.34):0)-rutsch)*Math.min(1,dt*(wegr?3.2:5));rzeit=wegr?rzeit+dt:Math.max(0,rzeit-dt*2);if(rzeit>1.15&&av>4.2&&Math.abs(delta)>.04){rzeit=0;rutsch=0;stuerze();return}
 if(!schieb&&av>1)hd+=(wd.x*-s+wd.y*c)*wd.boe*.0016*dt*60*.25;
 /* gelenkt wird nur beim Rollen: Gierrate = v/L*tan(Lenkwinkel) */
 const nh=hd+v/L*Math.tan(delta)*dt,nx=px+Math.cos(nh)*v*dt,ny=py+Math.sin(nh)*v*dt;
 const t=treffer(nx,ny,nh),t0=treffer(px,py,hd);
 if(t.hv&&!t0.hv&&v>3.4&&!schieb){stuerze({wand:1});return}
 if(t.he>t0.he||t.he>1)v*=Math.exp(-(t.he>1?9:4)*dt);
 if(t.f>t0.f){const vn=-(Math.cos(hd)*t.nx+Math.sin(hd)*t.ny)*v;
  if(vn>2.3&&!schieb){stuerze({wand:1});return}
  if(vn<Math.abs(v)*.72&&av>.4){const tx=-t.ny,ty=t.nx,r=Math.sign(tx*Math.cos(hd)+ty*Math.sin(hd))||1,w=Math.atan2(ty*r,tx*r);let dd=w-hd;dd=Math.atan2(Math.sin(dd),Math.cos(dd));hd+=dd*Math.min(1,dt*7);v*=Math.exp(-2.2*dt);const qx=px+tx*r*v*dt+t.nx*.6*dt,qy=py+ty*r*v*dt+t.ny*.6*dt;if(treffer(qx,qy,hd).f<=t0.f){px=qx;py=qy}else v*=.6}
  else v=-v*.12}
 else{hd=nh;px=nx;py=ny}
 px=Math.max(-1880,Math.min(1880,px));py=Math.max(-2080,Math.min(1480,py));
 const kante=(letzt===5)!==(g===5)&&[3,4,5].includes(g)&&[3,4,5].includes(letzt);if(kante&&av>.5)buckel=.016;letzt=g;strecke+=v*dt;schritt+=v*dt*4.3;const mt=WE===1||WE===2?1.8:1;if([0,1,2].includes(g)&&av>.5)schmutz=Math.min(1,schmutz+av*dt*.0022*mt);const pm=LEB.leute(px,py,hd,v);if(pm<1)v*=pm;S.stoss(px,py,hd,v,k=>{v*=k;POL.melde('ding')})}

/* ---------- Ablauf ---------- */
let radnah=null,augeZ=0,gangP=0,steigG=0,nachziehen=null,bankDa=false,zg=0,f2=-1e9,f2x=0,f2y=0,last=performance.now(),lt=-1e9,cur='',fps=60,ks=new T.Vector3(),ang=9;const tmp=new T.Vector3(),blick=new T.Vector3();
/* Schärfe laufend an die Leistung anpassen: Ziel sind mindestens 30, auf starken Geräten 60 Bilder je Sekunde */
let mz=0,mn=0,lang=0,gut=0,pxA=ren.getPixelRatio(),decke=pxMax,vorher=0,gemerkt=false;
const schaerfe=p=>{pxA=p;ren.setPixelRatio(p);if(comp){comp.setPixelRatio(p);comp.setSize(innerWidth,innerHeight)}merke(pk,Math.round(p*100)/100)};
function anpassen(roh){if(!AUTO||document.hidden||roh>.5||over)return;mz+=roh;mn++;if(mz<2.5)return;const f=mn/mz;mz=mn=0;
 if(vorher&&f<45){decke=vorher;schaerfe(vorher);vorher=0;gut=0;return}vorher=0;
 if(f<28){gut=0;if(++lang<2)return;lang=0;if(pxA>pxMin+.01)schaerfe(Math.max(pxMin,pxA*.85));else if(f<24&&!gemerkt){gemerkt=true;if(!STIL){merke('stil',1);melde('Ab dem nächsten Start läuft der flache Stil, damit es flüssig bleibt.',5000)}else if(Q>0){merke('grafik',Q-1);if(Q===1)merke('mini',coarse)}else if(!mini)merke('mini',true);else if(NOT<2){merke('schlicht',true);merke('not',2)}}}
 else{lang=0;if(f>52&&pxA<decke-.02){if(++gut>=2){gut=0;const p=pxA;schaerfe(Math.min(decke,pxA*1.2));vorher=p}}else gut=0}}
function step(now){anpassen((now-last)/1000);const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;fps+=(1/dt-fps)*.05;
 if(over){const w=key.ArrowUp?70:key.ArrowDown?-30:0;hd+=((key.ArrowLeft?1:0)-(key.ArrowRight?1:0))*dt*1.4;if(w){px+=Math.cos(hd)*w*dt;py+=Math.sin(hd)*w*dt;moved=true}}else if(fuss)gehe(dt);else{for(let r=dt;r>0;r-=.0167)fahr(Math.min(r,.0167))}
 const c=Math.cos(hd),s=Math.sin(hd),hz=H(px,py),vorn=(H(px+c*VX,py+s*VX)*2+H(px+c*(VX+.4),py+s*(VX+.4))+H(px+c*(VX-.4),py+s*(VX-.4)))/4,hint=(H(px-c*.55,py-s*.55)*2+H(px-c*.95,py-s*.95)+H(px-c*.15,py-s*.15))/4,steig0=Math.atan2(vorn-hint,VX+.55),steig=steigG+=(steig0-steigG)*Math.min(1,dt*(letzt===3||letzt===5?11:6)),g=letzt;
 const neu=Math.atan(v*v*Math.tan(delta)/L/GRAV);neig+=(neu-neig)*Math.min(1,dt*7);buckel*=Math.exp(-9*dt);
 const ru=RUETTEL[g]*Math.min(1,Math.abs(v)/4),rt=(Math.sin(strecke*2.9)+Math.sin(strecke*4.7+1)*.7+Math.sin(strecke*7.9)*.35)*ru+buckel*Math.sin(now*.05);
 const zz=hint+(vorn-hint)*.55/(VX+.55)+.02;zg=Math.abs(zz-zg)>1.5?zz:zg+(zz-zg)*Math.min(1,dt*(g===3||g===5?14:8));RAD.root.visible=!fuss;dtB=dt;const lauf=STURZ.tick(dt,px,py,hd),mi=STURZ.mitte(),vk=Math.min(1,dt*(lauf?5:3));kv[0]+=((mi?mi[0]-px:0)-kv[0])*vk;kv[1]+=((mi?mi[1]-py:0)-kv[1])*vk;const ich1=sicht===1&&!lauf;if(!fuss)RAD.setze({nach:ich1?null:nach,fall:STURZ.rad(),x:px-Math.cos(hd)*0,y:py,z:zg+rt,hd:hd+rutsch*(v>0?1:0),steig:steig+rt*.35,schieb:false,sitzt:false,schritt,gang:GANG[gang],steht:false,schmutz,kratzer,neig:neig+rutsch*.35,delta,v,strecke,dt,tret:key.ArrowUp&&!sturz&&!schieb,sturz,st:(key.ArrowLeft?1:0)-(key.ArrowRight?1:0),ich:ich1&&!over,now});
 if(!lauf||!fuss)FUSS.setze({nach:foto||ich1?null:nach,an:fuss&&!sitzt&&!over,ich:foto||ich1,x:px,y:py,h:hd,v,dt,blick:fuss?Math.max(-.9,Math.min(.9,Math.atan2(Math.sin(bv.g-hd),Math.cos(bv.g-hd))))*.5:0});
 const cx=px+kv[0],cy=py+kv[1];
 if(over){cam.fov=55;cam.position.set(px,hz+(cam.aspect<1?330:230),-py+(cam.aspect<1?190:150));cam.lookAt(px,hz,-py)}
 else if(sitzt){LEB.bankblick(cam,sitzt,now)}
 else if(fuss&&(foto||ich1)){if(erst){augeZ=H(px,py);erst=false}augeZ+=(H(px,py)-augeZ)*Math.min(1,dt*10);const w=foto?0:Math.sin(gangP)*.014*Math.min(1,Math.abs(v));cam.position.set(px+Math.cos(bv.g)*.1,augeZ+1.66+w,-py-Math.sin(bv.g)*.1);cam.up.set(0,1,0);const cn=Math.cos(bv.n);cam.lookAt(tmp.set(cam.position.x+Math.cos(bv.g)*cn,cam.position.y+Math.sin(bv.n),cam.position.z-Math.sin(bv.g)*cn));cam.fov=foto?2*Math.atan(Math.tan((cam.aspect<1?33:25)*Math.PI/180)/FUSS.zoom())*180/Math.PI:cam.aspect<1?74:64}
 else if(fuss){const cn=Math.cos(bv.n),port=cam.aspect<1,ab=port?3.9:3.3;let d=ab;for(let k=.6;k<=ab;k+=.3)if(zelle(cx-Math.cos(bv.g)*k*cn,cy-Math.sin(bv.g)*k*cn)&16){d=Math.max(1,k-.35);break}ang+=(d-ang)*Math.min(1,dt*(d<ang?14:3));const kx=cx-Math.cos(bv.g)*ang*cn-Math.sin(bv.g)*-.28,ky=cy-Math.sin(bv.g)*ang*cn+Math.cos(bv.g)*-.28;if(erst){augeZ=H(cx,cy);ang=d;erst=false}augeZ+=(H(cx,cy)-augeZ)*Math.min(1,dt*7);tmp.set(kx,Math.max(H(kx,ky)+.25,augeZ+1.62-Math.sin(bv.n)*ang),-ky);cam.position.copy(tmp);cam.up.set(0,1,0);cam.lookAt(blick.set(cx+Math.sin(bv.g)*.28,augeZ+1.42+Math.max(0,bv.n)*1.2,-cy+Math.cos(bv.g)*.28));cam.fov=port?60:54}
 else if(ich1){RAD.auge(cam,delta,neig);cam.fov=cam.aspect<1?78:68}
 else{const dh=Math.atan2(Math.sin(hd-hdK),Math.cos(hd-hdK));hdK+=dh*Math.min(1,dt*(2.2+Math.abs(v)*.25));const port=cam.aspect<1,ab=port?4.9:4.1,ho=port?2.35:2.0;let d=ab;for(let k=1.2;k<=ab;k+=.4)if((zelle(cx-Math.cos(hdK)*k,cy-Math.sin(hdK)*k)&16)){d=Math.max(1.9,k-.5);break}ang+=(d-ang)*Math.min(1,dt*(d<ang?12:3));
  const kx=cx-Math.cos(hdK)*ang,ky=cy-Math.sin(hdK)*ang;tmp.set(kx,Math.max(H(kx,ky)+.7,hz+ho*(.6+.4*ang/ab)),-ky);if(erst){ks.copy(tmp);erst=false}ks.y+=(tmp.y-ks.y)*Math.min(1,dt*8);ks.x=tmp.x;ks.z=tmp.z;cam.position.copy(ks);
  const vx=cx+Math.cos(hdK)*4,vy=cy+Math.sin(hdK)*4;blick.set(vx,hz*.4+H(vx,vy)*.6+1.15,-vy);cam.lookAt(blick);cam.fov=(port?62:56)+Math.min(9,Math.abs(v)*.9)}
 cam.updateProjectionMatrix();dome.position.copy(cam.position);if(wolken){wolken.position.copy(cam.position);wolken.rotation.y=now*3e-6}dome.rotation.y=Math.sin(now*4e-6)*.12;scheibe.position.copy(cam.position).addScaledVector(sd,q.weit*1.25);scheibe.lookAt(cam.position);
 sc.fog.near=over?600:q.weit*.1;sc.fog.far=over?1800:q.weit;const fw=over?2400:q.weit*1.6;if(cam.far!==fw){cam.far=fw;cam.near=over?5:.12;cam.updateProjectionMatrix()}
 /* Schatten rasterstabil */
 const e=48/2048,vo=sun2?9:18;sun.target.position.set(Math.round((px+c*vo)/e)*e,hz,Math.round((-py-s*vo)/e)*e);sun.position.copy(sun.target.position).addScaledVector(sd,220);sun.shadow.radius=(now*.001)%4000;
 if(sun2&&(now-f2>900||Math.hypot(px-f2x,py-f2y)>12)){f2=now;f2x=px;f2y=py;sun2.target.position.set(px+c*70,hz,-py-s*70);sun2.position.copy(sun2.target.position).addScaledVector(sd,420);sun2.shadow.needsUpdate=true}
 if(now-lt>220){lt=now;B.lade(px,py,over);S.lod(px,py,over,cam);N.lod(px,py,over);LEB.lod(px,py,over);nachziehen?.();bankDa=fuss&&!!LEB.bank(px,py);FUSS.zeigeRaeder(px,py,over);radnah=fuss?FUSS.nah(px,py):null;if(Math.random()<.02)merke('schmutz',schmutz);let n='',bd=400;for(const r of strassen){if(!r.n)continue;const d=(r.x-px)**2+(r.y-py)**2;if(d<bd){bd=d;n=r.n}}if(n)cur=n;if(!set.classList.contains('zu'))info.textContent=`${Math.round(fps)} Bilder/s · Schärfe ${Math.round(pxA*100)} % · ${B.stand()} · ${(ren.info.render.triangles/1e3|0)}k Dreiecke`}
 B.zeit(now/1000);B.spiegel(over);S.tick(dt,now);{const p_=POL.tick({dt,now,px,py,hd,v,over,fuss,cam,sturz}),u=VERK.tick({dt,now,px,py,hd,v,over,fuss,cam,sturz})||p_;if(u&&!sturz){const ich_=Math.hypot(u.avx,u.avy)<Math.abs(v)*.7;if(u.rel>(fuss?2.2:1.7)){POL.melde(u.polizei?'wagen':'auto',ich_&&!fuss);stuerze({auto:u})}const x=px+u.x,y=py+u.y;if(begehbar(x,y)){px=x;py=y}}}
 LEB.tick({dt,now,px,py,hd,v,over,g:letzt,sturz,schieb:fuss,mund:fuss?FUSS.mund:RAD.mund,delta,rutsch,cam,neig,strecke,sitzt});AUF.tick({px,py,hd,v,dt,now,over,sturz});N.zeit(now/1000,cam);HUD.zeige({fuss,radnah:!!radnah,raeder:FUSS.raeder,polizei:POL.punkte(),flucht:POL.aktiv(),weg:AUF.weg(),ziel:AUF.ziel(),px,py,hd,v:Math.round(Math.abs(v)*3.6),gang:gang+1,schieb,over,ort:cur,bank:bankDa||!!sitzt,schwach:Q===0},now);
 if(comp){sp.copy(sd).multiplyScalar(500).add(cam.position);cam.updateMatrixWorld();const vz=cam.getWorldDirection(tmp).dot(sd);sp.project(cam);const an_=LI===2||truebe||over||vz<=.05?0:Math.max(0,1-Math.max(0,Math.hypot(sp.x,sp.y)-.8)/.7);blur.uniforms.so.value.set(sp.x*.5+.5,sp.y*.5+.5,an_);bel+=((1-.22*an_*Math.max(0,vz))-bel)*Math.min(1,dt*1.6);ren.toneMappingExposure=B0*bel;blur.uniforms.k.value=over?0:Math.min(.42,Math.max(0,Math.abs(v)-4)*.055);comp.render(dt)}else ren.render(sc,cam);
 if(foto){const b=AUF.imBild(cam);FUSS.info(b===null?cur:b?'Motiv im Bild':'Such das Motiv: '+(AUF.motiv()?'wisch zum Umsehen':''));FUSS.aufnehmen(cur,()=>{if(b){kameraZu();AUF.fotoFertig()}else if(b===false)AUF.toast('Das Motiv war nicht im Bild')})}}
let pos;try{pos=JSON.parse(sessionStorage.getItem('pb_pos'));sessionStorage.removeItem('pb_pos')}catch{}
if(pos)go(...pos);else go(0,-115);
Object.assign(window,{POL,STURZ,stuerze,VERK,FUSS,bv,stick,kameraAuf,kameraZu,rad:setzeRad,zu:()=>({fuss,typ,foto,sitzt:!!sitzt,nah:!!radnah}),AUF,step,go,X,LEB,RAD,setz:o=>{if('v'in o)v=o.v;if('schmutz'in o)schmutz=o.schmutz;if('kratzer'in o)kratzer=o.kratzer},absteigen,probe:()=>({schieb,gang,rutsch,schmutz,x:px,y:py,hd,v,delta,sturz,neig,g:letzt,cls:zelle(px,py),fest:treffer(px,py,hd).f,tris:ren.info.render.triangles,calls:ren.info.render.calls,tex:ren.info.memory.textures,kacheln:B.stand()}),drive:(k,w)=>key[k]=w,flip:uebersicht,cams:k=>sicht=k});
/* Hauptspeicher entlasten: feste Formen liegen danach nur noch im Grafikspeicher */
{const leer=function(){this.array=null};sc.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry.boundingSphere&&!o.frustumCulled)return;const g=o.geometry;if(!g.attributes.position||g.isInstancedBufferGeometry||g.attributes.position.count<3000)return;if(!g.boundingSphere)g.computeBoundingSphere();for(const k in g.attributes)g.attributes[k].onUpload(leer)});D.B=null;D.KE=null;for(const k in RA)RA[k]=null}
/* Als App nutzbar und Hinweis auf neue Fassung (nur auf dem eigenen Webspace) */
{const vz=document.createElement('small');set.append(vz);fetch('./version.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{vz.textContent='Fassung '+d.version+(NOT>1?' · Minimalstufe':'')+' · '+gpu;if(!eigen)return;navigator.serviceWorker?.register('./sw.js').catch(()=>{});let da=d.version;const pr=()=>fetch('./update.php?auto=1',{cache:'no-store'}).catch(()=>{}).then(()=>fetch('./version.json',{cache:'no-store'})).then(r=>r.json()).then(n=>{if(n.version!==da){da=n.version;const m=melde('Fassung '+n.version+' ist da.'),b=document.createElement('button');b.textContent='Neu laden';b.style.cssText='display:block;margin:12px auto 0;background:#ffc21a;color:#0b0f13';b.onclick=neuLaden;m.append(b)}}).catch(()=>{});setInterval(pr,300000);addEventListener('visibilitychange',()=>document.hidden||pr())}).catch(()=>{})}
if(NOT)nachziehen=einfach(sc,LI,truebe,NOT>1,teile);
if(coarse||NOT){$('lt').textContent='Grafik wird vorbereitet …';const ok=await schonstart(ren,sc,cam,teile,step,(a,n,f,z='')=>{stelle=(a==='T'?'Bild ':'')+n+(z?' '+z:'');schl='TPW'.includes(a)?a+' '+n:null;$('lb').style.width=f*100+'%'},()=>comp?comp.render(.016):ren.render(sc,cam),MEIDE,laden);schl=null;if(!ok)await new Promise(()=>{})}
stelle='Fahrt';setTimeout(()=>{if(!ende){merke('versuche',0);merke('mini0',false);bericht('LÄUFT '+Math.round(fps)+' Bilder/s · Schärfe '+Math.round(pxA*100)+' % · Stil '+STIL+' · umgangen: '+(MEIDE.join(', ')||'nichts'))}},20000);await fort('Fertig');ren.setAnimationLoop(step);setTimeout(()=>{if(ende)return;$('ld')?.remove();merke('laden',false);if(abgestuerzt&&Q<2)melde('Beim letzten Start gab es ein Problem, deshalb läuft jetzt eine leichtere Grafikstufe.',5000)},1200);
