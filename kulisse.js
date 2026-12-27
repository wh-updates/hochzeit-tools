/* Kulisse: Kontaktschatten, Scheinwerferkegel, Autotür, Brandungsschaum, Räder an Hauswänden */
import {netz} from './stadt.js';
export function baueKulisse(X,{LEB,VERK}){const{T,sc,H,zelle}=X,SEE=X.see;
const tex=(b,h,mal)=>{const c=document.createElement('canvas');c.width=b;c.height=h;mal(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const flach=(t,o)=>new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,...o});
const ebene=(l,b,x,y)=>new T.PlaneGeometry(l,b).rotateX(-Math.PI/2).translate(x,y,0);
/* weicher Schatten direkt unter Figuren und Autos */
const fleck=tex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(.55,'rgba(0,0,0,.3)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const sm=flach(fleck),fussG=ebene(.85,.85,0,.025),autoG_=ebene(5.2,2.5,0,.04);
for(const p of LEB?.menschen||[])p.g.add(new T.Mesh(fussG,sm));
for(const a of VERK?.autos||[])a.g.add(new T.Mesh(autoG_,sm));
/* Lichtkegel der Scheinwerfer bei Dunkelheit */
const kegel=tex(256,128,(g)=>{for(const z of[40,88]){const r=g.createRadialGradient(20,z,4,120,z,135);r.addColorStop(0,'rgba(255,240,205,.75)');r.addColorStop(.5,'rgba(255,232,190,.3)');r.addColorStop(1,'rgba(255,230,180,0)');g.fillStyle=r;g.beginPath();g.moveTo(4,z-7);g.lineTo(256,z-44);g.lineTo(256,z+44);g.lineTo(4,z+7);g.fill()}});
const lm=flach(kegel,{blending:T.AdditiveBlending,opacity:0}),lG=ebene(11,4.6,7.6,.07),mitLicht=new WeakSet();
const licht=g=>{if(!g||mitLicht.has(g))return;mitLicht.add(g);const m=new T.Mesh(lG,lm);m.renderOrder=2;g.add(m)};
for(const a of VERK?.autos||[])licht(a.g);
/* Fahrertür schwingt beim Ein- und Aussteigen auf */
const tuer=new T.Group(),lack=new T.MeshStandardMaterial({color:0x8a9095,roughness:.3,metalness:.35}),glas=new T.MeshStandardMaterial({color:0x223038,roughness:.05,metalness:.3});
/* Türblatt mit schrägem Fensterrahmen: außen Lack, innen dunkle Verkleidung */
const blatt=(pts,loch,d,m,z)=>{const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));if(loch)s.holes.push(new T.Path(loch.map(([x,y])=>new T.Vector2(x,y))));const e=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m);e.position.z=z;tuer.add(e)};
const innen=new T.MeshStandardMaterial({color:0x1c1e22,roughness:.8});
blatt([[0,.38],[0,.93],[-1.02,.97],[-1.08,.55],[-.98,.38]],null,.035,lack,-.035);
blatt([[-.04,.42],[-.04,.9],[-.99,.93],[-1.03,.56],[-.95,.42]],null,.02,innen,0);
blatt([[0,.93],[-.45,1.36],[-.98,1.38],[-1.02,.97]],[[-.11,.98],[-.48,1.32],[-.93,1.33],[-.96,1.01]],.045,lack,-.03);
const griff=new T.Mesh(new T.BoxGeometry(.14,.035,.03),glas);griff.position.set(-.9,.82,-.05);tuer.add(griff);
tuer.visible=false;sc.add(tuer);let zuletzt=null,auf=-1,traeger=null;
const oeffnen=(w,now)=>{if(!w?.g||w.art!=='auto')return;let f=0,best=0;if(w.lackM)f=w.lackM.color;else w.g.traverse(o=>{const c=o.material?.color,n=o.geometry?.attributes?.position?.count||0;if(c&&n>best&&!o.material.transparent){best=n;f=c}});if(f)lack.color.copy(f);traeger=w.g;auf=now};
/* Brandung: Schaumstreifen an der Wasserkante ringsum */
const schaum=tex(128,32,g=>{for(let i=0;i<420;i++){const x=Math.random()*128,u=Math.random(),y=3+u*u*20+Math.sin(x*.11)*3+Math.sin(x*.29+1)*2;g.fillStyle=`rgba(255,255,255,${(1-u)*.7*Math.min(1,x/22,(128-x)/22)})`;g.beginPath();g.arc(x,y,.7+Math.random()*2.6,0,7);g.fill()}});
const N=600,bm=new T.InstancedMesh(new T.PlaneGeometry(4.4,1.3).rotateX(-Math.PI/2),flach(schaum,{opacity:1}),N);bm.frustumCulled=false;bm.count=0;bm.renderOrder=2;sc.add(bm);
let ufer=[],suchX=1e9,suchY=1e9;
const nass=(x,y)=>{const z=zelle(x,y);return(z&7)===6&&!(z&80)};
/* sichtbare Wasserlinie: dort, wo das Gelände den Wasserspiegel schneidet */
function suche(px,py){ufer=[];suchX=px;suchY=py;const belegt=new Set();for(let x=Math.floor(px-90)+.5;x<px+90;x+=1.5)for(let y=Math.floor(py-90)+.5;y<py+90;y+=1.5){if(H(x,y)>=SEE)continue;let nx=0,ny=0,land=0;for(const[i,j]of[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]])if(H(x+i,y+j)>=SEE){land++;nx-=i;ny-=j}if(!land||(!nx&&!ny))continue;if(![[0,0],[3,0],[-3,0],[0,3],[0,-3]].some(([i,j])=>nass(x+i,y+j)))continue;const k=Math.round(x/3.2)+','+Math.round(y/3.2);if(belegt.has(k)||ufer.length>=N)continue;belegt.add(k);const gx=H(x+2,y)-H(x-2,y),gy=H(x,y+2)-H(x,y-2),g=Math.hypot(gx,gy),l=Math.hypot(nx,ny);ufer.push(g>.02?[x,y,-gx/g,-gy/g]:[x,y,nx/l,ny/l])}bm.count=ufer.length}
const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),UP=new T.Vector3(0,1,0);
/* Räder an Hauswänden */
{const n=netz(T),felgen=0x24282d;const F=[0x2f5a45,0x8c2f2f,0x2f4a72,0x3a3d42];let da=[],i=0;
for(const w of X.WI||[]){const[x,y,z,a]=w;if(++i%37)continue;const nx=Math.cos(a),ny=Math.sin(a),bx=x+nx*.34,by=y+ny*.34,h=H(bx,by);if(z-h>2.4||z-h<.3||(zelle(bx,by)&7)===6||(zelle(bx,by)&16)||(zelle(bx,by)&7)===3||da.some(q=>Math.hypot(q[0]-bx,q[1]-by)<9))continue;da.push([bx,by]);if(da.length>70)break;
 const c=-Math.sin(a),s=Math.cos(a),farbe=F[da.length%4],p=(u,v)=>[bx+c*u,h+v,-(by+s*u)],rohr=(A,B,r,k)=>n.rohr(p(...A),p(...B),r,k,r,5);
 for(const u of[-.52,.52])for(let k=0;k<14;k++){const w0=k/14*6.283,w1=(k+1)/14*6.283;rohr([u+Math.cos(w0)*.33,.34+Math.sin(w0)*.33],[u+Math.cos(w1)*.33,.34+Math.sin(w1)*.33],.022,felgen);if(k%2)rohr([u,.34],[u+Math.cos(w0)*.32,.34+Math.sin(w0)*.32],.004,0x9aa0a6)}
 rohr([-.52,.34],[-.08,.31],.016,farbe);rohr([-.08,.31],[-.22,.8],.018,farbe);rohr([-.52,.34],[-.2,.74],.014,farbe);rohr([-.21,.74],[.33,.76],.018,farbe);rohr([-.08,.31],[.35,.72],.018,farbe);rohr([.52,.34],[.3,.93],.016,farbe);rohr([.3,.93],[.22,.97],.014,felgen);rohr([-.22,.8],[-.24,.88],.012,0x9aa0a6);rohr([-.33,.89],[-.14,.89],.028,felgen)}
 if(da.length){X.raeder=da;const G=n.bau();const m=new T.Mesh(G.isBufferGeometry?G:G.geometry||G,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.3}));m.castShadow=true;sc.add(m)}}
return{stand:()=>({ufer:ufer.length,auf}),tick(now,px,py,wagen){
 lm.opacity=Math.max(0,Math.min(1,((X.dunkel||0)-.3)*2));lm.visible=lm.opacity>.01;
 if(wagen!==zuletzt){oeffnen(wagen||zuletzt,now);zuletzt=wagen}if(wagen?.g&&(wagen.art==='auto'||wagen.art==='bus'))licht(wagen.g);
 if(auf>=0){const t=(now-auf)/1300;if(t>=1||!traeger){tuer.visible=false;auf=-1}else{const o=Math.min(1,t*3.2,(1-t)*3.2);traeger.updateWorldMatrix(true,false);traeger.matrixWorld.decompose(P,Q,S);tuer.position.set(.55,0,-.88).applyQuaternion(Q).add(P);tuer.quaternion.copy(Q).multiply(new T.Quaternion().setFromAxisAngle(UP,-1.05*o*o*(3-2*o)));tuer.visible=true}}
 if(Math.hypot(px-suchX,py-suchY)>25)suche(px,py);
 for(let i=0;i<ufer.length;i++){const[x,y,nx,ny]=ufer[i],ph=now*.0017+(x+y)*.055,w=Math.sin(ph),j=Math.sin(i*12.9898)*43758.5453%1,d=.12-w*.55+j*.18;P.set(x+nx*d,SEE+.045,-(y+ny*d));Q.setFromAxisAngle(UP,Math.atan2(ny,nx)+Math.PI/2+j*.22);S.set(.85+Math.abs(j)*.45,1,Math.max(.12,.55+.6*Math.sin(ph+1.3)));M.compose(P,Q,S);bm.setMatrixAt(i,M)}bm.instanceMatrix.needsUpdate=true}}}
