/* Partikel, Lichtsäulen, Leuchtturm, Volumenwolken und Bodennebel */
/* Partikelvorrat: ein Zeichenaufruf für alle Teilchen */
export function teilchen(T,sc,N=260){const p=new Float32Array(N*3),f=new Float32Array(N*4),g_=new Float32Array(N),ge=new T.BufferGeometry(),L=[];
 ge.setAttribute('position',new T.BufferAttribute(p,3));ge.setAttribute('farbe',new T.BufferAttribute(f,4));ge.setAttribute('gr',new T.BufferAttribute(g_,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{hoehe:{value:800}},vertexShader:`attribute vec4 farbe;attribute float gr;uniform float hoehe;varying vec4 vF;void main(){vF=farbe;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(160.,gr*hoehe*projectionMatrix[1][1]*.5/max(.5,-mv.z));}`,
  fragmentShader:`varying vec4 vF;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vF.rgb,vF.a*(1.-r*r));}`});
 const o=new T.Points(ge,m);o.frustumCulled=false;o.renderOrder=3;o.userData.ohneAO=o.userData.ohneKoll=true;sc.add(o);let n=0;
 return{neu(x,y,z,vx,vy,vz,gr,dauer,c,a){if(MOBIL)return;const i=n++%N;L[i]={x,y,z,vx,vy,vz,gr,dauer,t:0,c,a}},
  tick(dt){if(MOBIL){o.visible=false;return}m.uniforms.hoehe.value=innerHeight*devicePixelRatio;let an=false;for(let i=0;i<N;i++){const t=L[i];if(!t){g_[i]=0;continue}t.t+=dt;const u=t.t/t.dauer;if(u>=1){L[i]=null;g_[i]=0;f[i*4+3]=0;continue}an=true;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;t.vx*=1-dt*1.2;t.vz*=1-dt*1.2;
    p.set([t.x,t.y,t.z],i*3);f.set([t.c[0],t.c[1],t.c[2],t.a*(1-u)*Math.min(1,u*8)],i*4);g_[i]=t.gr*(.5+u*1.5)}o.visible=an||o.visible;ge.attributes.position.needsUpdate=ge.attributes.farbe.needsUpdate=ge.attributes.gr.needsUpdate=true;o.visible=an}}}
/* Lichtsäule im Dunst: offener Kegel, hell an der Quelle, nach außen schwarz (additiv unsichtbar) */
export function saeule(T,r0,r1,l,seg=10){const g=new T.CylinderGeometry(r0,r1,l,seg,4,true).translate(0,-l/2,0),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const a=Math.pow(Math.max(0,1+p.getY(i)/l),1.6);c.set([a,a*.92,a*.75],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
const MOBIL=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
/* Rand weich: Licht nimmt zum Umriss des Kegels hin auf null ab (keine harte Kante) */
export const saeulenStoff=T=>{const m=new T.MeshBasicMaterial({visible:!MOBIL,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vSN,vSP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec3 sn=normal;\n#ifdef USE_INSTANCING\nsn=mat3(instanceMatrix)*sn;\n#endif\nvSN=normalMatrix*sn;vSP=-mvPosition.xyz;');s.fragmentShader='varying vec3 vSN,vSP;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=2.2*pow(abs(dot(normalize(vSN),normalize(vSP))),2.5)*smoothstep(1.5,11.,length(vSP));')};m.customProgramCacheKey=()=>'saeule';return m};

export async function baueEffekte({T,sc,Q,coarse,ORT,H,sun,JZ,WE}){
 const P=teilchen(T,sc),pc=Q>0&&!coarse;let zeit=0,akk=0;
 /* Leuchtturm Kap Arkona: zwei umlaufende Strahlen */
 let turm=null;try{const O=await(await fetch('./umland/orte.json')).json(),o=O[ORT==='putbus'?'':ORT];if(o){const E=399033,N=6060223,x=E-o[0],y=N-o[1],g=new T.Group(),m=saeulenStoff(T);for(const s of[1,-1]){const k=new T.Mesh(saeule(T,.6,14,420,14),m);k.rotation.z=s*Math.PI/2;g.add(k)}g.visible=false;sc.add(g);turm={g,m,x,y}}}catch{}
 /* Volumenwolken (nur PC): Strahlmarsch durch eine Schicht in 650 bis 950 m Höhe */
 let wk=null;if(pc){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms:{zeit:{value:0},deck:{value:.45},sonne:{value:new T.Vector3(0,1,0)},hell:{value:new T.Color(1,1,1)},schatten:{value:new T.Color(.45,.52,.65)}},
   vertexShader:'varying vec3 vR;void main(){vR=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vR;uniform float zeit,deck;uniform vec3 sonne,hell,schatten;
float h(vec3 p){p=fract(p*.3183+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dichte(vec3 p){vec3 q=p/420.+vec3(zeit*.006,0.,zeit*.003);float v=n(q)*.55+n(q*2.3)*.27+n(q*5.1)*.12+n(q*11.)*.06;float y=clamp((p.y-650.)/300.,0.,1.);return clamp((v-(1.-deck))*3.5,0.,1.)*smoothstep(0.,.18,y)*smoothstep(1.,.45,y);}
void main(){vec3 d=normalize(vR);if(d.y<.035)discard;float t0=650./d.y,t1=950./d.y,s=(min(t1,t0+1400.)-t0)/22.;float t=t0+s*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 c=vec3(0.);float a=0.;
for(int i=0;i<22;i++){vec3 p=d*t;float r=dichte(p);if(r>.01){float l=clamp(1.-dichte(p+sonne*90.)*.85,0.,1.);float w=(1.-exp(-r*s*.018))*(1.-a);c+=mix(schatten,hell,l)*w;a+=w;if(a>.96)break;}t+=s;}
if(a<.01)discard;gl_FragColor=vec4(c/a,a*smoothstep(.035,.16,d.y));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new T.Mesh(new T.SphereGeometry(1,32,16),m);o.renderOrder=-.5;o.frustumCulled=false;o.userData.ohneAO=o.userData.ohneKoll=true;sc.add(o);wk={o,m}}
 /* Bodennebel (nur PC): weiche Schwaden in Senken, morgens, bei Regen und im Herbst */
 let nb=null;if(pc){const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');for(let i=0;i<40;i++){const x=64+(Math.random()-.5)*56,y=64+(Math.random()-.5)*56,r=14+Math.random()*22,v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'rgba(255,255,255,.16)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,128,128)}
  const m=new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:0});nb={m,l:[]};for(let i=0;i<64;i++){const s=new T.Sprite(m);s.visible=false;s.userData.ohneAO=s.userData.ohneKoll=true;sc.add(s);nb.l.push(s)}}
 const R=(a)=>(Math.random()-.5)*a;
 return{tick(dt,z){zeit+=dt;const w=z.wetter,n=w.n||0;
   /* Fahrzeugspuren */
   akk+=dt;if(z.fahrzeug&&akk>.04){akk=0;const c=Math.cos(z.h),s=Math.sin(z.h),hx=z.x-c*z.lang,hy=z.y-s*z.lang,y=H(hx,hy),v=Math.abs(z.v),trocken=(w.nass||0)<.2&&!WE;
     if(z.motor)P.neu(hx+R(.2),y+.35,-(hy+R(.2)),-c*.6+R(.2),.25,s*.6+R(.2),.22,1.4,[.62,.64,.66],v<3?.28:.16);
     if(z.motor&&trocken&&v>3&&z.boden===2)for(let i=0;i<2;i++)P.neu(hx+R(1.2),y+.15,-(hy+R(1.2)),R(1),.5+R(.4),R(1),.7,1.6,[.62,.52,.38],Math.min(.35,v*.03));
     if(z.motor&&(w.nass||0)>.3&&v>4&&[2,3,5].includes(z.boden))for(let i=0;i<3;i++)P.neu(hx+R(1),y+.12,-(hy+R(1)),R(1.5),.9+R(.8),R(1.5),.35,.7,[.82,.86,.9],Math.min(.4,v*.025))}
   P.tick(dt);
   if(turm){const d=Math.hypot(z.x-turm.x,z.y-turm.y),an=n>.35&&d<3500;turm.g.visible=an;if(an){turm.g.position.set(turm.x,H(turm.x,turm.y)+34,-turm.y);turm.g.rotation.y=zeit*.5;turm.m.opacity=.16*n}}
   if(wk){const c=z.cam;wk.o.position.copy(c.position);wk.o.scale.setScalar(c.far*.8);const u=wk.m.uniforms;u.zeit.value=zeit*10;u.deck.value=.4+.28*(w.grau||0);u.sonne.value.copy(z.sd);const hl=(1-n*.93)*(1-.45*(w.grau||0));u.hell.value.copy(sun.color).lerp(u.schatten.value.clone().setRGB(1,1,1),.5).multiplyScalar(1.15*hl);u.schatten.value.setRGB(.42,.5,.66).multiplyScalar(Math.max(.06,hl))}
   if(nb){const std=w.std??12,morgen=Math.max(0,1-Math.abs(std-6.2)/2.6),ziel=Math.min(1,morgen+(w.regen||0)*.7+(JZ===3?.35:0)+(JZ===0?.2:0))*(1-n*.6);nb.m.opacity+=(ziel*.55-nb.m.opacity)*Math.min(1,dt);const an=nb.m.opacity>.02;nb.m.color.setScalar(1-n*.7);
    const G=38,gx=Math.round(z.x/G),gy=Math.round(z.y/G);let i=0;for(let a=-4;a<4;a++)for(let b=-4;b<4;b++,i++){const s=nb.l[i],cx=gx+a,cy=gy+b,r=Math.abs(Math.sin(cx*12.9898+cy*78.233)*43758.5453)%1,x=cx*G+(r-.5)*G+Math.sin(zeit*.05+r*9)*8,y=cy*G+((r*7)%1-.5)*G;s.visible=an&&r>.35&&Math.hypot(x-z.x,y-z.y)>22;if(s.visible){s.position.set(x,H(x,y)+1.6,-y);s.scale.set(34+r*26,5+r*4,1)}}}
  }}}
