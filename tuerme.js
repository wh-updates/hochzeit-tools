/* Wahrzeichen nach Fotos: die drei Türme am Kap Arkona */
import{ORT}from'./ortk.js';
const ARKONA=[[-105,117,'leucht',8],[-113,128,'schinkel',8],[87,-119,'peil',6]];
export function tuerme(X){const L=ORT==='arkona'?ARKONA:ORT==='bergen'?[[775,522,'arndt',7]]:null;if(!L)return null;const{T,H}=X;
return{weg:(x,y)=>L.some(t=>Math.hypot(x-t[0],y-t[1])<t[3]),
bauen(feld,lack){const stein=lack({roughness:.92}),glas=lack({roughness:.12,metalness:.6}),weiss=lack({roughness:.6});
for(const[x,y,art]of L){const h=H(x,y)-.3,f=feld(stein,x,y),g=feld(glas,x,y),w=feld(weiss,x,y),
rund=(n,y0,y1,r0,r1,k,s=28)=>n.rohr([x,h+y0,-y],[x,h+y1,-y],r0,k,r1,s),
gelaender=(y0,r,k,s=24)=>{for(let i=0;i<s;i++){const a=i/s*6.283,b=(i+1)/s*6.283,p=[x+Math.cos(a)*r,h+y0,-y+Math.sin(a)*r],q=[x+Math.cos(b)*r,h+y0,-y+Math.sin(b)*r];w.rohr(p,[p[0],p[1]+1.05,p[2]],.035,k,.035,5).rohr([p[0],p[1]+1.05,p[2]],[q[0],q[1]+1.05,q[2]],.045,k,.045,5).rohr([p[0],p[1]+.55,p[2]],[q[0],q[1]+.55,q[2]],.025,k,.025,4)}},
fenster=(y0,r,a,b,hh,bogen)=>{const c=Math.cos(a),s=Math.sin(a),px=x+c*r,pz=-y+s*r;f.box(px,h+y0,pz,.2,hh+.24,b+.24,0xe8e0cc,-a);g.box(px+c*.08,h+y0,pz+s*.08,.12,hh,b,0x26333d,-a);if(bogen)f.rohr([px-c*.06,h+y0+hh/2,pz-s*.06],[px+c*.1,h+y0+hh/2,pz+s*.1],b/2+.1,0xe8e0cc,b/2+.1,14);if(bogen)g.rohr([px,h+y0+hh/2,pz],[px+c*.15,h+y0+hh/2,pz+s*.15],b/2,0x26333d,b/2,14)};
if(art==='leucht'){/* Neuer Leuchtturm: gelber Klinker, rund, rote Laterne */
rund(f,0,1.6,4.5,4.4,0x8f7a5c);rund(f,1.6,27,4.15,3.3,0xd6ad62);for(let z=2.6;z<27;z+=1.2){const r=4.15-(z-1.6)/25.4*.85+.012;rund(f,z,z+.05,r,r,0xb9924e)}
for(let i=0;i<5;i++){const z=5+i*4.6,r=4.15-(z-1.6)/25.4*.85;fenster(z,r-.05,.6+i*1.9,.7,1.1,true)}
rund(f,26.6,27.4,3.45,4.2,0xc79e58);rund(f,27.4,27.7,4.35,4.35,0x6f6a62);gelaender(27.7,4.2,0x2c3033);rund(f,27.7,29.2,2.7,2.7,0xd6ad62);
rund(g,29.2,31.6,2.25,2.25,0x7f9aa8,12);for(let i=0;i<12;i++){const a=i/12*6.283;w.rohr([x+Math.cos(a)*2.27,h+29.2,-y+Math.sin(a)*2.27],[x+Math.cos(a)*2.27,h+31.6,-y+Math.sin(a)*2.27],.05,0xb02a20,.05,5)}
rund(w,29.05,29.3,2.45,2.45,0xb02a20,12);rund(w,31.6,31.85,2.55,2.55,0xb02a20,12);rund(w,31.85,33.5,2.4,.3,0xb02a20,12);w.rohr([x,h+33.4,-y],[x,h+35,-y],.06,0x2c3033,.03,6)}
else if(art==='schinkel'){/* Schinkelturm: quadratisch, roter Backstein, Zinnen */
const q=(y0,y1,s,k,n=f)=>n.box(x,h+(y0+y1)/2,-y,s,y1-y0,s,k);q(0,1,9.6,0x77706a);q(1,17,8.8,0xa34e3a);for(let z=1.35;z<17;z+=.42)q(z,z+.03,8.82,0x8a4232);for(const z of[6.2,11.4,16.8])q(z,z+.35,9.3,0xc9b8a0);
for(const a of[0,1.571,3.142,4.712])for(const[z,b,hh]of[[3.4,1,1.7],[8.6,1,1.7],[13.6,1,1.5]])fenster(z,4.38,a,b,hh,true);
q(17.1,17.5,9.5,0xc9b8a0);for(let i=-4;i<=4;i+=2)for(const s of[-4.55,4.55]){f.box(x+i,h+17.95,-y+s,1.1,.9,.45,0xa34e3a);f.box(x+s,h+17.95,-y+i,.45,.9,1.1,0xa34e3a)}
rund(f,17.5,19.6,1.7,1.7,0xa34e3a,8);rund(g,19.6,20.8,1.5,1.5,0x7f9aa8,8);rund(w,20.8,22,1.75,.1,0x3f474c,8)}
else if(art==='arndt'){/* Ernst-Moritz-Arndt-Turm: zwei Backsteinstufen mit Bogenfenstern, Stahlkuppel mit Glas */
rund(f,0,1.4,5.4,5.3,0x74695c);rund(f,1.4,13,4.6,4.4,0xa4503a);rund(f,13,13.6,5.3,5.3,0xc9b8a0);gelaender(13.6,5.1,0x2c3033);rund(f,13.6,22,3.4,3.25,0xa4503a);rund(f,22,22.6,4,4,0xc9b8a0);gelaender(22.6,3.85,0x2c3033);
for(const[z0,z1,r]of[[1.8,13,4.6],[14,22,3.4]])for(let z=z0;z<z1;z+=.55)rund(f,z,z+.035,r*(1-(z-z0)*.0038)+.012,r*(1-(z-z0)*.0038)+.012,0x8a4132);
for(let i=0;i<8;i++){const a=i*.785+.2;fenster(5,4.47,a,1,2.4,true);fenster(10,4.38,a,.8,1.3,true);fenster(17.5,3.24,a,.8,2.6,true)}
rund(f,22.6,23.6,2.7,2.7,0xa4503a);g.geo(new T.SphereGeometry(2.7,24,12,0,6.283,0,1.571),new T.Matrix4().makeTranslation(x,h+23.6,-y),0x9cc0d0);for(let i=0;i<12;i++){let v=null;for(let k=0;k<=6;k++){const a=i/12*6.283,b=k/6*1.571,p=[x+Math.cos(a)*Math.cos(b)*2.73,h+23.6+Math.sin(b)*2.73,-y+Math.sin(a)*Math.cos(b)*2.73];if(v)w.rohr(v,p,.05,0x4a555c,.05,4);v=p}}rund(w,26.2,26.8,.5,.5,0x4a555c,10);w.rohr([x,h+26.8,-y],[x,h+28.5,-y],.06,0x2c3033,.03,6)}
else{/* Peilturm: rund, dunkler Backstein, Glaskuppel */
rund(f,0,1.2,3.9,3.8,0x6e665e);rund(f,1.2,17,3.6,3.3,0x7d3d30);for(let z=1.6;z<17;z+=.5){const r=3.6-(z-1.2)/15.8*.3+.012;rund(f,z,z+.035,r,r,0x66332a)}
for(const z of[4.5,9,13.5])for(let i=0;i<4;i++)fenster(z,3.6-(z-1.2)/15.8*.3-.06,i*1.571+.4,.75,1.3,true);
rund(f,16.6,17.4,3.4,4,0x7d3d30);rund(f,17.4,17.7,4.1,4.1,0xc9b8a0);gelaender(17.7,3.95,0x2c3033);rund(f,17.7,19.2,2.8,2.8,0x7d3d30);
g.geo(new T.SphereGeometry(2.75,20,10,0,6.283,0,1.571),new T.Matrix4().makeTranslation(x,h+19.2,-y),0x8fb6c6);for(let i=0;i<8;i++){let v=null;for(let k=0;k<=6;k++){const a=i/8*6.283,b=k/6*1.571,p=[x+Math.cos(a)*Math.cos(b)*2.78,h+19.2+Math.sin(b)*2.78,-y+Math.sin(a)*Math.cos(b)*2.78];if(v)w.rohr(v,p,.045,0xdfe4e6,.045,4);v=p}}w.rohr([x,h+21.9,-y],[x,h+23.2,-y],.07,0x2c3033,.03,6)}}}}}
