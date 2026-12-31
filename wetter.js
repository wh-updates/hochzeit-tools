/* Wetter, Wolkenschatten und zweistufige Sonnenschatten: wird vor dem Anlegen der Materialien in die Standardbeleuchtung eingesetzt */
export const NASS={value:0};
/* Farblook: Farbstich (rgb) und Sättigung (w), wird von tag.js je Tages- und Jahreszeit gesetzt */
export const GRAD={value:{x:1,y:1,z:1,w:1}};
/* Kino-Look: Farbe der Schatten (w = Kontrast) und der Lichter (w = angehobenes Schwarz), je Tageszeit von tag.js */
export const GS={value:{x:-.012,y:.006,z:.028,w:.3}},GH={value:{x:.03,y:.01,z:-.028,w:0}};
/* Schalter für die Effekte aus dem Menü */
const an=k=>{try{return{value:JSON.parse(localStorage.getItem('pb_fx_'+k))===0?0:1}}catch{return{value:1}}};
export const FXS={abend:an('abend'),leucht:an('leucht'),spiegel:an('spiegel'),patina:an('patina'),nebel:an('nebel'),rand:an('rand'),bluete:an('bluete'),comic:{value:0}};try{FXS.comic.value=localStorage.pb_fx_comic==='1'?1:0}catch{};
export const SP={da:false,an:{value:0},bild:{value:null},m:{value:null},h:{value:0}};
export function wetter(T,WE,Q){const S=T.ShaderChunk;SP.da=WE===0;SP.m.value=new T.Matrix4();
const UL=T.ShaderLib;for(const k of['lambert','phong','standard','physical'])Object.assign(UL[k].uniforms,{nass:{value:0},grad:{value:{x:1,y:1,z:1,w:1}}});
for(const k of['basic','lambert','phong','standard','physical','sprite','points']){Object.assign(UL[k].uniforms,{gs:{value:{x:0,y:0,z:0,w:0}},gh:{value:{x:0,y:0,z:0,w:0}}});
UL[k].fragmentShader='uniform vec4 gs,gh;\n'+UL[k].fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
{vec3 kg=sqrt(max(gl_FragColor.rgb,vec3(0.))),kc=clamp(kg,0.,1.);kg+=(kc*kc*(3.-2.*kc)-kc)*gs.w;float kl=clamp(dot(kg,vec3(.3,.6,.1)),0.,1.),ks=1.-kl;kg=mix(vec3(kl),kg,1.-.4*step(.001,gs.w)*gs.w);kg=max(vec3(0.),kg+gs.xyz*ks*sqrt(ks)+gh.xyz*smoothstep(.25,1.,kl)+gh.w*ks*ks*ks);gl_FragColor.rgb=kg*kg;}`)}if(SP.da)for(const k of['lambert','standard','physical'])Object.assign(UL[k].uniforms,{spAn:{value:0},spBild:{value:null},spM:{value:new T.Matrix4()},spH:{value:0}});const kl=T.UniformsUtils.clone;T.UniformsUtils.clone=u=>{const r=kl(u);if(r.nass)r.nass=NASS;if(r.grad)r.grad=GRAD;if(r.gs)r.gs=GS;if(r.gh)r.gh=GH;if(r.spAn){r.spAn=SP.an;r.spBild=SP.bild;r.spM=SP.m;r.spH=SP.h}return r};
S.lights_pars_begin+=`
uniform float nass;uniform vec4 grad;
${SP.da?'uniform float spAn,spH;uniform sampler2D spBild;uniform mat4 spM;':''}
float wH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wH(i),wH(i+vec2(1,0)),f.x),mix(wH(i+vec2(0,1)),wH(i+vec2(1,1)),f.x),f.y);}`;
const W='vec3 wPw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;';
const wet=`${W}
diffuseColor.rgb=max(vec3(0.),mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,grad.w))*grad.xyz;
#ifndef OHNE_WETTER
{vec3 Nw=inverseTransformDirection(normal,viewMatrix);float wn=wN(wPw.xz*2.3+wPw.y);
${WE===0?'float up=smoothstep(.1,.8,Nw.y)*nass;diffuseColor.rgb*=mix(1.,mix(.88,.62,up),nass);roughnessFactor=mix(roughnessFactor,.24,up*.8);':
WE===2?'float sn=smoothstep(.42,.72,Nw.y+(wn-.5)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),sn*.96);roughnessFactor=mix(roughnessFactor,.88,sn);':
WE===3?'float fr=smoothstep(.2,.9,Nw.y)*.55*smoothstep(.25,.7,wn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.77,.82),fr);':''}}
#endif
${SP.da?`#if defined(LAMBERT) || defined(STANDARD)
if(spAn>0.){vec3 Nm=inverseTransformDirection(normal,viewMatrix);float um=smoothstep(.75,.95,Nm.y),na=1.-smoothstep(.4,1.6,abs(wPw.y-spH));vec4 q=spM*vec4(wPw,1.);if(um*na>0.&&q.w>0.){vec2 u=q.xy/q.w+vec2((wN(wPw.xz*2.3)-.5)*.012,0.);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float fr=.1+.6*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=texture2D(spBild,u).rgb*fr*um*na*spAn*(.3+.75*smoothstep(.4,.72,wN(wPw.xz*.23+4.)))*(diffuseColor.g>diffuseColor.r*1.12?.2:1.);}}}
#endif`:''}
`;S.lights_physical_fragment=wet+S.lights_physical_fragment;S.lights_lambert_fragment='float roughnessFactor=1.;\n'+wet+S.lights_lambert_fragment;S.lights_phong_fragment=W+'\n'+S.lights_phong_fragment;
/* atmosphärische Streuung: Fernes wird blasser und bläulicher, unten am Boden stärker */
S.fog_fragment=S.fog_fragment.replace('gl_FragColor.rgb = mix(','{float lu=(1.-exp(-vFogDepth*.0014))*.3*smoothstep(30.,200.,vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.88,.97,1.14),lu);}\ngl_FragColor.rgb = mix(');
if(Q>0){const a=S.lights_fragment_begin,k='DirectionalLight directionalLight;',i=a.indexOf(k);let b=a.slice(i);b=b.replace('RE_Direct( ',`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
{vec3 q0=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;vec2 e0=smoothstep(vec2(.5),vec2(.46),abs(q0.xy-.5));float nf=q0.z<1.?e0.x*e0.y:0.;directLight.color*=UNROLLED_LOOP_INDEX==0?nf:1.-nf;}
#endif
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
${WE===1||WE===2?'':`
{
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
float wo_=directionalLightShadows[0].shadowRadius;
#else
float wo_=0.;
#endif
directLight.color*=1.-.72*smoothstep(.52,.7,wN(wPw.xz/190.+wo_*vec2(.021,.012))*.7+.3*wN(wPw.xz/61.+wo_*vec2(.03,.02)));}`}
#endif
RE_Direct( `);S.lights_fragment_begin=a.slice(0,i)+b}}
/* Sonnenstand für Putbus */
export function sonne(d){const lat=54.352*Math.PI/180,lon=13.473,t=d.getTime()/864e5-10957.5,r=Math.PI/180,g=(357.529+.98560028*t)*r,q=280.459+.98564736*t,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,de=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),st=(280.46062+360.98564737*t+lon)*r,h=st-ra,el=Math.asin(Math.sin(lat)*Math.sin(de)+Math.cos(lat)*Math.cos(de)*Math.cos(h)),az=Math.atan2(-Math.sin(h),Math.tan(de)*Math.cos(lat)-Math.sin(lat)*Math.cos(h));return{el,az}}
