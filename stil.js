import {FXS} from './wetter.js';
/* Einfache Stile: 1 Flach, 2 Klötzchen. Farben statt Fotos, scharfe Kanten, sehr kleine Grafikprogramme */
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const KOPF_FLACH=`uniform sampler2D sd;uniform vec4 kv;uniform float jz;varying vec3 vP;varying float vFn;uniform vec4 uF;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}\n`;
export const FARBE_FLACH=`vec2 P=vec2(vP.x,-vP.z);if(vFn<.5&&P.x>uF.x&&P.x<uF.z&&P.y>uF.y&&P.y<uF.w)discard;float far=length(vViewPosition);vec3 col;float fest=0.;
vec3 cG=jz<.5?vec3(.23,.36,.11):jz<1.5?vec3(.2,.47,.07):jz<2.5?vec3(.16,.4,.06):vec3(.34,.36,.08),cE=vec3(.42,.38,.25),cL=jz<.5?vec3(.22,.24,.09):jz<1.5||jz<2.5?vec3(.12,.3,.05):vec3(.62,.3,.05);
#if STIL==2
{float ch=mod(floor(P.x/4.)+floor(P.y/4.),2.);ch=mix(ch,.5,smoothstep(40.,110.,far));cG*=.9+.2*ch;cE*=.94+.12*ch;cL*=.92+.16*ch;}
#endif
#ifdef NAH
vec2 tu=(P-kv.xy)/kv.z,su=vec2(clamp(tu.x,.0007,.9993)*.5,tu.y);vec3 a=(texture2D(sd,su).rgb-.5)*8.,b=texture2D(sd,su+vec2(.5,0.)).rgb;float gr=(b.r-.5)*8.,cu=(b.g-.5)*8.,kl=b.b,aa=max(.012,fwidth(P.x)+fwidth(P.y))*.6;
#define M(d) smoothstep(-aa,aa,d)
float ka=fwidth(kl)+.01;col=mix(cG,cE,smoothstep(.72-ka,.72+ka,kl));col=mix(col,cL,1.-smoothstep(.24-ka,.24+ka,kl));
float w=M(gr),wP=M(a.b),wS=M(a.g),wA=M(a.r),nah=1.-smoothstep(12.,34.,far);
col=mix(col,vec3(.66,.5,.29),w);
vec2 fu=abs(fract(P/vec2(.8,.8))-.5);float fg=smoothstep(.47,.485,max(fu.x,fu.y))*nah;col=mix(col,vec3(.52,.5,.46)*(1.-.22*fg),wP);
vec2 kp=P/vec2(.42,.3);kp.x+=.5*mod(floor(kp.y),2.);vec2 kq=abs(fract(kp)-.5);float kf=smoothstep(.43,.47,max(kq.x,kq.y))*nah;col=mix(col,vec3(.36,.34,.32)*(.94+.12*hs(floor(kp))*nah)*(1.-.3*kf),wS);
col=mix(col,vec3(.115,.125,.15),wA);
float bs=smoothstep(-.17-aa,-.17+aa,cu)*(1.-M(cu))*M(a.b+.2);col=mix(col,vec3(.74,.73,.7),bs);fest=max(max(wA,wS),max(wP,w*.7));float strasse=M(cu);
#else
vec3 A=texture2D(map,vMapUv,3.).rgb;float gg=A.g-.5*(A.r+A.b),ga=max(fwidth(gg),.002);col=mix(vec3(.3,.29,.28),cG,smoothstep(-.015-ga,-.015+ga,gg));if(jz<.5)col=mix(cG,col,.35);float strasse=0.;
#endif
#if WETTER==2
col=mix(col,vec3(.82,.87,.95),strasse>.5?mix(.5,.95,smoothstep(.0,.12,abs(fract(cuS(P))-.5)-.2)):.96);
#elif WETTER==0
col*=mix(1.,mix(.84,.62,fest),nass);
#elif WETTER==3
col=mix(col,vec3(.72,.79,.86),.42*(1.-fest*.7));
#endif
diffuseColor.rgb*=col;`.replace(/strasse>\.5\?mix\([^;]*?\):\.96\)/,'mix(.96,.45,strasse))');
/* Hauswände, Dächer: Farbe kräftigen, Sockel und Ziegelreihen andeuten */
export const wand=(m,s,dach)=>{m.map=m.normalMap=null;m.userData.patch=1;m.customProgramCacheKey=()=>'flachwand'+s+dach;m.onBeforeCompile=g=>{g.vertexShader='varying vec2 vM;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=uv;');
g.uniforms.pat=FXS.patina;g.fragmentShader='varying vec2 vM;uniform float pat;float pH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float pN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pH(i),pH(i+vec2(1,0)),f.x),mix(pH(i+vec2(0,1)),pH(i+vec2(1,1)),f.x),f.y);}\n'+g.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
${dach?'':'if(pat>0.){vec3 pw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;vec2 pv=vec2(pw.x+pw.z,pw.y);float fl=smoothstep(.45,.8,pN(pv*vec2(.55,.5))*.65+pN(pv*2.3)*.35),la=smoothstep(.55,.9,pN(vec2(pv.x*3.5,pv.y*.3)));diffuseColor.rgb*=1.-.12*fl-.08*la;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.84,.9,.74),smoothstep(.6,.85,pN(pv*.23+5.))*.6);}'}
{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=max(vec3(0.),mix(vec3(l),diffuseColor.rgb,${s===2?'1.9':'1.5'}));${dach?`float r=fract(vM.y/.62),aw=fwidth(vM.y/.62);diffuseColor.rgb*=1.15*(1.-.16*smoothstep(.8-aw,.8+aw,r)*(1.-smoothstep(.25,.6,aw)));`:'diffuseColor.rgb*=vM.y<.5?.55:1.;'}}`)};return m};
export const fensterFlach=`{vec2 uv=vLp/vSz+.5;vec4 tx=texture2D(map,(uv+vF.xy)*vec2(.25,.5));float st=step(.42,fract((uv.x*.6+uv.y)*1.1))*step(fract((uv.x*.6+uv.y)*1.1),.6);vec3 gl=mix(vec3(.16,.33,.5),vec3(.42,.66,.84),uv.y)+st*.1;gl*=mix(1.,.12,nacht);diffuseColor.rgb=mix(gl,tx.rgb,tx.a);fE=vec3(1.,.72,.36)*vF.w*nacht*.9*(1.-tx.a);}`;
/* Bäume aus wenigen Flächen; Höhe 12 m als Grundmaß */
export function flachbaum(T,art,v,stil,JZ,schnee){const kahl=JZ===0&&art<3,P=[],N=[],C=[],p2=[],n2=[],c2=[],K=new T.Color(),A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3();
 const dazu=(g,m,k,P,N,C,oben)=>{g=g.index?g.toNonIndexed():g;const q=g.attributes.position;K.set(k);for(let i=0;i<q.count;i+=3){A.fromBufferAttribute(q,i).applyMatrix4(m);B.fromBufferAttribute(q,i+1).applyMatrix4(m);D.fromBufferAttribute(q,i+2).applyMatrix4(m);const n=B.clone().sub(A).cross(D.clone().sub(A)).normalize(),h=oben?.78+.2*n.y+.16*n.x+.07*n.z+.05*Math.sin(i*1.7):.95;for(const e of[A,B,D]){P.push(e.x,e.y,e.z);N.push(n.x,n.y,n.z);const w=schnee&&oben&&n.y>.35;C.push(w?.85:K.r*h,w?.9:K.g*h,w?.97:K.b*h)}}},
 M=(x,y,z,a=1,b=a,c=a,r=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,r,0)),new T.Vector3(a,b,c)),
 ast=(a,b,r,r2)=>{const d=b.clone().sub(a),l=d.length();dazu(new T.CylinderGeometry(r2,r,l,stil===2?4:6,1,true),new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),art===2?0x9a958c:0x7a5a3e,P,N,C)};
 const G=(p,n,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g},V=(x,y,z)=>new T.Vector3(x,y,z);
 const laub=[[0x9a8452,0x8c7a50,0xa07a4a][art],[0x7cc142,0x6db33c,0x8ccb4e][art],[0x4f9a35,0x3f8a30,0x5ba63c][art],[0xe0a22e,0xc8702a,0xd98a2b][art]][JZ];
 if(stil===2)dazu(new T.BoxGeometry(.62,5.4,.62),M(0,2.4,0),art===2?0x9a958c:0x7a5a3e,P,N,C);else ast(V(0,-.3,0),V(.1*v,5.2,0),.3,.2);
 if(art===3){const k=0x2f6d3a;if(stil===2)[[2.6,4.4],[4.8,3.5],[7,2.6],[9.2,1.7],[11,.9]].forEach(([y,s])=>dazu(new T.BoxGeometry(s,1.9,s),M(0,y+.3,0),k,p2,n2,c2,1));else[[2.9,2.5,3.6],[5.2,2.05,3.4],[7.5,1.55,3.2],[9.9,1,3.2]].forEach(([y,r,h],i)=>dazu(new T.ConeGeometry(r,h,8,1),M(0,y+.6,0,1,1,1,i),k,p2,n2,c2,1))}
 else if(kahl&&stil===1){const s=V(.1*v,5.2,0);ast(s,V(.1,9.6,.1),.2,.06);for(let i=0;i<9;i++){const w=i*2.4+v,y=3.6+i*.62,l=3.3-i*.2,a=V(0,y,0),b=V(Math.cos(w)*l*.62,y+l*.62,Math.sin(w)*l*.62),c=V(Math.cos(w)*l,y+l*1.05,Math.sin(w)*l);ast(a,b,.12,.07);ast(b,c,.07,.025);for(const o of[-.7,.7]){ast(b,V(Math.cos(w+o)*l*1.02,y+l*.92,Math.sin(w+o)*l*1.02),.05,.02);const e=b.clone().lerp(c,.45);ast(e,V(e.x+Math.cos(w+o*1.5)*l*.3,e.y+l*.3,e.z+Math.sin(w+o*1.5)*l*.3),.035,.015)}}dazu(new T.BoxGeometry(.01,.01,.01),M(0,1,0),0x7a5a3e,p2,n2,c2)}
 else if(stil===2){for(const[x,y,z,s,h]of v?[[0,6.2,0,5.4,3.4],[.5,8.9,.3,4,2.6],[0,10.9,0,2.3,1.6]]:[[0,5.7,0,4.6,2.6],[0,8,0,5.2,2.8],[-.4,10.4,.3,3.2,2.2]])dazu(new T.BoxGeometry(s,h,s),M(x,y,z),laub,p2,n2,c2,1)}
 else{const b=art===2?.82:1;for(const[x,y,z,r]of v?[[0,6.9,0,2.75],[1.35,6.1,.8,1.8],[-1.3,6.3,-.9,1.85],[.2,9.4,.2,2.05],[-.5,8.2,1.4,1.6]]:[[0,7.3,0,2.7],[-1.4,6.2,.7,1.8],[1.2,6.4,-1.1,1.75],[-.1,9.6,-.2,1.95]]){const g=new T.IcosahedronGeometry(1,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),f=1+.1*Math.sin(X*5+x*3)*Math.cos(Z*6+Y*4+y);q.setXYZ(i,X*f,Y*f,Z*f)}dazu(g,M(x*b,y,z*b,r*b,r*.92,r*b),laub,p2,n2,c2,1)}}
 return[G(P,N,C),G(p2,n2,c2)]}
/* Himmel ohne Foto, dazu einfache Wolken */
export function himmel(T,stil,LI,truebe,nebel,B0){const oben=new T.Color(truebe?[0x93a3b0,0x6d7590,0x070b14][LI]:[0x3d9bf0,0x5b6bb0,0x081226][LI]).multiplyScalar(1/B0),m=new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,depthWrite:false});const teilF={oben,unten:new T.Color(nebel).multiplyScalar(1/B0),wolke:null};m.onBeforeCompile=s=>{s.uniforms.nb={value:teilF.unten};s.uniforms.ob={value:oben};s.vertexShader='varying float vH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');s.fragmentShader='varying float vH;uniform vec3 nb,ob;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=mix(nb,ob,smoothstep(.0,.62,vH));')};
 const g=new T.Group();if(!truebe){const wm=new T.MeshBasicMaterial({vertexColors:true,fog:false,depthWrite:false,transparent:true,color:new T.Color([0xffffff,0xffc9a0,0x1b2740][LI]).multiplyScalar(1/B0)}),P=[],C=[],NM=[];/* weiche Ränder: zum Umriss und nach unten hin durchsichtig, nie eine Kante */wm.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWn,vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWn=normalMatrix*normal;vWp=-mvPosition.xyz;');s.fragmentShader='varying vec3 vWn,vWp;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=smoothstep(0.,.75,abs(dot(normalize(vWn),normalize(vWp))));')};wm.customProgramCacheKey=()=>'wolke';for(let i=0;i<15;i++){const a=i*2.399+.4,e=.2+(i*37%11)/11*.4,r=.9,cx=Math.cos(a)*Math.cos(e)*r,cy=Math.sin(e)*r,cz=Math.sin(a)*Math.cos(e)*r,s=.045+(i*53%7)/7*.05;for(let k=0;k<5;k++){const o=(k-2)*s*.95,h=[.5,.85,1,.75,.45][k]*s,b=stil===2?new T.BoxGeometry(s*1.15,h,s):new T.IcosahedronGeometry(h*.95,2),q=(b.index?b.toNonIndexed():b).attributes.position;for(let j=0;j<q.count;j++){const x=q.getX(j)+o,y0=q.getY(j),y=stil===2?y0+h/2:(y0<0?y0*.4:y0*.8),z=q.getZ(j),nl=Math.hypot(q.getX(j),y0,z)||1,nx_=q.getX(j)/nl,ny_=y0/nl,nz_=z/nl;NM.push(-Math.sin(a)*nx_+Math.cos(a)*nz_,ny_,Math.cos(a)*nx_+Math.sin(a)*nz_);P.push(cx-Math.sin(a)*x+Math.cos(a)*z,cy+y,cz+Math.cos(a)*x+Math.sin(a)*z);const l=.86+.14*Math.min(1,Math.max(0,y/s+.25));C.push(l*.985,l*.99,l)}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setAttribute('normal',new T.Float32BufferAttribute(NM,3));teilF.wolke=wm.color;const w=new T.Mesh(G,wm);w.frustumCulled=false;w.renderOrder=-8;w.material.side=T.DoubleSide;g.add(w)}
 return[m,g,teilF]}
/* Klötzchenfigur: abgerundete Quader an denselben Gelenken, dadurch bleiben Treten, Gehen und Lenken erhalten */
export function klotzfigur(T,K,o,fest){const V=(x,y,z)=>new T.Vector3(x,y,z),st=k=>new T.MeshStandardMaterial({color:k,roughness:.8}),haut=st(o.haut||0xe8b38f),ja=st(!o.helm?o.jacke||0x2f6fb0:o.kalt?0x2468b8:o.warm?0xf0b429:0xcf4436),ho=st(o.hose||0x33363d),sc=st(0x24262a),sohle=st(0xeceae4),haar=st(o.haar||0x3a2a1e),hand=o.kalt?sc:haut;
 const q=(b,m,p,s,r=.03,w)=>{const g=new RoundedBoxGeometry(s[0],s[1],s[2],3,Math.min(r,Math.min(...s)*.45));if(w)g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),w.clone().normalize()));g.translate(p.x,p.y,p.z);const n=new T.Mesh(g,m);n.castShadow=n.receiveShadow=true;n.frustumCulled=false;return fest(b,n)},
 stab=(b,m,A,B,d,e=.03)=>{const w=B.clone().sub(A),l=w.length();return q(b,m,A.clone().addScaledVector(w,.5),[d,l+e,d],.035,w)};
 q('chest',ja,V(.0,1.31,0),[.25,.42,.37],.05);q('hip',ho,V(-.03,1.03,0),[.235,.24,.335],.05);
 for(const s of['L','R']){const z=s==='L'?-1:1;stab('ua'+s,ja,K['ua'+s].clone().add(V(0,.02,z*.03)),K['la'+s],.125,.06);stab('la'+s,o.warm?haut:ja,K['la'+s],K['ha'+s],.115,.05);q('ha'+s,hand,K['ha'+s].clone().lerp(K['fj'+s],.6),[.11,.12,.11],.035,K['fj'+s].clone().sub(K['ha'+s]));
  stab('ul'+s,ho,K['ul'+s].clone().add(V(-.02,.03,0)),K['ll'+s],.165,.07);stab('ll'+s,o.warm?haut:ho,K['ll'+s],K['ft'+s].clone().add(V(0,.02,0)),.145,.05);const f=K['ft'+s];q('ft'+s,sc,V(f.x+.05,f.y-.02,f.z),[.29,.1,.135],.035);q('ft'+s,sohle,V(f.x+.05,f.y-.078,f.z),[.3,.028,.145],.012)}
 const h=K.head,kx=h.x+.015,ky=h.y+.13,kopf=q('head',haut,V(kx,ky,0),[.265,.27,.27],.055);const dran=(g,m,x,y,z)=>{g.translate(x,y,z);const n=new T.Mesh(g,m);n.castShadow=true;n.frustumCulled=false;kopf.add(n);return n};
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.lineCap='round';for(const x of[80,176]){g.fillStyle='#22252b';g.beginPath();g.ellipse(x,104,15,23,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x+5,95,5.5,7.5,0,0,7);g.fill();g.fillStyle='rgba(226,110,95,.38)';g.beginPath();g.ellipse(x<128?52:204,150,20,13,0,0,7);g.fill();g.strokeStyle='#4a3a2e';g.lineWidth=8;g.beginPath();g.moveTo(x-17,66);g.quadraticCurveTo(x,57,x+17,66);g.stroke()}g.strokeStyle='#7a3226';g.lineWidth=8;g.beginPath();g.moveTo(100,164);g.quadraticCurveTo(128,190,156,164);g.stroke();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const p=new T.PlaneGeometry(.235,.235);p.rotateY(Math.PI/2);dran(p,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),kx+.1335,ky,0);
 if(!o.helm){dran(new RoundedBoxGeometry(.285,.09,.29,3,.04),haar,kx-.004,ky+.112,0);dran(new RoundedBoxGeometry(.075,o.lang?.36:.24,.288,3,.03),haar,kx-.115,ky-(o.lang?.05:-.01),0);if(o.lang)for(const z of[-1,1])dran(new RoundedBoxGeometry(.2,.3,.035,3,.015),haar,kx-.05,ky-.02,z*.138)}
 q('chest',o.kalt?st(o.schal||0xc0452f):ja,V(h.x-.012,h.y-.022,0),[.215,.07,.225],.03);return kopf}
