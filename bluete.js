/* Lichtblüte (Bloom): nur was heller als das Tageslicht ist, strahlt aus. Fünf halbierte Stufen hinunter und weich wieder herauf */
import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new T.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 p;'+f,depthTest:false,depthWrite:false});
export class Bluete extends Pass{constructor(staerke){super();this.needsSwap=false;this.k=staerke;this.z=[];for(let i=0;i<5;i++)this.z.push(new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}));const q=o=>({t:{value:null},p:{value:new T.Vector2()},...o});
this.ab=M(`uniform float s;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb;c/=8.;if(s>0.){c=min(c,vec3(12.));float h=max(c.r,max(c.g,c.b));c*=smoothstep(s,s*1.6,h);}gl_FragColor=vec4(c,1.);}`,q({s:{value:0}}));
this.auf=M(`uniform float a;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,u+p*vec2(float(i),float(j))).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.*a,1.);}`,q({a:{value:1}}));this.auf.blending=T.AdditiveBlending;this.auf.transparent=true;this.fs=new FullScreenQuad(this.ab)}
setSize(w,h){this.z.forEach((r,i)=>r.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)))}
render(ren,_w,lese){const a=ren.autoClear;ren.autoClear=false;const Z=this.z,f=this.fs;f.material=this.ab;let q=lese;for(let i=0;i<5;i++){const u=this.ab.uniforms;u.t.value=q.texture;u.p.value.set(1/q.width,1/q.height);u.s.value=i?0:this.grenze??1.15;ren.setRenderTarget(Z[i]);f.render(ren);q=Z[i]}
f.material=this.auf;const u=this.auf.uniforms;for(let i=4;i>=0;i--){u.t.value=Z[i].texture;u.p.value.set(1/Z[i].width,1/Z[i].height);u.a.value=i?.85:this.k*.3;ren.setRenderTarget(i?Z[i-1]:lese);f.render(ren)}ren.autoClear=a}
dispose(){for(const r of this.z)r.dispose();this.ab.dispose();this.auf.dispose();this.fs.dispose()}}
/* Glühen in der Handy-Grafik: nur nachts, ohne die teuren Effekte der PC-Grafik */
export async function handyBluete(ren,sc,cam){const[{EffectComposer},{RenderPass},{OutputPass}]=await Promise.all(['EffectComposer','RenderPass','OutputPass'].map(n=>import('three/addons/postprocessing/'+n+'.js')));
const c=new EffectComposer(ren,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:2})),b=new Bluete(1.25),g=new T.Vector2();b.grenze=.72;c.addPass(new RenderPass(sc,cam));c.addPass(b);c.addPass(new OutputPass());let W=0,Hh=0;
return()=>{ren.getSize(g);if(g.x!==W||g.y!==Hh){W=g.x;Hh=g.y;c.setPixelRatio(Math.min(1,ren.getPixelRatio()));c.setSize(W,Hh)}c.render()}}
