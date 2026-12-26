/* alle Geräusche werden im Gerät erzeugt: keine Dateien, nichts zu laden */
let ac=null,aus_,rausch_,M=null,uhr={vogel:2,grille:1,tick:0,schiene:0};
const Z=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();aus_=ac.createDynamicsCompressor();aus_.connect(ac.destination);rausch_=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=rausch_.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{return null}}if(ac.state==='suspended')ac.resume();return ac.state==='running'?ac:null};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>Z(),{passive:true});
const G=(v=0,ziel=aus_)=>{const g=ac.createGain();g.gain.value=v;g.connect(ziel);return g};
const F=(typ,f,q,ziel)=>{const n=ac.createBiquadFilter();n.type=typ;n.frequency.value=f;n.Q.value=q;n.connect(ziel);return n};
function ton(f,t,dauer,laut,typ='sine',ziel=aus_,an=.004){const o=ac.createOscillator(),g=G(0,ziel);o.type=typ;o.frequency.value=f;o.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(laut,t+an);g.gain.exponentialRampToValueAtTime(.0004,t+dauer);o.start(t);o.stop(t+dauer+.05);return o}
function stoss(t,dauer,laut,f,q=1,typ='bandpass'){const s=ac.createBufferSource(),g=G(0);s.buffer=rausch_;s.connect(F(typ,f,q,g));g.gain.setValueAtTime(laut,t);g.gain.exponentialRampToValueAtTime(.0004,t+dauer);s.start(t,Math.random());s.stop(t+dauer+.02)}
/* Fahrradklingel: Klöppel schlägt mehrmals gegen die Metallschale, unharmonische Teiltöne schwingen lange nach */
export function klingel(){if(!Z())return;const T=ac.currentTime;for(const[start,n]of[[0,5],[.3,7]])for(let i=0;i<n;i++){const t=T+start+i*.032,l=i===n-1?1:.45;stoss(t,.012,.12*l,6500,1.5);for(const[f,a,d]of[[2093,.11,1.1],[2103,.08,1],[3520,.05,.6],[4980,.045,.4],[6710,.022,.22],[8870,.012,.12]])ton(f,t,i===n-1?d:.09,a*l,'sine',aus_,.001)}}
/* Hupen: zwei Signaltöne durch ein Blech-Filter */
export function hupe(art){if(!Z())return;const T=ac.currentTime,g=G(1),lp=F('lowpass',art==='bus'?1900:art==='boot'?700:2900,.8,g),pk=F('peaking',art==='bus'?800:1500,1.4,lp);pk.gain.value=9;
const blas=(fs,t,d,l,gleit=0)=>{for(const f of fs){const o=ac.createOscillator(),v=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*(1-gleit),t);o.frequency.linearRampToValueAtTime(f,t+.06);o.connect(v).connect(pk);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(l,t+.018);v.gain.setValueAtTime(l,t+d-.06);v.gain.linearRampToValueAtTime(0,t+d);o.start(t);o.stop(t+d+.02)}};
if(art==='auto'){blas([415,523],T,.28,.11,.04);blas([415,523],T+.38,.45,.11,.04)}else if(art==='bus'){blas([277,349,279],T,.85,.1,.05)}else if(art==='boot'){blas([110,147,111],T,1.6,.16,.12)}else if(art==='moped'){blas([466],T,.3,.14)}else{blas([330],T,.16,.13,.25);blas([262],T+.22,.26,.14,.2)}}
function motor(){const g=G(0),lp=F('lowpass',300,1.2,g),a=ac.createOscillator(),b=ac.createOscillator(),bg=ac.createGain(),r=ac.createBufferSource(),rg=G(0),rf=F('lowpass',500,.5,rg),w=ac.createBufferSource(),wg=G(0),wf=F('bandpass',700,.6,wg);a.type='sawtooth';b.type='square';bg.gain.value=.6;a.connect(lp);b.connect(bg).connect(lp);r.buffer=w.buffer=rausch_;r.loop=w.loop=true;r.connect(rf);w.connect(wf);for(const n of[a,b,r,w])n.start();return{g,lp,a,b,rg,rf,wg,wf}}
export function tick(dt,o){if(!ac||ac.state!=='running')return;const T=ac.currentTime,s=(p,v,k=.08)=>p.setTargetAtTime(v,T,k);if(!M)M=motor();
const{art,v,gas,tret,nacht,drin,still,schiff,roland}=o,av=Math.abs(v),mot=!still&&(art==='auto'||art==='bus'||art==='boot'||art==='moped');
/* Gänge: Drehzahl steigt, fällt beim Schalten */
const gang=art==='auto'?[0,6,11,17,24,99]:art==='bus'?[0,4,8,13,99]:art==='moped'?[0,5,99]:[0,99];let i=1;while(av>gang[i])i++;const u=(av-gang[i-1])/Math.min(12,gang[i]-gang[i-1]),dreh=Math.min(1,i===1?u*.85:.35+u*.55),f0=(art==='bus'?34:art==='boot'?28:art==='moped'?75:48)*(1+dreh*1.7)+(gas?3:0);
s(M.a.frequency,f0);s(M.b.frequency,f0*.5);s(M.lp.frequency,180+dreh*520+(gas?260:0));s(M.g.gain,mot?(art==='bus'?.075:.05)*(gas?1.25:.75):0,.12);
const roll=!still&&art&&art!=='boot'&&art!=='zug';s(M.rf.frequency,250+av*45);s(M.rg.gain,roll?Math.min(.09,av*.0038):!still&&art==='boot'?Math.min(.1,av*.012):0,.15);
s(M.wf.frequency,500+av*60);s(M.wg.gain,drin||still?0:(art==='rad'?Math.min(.06,Math.max(0,av-2)*.006):.006),.3);
/* Freilauf und Kette */
if(art==='rad'&&!still&&av>.8&&(uhr.tick-=dt)<0){uhr.tick=tret?Math.max(.09,.9/av):Math.max(.03,.3/av);stoss(T,.012,tret?.035:.075,tret?1400:4200,3)}
/* Rasender Roland: Dampfstöße */
if(roland&&roland.v>.4&&roland.d<140&&(uhr.schiene-=dt)<0){uhr.schiene=Math.max(.14,1.5/roland.v);stoss(T,.2,.16*(1-roland.d/140),420,.7)}
if(drin||still)return;
if(!nacht&&(uhr.vogel-=dt)<0){uhr.vogel=1.5+Math.random()*5;const f=2600+Math.random()*2200,n=2+Math.random()*4|0;for(let k=0;k<n;k++){const o=ton(f*(1+Math.random()*.25),T+k*.13,.09,.022);o.frequency.exponentialRampToValueAtTime(f*(.8+Math.random()*.6),T+k*.13+.08)}}
if(nacht&&(uhr.grille-=dt)<0){uhr.grille=.55+Math.random()*.4;for(let k=0;k<5;k++)ton(4350,T+k*.035,.028,.012)}
if(schiff&&(uhr.welle=(uhr.welle||0)-dt)<0){uhr.welle=3+Math.random()*3;const src=ac.createBufferSource(),g=G(0);src.buffer=rausch_;src.connect(F('lowpass',600,.5,g));g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.08,T+1.2);g.gain.linearRampToValueAtTime(0,T+2.8);src.start(T,0,3)}}
