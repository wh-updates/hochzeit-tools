import{ORT,PFAD}from'./ortk.js';
/* Boden: Gelände, Straßen, Wege und Wasser. Kanten kommen aus Abstandskarten und bleiben dadurch in jeder Nähe scharf. */
import {KOPF_FLACH,FARBE_FLACH} from './stil.js';
export async function boden(X){const STIL=X.stil;
const {T,sc,ren,cam,D,Hgrund:H0,H,zelle,q,Q,JZ,LI,WE,jpg,TL,coarse,sun}=X,X0=-1900,Y0=-2100;
/* Materialstapel: Farbe und Relief je Ebene */
const namen=['asphalt','sett','paver','grass','gravel','leaves'],n=q.tex;
async function stapel(end,srgb){const a=new Uint8Array(n*n*4*namen.length),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});
for(let i=0;i<namen.length;i++){const im=new Image();im.src='./tex/'+(Q?'':'klein/')+namen[i]+end+'.jpg';await im.decode();g.drawImage(im,0,0,n,n);a.set(g.getImageData(0,0,n,n).data,i*n*n*4)}
const t=new T.DataArrayTexture(a,n,n,namen.length);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=!X.vorsicht;if(X.vorsicht)t.minFilter=T.LinearFilter;t.anisotropy=Q?8:4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null};return t}
const tD=STIL?null:await stapel('_d',true),tN=STIL?null:await stapel('_n',false);
const KOPF=`precision highp sampler2DArray;uniform sampler2DArray tD,tN;uniform sampler2D sd,sam;uniform vec4 kv;uniform float jz;varying vec3 vP;varying float vFn;uniform vec4 uF;const vec4 uv0=vec4(-1900.,-2100.,3800.,3600.);
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec3 TX(float l,vec2 u){return texture(tD,vec3(u,l)).rgb;}vec3 TM(float l,vec2 u){return texture(tN,vec3(u,l)).xyz*2.-1.;}
vec3 gN;float gR;\n`;
const FARBE=`vec2 P=vec2(vP.x,-vP.z);if(vFn<.5&&P.x>uF.x&&P.x<uF.z&&P.y>uF.y&&P.y<uF.w)discard;float far=length(vViewPosition);vec3 col;
vec2 tu=(P-kv.xy)/kv.z;vec3 A=texture2D(map,vMapUv,far<70.?1.2*(1.-far/70.):0.).rgb;
#ifdef NAH
vec2 su=vec2(clamp(tu.x,.0007,.9993)*.5,tu.y);vec3 a=(texture2D(sd,su).rgb-.5)*8.,b=texture2D(sd,su+vec2(.5,0.)).rgb;float gr=(b.r-.5)*8.,cu=(b.g-.5)*8.,kl=b.b;
float aa=max(.012,fwidth(P.x)+fwidth(P.y))*.6;float n1=vn(P*.35),n2=vn(P*1.7),n3=vn(P*.07);
#define M(d) smoothstep(-aa,aa,d)
/* Grundflaeche: Gras, offener Boden, Laub */
float wB=smoothstep(.66,.84,kl+(n2-.5)*.18),wL=1.-smoothstep(.12,.4,kl+(n2-.5)*.2);
vec3 g1=mix(TX(3.,P/2.6),TX(3.,P.yx/6.1),.45)/vec3(.28,.245,.112);vec3 luft=clamp(A,vec3(.02),vec3(.6));
float lh=dot(luft,vec3(.3,.6,.1));vec3 gras=luft*min(1.,.115/max(lh,.001))*g1*1.05;float gl=dot(gras,vec3(.3,.6,.1));
vec3 ton=jz<.5?vec3(.98,.97,.62):jz<1.5?vec3(.8,1.12,.5):jz<2.5?vec3(.85,1.08,.5):vec3(1.12,.98,.55);gras=mix(gras,gl*ton*1.25,jz<.5?.55:.68);
vec3 kies=TX(4.,P/2.2),offen=min(luft,vec3(.34,.32,.28))*(kies/vec3(.4,.38,.33))*vec3(.86,.8,.7);vec3 laub=mix(TX(5.,P/2.1),TX(5.,P.yx/3.7),.4)*1.9;
if(jz>.5&&jz<2.5)laub=mix(laub,gras*.8,.35);
/* offener Boden: gedämpft und mit Grasflecken statt Sandfläche */offen*=vec3(.74,.76,.72);wB*=.08+.6*smoothstep(.46,.76,vn(P*.21)*.75+vn(P*.9)*.25);col=mix(gras,offen,wB);col=mix(col,laub,wL*(1.-wB));
/* Strand: nur wo die Karte Sand zeigt */float san=texture2D(sam,(P-uv0.xy)/uv0.zw).r;col=mix(col,luft*vec3(1.02,.97,.88)*(.86+.2*n2+.1*n1),smoothstep(.25,.7,san+(n2-.5)*.25)*smoothstep(.1,.2,lh));
vec3 mN=mix(mix(TM(3.,P/2.6),TM(4.,P/2.2),wB),TM(5.,P/2.1),wL*(1.-wB));gR=.97;
/* Wege */
float w=M(gr+(n2-.5)*.35);col=mix(col,kies*vec3(.78,.68,.5)*(.8+.3*n1),w);mN=mix(mN,TM(4.,P/2.2),w);
float wP=M(a.b+(n2-.55)*.32*smoothstep(-1.2,-2.,cu));vec3 pf=TX(2.,P/1.6);float pl=dot(pf,vec3(.33));col=mix(col,mix(pf,vec3(pl),.75)*(1.55+.35*n1),wP);mN=mix(mN,TM(2.,P/1.6),wP);gR=mix(gR,.88,wP);
float wS=M(a.g);vec3 st=TX(1.,P/2.);col=mix(col,st*(.85+.35*n1),wS);mN=mix(mN,TM(1.,P/2.)*vec3(1.3,1.3,1.),wS);gR=mix(gR,.8,wS);
float fu=(1.-smoothstep(.1,.2,dot(st,vec3(.33))))*wS+(1.-smoothstep(.1,.17,pl))*wP*(1.-wS);col=mix(col,vec3(.055,.075,.022),fu*smoothstep(.55,.8,n2*.6+n1*.45)*${/binz|sellin|goehren|baabe/.test(ORT)?'.12':'.55'});
/* Asphalt mit Flicken, Rissen und dunkler Fahrspur */
float wA=M(a.r);if(wA>.001){float al=dot(TX(0.,P/3.),vec3(.33));vec3 as=vec3(.098,.1,.106)*(al/.22)*(.82+.36*n3+.12*n1);
vec2 fz=floor(P/vec2(7.,5.)),fp=fract(P/vec2(7.,5.));float fh=hs(fz+3.7);if(fh>.87){vec2 r0=vec2(.12+.3*hs(fz),.15+.2*hs(fz+9.)),r1=r0+vec2(.2+.3*hs(fz+2.),.3);vec2 e=min(fp-r0,r1-fp)*vec2(7.,5.);float ed=min(e.x,e.y);as*=mix(1.,.86,smoothstep(0.,.03,ed));as*=1.-.22*smoothstep(.04,0.,abs(ed));}
as*=1.+(vn(P*24.)-.5)*.34*(1.-smoothstep(6.,26.,far));
float ri=abs(vn(P*.33+vec2(vn(P*2.),vn(P*2.+9.))*.5+vn(P*7.)*.06)-.5);as*=1.-.38*smoothstep(.0035,.0008,ri)*smoothstep(.6,.8,n3);
col=mix(col,as,wA);mN=mix(mN,TM(0.,P/3.),wA);gR=mix(gR,.86,wA);}
/* Bordstein */
float fahr=step(.0,max(a.r,a.g));float bs=smoothstep(-.17-aa,-.17+aa,cu)*(1.-M(cu))*M(a.b+.2);vec2 gc=vec2(dFdx(cu),dFdy(cu));
col=mix(col,vec3(.36,.35,.33)*(.85+.3*n2),bs);col*=1.-.55*smoothstep(.16,.0,cu)*M(cu)*M(a.b+.4);gR=mix(gR,.85,bs);
/* Laub am Strassenrand */
if(jz<.5||jz>2.5){float ra=smoothstep(.9,.0,cu)*M(cu)*smoothstep(.45,.75,n2*.6+n1*.5);col=mix(col,laub*1.15,ra*.8);mN=mix(mN,TM(5.,P/2.1),ra*.8);}
float regenN=0.;
#if WETTER==0
regenN=nass;
#endif
float strasse=M(cu),offenB=1.;float nass=0.;
#if WETTER==2
{float sch=.96-.16*wL*(1.-wB);float r1=smoothstep(.28,.08,abs(cu-1.15+(n1-.5)*.15)),r2=smoothstep(.3,.1,abs(cu-2.7+(n1-.5)*.2));float spur=max(r1,r2);float ge=strasse*mix(.55,1.,spur);vec3 matsch=mix(vec3(.3,.29,.28),col*.6,spur);float rand=smoothstep(.75,.15,cu)*strasse;
sch=mix(sch,.28*(1.-spur)+.25*n2,ge*.85);sch=max(sch,rand*.95);sch=mix(sch,sch*(.55+.5*smoothstep(.35,.6,n1)),wP*(1.-strasse));col=mix(col,matsch,strasse*.6);col=mix(col,vec3(.76,.8,.87)*(.93+.1*n2),clamp(sch,0.,1.));vec3 sN=vec3((vn(P*3.+.1)-vn(P*3.-.1)),(vn(P*3.+vec2(.1,-.1))-vn(P*3.-vec2(.1,-.1))),0.);mN=mix(mN,vec3(sN.xy*.9,1.),clamp(sch,0.,1.)*.85);gR=mix(mix(gR,.45,strasse),.9,sch);}
#elif WETTER==1
{float fest=max(max(wA,wS),max(wP,w*.6));float pu=smoothstep(.56,.66,vn(P*.23+4.)*.72+.3*n2+.1*smoothstep(.8,.1,cu)*strasse-.02)*fest;col*=mix(.7,.55,fest);col=mix(col,col*.4+vec3(.012,.013,.015),pu);mN=mix(mN,vec3(0.,0.,1.),pu);mN.xy*=mix(.7,.45,fest);gR=mix(mix(.8,.3,fest),.035,pu);nass=pu;}
#elif WETTER==3
{float ra=(1.-max(max(wA,wS),wP)*.8)*(.35+.5*n2);col=mix(col,vec3(.66,.71,.76),ra*.75);}
#else
/* Regen: Pfützen auf festem Boden spiegeln Himmel und Lichter */
if(regenN>.02){float fest=max(max(wA,wS),max(wP,w*.6));float pu=smoothstep(.52,.6,vn(P*.23+4.)*.72+.3*n2+.12*smoothstep(.8,.1,cu)*strasse-.02)*fest*smoothstep(.15,.8,regenN);col=mix(col,col*.35+vec3(.02,.022,.026),pu);mN=mix(mN,vec3(0.,0.,1.),pu);mN.xy*=1.-.5*regenN;gR=mix(mix(gR,.35,fest*regenN*.7),.035,pu);col*=mix(1.,.72,regenN*fest*(1.-pu));nass=pu;}
#endif
float nf=1.-smoothstep(25.,110.,far);gN=vec3(mN.x,0.,-mN.y)*nf*1.1;
col=mix(col,mix(col,A,.35),smoothstep(60.,200.,far)*(1.-wA)*(1.-wP));
#else
vec3 g2=TX(3.,P/5.)/vec3(.28,.245,.112);col=A*mix(g2,vec3(1.),smoothstep(30.,140.,far));if(jz<.5){float l2=dot(col,vec3(.3,.6,.1));col=mix(col,l2*vec3(1.2,1.12,.78),.4);}gN=vec3(0.);gR=.96;
#if WETTER==2
col=mix(col,vec3(.76,.8,.87),.82);
#endif
#endif
{vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));float kk=smoothstep(.22,.55,1.-abs(fn.y))*smoothstep(.16,.38,dot(diffuseColor.rgb*col,vec3(.33)));
if(kk>0.){float u=vP.x*.8+vP.z*.6;float ri=vn(vec2(u*.42,vP.y*.045))*.65+vn(vec2(u*1.7,vP.y*.2))*.35;col*=mix(1.,.62+.62*ri,kk);
float fb=smoothstep(.9,.99,sin(vP.y*1.45+vn(vec2(u*.07,3.))*4.))*smoothstep(.35,.6,vn(P*2.3+vP.y));col*=1.-.45*fb*kk;}}
diffuseColor.rgb*=col;`;
const uF={value:new T.Vector4(0,0,0,0)};
const sandT=STIL?null:TL.load(ORT?'./'+PFAD+'tex/sand.png':'./tex/sand.png');if(sandT)sandT.generateMipmaps=false,sandT.minFilter=T.LinearFilter;
const leer=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);leer.needsUpdate=true;
function mat(map,sd,kv,nah){const m=new T.MeshStandardMaterial({map,roughness:1,envMapIntensity:.85});m.defines={STANDARD:'',OHNE_WETTER:1,WETTER:WE,STIL};if(Q)m.defines.FEIN=1;if(nah)m.defines.NAH=1;m.customProgramCacheKey=()=>'boden'+STIL+(nah?1:0);
m.userData.patch=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...(STIL?{}:{tD:{value:tD},tN:{value:tN}}),sd:{value:sd||leer},sam:{value:sandT},kv:{value:kv},uF,jz:{value:JZ}});
s.vertexShader='varying vec3 vP;varying float vFn;\n#ifdef FEIN\nattribute float fein;\n#endif\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;\n#ifdef FEIN\nvFn=fein;\n#else\nvFn=1.;\n#endif');
if(STIL){s.fragmentShader=KOPF_FLACH+s.fragmentShader.replace('#include <map_fragment>',FARBE_FLACH);return}
s.fragmentShader=KOPF+s.fragmentShader.replace('#include <map_fragment>',FARBE).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);')};return m}
const mos=X.packbild(ORT?'./'+PFAD+'tex/mosaic':'./tex/'+(Q?'':'klein/')+'mosaic');mos.colorSpace=T.SRGBColorSpace;mos.anisotropy=8;const gm=mat(mos,null,new T.Vector4(X0,Y0,3800,3600),false);
/* Gelände in groben Feldern; wo es knickt (Böschung, Damm), wird fein unterteilt, damit Autos, Wege und Figuren aufliegen */
function flaeche(x,y,s,st,fein,tol,dz){const k=s/st,m=st/fein,N=k*m,rau=new Uint8Array(k*k),H1=(I,J)=>H0(x+I*fein,y+J*fein);
for(let j=0;j<k;j++)for(let i=0;i<k;i++){const I=i*m,J=j*m,a=H1(I,J),b=H1(I+m,J),c=H1(I,J+m),d=H1(I+m,J+m);suche:for(let v=0;v<=m;v++)for(let u=0;u<=m;u++){const p=u/m,q=v/m;if(Math.abs(H1(I+u,J+v)-((a*(1-p)+b*p)*(1-q)+(c*(1-p)+d*p)*q))>tol){rau[j*k+i]=1;break suche}}}
const R=(i,j)=>i>=0&&j>=0&&i<k&&j<k&&rau[j*k+i],pos=[],nor=[],uvs=[],idx=[],nr=new Map();
const hoehe=(I,J)=>{const ex=I%m===0,ey=J%m===0;if(ex&&!ey){const i=I/m,j=J/m|0;if(!R(i-1,j)||!R(i,j)){const t=J/m-j;return H1(I,j*m)*(1-t)+H1(I,j*m+m)*t}}else if(ey&&!ex){const j=J/m,i=I/m|0;if(!R(i,j-1)||!R(i,j)){const t=I/m-i;return H1(i*m,J)*(1-t)+H1(i*m+m,J)*t}}return H1(I,J)};
const P=(I,J)=>{const key=J*(N+1)+I;let n=nr.get(key);if(n===undefined){n=nr.size;nr.set(key,n);const a=x+I*fein,b=y+J*fein;pos.push(a,hoehe(I,J)+dz,-b);const nx=H0(a-2.5,b)-H0(a+2.5,b),ny=H0(a,b-2.5)-H0(a,b+2.5),l=Math.hypot(nx,5,ny);nor.push(nx/l,5/l,-ny/l);uvs.push((a-X0)/3800,(b-Y0)/3600)}return n};
for(let j=0;j<k;j++)for(let i=0;i<k;i++){const t=rau[j*k+i]?1:m;for(let J=j*m;J<j*m+m;J+=t)for(let I=i*m;I<i*m+m;I+=t){const a=P(I,J),b=P(I+t,J),c=P(I+t,J+t),d=P(I,J+t);idx.push(a,b,c,a,c,d)}}
const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('normal',new T.Float32BufferAttribute(nor,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));ge.setIndex(idx);ge.computeBoundingSphere();const me=new T.Mesh(ge,gm);me.receiveShadow=true;sc.add(me);return me}
const fl=[],gr=new Map(),sel=new Set(D.sel);
for(let i=0;i<19;i++)for(let j=0;j<18;j++){const x=X0+i*200,y=Y0+j*200,f=flaeche(x,y,200,5,1,.06,0),g=flaeche(x,y,200,20,5,.5,-.1);g.visible=false;fl.push({f,g,x:x+100,y:y+100});const I=i>>1,J=j>>1,k=I+'_'+J;if(sel.has(k)){let e=gr.get(k);if(!e)gr.set(k,e={k,I,J,ms:[],x:X0+I*400+200,y:Y0+J*400+200});e.ms.push(f)}}
let fehler=0;
/* Feines Gelände (1 m) rund um den Fahrer; der grobe Boden wird dort ausgespart */
const FS=50,FK=Q===2?5:4,fp=new Map(),fi=[];if(Q)for(let j=0;j<FS;j++)for(let i=0;i<FS;i++){const a=j*(FS+1)+i,b=a+1,c=a+FS+1,d=c+1;fi.push(a,b,d,a,d,c)}
function feinBau(I,J){const n=FS+1,p=new Float32Array(n*n*3),no=new Float32Array(n*n*3),u=new Float32Array(n*n*2),f=new Float32Array(n*n).fill(1);for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){const x=X0+I*FS+i,y=Y0+J*FS+j;p.set([x,H0(x,y),-y],k*3);const nx=H0(x-1,y)-H0(x+1,y),ny=H0(x,y-1)-H0(x,y+1),l=Math.hypot(nx,2,ny);no.set([nx/l,2/l,-ny/l],k*3);u.set([(x-X0)/3800,(y-Y0)/3600],k*2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(no,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('fein',new T.BufferAttribute(f,1));g.setIndex(fi);const m=new T.Mesh(g,gm);m.receiveShadow=true;m.grp=(I>>3)+'_'+(J>>3);sc.add(m);return m}
function feinLade(px,py,over){if(!Q)return;if(over){uF.value.set(0,0,0,0);for(const m of fp.values())m.visible=false;return}const I0=Math.round((px-X0)/FS-FK/2),J0=Math.round((py-Y0)/FS-FK/2);let neu=0,fertig=true;const da=new Set();for(let i=0;i<FK;i++)for(let j=0;j<FK;j++){const I=I0+i,J=J0+j;if(I<0||J<0||I>=76||J>=72)continue;const k=I+'|'+J;da.add(k);if(!fp.has(k)){fp.set(k,feinBau(I,J));neu++}}for(const[k,m]of fp){if(!da.has(k)){m.geometry.dispose();sc.remove(m);fp.delete(k)}else{m.visible=true;const e=gr.get(m.grp);m.material=e?.t?e.m:gm}}uF.value.set(X0+Math.max(0,I0)*FS,Y0+Math.max(0,J0)*FS,X0+Math.min(76,I0+FK)*FS,Y0+Math.min(72,J0+FK)*FS)}
/* Erhöhte Gehwege mit Bordstein */
const gw=[];if(Q){const pd=jpg('paver_d'),pn=jpg('paver_n',false),gm2=new T.MeshStandardMaterial({map:pd,normalMap:pn,vertexColors:true,side:T.DoubleSide,roughness:.88,envMapIntensity:.85});if(STIL){gm2.map=gm2.normalMap=null;gm2.color.set(0xb9b5ac)}else gm2.customProgramCacheKey=()=>'gehweg';if(!STIL)gm2.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec3 mt=texture2D(map,vMapUv).rgb;float ml=dot(mt,vec3(.33));diffuseColor.rgb*=mix(mt,vec3(ml),.75)*1.65;')};
const zellen=new Map(),LAG=[[0,0,-.02,0],[0,.015,1,1],[.14,.02,1,1],[.15,0,.96,0],[2.1,0,.96,0],[2.45,0,-.15,0]];for(const l of D.KE)for(let i=0;i<l.length-1;i+=2){const A=l[i],B=l[Math.min(i+2,l.length-1)];if(Math.hypot(A[0]-B[0],A[1]-B[1])>3.5)continue;const k=Math.floor(A[0]/100)+'|'+Math.floor(A[1]/100);let z=zellen.get(k);if(!z)zellen.set(k,z={p:[],c:[],u:[],i:[],x:A[0],y:A[1]});const b=z.p.length/3;for(const P of[A,B]){const h=P[4]?.1:.018;for(const[o,,f,st]of LAG){const x=P[0]+P[2]*o,y=P[1]+P[3]*o,g=H0(P[0]+P[2]*Math.min(o,.6),P[1]+P[3]*Math.min(o,.6));z.p.push(x,(o>1?H0(x,y):g)+h*f,-y);const w=st?1.25:1;z.c.push(w,w*.985,w*.95);z.u.push(x/1.6,y/1.6)}}for(let s=0;s<5;s++){const a=b+s,c=b+6+s;z.i.push(a,c,a+1,c,c+1,a+1)}}
for(const z of zellen.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(z.p,3));g.setAttribute('color',new T.Float32BufferAttribute(z.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(z.u,2));g.setIndex(z.i);const n=g.toNonIndexed();n.computeVertexNormals();let auf=0;const N_=n.attributes.normal;for(let i=0;i<N_.count;i+=9)auf+=N_.getY(i);if(auf<0)gm2.side=T.DoubleSide;const m=new T.Mesh(n,gm2);m.receiveShadow=true;sc.add(m);gw.push({m,x:z.x,y:z.y})}}
const bild=(u,w)=>new Promise((ok,no)=>X.rohbild(u,t=>{if(w&&t.image.width>w){const c=document.createElement('canvas');c.width=c.height=w;c.getContext('2d').drawImage(t.image,0,0,w,w);t=new T.CanvasTexture(c)}ok(t)},undefined,no));
async function hole(e){e.an=true;try{const[a,s]=await Promise.all([STIL?mos:Q&&X.ktx&&!ORT?X.ktx('./tiles/'+e.k+'.ktx2').catch(()=>bild('./'+PFAD+'tiles/'+e.k+'.jpg')):bild('./'+PFAD+'tiles/'+e.k+'.jpg',Q?0:X.mini?256:384),bild('./'+PFAD+'tiles/'+e.k+'.png')]);if(!STIL){a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;a.repeat.set(9.5,9);a.offset.set(-e.I,-e.J)}s.generateMipmaps=false;s.minFilter=T.LinearFilter;if(X.schlicht){X.sicher(s,false);if(!STIL)X.sicher(a)}e.t=STIL?[s]:[a,s];e.m=mat(a,s,new T.Vector4(X0+400*e.I,Y0+400*e.J,400,400),true);for(const m of e.ms)m.material=e.m}catch{fehler++;e.weg=true}e.an=false}
/* bx,by = Blickrichtung: was hinter dem Rücken liegt, kommt zuletzt und nur aus der Nähe */
function lade(px,py,over,bx=0,by=0){if(X.bodenEinfach)return;let n=0;const l=[...gr.values()];for(const e of l){if(e.an)n++;e.d=Math.hypot(Math.max(0,Math.abs(e.x-px)-200),Math.max(0,Math.abs(e.y-py)-200));const u=e.x-px,v=e.y-py,g=Math.hypot(u,v);e.w=e.d*(g>1&&!over?1+.6*(1-(u*bx+v*by)/g):1)}l.sort((a,b)=>a.w-b.w);
for(const e of l){if(e.w<q.kachel*1.25&&e.d<q.kachel*1.1&&!e.t&&!e.an&&!e.weg&&n<3){n++;hole(e)}else if(e.t&&e.d>q.kachel+140){for(const m of e.ms)m.material=gm;e.m.dispose();e.t.forEach(t=>t.dispose());e.t=null}}
feinLade(px,py,over);for(const g of gw)g.m.visible=!over&&Math.hypot(g.x-px,g.y-py)<q.fein;for(const k of fl){const d=Math.max(Math.abs(k.x-px),Math.abs(k.y-py))-100;k.f.visible=over||d<q.fein;k.g.visible=!k.f.visible&&d<q.weit}}
/* Wasser mit echter Spiegelung (ab Mittel) */
const wn=jpg('water_n',false),wu={t:{value:0}},spR=Q&&!coarse?new T.WebGLRenderTarget(Q===2?1024:512,Q===2?1024:512,{type:T.HalfFloatType}):null,tm=new T.Matrix4(),an={value:0};
const wm=new T.MeshStandardMaterial({color:0x1f3338,roughness:.09,metalness:.05,envMapIntensity:1.1,transparent:true,opacity:.95});wm.defines={STANDARD:'',OHNE_WETTER:1};{const a=new T.Color(0x1f3338),b=new T.Color(0x05080c);X.beiLicht.push(n=>wm.color.copy(a).lerp(b,n))}
wm.onBeforeCompile=s=>{s.uniforms.wt=wu.t;s.uniforms.wn={value:wn};s.uniforms.sp={value:spR?.texture||wn};s.uniforms.tm={value:tm};s.uniforms.an=an;s.vertexShader='varying vec3 vP;varying vec4 vS;uniform mat4 tm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vS=tm*vec4(vP,1.);');
s.fragmentShader='uniform float wt,an;uniform sampler2D wn,sp;varying vec3 vP;varying vec4 vS;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`vec2 wp=vP.xz;vec3 w1=texture2D(wn,wp/9.+wt*vec2(.02,.013)).xyz*2.-1.,w2=texture2D(wn,wp/3.7-wt*vec2(.031,-.022)).xyz*2.-1.;float wf=.3/(1.+length(vViewPosition)*.018);vec3 w3=texture2D(wn,wp/31.+wt*vec2(.012,.007)).xyz*2.-1.;vec2 wv=(w1.xy+w2.xy+w3.xy*1.3)*wf;normal=normalize((viewMatrix*vec4(wv.x,1.,wv.y,0.)).xyz);`).replace('#include <opaque_fragment>',`if(an>.5){vec2 su=vS.xy/vS.w+wv*vec2(.22,.4);float fr=.03+.97*pow(1.-max(0.,dot(normalize(vViewPosition),normal)),4.);vec3 sc_=texture2D(sp,clamp(su,.002,.998)).rgb;outgoingLight=mix(outgoingLight*.45,sc_,clamp(fr*1.15,0.,.92));}\n#include <opaque_fragment>`)};
const wl=[];const see=new T.Mesh(new T.PlaneGeometry(9000,9000),wm);see.rotation.x=-Math.PI/2;see.position.y=.22-D.Z0;sc.add(see);wl.push(see);
for(const[z,p]of D.ponds){const sh=new T.ShapeGeometry(new T.Shape(p.map(a=>new T.Vector2(...a)))),m=new T.Mesh(sh,wm);m.rotation.x=-Math.PI/2;m.position.y=z+.12;sc.add(m);wl.push(m);m.mitte=[p.reduce((s,a)=>s+a[0],0)/p.length,p.reduce((s,a)=>s+a[1],0)/p.length]}
const vc=new T.PerspectiveCamera(),vV=new T.Vector3(),vT=new T.Vector3();let ebene=null,sw=0,takt=0;
function sucheWasser(px,py){ebene=null;let bd=1e9;for(let r=4;r<150&&!ebene;r+=7)for(let a=0;a<6.28;a+=.5)if((zelle(px+Math.cos(a)*r,py+Math.sin(a)*r)&7)===6){ebene=see.position.y;const X_=px+Math.cos(a)*r,Y_=py+Math.sin(a)*r;for(const m of wl){if(!m.mitte)continue;const d=Math.hypot(m.mitte[0]-X_,m.mitte[1]-Y_);if(d<bd&&H0(X_,Y_)>-D.Z0+1.2){bd=d;ebene=m.position.y}}break}}
function spiegel(over){if(!spR)return;an.value=ebene!==null&&!over?1:0;if(!an.value||takt++%2)return;cam.updateMatrixWorld();vV.setFromMatrixPosition(cam.matrixWorld);if(vV.y<ebene)return;cam.getWorldDirection(vT);vT.add(vV);vV.y=2*ebene-vV.y;vT.y=2*ebene-vT.y;vc.position.copy(vV);vc.up.set(0,-1,0);vc.up.set(0,1,0).applyQuaternion(cam.quaternion);vc.up.y*=-1;vc.lookAt(vT);vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);const au=ren.shadowMap.autoUpdate;for(const m of wl)m.visible=false;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(spR);ren.clear();ren.render(sc,vc);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=au;for(const m of wl)m.visible=true}
/* Am PC: alle Bodenkacheln vorab holen und auf die Grafikkarte legen */
const alle=async f=>{const l=[...gr.values()].filter(e=>!e.t&&!e.an&&!e.weg);let i=0,n=0;await Promise.all(Array.from({length:6},async()=>{while(i<l.length){const e=l[i++];await hole(e);if(e.t)for(const t of e.t)X.ren.initTexture(t);f(++n/l.length)}}))};
return{alle,lade:(x,y,o,bx,by)=>{see.position.x=Math.abs(x)>1500?x:0;see.position.z=y<-1700||y>1100?-y:0;lade(x,y,o,bx,by);if(spR)sucheWasser(x,y)},spiegel,wasser:wl,zeit:t=>wu.t.value=t,stand:()=>`${[...gr.values()].filter(e=>e.t).length} Bodenkacheln geladen${fehler?', '+fehler+' Fehler':''}`}}
