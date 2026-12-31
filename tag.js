/* Laufende Uhrzeit und wechselndes Wetter. Alle Lichtwerte gleiten, nichts wird neu geladen */
import {sonne,GRAD,GS,GH,FXS} from './wetter.js';
import {ersatz} from './start.js';
export const TAGLANG=30*60;/* echte Sekunden je Spieltag */
export function baueTag(X,o){const {T,sc,ren,JZ,WE,stil,sd,NASS}=X,{sun,sun2,dome,himF,wolken,scheibe,setB0,setEl,datum,fest:fest0,wart}=o;let fest=fest0;const C=h=>new T.Color(h),kl=(a,b,x)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=kl(0,1,(x-a)/(b-a));return x*x*(3-2*x)};
let std=fest>=0?fest:9,tag=1,grau=WE===2?1:0,regen=0,blitz=0,bT=9,wT=90,art=WE===2?'schnee':'klar',zG=grau,zR=0,el=0,az=0,n=0,letzt=-1,ac=null;
const farben={nebel:[stil?0xb4dcf4:[0xb9cbd9,0xc3d3e0,0xbcd0e2,0xc6cdd2][JZ],0xa9b2ba,stil?0xe8b48e:0xc9a992,0x111215].map(C),oben:[0x3d9bf0,0x8797a6,0x6a6fb4,0x0d0e12].map(C),sonne:[JZ===0?0xffe0b8:0xfff0da,0xdfe6ee,0xffa564,0xaab0bc].map(C),hs:[0xcfdcec,0xc3ccd6,0xd9b6b0,0x555a64].map(C),hg:[0x7c7a6c,0x73736c,0x6a5850,0x1d1d1e].map(C),wolke:[0xffffff,0xb4bcc6,0xffc9a0,0x2f3136].map(C)};
const tm=C(0),mix=(l,z)=>{z.copy(l[0]).lerp(l[1],grau).lerp(l[2],daem*(1-grau*.6)).lerp(l[3],n);return z},zahl=(a,b,c,d)=>{let v=a+(b-a)*grau;v+=(c-v)*daem;return v+(d-v)*n};let daem=0;
const hemi=sc.children.find(c=>c.isHemisphereLight)||null,q=new Date(datum),env=[],drin=new Set();let sam=0;/* auch später geladene Bodenkacheln nachts abdunkeln */const samm=()=>{sam=performance.now();sc.traverse(m=>{for(const a of Array.isArray(m.material)?m.material:[m.material])if(a&&a.envMapIntensity!==undefined&&!drin.has(a)){drin.add(a);env.push([a,a.envMapIntensity])}})};if(!hemi)samm();
const nf=sc.fog.color,echt=m=>ersatz.get(m)||m;
function setze(){q.setHours(0,0,0,0);q.setTime(q.getTime()+std*36e5);const s=sonne(q);el=X.innen?.8:s.el;az=s.az;const eg=el*180/Math.PI,gA=grau;if(X.innen)grau=0;n=1-sm(-9,5,eg);daem=Math.exp(-(FXS.abend.value?((eg-3)/8.5)**2:((eg-2)/6.5)**2));
{const j=[[.95,.98,1.06,.9],[1,1.02,.99,1.1],[1.03,1.01,.97,1.1],[1.07,.99,.9,1.06]][JZ],a=[1.1,.98,.86],b=[.955,.97,1.025],m=(i)=>{let v=j[i];v*=1+(a[i]-1)*daem*(1-grau);return v+(v*b[i]-v)*n};GRAD.value.x=m(0);GRAD.value.y=m(1);GRAD.value.z=m(2);GRAD.value.w=j[3]*(1-.22*grau)*(1-.18*n)}
/* Kino-Look: Tag warm/blaugrün, Dämmerung Gold gegen Petrol, Nacht fast neutral grau-schwarz mit warmen Lampen, bei grauem Wetter zurückhaltend */
{const g=(tag,dm,na,tr)=>{let v=tag+(tr-tag)*grau;v+=(dm-v)*daem*(1-grau*.7);return v+(na-v)*n};const o=GS.value,h=GH.value;
o.x=g(-.055,-.11,-.004,-.02);o.y=g(.01,-.004,0,.004);o.z=g(.075,.16,.012,.045);o.w=g(.5,.58,.34,.24);h.x=g(.075,.22,.008,.012);h.y=g(.022,.055,.006,.004);h.z=g(-.08,-.18,.004,-.006);h.w=g(0,.012,.018,.008)}let B=stil?zahl(.9,.86,.95,1.45):zahl(1.35+Math.max(0,20-eg)*.018,1.3,1.4,1.75);if(X.schlicht&&!stil)B*=.86-.14*daem;setB0(B);mix(farben.nebel,nf);if(stil)nf.multiplyScalar(1/B);sc.background.copy(nf);
if(himF){himF.unten.copy(nf);mix(farben.oben,himF.oben).multiplyScalar(1/B);himF.wolke&&mix(farben.wolke,himF.wolke).multiplyScalar(1/B)}else{const k=zahl(.95,.5,.62,.03);dome.material.color.setRGB(k*(1+daem*.25),k*(1-daem*.12),k*(1-daem*.3));if(dome.userData.gr)dome.userData.gr.value=grau}
if(wolken)wolken.scale.setScalar(o.weit*1.36);
/* unter dem Horizont übernimmt der Mond */
const ta=sm(-3,5,eg),mond=ta<.02,E=mond?.62:Math.max(el,.05),A=mond?2.4:Math.atan2(-Math.cos(az),Math.sin(az));sd.set(Math.cos(A)*Math.cos(E),Math.sin(E),Math.sin(A)*Math.cos(E));mix(farben.sonne,sun.color);sun.intensity=mond?(1-grau*.8)*(stil?.55:.3)*n:ta*(1-.87*grau)*3.9*Math.min(1,.5+eg/42);if(sun2){sun2.color.copy(sun.color);sun2.intensity=sun.intensity}
scheibe.visible=grau<.4&&eg>-1.5;setEl(el);if(hemi){mix(farben.hs,hemi.color);mix(farben.hg,hemi.groundColor);hemi.intensity=zahl(2.6,2.85,1.9,1.25)}else{if(performance.now()-sam>900)samm();const f=zahl(1,.9,.55,.07);for(const e of env)echt(e[0]).envMapIntensity=e[1]*f}
if(Math.abs(n-letzt)>.004){letzt=n;X.dunkel=n;for(const[m,a,b]of X.leucht)echt(m).emissiveIntensity=a+(b-a)*n;for(const f of X.beiLicht)f(n)}grau=gA}
const donner=d=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')return;const t=ac.currentTime+d,b=ac.createBuffer(1,ac.sampleRate*3.2|0,ac.sampleRate),z=b.getChannelData(0);let l=0;for(let i=0;i<z.length;i++){const u=i/z.length;l+=(Math.random()*2-1-l)*.05;z[i]=l*Math.exp(-u*4)*(1+.7*Math.sin(u*31)*Math.sin(u*13))*3}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=260;g.gain.value=.5;s.connect(f).connect(g).connect(ac.destination);s.start(t)}catch{}};
const WART={klar:[0,0],wolkig:[.55,0],regen:[.9,.65],gewitter:[1,1],schnee:[1,1]};
function wetter(a,dauer){art=WE===2?'schnee':a;[zG,zR]=WART[art];wT=dauer||120+Math.random()*200}
if(WE===2)wetter('schnee');else if(wart===1)wetter('regen');
let t4=0;function tick(dt,schlaf){if(fest<0){std+=dt*24/TAGLANG;if(std>=24){std-=24;tag++;q.setDate(q.getDate()+1)}}
if(WE!==2&&wart===0&&!X.wetterFest){wT-=dt;if(wT<0){const r=Math.random();wetter(art==='gewitter'?'regen':art==='regen'?(r<.7?'wolkig':'gewitter'):art==='wolkig'?(r<.4?'regen':r<.5?'gewitter':'klar'):r<.55?'wolkig':'klar')}}
const k=Math.min(1,dt*.09);grau+=(zG-grau)*k;regen+=(zR-regen)*k;X.regen=WE===2?0:regen<.03?0:regen;X.sturm=art==='gewitter'?kl(0,1,(regen-.4)*2):Math.max(0,(X.sturm||0)-dt*.1);NASS.value=WE?0:kl(0,1,NASS.value+dt*(regen>.12?.05*regen:-.006*(1-grau*.5)));
t4-=dt;if(blitz>0||t4<0){t4=.2;setze()}
if(art==='gewitter'&&regen>.6){bT-=dt;if(bT<0){bT=5+Math.random()*14;blitz=.42;donner(.5+Math.random()*2.4)}}
if(blitz>0){blitz-=dt;const h=Math.max(0,Math.sin(blitz*26))*blitz*2.2;nf.lerp(tm.setRGB(1,1,1.1),h*.5);if(hemi)hemi.intensity+=h*4;sun.intensity+=h*2;if(himF)himF.oben.lerp(tm,h*.5)}}
setze();
return{tick,setze,wetter,stand:()=>({std,el:el*180/Math.PI,tag,art,grau,regen,n,nass:NASS.value}),stelle:(h,t)=>{if(fest<0){if(h<std&&t===undefined)tag++;std=h%24;if(t!==undefined)tag=t;setze()}},fix:h=>{fest=h;if(h>=0)std=h;setze()},vor:h=>{if(fest<0){std+=h;while(std>=24){std-=24;tag++}setze()}},uhr:()=>`${String(std|0).padStart(2,'0')}:${String((std%1)*60|0).padStart(2,'0')}`,sofort:a=>{wetter(a,300);grau=zG;regen=zR;NASS.value=WE?0:regen>.1?1:0;X.regen=WE===2?0:regen;setze()},laeuft:fest<0}}
