/* Gemeinsames Licht für alle Stoffe: Umgebungsverdeckung und zurückgeworfenes Licht aus einer Karte des Ortes, Bodennebel mit Sonnenstreuung,
   durchscheinendes Laub und Haut, Randlicht, Comic-Schattierung und Laternen, die nur dort gerechnet werden, wo sie hinreichen. */
import * as T from 'three';
const leer=new T.DataTexture(new Uint8Array([0,0,255,0]),1,1);leer.needsUpdate=true;
export const LW={lwKarte:{value:leer},lwR:{value:new T.Vector4(0,0,1,1)},lwH:{value:new T.Vector2(0,1)},lwAn:{value:0},lwCel:{value:0},lwRand:{value:1},lwNebel:{value:new T.Vector4(0,8,0,0)},lwSonne:{value:new T.Vector3(0,1,0)},lwGlut:{value:new T.Color(1,.8,.6)},lwZeit:{value:0}};
const C=T.ShaderChunk,neu=(k,a,b)=>{if(!C[k].includes(a))throw Error('Baustein '+k);C[k]=C[k].replace(a,b)};
const UNI=`#ifndef LW_U
#define LW_U
uniform sampler2D lwKarte;uniform vec4 lwR,lwNebel;uniform vec2 lwH;uniform float lwAn,lwCel,lwRand,lwZeit;uniform vec3 lwSonne,lwGlut;
#endif
`;
/* Schatten: breiter, weicher Saum (am Rechner) und am Rand des Schattenfelds ausblenden, damit nie eine gerade Kante steht */
if(!(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)){
neu('shadowmap_pars_fragment','#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
{vec2 tx=vec2(1.)/shadowMapSize,g=shadowCoord.xy*shadowMapSize-.5,f=fract(g),o=(floor(g)+.5)*tx;float s=0.;
for(int i=-2;i<=3;i++){float wx=i==-2?1.-f.x:i==3?f.x:1.;for(int j=-2;j<=3;j++){float wy=j==-2?1.-f.y:j==3?f.y:1.;s+=wx*wy*texture2DCompare(shadowMap,o+vec2(float(i),float(j))*tx,shadowCoord.z);}}
shadow=s/25.;}
#elif 0`);}
neu('shadowmap_pars_fragment','return shadow;\n\t}\n','shadow=mix(shadow,1.,smoothstep(.36,.5,max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5))));\n\t\treturn shadow;\n\t}\n');
/* Laternen und Scheinwerfer: außerhalb der Reichweite keine Stoffberechnung */
C.lights_fragment_begin=C.lights_fragment_begin.replace(/RE_Direct\( directLight,/g,(m,i,s)=>s.lastIndexOf('getPointLightInfo',i)>s.lastIndexOf('getDirectionalLightInfo',i)?'if ( directLight.visible ) '+m:m);
C.lights_pars_begin=UNI+C.lights_pars_begin;
C.lights_fragment_end+=`
#ifdef RE_Direct
{vec3 lwP=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition,lwN=inverseTransformDirection(geometryNormal,viewMatrix);float lwO=1.;
if(lwAn>.5){vec2 q=(vec2(lwP.x,-lwP.z)-lwR.xy)*lwR.zw;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 k=texture2D(lwKarte,q);float h=max(0.,lwP.y-(lwH.x+k.a*lwH.y));
/* Himmel, den Häuser und Bäume verdecken; am Wandfuß zusätzlich dunkler */
lwO=1.-(1.-k.b)*exp(-h*.14);float fuss=1.-.34*exp(-h*1.7)*(1.-abs(lwN.y));reflectedLight.indirectDiffuse*=lwO*fuss;reflectedLight.indirectSpecular*=mix(1.,lwO,.7);
#if NUM_DIR_LIGHTS > 0
/* Sonnenlicht, das der Boden in seiner Farbe auf Wände, Autos und Figuren zurückwirft */
vec3 boden=mix(mix(vec3(.13,.13,.14),vec3(.4,.37,.33),k.g),vec3(.2,.27,.09),k.r);reflectedLight.indirectDiffuse+=directionalLights[0].color*boden*material.diffuseColor*(max(0.,lwSonne.y)*(.5-.5*lwN.y)*exp(-h*.1)*k.b*.62*RECIPROCAL_PI);
#endif
}}
#if NUM_DIR_LIGHTS > 0
vec3 lwL=directionalLights[0].direction,lwC=directionalLights[0].color*material.diffuseColor*RECIPROCAL_PI;float lwD=dot(geometryNormal,lwL);
#ifdef LW_LAUB
{float w=saturate((lwD+.55)/1.55)-saturate(lwD),t=pow(saturate(dot(geometryViewDir,-normalize(lwL+geometryNormal*.35))),3.);reflectedLight.directDiffuse+=lwC*vec3(1.1,1.12,.5)*(w*.38+t*.9)*lwO;}
#endif
#ifdef LW_HAUT
{float w=saturate((lwD+.4)/1.4)-saturate(lwD),t=pow(saturate(dot(geometryViewDir,-normalize(lwL+geometryNormal*.5))),4.);reflectedLight.directDiffuse+=lwC*vec3(1.15,.5,.32)*(w*.55+t*.35)*lwO;}
#endif
/* Comic: das Sonnenlicht fällt in drei klaren Stufen statt weich */
if(lwCel>.5){float m=max(max(lwC.r,lwC.g),max(lwC.b,1e-4)),r=max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b))/m,a=fwidth(r)+.012,s=.1+.42*smoothstep(.16-a,.16+a,r)+.48*smoothstep(.5-a,.5+a,r);if(r<1.05)reflectedLight.directDiffuse=lwC*s;reflectedLight.directSpecular*=smoothstep(.25,.3,dot(reflectedLight.directSpecular,vec3(.4)));}
#endif
#if defined(LW_RAND)||defined(PHYSICAL)
{float nv=saturate(dot(geometryNormal,geometryViewDir));
if(lwCel>.5){float a=fwidth(nv)+.02,k=smoothstep(.2-a,.2+a,nv);reflectedLight.directDiffuse*=k;reflectedLight.indirectDiffuse*=k;reflectedLight.directSpecular*=k;}
#if NUM_DIR_LIGHTS > 0
else{float f=pow(1.-nv,3.5)*lwRand*lwO;reflectedLight.directSpecular+=directionalLights[0].color*f*(.05+.16*pow(saturate(dot(-geometryViewDir,lwL)*.6+.4),2.))*(.55+.45*lwN.y);}
#endif
}
#endif
}
#endif
`;
/* Nebel: wird mit der Höhe dünner, treibt in Schwaden und glüht in Richtung Sonne */
C.fog_pars_vertex=C.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vLwF;');C.fog_vertex=C.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth = - mvPosition.z;vLwF=mvPosition.xyz;');
C.fog_pars_fragment=UNI+C.fog_pars_fragment.replace('varying float vFogDepth;',`varying float vFogDepth;varying vec3 vLwF;
float lwZ(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float lwS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lwZ(i),lwZ(i+vec2(1,0)),f.x),mix(lwZ(i+vec2(0,1)),lwZ(i+vec2(1,1)),f.x),f.y);}`);
neu('fog_fragment','gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`{vec3 w=(vec4(vLwF,0.)*viewMatrix).xyz;float l=length(w),s=pow(saturate(dot(w,lwSonne)/max(l,.01)),5.)*lwNebel.w;vec3 nf=mix(fogColor,lwGlut,s);
if(lwNebel.x>.0001){float y=w.y/lwNebel.y,t=lwNebel.x*exp(clamp(-(cameraPosition.y-lwNebel.z)/lwNebel.y,-3.,3.))*l*(abs(y)>.001?(1.-exp(-clamp(y,-6.,30.)))/y:1.);vec2 p=(cameraPosition.xz+w.xz*min(1.,60./max(l,1.)))/34.+vec2(lwZeit*.05,lwZeit*.03);t*=.55+.9*lwS(p);fogFactor=1.-(1.-fogFactor)*exp(-t);}
gl_FragColor.rgb=mix(gl_FragColor.rgb,nf,fogFactor);}`);
/* jeder Stoff bekommt dieselben Werte, auch wenn er schon einen eigenen Zusatz hat */
const eigen=new WeakMap(),P=T.Material.prototype,nichts=P.onBeforeCompile;
Object.defineProperty(P,'onBeforeCompile',{configurable:true,get(){const f=eigen.get(this)||nichts,h=(s,r)=>{Object.assign(s.uniforms,LW);f.call(this,s,r)};h.toString=()=>f.toString();return h},set(f){eigen.set(this,f)}});
export const hatZusatz=m=>eigen.has(m);
export const mit=(m,...k)=>{m.defines={...m.defines};for(const x of k)m.defines[x]='';return m};
/* Karte des Ortes, 4 m je Punkt: R Grün, G heller Belag, B freier Himmel, A Bodenhöhe */
export function karte({GR,H,TR,X0=-1900,Y0=-2100,W=3800,Hh=3600}){const S=4,w=W/S,h=Hh/S,n=w*h,haus=new Float32Array(n),gr=new Float32Array(n),hl=new Float32Array(n);
for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0,g=0,b=0;for(const[u,v]of[[0,0],[2,0],[0,2],[2,2],[1,1]]){const z=GR[(j*S+v)*W+i*S+u],k=z&7;if((z&24)===16&&!(z&32))a++;if(k<2)g++;if(k===2||k>3&&k<6)b++}const o=j*w+i;haus[o]=a/5;gr[o]=g/5;hl[o]=b/5}
for(let i=0;i<TR.length;i+=4){const a=Math.floor((TR[i]/10-X0)/S),b=Math.floor((TR[i+1]/10-Y0)/S);if(a>0&&b>0&&a<w-1&&b<h-1)haus[b*w+a]=Math.min(1.2,haus[b*w+a]+.42)}
const weich=(q,r,m)=>{let a=q;for(let d=0;d<m;d++){const t=new Float32Array(n);for(let j=0;j<h;j++){let s=0;for(let i=-r;i<w;i++){if(i+r<w)s+=a[j*w+i+r];if(i-r-1>=0)s-=a[j*w+i-r-1];if(i>=0)t[j*w+i]=s/(2*r+1)}}const u=new Float32Array(n);for(let i=0;i<w;i++){let s=0;for(let j=-r;j<h;j++){if(j+r<h)s+=t[(j+r)*w+i];if(j-r-1>=0)s-=t[(j-r-1)*w+i];if(j>=0)u[j*w+i]=s/(2*r+1)}}a=u}return a};
const fern=weich(haus,4,2),nah=weich(haus,1,1),g2=weich(gr,1,2),h2=weich(hl,1,2),ho=new Float32Array(n);let mi=1e9,ma=-1e9;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const z=H(X0+i*S+2,Y0+j*S+2);ho[j*w+i]=z;mi=Math.min(mi,z);ma=Math.max(ma,z)}
const d=new Uint8Array(n*4),sp=Math.max(1,ma-mi);for(let o=0;o<n;o++){d[o*4]=g2[o]*255;d[o*4+1]=h2[o]*255;d[o*4+2]=255*Math.max(.3,1-Math.min(.55,fern[o]*1.05)-.22*Math.min(1,nah[o]));d[o*4+3]=255*(ho[o]-mi)/sp}
const t=new T.DataTexture(d,w,h);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;t.onUpdate=()=>{t.image={data:null,width:w,height:h};t.onUpdate=null};LW.lwKarte.value=t;LW.lwR.value.set(X0,Y0,1/W,1/Hh);LW.lwH.value.set(mi,sp);LW.lwAn.value=1}
