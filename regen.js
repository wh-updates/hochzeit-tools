/* Regen an Fahrzeugen: Tropfen auf dem Lack und Gischt hinter den Rädern, beides nur bei nasser Fahrbahn */
import * as T from 'three';
import {NASS} from './wetter.js';
export function tropfen(m){const alt=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';m.customProgramCacheKey=()=>'tr'+key;
m.onBeforeCompile=(s,r)=>{alt?.call(m,s,r);s.uniforms.trN=NASS;if(s.vertexShader.includes('trP'))return;s.vertexShader='varying vec3 trP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrP=mat3(modelMatrix)*transformed;');
s.fragmentShader='uniform float trN;varying vec3 trP;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
{float n=smoothstep(.3,.6,trN)*(1.-smoothstep(9.,22.,length(vViewPosition)));if(n>.01){vec3 q=trP*19.,z=floor(q),f=fract(q)-.5;float h=fract(sin(dot(z,vec3(12.99,78.23,37.72)))*43758.55);vec3 v=f-(fract(h*vec3(7.1,13.3,23.7))-.5)*.5;float d=length(v),t=step(.42,h)*(1.-smoothstep(.2,.3,d+h*.08-.08))*n;
gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*.62+vec3(.42)*smoothstep(.02,.2,v.y+v.x*.4),t);}}`)};m.needsUpdate=true;return m}
/* In der Handy-Grafik sind die Wagen aus einfachen Materialien: große, deckende Lackflächen erst beim ersten Regen umstellen */
const fertig=new WeakSet();
function lackiere(g){if(fertig.has(g))return;fertig.add(g);const innen=new Set();g.userData.innen?.traverse(o=>innen.add(o));g.traverse(o=>{const t=o.material;if(!innen.has(o)&&o.isMesh&&t&&!Array.isArray(t)&&!t.transparent&&!t.vertexColors&&(t.isMeshLambertMaterial||t.isMeshStandardMaterial)&&o.geometry.attributes.position.count>1500&&!fertig.has(t)){fertig.add(t);if(!t.customProgramCacheKey().startsWith('tr'))tropfen(t)}})}
export function baueGischt(sc,H,mobil){const N=mobil?320:700,p=new Float32Array(N*3).fill(-999),tempo=new Float32Array(N*3),alter=new Float32Array(N),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
const c=document.createElement('canvas');c.width=c.height=32;const k=c.getContext('2d'),v=k.createRadialGradient(16,16,1,16,16,15);v.addColorStop(0,'rgba(230,236,242,.9)');v.addColorStop(1,'rgba(230,236,242,0)');k.fillStyle=v;k.fillRect(0,0,32,32);
const m=new T.PointsMaterial({map:new T.CanvasTexture(c),size:.2,transparent:true,opacity:.38,depthWrite:false}),punkte=new T.Points(g,m);punkte.frustumCulled=false;punkte.visible=false;sc.add(punkte);
let n=0,rest=0,lebt=0;
return(dt,wagen,px,py)=>{const nass=NASS.value;if(nass<.4&&lebt<=0){punkte.visible=false;return}
if(nass>=.4)for(const w of wagen){if(w.g)lackiere(w.g);const s=Math.abs(w.v||0);if(s<3.5||Math.hypot(w.x-px,w.y-py)>55)continue;rest+=Math.min(1,s/14)*dt*170*(nass-.3);const cx=Math.cos(w.h),cy=Math.sin(w.h),d=Math.sign(w.v)||1;
 while(rest>=1){rest--;const i=n=(n+1)%N,seite=Math.random()<.5?-.8:.8,x=w.x-cx*1.6*d-cy*seite,y=w.y-cy*1.6*d+cx*seite;p[i*3]=x;p[i*3+1]=H(x,y)+.15;p[i*3+2]=-y;
  const r=()=>(Math.random()-.5)*1.2;tempo[i*3]=cx*w.v*.25+r();tempo[i*3+1]=.6+Math.random()*1.6*Math.min(1,s/12);tempo[i*3+2]=-(cy*w.v*.25+r());alter[i]=.35+Math.random()*.3;lebt=.8}}
lebt-=dt;for(let i=0;i<N;i++){if(alter[i]<=0)continue;alter[i]-=dt;if(alter[i]<=0){p[i*3+1]=-999;continue}tempo[i*3+1]-=6*dt;for(let a=0;a<3;a++)p[i*3+a]+=tempo[i*3+a]*dt}
punkte.visible=true;g.attributes.position.needsUpdate=true}}
