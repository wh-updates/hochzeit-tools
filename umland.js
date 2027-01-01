import {durchgang} from './durchgang.js';
/* Die ganze Insel rund um die Ortskarte: 1-km-Kacheln, laden beim Fahren unsichtbar nach */
import{ausWerkstatt}from'./bauten.js';const X0=-1900,X1=1900,Y0=-2100,Y1=1500;
/* Straßen der geladenen Kacheln, für Minikarte und Straßennamen */
export const umWege=new Set();
export const aussen=(x,y)=>x<X0+1||x>X1-1||y<Y0+1||y>Y1-1;
export async function baueUmland({T,sc,ORT,Z0,Q,coarse,JZ,STIL,jpg}){let NAT=null;
 let O,IDX,BR;try{[O,IDX,BR]=await Promise.all(['orte','index','bruecken'].map(n=>fetch(`./umland/${n}.json`,{cache:'no-cache'}).then(r=>r.json())))}catch{return null}
 const o=O[ORT||''];if(!o||!self.DecompressionStream)return null;const H_=IDX.h||{},[OE,ON]=o,da=new Set(IDX.kacheln),K=new Map(),R=coarse?600:Q>1?2100:1500,N=200,S=5;
 const tl=new T.TextureLoader(),rund=(a,b)=>`${a}_${b}`;
 const innen=(x,y)=>x>X0&&x<X1&&y>Y0&&y<Y1;
 /* was die Ortskarte schon zeigt, wird hier ausgespart */
 const spar=m=>{const alt=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{alt?.call(m,s,r);s.vertexShader='varying vec3 vU;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wU=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwU=instanceMatrix*wU;\n#endif\nvU=(modelMatrix*wU).xyz;}');s.fragmentShader='varying vec3 vU;\n'+s.fragmentShader.replace('void main() {',`void main() {\nif(vU.x>${X0}.&&vU.x<${X1}.&&vU.z>${-Y1}.&&vU.z<${-Y0}.)discard;`)};const k=m.customProgramCacheKey?.()||'';m.customProgramCacheKey=()=>'um'+k+(m.userData.art||'');return m};
 /* Häuser: Wände hell nach Haustyp, Fenster entstehen im Shader */
 /* Korn im Nahbereich, damit das 1-m-Luftbild nicht verschwimmt */
 const korn=m=>{m.userData.art='korn';m.onBeforeCompile=s=>{s.fragmentShader=`float kh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+1.),f.x),f.y);}\n`+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float nah=1.-smoothstep(25.,90.,length(vViewPosition));diffuseColor.rgb*=1.+nah*((kn(vU.xz*7.)-.5)*.3+(kn(vU.xz*.9)-.5)*.22);}').replace(coarse?'/*handy*/':'#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(kn(vU.xz*2.3)-.65)*.5,.35,1.);').replace(coarse?'/*handy*/':'#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float nah=1.-smoothstep(8.,35.,length(vViewPosition));float h=(kn(vU.xz*9.)*.014+kn(vU.xz*27.)*.005)*nah;vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));}')};return spar(m)};
 const haus=new T.MeshStandardMaterial(Object.assign({roughness:.95,metalness:0},{vertexColors:true,side:T.DoubleSide}));haus.userData.art='haus';
 haus.onBeforeCompile=s=>{s.vertexShader='attribute vec2 wuv;varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=wuv;');s.fragmentShader='varying vec2 vW;float glas;\nfloat hk(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
glas=0.;
if(vW.x>=0.&&vW.y<30.){vec2 z=vec2(mod(vW.x,2.6),mod(vW.y,2.9));float f=step(.75,z.x)*step(z.x,1.85)*step(.95,z.y)*step(z.y,2.3);float r=step(.67,z.x)*step(z.x,1.93)*step(.87,z.y)*step(z.y,2.38);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82),r);glas=f*(1.-max(step(abs(z.x-1.3),.035),step(abs(z.y-1.9),.035)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.4,.52),glas);diffuseColor.rgb*=1.-.35*step(.76,z.y)*step(z.y,.87)*step(.62,z.x)*step(z.x,1.98);if(vW.y<.45)diffuseColor.rgb*=.55;
{/* Putz und Ziegelfugen */float ro=step(.12,diffuseColor.r-diffuseColor.g),zi=max(step(fract(vW.y/.25),.12),step(fract((vW.x+step(.5,fract(vW.y/.5))*.25)/.5),.07))*ro*(1.-f)*(1.-r);float na=1.-smoothstep(20.,60.,length(vViewPosition));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.68,.62),zi*.55*na);diffuseColor.rgb*=1.+(hk(vW*9.)-.5)*.14*na*(1.-f);}}
else if(vW.x>=0.&&vW.y>99.){/* Kirchenmauer: nur Backstein */float zi=max(step(fract(vW.y/.25),.12),step(fract((vW.x+step(.5,fract(vW.y/.5))*.25)/.5),.07));float na=1.-smoothstep(20.,60.,length(vViewPosition));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.68,.62),zi*.4*na*step(.12,diffuseColor.r-diffuseColor.g));diffuseColor.rgb*=1.+(hk(vW*9.)-.5)*.14*na;}
else if(vW.x<0.){/* Dachziegelreihen */float nd=1.-smoothstep(40.,160.,length(vViewPosition)),rh=fract(vU.y/.34);diffuseColor.rgb*=1.-nd*(.3*step(rh,.22)+(hk(floor(vec2(vU.x+vU.z,vU.y)*vec2(3.3,2.94)))-.5)*.22);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.04,glas);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.9,glas);')};spar(haus);
 const weg=korn(new T.MeshStandardMaterial(Object.assign({roughness:.95,metalness:0},{vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})));
 if(!STIL&&jpg){const TX=n=>({value:jpg(n+'_d')}),U={tPutz:TX('plaster'),tZiegel:TX('brick'),tDach:TX('roof'),tTeer:TX('asphalt'),tKies:TX('gravel'),tStein:TX('sett')};
  const dazu=(m,key,f)=>{const alt=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{alt.call(m,s,r);Object.assign(s.uniforms,U);f(s)};m.customProgramCacheKey=()=>key};
  /* Relief aus der Helligkeit der Textur */
  const relief='\n{float na=1.-smoothstep(12.,45.,length(vViewPosition));vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1),hh=th*.02*na;normal=normalize(abs(det)*normal-sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2));}';
  dazu(haus,'um-haus-tex',s=>{s.fragmentShader=s.fragmentShader.replaceAll('zi*.55*na','0.').replace('zi*.4*na*step','0.*step').replace('diffuseColor.rgb*=1.-nd*(','diffuseColor.rgb*=1.-0.*nd*(');s.fragmentShader='uniform sampler2D tPutz,tZiegel,tDach;float th=0.;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`{bool dach=vW.x<0.&&vW.x>-1.5;float ro=step(.12,vColor.r-vColor.g);vec2 wp=dach?vec2(vU.x+vU.z,vU.y*1.7)/2.6:vec2(vW.x,vW.y)/(ro>.5?2.2:3.);
   vec3 a=texture2D(tDach,wp).rgb,b=texture2D(tZiegel,wp).rgb,c=texture2D(tPutz,wp).rgb;vec3 tx=vW.x<-1.5?c/.371:dach?a/.423:ro>.5?b/vec3(.433,.193,.101):c/.371;
   diffuseColor.rgb*=mix(vec3(1.),tx,(1.-glas)*(dach?.9:ro>.5?.75:.8));th=(1.-glas)*dot(tx,vec3(.33));}\n#include <roughnessmap_fragment>`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+relief)});
  dazu(weg,'um-weg-tex',s=>{s.vertexShader='attribute float wart;varying float vArt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvArt=wart;');s.fragmentShader='uniform sampler2D tTeer,tKies,tStein;varying float vArt;float th=0.;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 a=texture2D(tTeer,vU.xz/4.).rgb/.224,b=texture2D(tKies,vU.xz/2.).rgb/vec3(.425,.402,.349),c=texture2D(tStein,vU.xz/2.).rgb/vec3(.235,.205,.148);vec3 tx=vArt<.5?a:vArt<1.5?b:vArt<2.5?c:mix(b,vec3(1.),.5);diffuseColor.rgb*=tx;th=dot(tx,vec3(.33));}`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+relief)})}
 /* 0 Winter, 1 Frühling, 2 Sommer, 3 Herbst; Nadelbäume bleiben grün */
 const lf=[[0x6d6252,0x34502f],[0x628a3c,0x3c5c34],[0x47702f,0x34522e],[0x9a7428,0x34502f]][JZ];
 /* Baumformen: Laubkrone aus drei Ballen, Nadelbaum aus zwei Kegeln */
 const zus=gs=>{const p=[],n=[];for(const g of gs){const a=g.index?g.toNonIndexed():g;p.push(...a.attributes.position.array);n.push(...a.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
 const ballen=(r,x,y,z)=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.24*Math.sin(p.getX(i)*23+p.getY(i)*17+p.getZ(i)*31);p.setXYZ(i,p.getX(i)*k+x,p.getY(i)*k+y,p.getZ(i)*k+z)}g.computeVertexNormals();return g};
 const kr=[zus([ballen(.3,0,.66,0),ballen(.22,.17,.52,.07),ballen(.2,-.15,.56,-.12)]),zus([new T.ConeGeometry(.24,.6,8).translate(0,.5,0),new T.ConeGeometry(.17,.45,8).translate(0,.78,0)])];
 /* Fernformen: nur wenige Dreiecke */
 const fern=[new T.IcosahedronGeometry(.36,0).translate(0,.62,0),new T.ConeGeometry(.26,.85,5).translate(0,.55,0)];
 const stamm=new T.CylinderGeometry(.02,.035,.5,6).translate(0,.25,0);
 const km=lf.map(c=>spar(new T.MeshStandardMaterial(Object.assign({roughness:.95,metalness:0},{color:c})))),sm=spar(new T.MeshStandardMaterial(Object.assign({roughness:.95,metalness:0},{color:0x5a4a38})));
 const WAND=[[233,228,216],[214,196,160],[176,104,82],[226,208,176],[199,206,204],[236,232,226],[162,92,70],[216,180,150]];
 const FARBE={0:0x4b4d51,1:0x8d7a5c,2:0x767069,3:0x9b9890},GRUND={0:3,1:2,2:5,3:4};
 /* Höhe genau auf den Dreiecken des 10-m-Gitters, damit Wege nie im Boden verschwinden */
 const hoeheK=(k,x,y)=>{const u=Math.max(0,Math.min(99.999,(x-k.ox)/10)),v=Math.max(0,Math.min(99.999,(y-k.oy)/10)),i=u|0,j=v|0,a=u-i,b=v-j,h=k.h,p=j*2*(N+1)+i*2,sw=h[p],se=h[p+2],nw=h[p+2*(N+1)],ne=h[p+2*(N+1)+2];return(b>a?sw+b*(nw-sw)+a*(ne-nw):sw+a*(se-sw)+b*(ne-se))/10-Z0};
 const kachelAn=(x,y)=>K.get(rund(Math.floor((x+OE)/1000),Math.floor((y+ON)/1000)));
 const hoehe=(x,y)=>{const k=kachelAn(x,y),g=k?.h?hoeheK(k,x,y):-Z0,b=bruecke(x,y);return b&&(b.L>500&&!unten||g+Z0<.3||b.z-g<2.2&&b.z-g>-1.5||oben&&b.z>g)?b.z:g};
 /* Auf kurzen Brücken bleibt oben, wer über das Brückenende kam; wer unten quert, bleibt unten */
 let oben=false,drin=false,unten=false;const lage=(x,y)=>{const b=bruecke(x,y);if(!b){oben=drin=unten=false;return}const k=kachelAn(x,y);if(!k?.h)return;const g=hoeheK(k,x,y),d=b.z-g;if(Math.abs(d)<2.2)oben=true;/* wer von der Seite unter eine hohe, lange Brücke läuft, bleibt unten */if(!drin){drin=true;unten=b.L>500&&d>3&&g+Z0>=.3}};
 const zelle=(x,y)=>{if(bruecke(x,y))return 3;const k=kachelAn(x,y);if(!k?.g)return 0;const i=Math.floor(x-k.ox),j=Math.floor(y-k.oy);return i<0||j<0||i>999||j>999?0:k.g[j*1000+i]};
 function fuelle(g,x0,y0,x1,y1,x2,y2,w,nur){const a=Math.max(0,Math.floor(Math.min(x0,x1,x2))),b=Math.min(999,Math.ceil(Math.max(x0,x1,x2))),c=Math.max(0,Math.floor(Math.min(y0,y1,y2))),d=Math.min(999,Math.ceil(Math.max(y0,y1,y2))),F=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!F)return;for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const x=i+.5,y=j+.5,u=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/F,v=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/F;if(u>=0&&v>=0&&u+v<=1&&!(nur&&nur(g[j*1000+i]&7)))g[j*1000+i]=w}}
 /* Brücken: eigene Fahrbahn in echter Höhe, mit Geländer und Pfeilern */
 const BH=new Map();let deck=null;
 {const N_=[[],[]],GR_=[[],[]],col=new T.Color();let P=N_[0],C=N_[1];const quad=(a,b,c,d,f)=>{col.set(f);for(const v of[a,b,c,c,b,d]){P.push(...v);C.push(col.r,col.g,col.b)}};
  for(const[w,L,q]of BR||[]){/* die Rügenbrücke bleibt auch im Ortsgebiet sichtbar */[P,C]=L>2000?GR_:N_;let weg=0;for(let i=0;i+5<q.length;i+=3){const ax=q[i]-OE,ay=q[i+1]-ON,az=q[i+2]-Z0,bx=q[i+3]-OE,by=q[i+4]-ON,bz=q[i+5]-Z0,l=Math.hypot(bx-ax,by-ay);if(!l)continue;const nx=-(by-ay)/l*w/2,ny=(bx-ax)/l*w/2,v=(x,y,z,s,h=0)=>[x+nx*s,z+h,-(y+ny*s)];
    quad(v(ax,ay,az,1,.14),v(ax,ay,az,-1,.14),v(bx,by,bz,1,.14),v(bx,by,bz,-1,.14),0x55575b);
    for(const s of[1.08,-1.08]){quad(v(ax,ay,az,s,.2),v(ax,ay,az,s,-1),v(bx,by,bz,s,.2),v(bx,by,bz,s,-1),0x9a9b98);quad(v(ax,ay,az,s,1.2),v(ax,ay,az,s,1.05),v(bx,by,bz,s,1.2),v(bx,by,bz,s,1.05),0x6f7a82)}
    /* Pfeiler im wahren Abstand, dicht gesetzt wirken sie als Wand */weg+=l;const st=L>1000?weg>=55:weg>=18;if(st)weg=0;if(L>150&&az+Z0>5&&st)for(const s of[.35,-.35])quad(v(ax,ay,az,s,-1),v(ax,ay,-Z0-1,s),v(ax+(bx-ax)/l*3,ay+(by-ay)/l*3,az,s,-1),v(ax+(bx-ax)/l*3,ay+(by-ay)/l*3,-Z0-1,s),0xb4b2aa);
    const s_=[ax,ay,az,bx,by,bz,w/2+.6,L];for(let gx=Math.floor((Math.min(ax,bx)-w)/50);gx<=Math.floor((Math.max(ax,bx)+w)/50);gx++)for(let gy=Math.floor((Math.min(ay,by)-w)/50);gy<=Math.floor((Math.max(ay,by)+w)/50);gy++){const n=gx+'_'+gy;(BH.get(n)||BH.set(n,[]).get(n)).push(s_)}}}
  for(const[[p,c],grenze]of[[N_,true],[GR_,false]])if(p.length){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setAttribute('color',new T.Float32BufferAttribute(c,3));ge.computeVertexNormals();let mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,side:T.DoubleSide});if(grenze)mat=deck=spar(mat);const m=new T.Mesh(ge,mat);m.frustumCulled=false;sc.add(m)}}
 function bruecke(x,y){for(const[ax,ay,az,bx,by,bz,h,L]of BH.get(Math.floor(x/50)+'_'+Math.floor(y/50))||[]){const dx=bx-ax,dy=by-ay,t=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy);if(t<-.05||t>1.05)continue;if(Math.abs((x-ax)*dy-(y-ay)*dx)/Math.hypot(dx,dy)<h)return{z:az+(bz-az)*t+.14,L}}return null}
 const aufDeck=(x,y,g)=>{const b=bruecke(x,y);return b&&b.L>60&&b.z>g?b.z:g};
 /* im Wasser steht nichts: Fotoorte liegen teils ein paar Meter neben der Brücke */
 const nass=(x,y,g)=>g+Z0<.25&&!bruecke(x,y);
 /* Wahrzeichen der Insel aus der Blender-Werkstatt, immer sichtbar */
 const WAHR=await fetch('./umland/wahr.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[]),ZONEN=WAHR.map(b=>b.zone).filter(Boolean).concat((await fetch('./umland/zonen.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[])).filter(z=>z.ort!==(ORT||'')).map(z=>z.zone));
 const PFREI=await fetch('./umland/planken_frei.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}));
 const INV=await (await import('./inventar.js')).baueInventar(T,sc,korn);
 const LAD=await (await import('./laeden.js')).baueLaeden(T,INV);
 const UFER=await (await import('./ufer.js')).baueUfer(T,INV,korn,!STIL&&jpg);
 /* Überführungen: die amtlichen Daten führen sie als Gebäude, hier ohne Wände, als Betonplatte */
 const UEB=await fetch('./umland/bauwege.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[]);
 const aufBruecke=(x,y)=>UEB.some(q=>{for(let i=0;i+3<q.length;i+=2){const ax=q[i]-OE,ay=q[i+1]-ON,dx=q[i+2]-OE-ax,dy=q[i+3]-ON-ay,l2=dx*dx+dy*dy||1,t=Math.max(-.15,Math.min(1.15,((x-ax)*dx+(y-ay)*dy)/l2));if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<9)return true}return false});
 /* Kreisverkehre: Mittelinsel mit Bordstein, Grün leicht gewölbt */
 const KREISEL=await fetch('./umland/kreisel.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[]);
 {const bord=new T.MeshStandardMaterial({color:0xbdb9af,roughness:.9,side:T.DoubleSide}),gruen=new T.MeshStandardMaterial({color:0x6f7f45,roughness:1});for(const[e,n,r,z]of KREISEL){const x=e-OE,y=n-ON;if(innen(x,y))continue;const g=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(r,r+.12,.6,32,1,true),bord),b=new T.Mesh(new T.RingGeometry(r-.45,r,32).rotateX(-Math.PI/2),bord),c=new T.Mesh(new T.SphereGeometry(r-.45,32,6,0,Math.PI*2,0,Math.PI/2).scale(1,Math.min(.25,1.1/r),1),gruen);a.position.y=-.02;b.position.y=.28;c.position.y=.24;a.receiveShadow=b.receiveShadow=c.receiveShadow=true;g.add(a,b,c);g.position.set(x,z-Z0+.05,-y);sc.add(g)}}
 let gutLaden=null;
 (async()=>{const m=[new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}),new T.MeshStandardMaterial({vertexColors:true,roughness:.15,metalness:.3,side:T.DoubleSide}),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,side:T.DoubleSide})];gutLaden=async b=>{b.o=1;const o=await ausWerkstatt(b.nah,m);o.position.set(b.e-OE,-Z0,-(b.n-ON));sc.add(o);b.o=o};for(const b of WAHR)if(!b.gut)await gutLaden(b)})().catch(e=>console.warn('Wahrzeichen',e));
 const fahrbahn=c=>c===3||c===2||c===5;
 const takt=()=>new Promise(r=>setTimeout(r,0));
 /* Flacher Stil: statt Luftbild nur gerade Farbflaechen (Wiese, Feld, Wald, Wasser) aus 16-m-Zellen */
 function flaechen(bild,k,h){const n=48,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bild.image,0,0,n,n);const q=g.getImageData(0,0,n,n).data,a=new Uint8Array(n*n),b=new Uint8Array(n*n),d=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=(j*n+i)*4,r=q[p],gr=q[p+1],bl=q[p+2],l=(r+gr+bl)/3,x=k.ox+(i+.5)*1000/n,y=k.oy+1000-(j+.5)*1000/n;a[j*n+i]=hoeheK(k,x,y)+Z0<=.15?3:r>gr+3||(l>140&&gr>bl+18)?2:l<78?1:0}
  /* zweimal glaetten: nur zusammenhaengende Flaechen bleiben, einzelne Flecken werden Wiese */
  for(let lauf=0;lauf<2;lauf++){const q_=lauf?b.slice():a;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const z=[0,0,0,0];for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)z[q_[Math.min(n-1,Math.max(0,j+v))*n+Math.min(n-1,Math.max(0,i+u))]]++;const m=z.indexOf(Math.max(...z));b[j*n+i]=z[m]>=13?m:0}}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=((n-1-j)*n+i)*4,m=b[j*n+i];d[p]=m===1?255:0;d[p+1]=m===2?255:0;d[p+2]=m===3?255:0;d[p+3]=255}
  const t=new T.DataTexture(d,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
 const gras=!STIL&&jpg?{value:jpg('grass_d')}:null;
 function bodenMat(bild){const roh=new T.MeshStandardMaterial({map:bild,roughness:1,metalness:0,envMapIntensity:.6});if(!gras)return korn(roh);const m=spar(roh),alt=m.onBeforeCompile;m.customProgramCacheKey=()=>'um-boden'+JZ;
  /* Grasstruktur wie in Putbus, im Winter bräunlich; bewusst ohne Glanz */
  const winter=JZ===0?'{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(1.5,1.12,.55),.55*gr);}':'';
  m.onBeforeCompile=(s,r)=>{alt.call(m,s,r);s.uniforms.tGras=gras;s.fragmentShader='uniform sampler2D tGras;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float na=1.-smoothstep(30.,120.,length(vViewPosition)),gr=smoothstep(-.02,.05,diffuseColor.g-diffuseColor.b);float dl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb*=max(dl,.11)/max(dl,.002);vec3 t=mix(texture2D(tGras,vU.xz/2.3).rgb,texture2D(tGras,vU.xz/7.9).rgb,.4)/vec3(.291,.248,.119);diffuseColor.rgb*=mix(vec3(1.),t,na*(.35+.5*gr));'+winter+'}')};return m}
 function flachMat(t){const m=new T.MeshStandardMaterial({map:t,roughness:1,metalness:0});m.customProgramCacheKey=()=>'umflach';m.onBeforeCompile=s=>{s.uniforms.jz={value:JZ};s.fragmentShader='uniform float jz;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 kw=texture2D(map,vMapUv).rgb;vec3 aw=max(fwidth(kw),vec3(.002));
vec3 cG=jz<.5?vec3(.23,.36,.11):jz<1.5?vec3(.2,.47,.07):jz<2.5?vec3(.16,.4,.06):vec3(.34,.36,.08),cF=jz<.5?vec3(.36,.27,.15):jz<1.5?vec3(.42,.46,.1):jz<2.5?vec3(.56,.43,.14):vec3(.4,.26,.12);
vec3 cf=mix(cG,cF,smoothstep(.5-aw.g,.5+aw.g,kw.g));cf=mix(cf,cG*.55,smoothstep(.5-aw.r,.5+aw.r,kw.r));cf=mix(cf,vec3(.05,.17,.3),smoothstep(.5-aw.b,.5+aw.b,kw.b));diffuseColor.rgb*=cf;`)};return m}
 /* Fahrbahn ins Raster einer Kachel: auch Stücke, die aus der Nachbarkachel herüberreichen */
 function stempel(k,f){const r=f.br/2+3;if(!k.g||f.x<k.ox-r||f.a>k.ox+1000+r||f.y<k.oy-r||f.b>k.oy+1000+r)return;const g=k.g,h2=f.br/2;for(const[x,y,nx,ny]of f.pts)for(let s=-h2;s<=h2+.01;s+=.55)for(let t=-2.6;t<=2.6;t+=.6){const i=Math.floor(x+nx*s+ny*t-k.ox),j=Math.floor(y+ny*s-nx*t-k.oy);if(i>=0&&j>=0&&i<1000&&j<1000&&!(f.w===4&&fahrbahn(g[j*1000+i]&7)))g[j*1000+i]=f.w}}/* Fußwege überschreiben keine Fahrbahn */
 /* Bäume, die durch Nachbarstraßen auf der Fahrbahn stehen, verschwinden */
 function raeume(k){const weg=new T.Matrix4().makeScale(0,0,0);for(const b of k.baeume||[]){if(b.weg||!((k.g[b.j*1000+b.i]&7)>=2&&(k.g[b.j*1000+b.i]&7)<=5)||k.g[b.j*1000+b.i]&16)continue;b.weg=true;for(const m of b.ms){m.setMatrixAt(b.n,weg);m.instanceMatrix.needsUpdate=true}}}
 async function lade(k){
  const r=await fetch(`./umland/${k.n}.kz.txt?v=${H_[k.n]?.[0]?.slice(0,8)||''}`);if(!r.ok)throw 0;let b=await r.arrayBuffer();const z=new Uint8Array(b,0,2);if(z[0]===31&&z[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const bild=await tl.loadAsync(`./umland/${k.n}.jpg?v=${H_[k.n]?.[2]?.slice(0,8)||''}`);if(k.tot){bild.dispose();return}bild.colorSpace=T.SRGBColorSpace;bild.anisotropy=8;
  const lk=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,lk)));let p=4+lk;
  const h=new Int16Array(b,p,(N+1)**2);p+=h.byteLength+2;const nv=J.nv,va=new Int16Array(b,p,nv*5);p+=va.byteLength+(nv*5%2?2:0);const vc=new Uint8Array(b,p,nv*4);p+=nv*4;
  const nt=J.nt,tp=new Int16Array(b.slice(p,p+nt*4));p+=nt*4;const ta=new Uint8Array(b,p,nt*2);
  k.h=h;const g=k.g=new Uint8Array(1e6),gr=new T.Group();k.gr=gr;k.tex=bild;
  /* Gelände 10 m */
  {const M=100,ge=new T.PlaneGeometry(1000,1000,M,M),pos=ge.attributes.position;for(let j=0,q=0;j<=M;j++)for(let i=0;i<=M;i++,q++){const x=k.ox+i*10,y=k.oy+1000-j*10;pos.setXYZ(q,x,hoeheK(k,x,y)-(aussen(x,y)?.04:6),-y)/* im Ortsrechteck abgesenkt: kein Durchstechen durch den Ortsboden */}ge.computeVertexNormals();ge.computeBoundingSphere();if(STIL){k.tex=flaechen(bild,k,h);bild.dispose();k.bm=flachMat(k.tex)}else k.bm=bodenMat(bild);const m=new T.Mesh(ge,k.bm);m.receiveShadow=true;gr.add(m)}
  await takt();
  /* Wasser zum Begehen: auf Meeresspiegel */
  for(let j=0;j<1000;j++)for(let i=0;i<1000;i++)if(h[((j+2)/S|0)*(N+1)+((i+2)/S|0)]<=1)g[j*1000+i]=6;
  await takt();
  /* Wege */
  {const P=[],C=[],I=[],WA=[],col=new T.Color();let n=0,wa=0;/* Geländeknicke zwischen zwei Stützstellen ausgleichen, nie unter Wasser */
   const bandH=(x,y,nx,ny,w)=>{const h=hoeheK(k,x,y);let e=0;for(const[dx,dy]of[[nx*w,ny*w],[-nx*w,-ny*w],[ny*2.5,-nx*2.5],[-ny*2.5,nx*2.5]])e=Math.max(e,hoeheK(k,x+dx/2,y+dy/2)-(h+hoeheK(k,x+dx,y+dy))/2);return Math.max(h+Math.min(e,.4),.2-Z0)};
   const band=(pts,br,c,lift,br2)=>{col.set(c);let erst=true;const q=br>=2.5?Math.min(coarse?2:4,Math.ceil(br/2)):1;for(const[x,y,nx,ny]of pts){for(let j=0;j<=q;j++){const l=br/2-br*j/q;P.push(x+nx*l,bandH(x+nx*l,y+ny*l,nx,ny,br/q)+lift,-(y+ny*l));C.push(col.r,col.g,col.b);WA.push(wa)}if(!erst)for(let j=0;j<q;j++){const a=n-q-1+j;I.push(a,a+1,n+j,a+1,n+j+1,n+j)}erst=false;n+=q+1}};
   k.wege=[];for(const[br,,,name,q]of J.W){const p=[];for(let i=0;i<q.length;i+=2)p.push([k.ox+q[i]/10,k.oy+q[i+1]/10]);const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);if(p.every(a=>innen(...a)))continue;k.wege.push({p,n:name,m:br<4?1:0,w:br,a:Math.min(...xs),x:Math.max(...xs),b:Math.min(...ys),y:Math.max(...ys)})}
   for(const[br,art,br_,name,q]of J.W){if(br_&&bruecke(k.ox+q[0]/10,k.oy+q[1]/10))continue;const pts=[];for(let i=0;i+3<q.length;i+=2){const ax=k.ox+q[i]/10,ay=k.oy+q[i+1]/10,bx=k.ox+q[i+2]/10,by=k.oy+q[i+3]/10,L=Math.hypot(bx-ax,by-ay);if(!L)continue;const nx=-(by-ay)/L,ny=(bx-ax)/L,m=Math.ceil(L/(coarse?5:2.5));if(pts.length){/* Gehrung: keine Keile und Kerben an Knicken */const l=pts[pts.length-1],mx=l[2]+nx,my=l[3]+ny,d=Math.max(.5,(mx*mx+my*my)/2);l[2]=mx/d;l[3]=my/d}for(let s=pts.length?1:0;s<=m;s++)pts.push([ax+(bx-ax)*s/m,ay+(by-ay)*s/m,nx,ny])}if(pts.length<2)continue;
    /* Enden etwas verlängern, damit zwei Wege ohne Spalt aneinanderstoßen */{const e=Math.min(br*.3,.9),zu=(a,b)=>{const dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy)||1;return[a[0]+dx/l*e,a[1]+dy/l*e,a[2],a[3]]};pts.unshift(zu(pts[0],pts[1]));pts.push(zu(pts[pts.length-1],pts[pts.length-2]))}
    /* jenseits der Kachelkante zeichnet die Nachbarkachel (mit ihrer Höhe) */
    const drin=p=>{const u=p[0]-k.ox,v=p[1]-k.oy;return u>-3&&u<1003&&v>-3&&v<1003||!da.has(Math.floor((p[0]+OE)/1000)+'_'+Math.floor((p[1]+ON)/1000))};
    wa=art;for(let i=0,a=0;i<=pts.length;i++)if(i===pts.length||!drin(pts[i])){if(i-a>1)band(pts.slice(a,i),br,FARBE[art],.1+br*.004+(art?0:.04));a=i+1}wa=9;if(br>=6&&!art){for(let i=0;i+1<pts.length;i+=coarse?3:6)if(drin(pts[i])&&drin(pts[i+1])&&!KREISEL.some(c=>Math.hypot(pts[i][0]+OE-c[0],pts[i][1]+ON-c[1])<c[2]+br+3))band(pts.slice(i,i+(coarse?2:3)),.14,0xd9d9d4,.19)}
    const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),f_={pts,br,art,w:GRUND[art],a:Math.min(...xs),x:Math.max(...xs),b:Math.min(...ys),y:Math.max(...ys)};(k.band||(k.band=[])).push(f_);stempel(k,f_)}
   if(n){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('color',new T.Float32BufferAttribute(C,3));ge.setAttribute('wart',new T.Float32BufferAttribute(WA,1));ge.setIndex(I);{const N_=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){const x=P[i],y=-P[i+2],gx=(hoeheK(k,x+2,y)-hoeheK(k,x-2,y))/4,gy=(hoeheK(k,x,y+2)-hoeheK(k,x,y-2))/4,l=Math.hypot(gx,1,gy);N_[i]=-gx/l;N_[i+1]=1/l;N_[i+2]=gy/l}ge.setAttribute('normal',new T.BufferAttribute(N_,3))}ge.computeBoundingSphere();weg.side=T.DoubleSide;const m=new T.Mesh(ge,weg);m.receiveShadow=true;gr.add(m)}}
  await takt();
  /* Häuser */
  if(nv){let P0,C0,U0;const P=new Float32Array(nv*3),C=new Float32Array(nv*3),U=new Float32Array(nv*2),col=new T.Color();for(let i=0;i<nv;i++){const x=k.ox+va[i*5]/10,y=k.oy+va[i*5+1]/10,u=va[i*5+3];P[i*3]=x;P[i*3+1]=va[i*5+2]/10-Z0;P[i*3+2]=-y;U[i*2]=u<0?-1:u/10;U[i*2+1]=va[i*5+4]/10;const w=u<0?vc.subarray(i*4,i*4+3):WAND[vc[i*4+3]];col.setRGB(w[0]/255,w[1]/255,w[2]/255,T.SRGBColorSpace);C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b;/* Kirchen: keine Wohnhausfenster */const zo=u>=0&&ZONEN.find(z=>x>z[0]-OE&&x<z[2]-OE&&y>z[1]-ON&&y<z[3]-ON);if(zo){if(zo[5]!==0)U[i*2+1]+=100;col.set(zo[4]||0x96503a);C[i*3]=col.r;C[i*3+1]=col.g;C[i*3+2]=col.b}}
   const UE=new Uint8Array(nv/3|0);for(let i=0;i+2<nv;i+=3)if(aufBruecke(k.ox+(va[i*5]+va[i*5+5]+va[i*5+10])/30,k.oy+(va[i*5+1]+va[i*5+6]+va[i*5+11])/30)){UE[i/3]=1;const wand=va[i*5+3]>=0;col.set(0x8f8d88);for(let j=i;j<i+3;j++){C[j*3]=col.r;C[j*3+1]=col.g;C[j*3+2]=col.b;U[j*2]=-2;if(wand){P[j*3]=P[i*3];P[j*3+1]=P[i*3+1];P[j*3+2]=P[i*3+2]}}}
   {const DA=new Uint8Array(1e6);for(let i=0;i+2<nv;i+=3)if(!UE[i/3]&&va[i*5+3]<0&&va[i*5+8]<0&&va[i*5+13]<0)fuelle(DA,va[i*5]/10,va[i*5+1]/10,va[i*5+5]/10,va[i*5+6]/10,va[i*5+10]/10,va[i*5+11]/10,1);
    /* Fußwege (4) sperrt ein Dach erst 2 m im Haus, nicht schon der Überstand */
    for(let i=0;i<1e6;i++)if(DA[i]){const c=g[i]&7;if(fahrbahn(c)||c===4&&!(DA[i-2]&&DA[i+2]&&DA[i-2000]&&DA[i+2000]))continue;g[i]=16}
    const dg=durchgang(k,J.W,DA,g,P,C,U,hoeheK);if(dg){P0=dg.P;C0=dg.C;U0=dg.U}}/* Dachüberstände sperren keine Fahrbahn */
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P0||P,3));ge.setAttribute('color',new T.BufferAttribute(C0||C,3));ge.setAttribute('wuv',new T.BufferAttribute(U0||U,2));ge.computeVertexNormals();ge.computeBoundingSphere();const m=new T.Mesh(ge,haus);m.castShadow=m.receiveShadow=true;gr.add(m)}
  await takt();
  /* Bäume */
  if(nt&&NAT){const roh=[],ij=[];for(let i=0;i<nt;i++){const x=k.ox+tp[i*2]/10,y=k.oy+tp[i*2+1]/10,ci=Math.floor(tp[i*2]/10),cj=Math.floor(tp[i*2+1]/10);if(innen(x,y)||hoeheK(k,x,y)+Z0<.45||(g[cj*1000+ci]&7)>=2/* auch kein Baum im Wasser */||g[cj*1000+ci]&16||(coarse&&i%3===2))continue;const hh=ta[i*2]/5;roh.push([x,y,hh,hoeheK(k,x,y)-.15,ta[i*2+1]]);ij.push([ci,cj]);g[cj*1000+ci]|=16}
   const t=k.nat=NAT.dazu(gr,roh);if(t){let neu=false;const m={setMatrixAt:n=>t.fort(n),instanceMatrix:{set needsUpdate(v){}}};k.baeume=ij.map(([i,j],n)=>({i,j,n,ms:[m]}))}}
  else if(nt){const je=[[],[]];for(let i=0;i<nt;i++){const x=k.ox+tp[i*2]/10,y=k.oy+tp[i*2+1]/10,ci=Math.floor(tp[i*2]/10),cj=Math.floor(tp[i*2+1]/10);if(innen(x,y)||hoeheK(k,x,y)+Z0<.45||(g[cj*1000+ci]&7)>=2/* auch kein Baum im Wasser *//* kein Baum auf Straße oder Weg */||g[cj*1000+ci]&16||(coarse&&i%3===2))continue;je[ta[i*2+1]].push([x,y,ta[i*2]/5]);g[cj*1000+ci]|=16}
   const M=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3(),Ya=new T.Vector3(0,1,0);
   je.forEach((l,a)=>{if(!l.length)return;const meshes=[new T.InstancedMesh(kr[a],km[a],l.length),new T.InstancedMesh(stamm,sm,l.length),new T.InstancedMesh(fern[a],km[a],l.length)];(k.nah||(k.nah=[])).push(meshes[0],meshes[1]);(k.weit||(k.weit=[])).push(meshes[2]);meshes[0].visible=meshes[1].visible=false;l.forEach(([x,y,hh],i)=>{q.setFromAxisAngle(Ya,i*2.4);const br=hh*(.82+(i*37%10)/28);M.compose(v.set(x,hoeheK(k,x,y)-.15,-y),q,s.set(br,hh,br));for(const m of meshes)m.setMatrixAt(i,M);(k.baeume||(k.baeume=[])).push({i:Math.floor(x-k.ox),j:Math.floor(y-k.oy),n:i,ms:meshes})});for(const m of meshes){m.computeBoundingSphere();gr.add(m)}meshes[0].castShadow=!coarse});k.fein=false}
  if(!k.tot){moebel(k,gr,g);geschaefte(k,gr,g,va,nv);if(nv){const sh=k.laeden||[],tm=LAD.tueren(gr,va,nv,{ox:k.ox,oy:k.oy,z0:Z0,strassen:k.band||[],haus:(x,y)=>{const i=Math.floor(x-k.ox),j=Math.floor(y-k.oy);return i>=0&&j>=0&&i<1000&&j<1000&&(g[j*1000+i]&16)>0},aus:(x,y)=>innen(x,y)||aufBruecke(x,y)||ZONEN.some(z=>x>z[0]-OE&&x<z[2]-OE&&y>z[1]-ON&&y<z[3]-ON)||sh.some(([u,v])=>Math.hypot(u-x,v-y)<16)});if(tm.length){(k.nah||(k.nah=[])).push(...tm);k.weit||(k.weit=[]);for(const m of tm)m.visible=false;k.fein=undefined}}ufer(k,gr,g)}
  if(!k.tot){for(const n of K.values()){if(n===k||!n.g||!n.fertig)continue;for(const f of n.band||[])stempel(k,f);for(const f of k.band||[])stempel(n,f);raeume(n)}raeume(k);k.fertig=true;sc.add(gr);for(const w of k.wege||[])umWege.add(w)}
 }
 /* Randlinien, Leitpfosten, Leitplanken, Verkehrszeichen einer Kachel */
 function moebel(k,gr,g){const im=(x,y)=>{const i=Math.floor(x-k.ox),j=Math.floor(y-k.oy);return i<0||j<0||i>=1000||j>=1000?-1:j*1000+i},strassen=(k.band||[]).slice();for(const n of K.values())if(n!==k&&n.band)strassen.push(...n.band);
  const Z=new Map(),zk=(x,y)=>(Math.floor(x/16))+'_'+Math.floor(y/16);for(const s of strassen){if(s.br<3.4)continue;for(let i=1;i<s.pts.length;i++){const[ax,ay]=s.pts[i-1],[bx,by]=s.pts[i],gx=[ax,ay,bx,by,s];for(const key of new Set([zk(ax,ay),zk(bx,by),zk((ax+bx)/2,(ay+by)/2)])){if(!Z.has(key))Z.set(key,[]);Z.get(key).push(gx)}}}
  /* liegt der Punkt auf einer anderen Straße? */
  const quer=(x,y,s,rand)=>{const i=Math.floor(x/16),j=Math.floor(y/16);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const[ax,ay,bx,by,o]of Z.get((i+a)+'_'+(j+b))||[]){if(o===s)continue;const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<o.br/2+rand)return true}return false};
  const haus=(x,y,r)=>{for(let a=0;a<8;a++)for(const d of[r*.5,r]){const i=im(x+Math.cos(a*.785)*d,y+Math.sin(a*.785)*d);if(i>=0&&g[i]&16)return true}return false};
  const pf=[],pl=[],P=[],I=[];
  const FF=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const E=Math.round((k.ox+OE)/1000)+a,N_=Math.round((k.oy+ON)/1000)+b,l=PFREI[`${E}_${N_}`]||[];for(let i=0;i<l.length;i+=2)FF.push([k.ox+a*1000+l[i]/10,k.oy+b*1000+l[i+1]/10])}
  const FG=new Set(FF.map(([x,y])=>Math.floor(x/30)+'_'+Math.floor(y/30))),foto=(x,y)=>{const i=Math.floor(x/30),j=Math.floor(y/30);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(FG.has((i+a)+'_'+(j+b)))return true;return false};
  for(const s of k.band||[]){if(s.art||s.br<5.5)continue;let weg=0,nP=25,nL=2;for(let i=1;i<s.pts.length;i++){const[ax,ay,nx,ny]=s.pts[i-1],[bx,by]=s.pts[i],l=Math.hypot(bx-ax,by-ay);if(!l)continue;const c=(bx-ax)/l,sn=(by-ay)/l,r=Math.atan2(sn,c);
    if(s.br>=6&&!innen(ax,ay))for(const v of[-1,1]){const o=s.br/2-.35,px=ax+nx*o*v,py=ay+ny*o*v,qx=bx+nx*o*v,qy=by+ny*o*v;if(quer((px+qx)/2,(py+qy)/2,s,.3)||KREISEL.some(q=>Math.hypot(px+OE-q[0],py+ON-q[1])<q[2]+s.br+2))continue;const n=P.length/3;for(const[x,y,w]of[[px,py,-.06],[qx,qy,-.06],[qx,qy,.06],[px,py,.06]]){const X_=x+nx*w,Y_=y+ny*w;P.push(X_,aufDeck(X_,Y_,hoeheK(k,X_,Y_))+.125+s.br*.004,-Y_)}I.push(n,n+1,n+2,n,n+2,n+3)}
    for(;nP<weg+l;nP+=50){const e=nP-weg;for(const v of[-1,1]){const o=(s.br/2+.9)*v,x=ax+c*e-sn*o,y=ay+sn*e+c*o,j=im(x,y);if(j<0||innen(x,y)||g[j]&16||((g[j]&7)>=2&&(g[j]&7)<=5)||quer(x,y,s,.8)||haus(x,y,28))continue;pf.push({x,y,h:aufDeck(x,y,hoeheK(k,x,y)),r})}}
    for(;nL<weg+l;nL+=4){const e=nL-weg;for(const v of[-1,1]){const o=(s.br/2+1.3)*v,x=ax+c*e-sn*o,y=ay+sn*e+c*o,h0=hoeheK(k,ax+c*e,ay+sn*e),u=(s.br/2+8)*v,j=im(x,y);if(j<0||innen(x,y)||h0-hoeheK(k,ax+c*e-sn*u,ay+sn*e+c*u)<1.8||foto(ax+c*e,ay+sn*e)||quer(x,y,s,1.2)||haus(x,y,6))continue;pl.push({x,y,h:aufDeck(x,y,h0),r});for(let t=-2;t<=2;t+=.5){const q=im(x+c*t,y+sn*t);if(q>=0&&!((g[q]&7)>=2&&(g[q]&7)<=5))g[q]|=16}}}
    weg+=l}}
  /* Pfosten nicht dort, wo eine Planke steht */
  const pfF=pf.filter(p=>!pl.some(q=>Math.abs(q.x-p.x)<3&&Math.abs(q.y-p.y)<3));
  if(I.length){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setIndex(I);ge.computeVertexNormals();const nn=ge.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);const m=new T.Mesh(ge,INV.farbe);m.receiveShadow=true;gr.add(m)}
  INV.inst(gr,INV.G.pfosten,INV.matt,pfF,1);INV.inst(gr,INV.G.planke,INV.matt,pl);
  const L=(INV.daten[`${Math.round((k.ox+OE)/1000)}_${Math.round((k.oy+ON)/1000)}`]||[]).map(([a,b,c,d])=>[k.ox+a/10,k.oy+b/10,c,d]).filter(([x,y])=>!innen(x,y));
  const frei=(x,y)=>{const j=im(x,y);return j<0||!(g[j]&16||((g[j]&7)>=2&&(g[j]&7)<=5))};
  /* Zäune, Hecken, Mauern, Leitplanken nach OSM; auf Fahrbahnen bleibt eine Lücke, sonst sind sie fest */
  INV.zaeune(gr,`${Math.round((k.ox+OE)/1000)}_${Math.round((k.oy+ON)/1000)}`,k.ox,k.oy,(x,y)=>aufDeck(x,y,hoeheK(k,x,y)),(x,y,ax,ay,bx,by)=>{if(innen(x,y)||nass(x,y,hoeheK(k,x,y)))return false;const P=[];for(let t=0;t<=1;t+=.25){const i=im(ax+(bx-ax)*t,ay+(by-ay)*t);if(i>=0){if((g[i]&7)>=2&&(g[i]&7)<=5)return false;P.push(i)}}for(const i of P)g[i]|=16;return true});
  const st=INV.moebel(gr,`${Math.round((k.ox+OE)/1000)}_${Math.round((k.oy+ON)/1000)}`,k.ox,k.oy,{h:(x,y)=>aufDeck(x,y,hoeheK(k,x,y)),strassen:k.band||[],drin:(x,y)=>!innen(x,y),frei:(x,y)=>{const j=im(x,y);return j<0||!(g[j]&16||((g[j]&7)>=2&&(g[j]&7)<=5))},sperre:(x,y)=>{const j=im(x,y);if(j>=0)g[j]|=16}});
  k.inv=INV.merke([...st,...pfF,...INV.zeichen(gr,L,{h:(x,y)=>aufDeck(x,y,hoeheK(k,x,y)),strassen:k.band||[],frei})])}
 /* Strände, Stege, Molen, Plätze */
 const uferDa=new Set();
 function ufer(k,gr,g){const im=(x,y)=>{const i=Math.floor(x-k.ox),j=Math.floor(y-k.oy);return i<0||j<0||i>=1000||j>=1000?-1:j*1000+i};
  const E=Math.round((k.ox+OE)/1000),N_=Math.round((k.oy+ON)/1000),mit=[];
  /* Molen, Stege und Strände über offenem Wasser ohne eigene Geländekachel übernimmt eine Nachbarkachel */
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=`${E+a}_${N_+b}`;if((a||b)&&!da.has(q)&&UFER.daten[q]&&!uferDa.has(q)){uferDa.add(q);mit.push([q,k.ox+a*1000,k.oy+b*1000])}}
  const teile=[[`${E}_${N_}`,k.ox,k.oy],...mit].map(([q,ox,oy])=>UFER.kachel(gr,q,ox,oy,{h:(x,y)=>x<k.ox||x>k.ox+1000||y<k.oy||y>k.oy+1000?-Z0:hoeheK(k,x,y),meer:-Z0,gehbar:(x,y)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=im(x+a,y+b);if(i>=0&&(g[i]&7)===6)g[i]=4}},drin:(x,y)=>!innen(x,y),weg:(x,y)=>{const i=im(x,y);return i>=0&&(g[i]&7)>=2&&(g[i]&7)<=5},sperre:(x,y)=>{const i=im(x,y);if(i>=0&&!((g[i]&7)>=2&&(g[i]&7)<=5))g[i]|=16}}));
  k.ufer={dispose(){for(const t of teile)t?.dispose();for(const[q]of mit)uferDa.delete(q)}}}
 /* Geschäfte und Tankstellen einer Kachel */
 function geschaefte(k,gr,g,va,nv){const L=(LAD.daten[`${Math.round((k.ox+OE)/1000)}_${Math.round((k.oy+ON)/1000)}`]||[]).map(([a,b,c,d])=>[k.ox+a/10,k.oy+b/10,c,d]).filter(([x,y])=>!innen(x,y));k.laeden=L;if(!L.length)return;
  const waende=[];for(let i=0;i+2<nv;i+=3){if(va[i*5+3]<0)continue;const p=[0,1,2].map(j=>[va[(i+j)*5]/10+k.ox,va[(i+j)*5+1]/10+k.oy]);let a=0,b=1,m=0;for(const[u,v]of[[0,1],[1,2],[0,2]]){const d=Math.hypot(p[u][0]-p[v][0],p[u][1]-p[v][1]);if(d>m){m=d;a=u;b=v}}if(m<2.2)continue;const x=(p[a][0]+p[b][0])/2,y=(p[a][1]+p[b][1])/2;if(!L.some(q=>Math.hypot(q[0]-x,q[1]-y)<22))continue;waende.push([...p[a],...p[b]])}
  const im=(x,y)=>{const i=Math.floor(x-k.ox),j=Math.floor(y-k.oy);return i<0||j<0||i>=1000||j>=1000?-1:j*1000+i},bahn=(x,y)=>{const i=im(x,y);return i>=0&&(g[i]&7)>=2&&(g[i]&7)<=5};
  k.schilder=LAD.kachel(gr,L,{h:(x,y)=>hoeheK(k,x,y),waende,strassen:k.band||[],lichte:(x,y,r)=>{const weg=new T.Matrix4().makeScale(0,0,0);for(const b of k.baeume||[])if(!b.weg&&Math.hypot(k.ox+b.i-x,k.oy+b.j-y)<r){b.weg=true;for(const m of b.ms){m.setMatrixAt(b.n,weg);m.instanceMatrix.needsUpdate=true}}},haus:(x,y)=>{const i=im(x,y);return i>=0&&!!(g[i]&16)},bahn,sperre:(x,y,r)=>{for(let a=-r;a<=r;a+=.5)for(let b=-r;b<=r;b+=.5){const i=im(x+a,y+b);if(i>=0&&!bahn(x+a,y+b))g[i]|=16}}})}
 /* Zeichen und Zebrastreifen innerhalb der Ortskarte, wo noch keines steht */
 function ortsZeichen(H0_,GR,D){const H=(x,y)=>aufDeck(x,y,H0_(x,y));const L=[],alt=D.FU.filter(f=>/^(s_|give)/.test(f[0]));for(const key in INV.daten){const[a,b]=key.split('_').map(Number),ox=a*1000-OE,oy=b*1000-ON;if(ox+1000<X0||ox>X1||oy+1000<Y0||oy>Y1)continue;for(const[u,v,c,d]of INV.daten[key]){const x=ox+u/10,y=oy+v/10;if(!innen(x,y)||nass(x,y,H0_(x,y)))continue;if(c!=='streifen'&&alt.some(f=>Math.hypot(f[1]-x,f[2]-y)<22))continue;L.push([x,y,c,d])}}
  const frei=(x,y)=>{const i=Math.floor(x+1900),j=Math.floor(y+2100);if(i<0||j<0||i>=3800||j>=3600)return true;const q=GR[j*3800+i];return !(q&48||[2,3,4,5].includes(q&7))};
  const gr=new T.Group();sc.add(gr);for(let E=Math.floor((X0+OE)/1000);E<=Math.floor((X1+OE)/1000);E++)for(let N_=Math.floor((Y0+ON)/1000);N_<=Math.floor((Y1+ON)/1000);N_++)INV.zaeune(gr,`${E}_${N_}`,E*1000-OE,N_*1000-ON,H,(x,y,ax,ay,bx,by)=>{if(!innen(x,y)||nass(x,y,H0_(x,y)))return false;const P=[];for(let t=0;t<=1;t+=.1){const u=ax+(bx-ax)*t,v=ay+(by-ay)*t,i=Math.floor(u+1900),j=Math.floor(v+2100);if(i<0||j<0||i>=3800||j>=3600)continue;const q=GR[j*3800+i];if([2,3,4,5].includes(q&7))return false;P.push(j*3800+i)}for(const i of P)GR[i]|=16;return true},'P');
  INV.merke(INV.zeichen(gr,L,{h:H,strassen:D.W.filter(w=>!/footway|path|steps|cycle|track/.test(w[0])).map(w=>({pts:w[2],br:w[1]})),frei}))}
 function frei(k){k.tot=true;K.delete(k.n);if(k.inv)INV.vergiss(k.inv);k.schilder?.dispose();k.ufer?.dispose();k.nat?.weg();for(const w of k.wege||[])umWege.delete(w);if(k.gr){sc.remove(k.gr);k.gr.traverse(m=>{if(m.isInstancedMesh)m.dispose();else m.geometry?.dispose()});k.bm?.dispose();k.tex?.dispose()}}
 let laeuft=0,letzt=0;
 /* Abstand des Fahrers zur Kachel */
 const abst=(k,x,y)=>Math.hypot(Math.max(0,k.ox-x,x-k.ox-1000),Math.max(0,k.oy-y,y-k.oy-1000));
 /* bx,by = Blickrichtung: vorausliegende Kacheln zuerst, im Rücken nur die nahen */
 function tick(px,py,now,bx=0,by=0){if(now-letzt<250)return;letzt=now;
  /* Gutshäuser erst in der Nähe laden und zeigen */
  if(gutLaden)for(const b of WAHR){if(!b.gut)continue;const d=Math.hypot(b.e-OE-px,b.n-ON-py);if(!b.o&&d<(coarse?500:900))gutLaden(b).catch(e=>console.warn('Wahrzeichen',e));else if(b.o&&b.o!==1)b.o.visible=d<(coarse?700:1200)}
  for(const k of [...K.values()]){const d=abst(k,px,py);if(d>R+700){frei(k);continue}if(k.nah){const f=d<(k.fein?(coarse?140:320):(coarse?100:260));if(f!==k.fein||k.nah[0].visible!==f){k.fein=f;for(const m of k.nah)m.visible=f;for(const m of k.weit)m.visible=!f}}}
  if(laeuft>=2)return;let best=null,bd=R;const a=Math.floor((px+OE)/1000),b=Math.floor((py+ON)/1000),w=Math.ceil(R/1000)+1;
  for(let i=a-w;i<=a+w;i++)for(let j=b-w;j<=b+w;j++){const n=rund(i,j);if(!da.has(n)||K.has(n))continue;const ox=i*1000-OE,oy=j*1000-ON;if(ox>X0&&ox+1000<X1&&oy>Y0&&oy+1000<Y1)continue;let d=abst({ox,oy},px,py);if(d>250){const u=ox+500-px,v=oy+500-py;d*=1+.8*(1-(u*bx+v*by)/(Math.hypot(u,v)||1))/2}if(d<bd){bd=d;best={n,ox,oy}}}
  if(best){laeuft++;K.set(best.n,best);lade(best).catch(e=>{console.warn('Umland',best.n,e);best.weg=true}).finally(()=>laeuft--)}}
 const strasse=(x,y)=>{let n='',d=12;for(const w of umWege){if(!w.n||x<w.a-12||x>w.x+12||y<w.b-12||y>w.y+12)continue;for(let i=1;i<w.p.length;i++){const[ax,ay]=w.p[i-1],dx=w.p[i][0]-ax,dy=w.p[i][1]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),e=Math.hypot(x-ax-t*dx,y-ay-t*dy);if(e<d){d=e;n=w.n}}}return n};
 /* Rügenbrücke auch über der Ortskarte befahrbar */
 const deck_=(x,y)=>{const b=bruecke(x,y);return b&&b.L>2000?b.z:UFER.deck(x,y)};
 return{lage,tick,natur:n=>NAT=n,nacht:INV.nacht,ortsZeichen,ramm:INV.ramm,strasse,hoehe,zelle,deck:deck_,ursprung:o,stand:()=>`${[...K.values()].filter(k=>k.gr).length} Inselkacheln`,warte:()=>laeuft}
}
