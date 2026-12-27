/* alle Geräusche werden im Gerät erzeugt: keine Dateien, nichts zu laden */
let ac=null,aus_,rausch_,M=null,uhr={vogel:2,grille:1,tick:0,schiene:0,weg:0,moewe:3,stimme:0,glocke:0,std:null,brandung:0};
const Z=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();aus_=ac.createDynamicsCompressor();aus_.connect(ac.destination);rausch_=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=rausch_.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{return null}}if(ac.state==='suspended')ac.resume();return ac.state==='running'?ac:null};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>Z(),{passive:true});
const G=(v=0,ziel=aus_)=>{const g=ac.createGain();g.gain.value=v;g.connect(ziel);return g};
const F=(typ,f,q,ziel)=>{const n=ac.createBiquadFilter();n.type=typ;n.frequency.value=f;n.Q.value=q;n.connect(ziel);return n};
function ton(f,t,dauer,laut,typ='sine',ziel=aus_,an=.004){const o=ac.createOscillator(),g=G(0,ziel);o.type=typ;o.frequency.value=f;o.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(laut,t+an);g.gain.exponentialRampToValueAtTime(.0004,t+dauer);o.start(t);o.stop(t+dauer+.05);return o}
function stoss(t,dauer,laut,f,q=1,typ='bandpass'){const s=ac.createBufferSource(),g=G(0);s.buffer=rausch_;s.connect(F(typ,f,q,g));g.gain.setValueAtTime(laut,t);g.gain.exponentialRampToValueAtTime(.0004,t+dauer);s.start(t,Math.random());s.stop(t+dauer+.02)}
/* Schritte klingen je nach Untergrund: [Filterfrequenz, Güte, Länge, Lautstärke, Körnung] */
const BODEN={gras:[900,.6,.09,.07,2],laub:[2600,.7,.11,.08,4],kies:[3400,.9,.1,.09,6],sand:[650,.5,.13,.08,3],asphalt:[1500,1.2,.045,.1,1],pflaster:[2200,2,.035,.12,1],platte:[1800,2.2,.035,.11,1],holz:[420,4,.09,.2,1],stufe:[750,2.5,.06,.16,1]};
export function schritt(art){if(!ac||ac.state!=='running')return;const T=ac.currentTime,[f,q,d,l,n]=BODEN[art]||BODEN.asphalt,v=.85+Math.random()*.3;for(let i=0;i<n;i++)stoss(T+i*d*.6/n+(i?Math.random()*.012:0),d/(n>1?2:1),l*v/(n>1?1.6:1),f*v*(1+(i%3)*.18),q);if(art!=='gras'&&art!=='sand')ton(art==='holz'?120:90,T,.05,.05*v)}
/* Möwe: zwei bis vier lange, abfallende Rufe */
function moewe(T,l){const n=2+Math.random()*3|0,f=1150+Math.random()*350;for(let k=0;k<n;k++){const t=T+k*.34,o=ton(f,t,.3,.05*l,'sawtooth',F('bandpass',2100,2.5,aus_),.05);o.frequency.setValueAtTime(f*.85,t);o.frequency.linearRampToValueAtTime(f*1.35,t+.07);o.frequency.exponentialRampToValueAtTime(f*.75,t+.3)}}
/* Kirchenglocke: Teiltöne einer Glocke, langer Nachklang */
function glocke(T,n){for(let k=0;k<n;k++){const t=T+k*1.6;stoss(t,.02,.05,1800,1);for(const[m,a,d]of[[.5,.05,3.5],[1,.06,3],[1.19,.035,2.4],[1.5,.022,1.8],[2,.03,1.6],[2.74,.012,1]])ton(392*m,t,d,a,'sine',aus_,.008)}}
/* Stimmengemurmel: kurze Silben mit wechselnder Tonhöhe und Vokalfarbe */
function plaudern(T,l){const grund=Math.random()<.5?125:215;let t=T;for(let k=0,n=3+Math.random()*6|0;k<n;k++){const d=.09+Math.random()*.13,f=grund*(.85+Math.random()*.35),ziel=F('bandpass',400+Math.random()*900,3,aus_),o=ton(f,t,d,.075*l,'sawtooth',ziel,.025);o.frequency.linearRampToValueAtTime(f*(.9+Math.random()*.2),t+d);t+=d+.02+Math.random()*.05}}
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
/* Schritte: alle 0,7 m Weg ein Tritt */
if(o.geh>.15&&!still){uhr.weg+=o.geh*dt;const lang=o.geh>3?1.15:.68;if(uhr.weg>lang){uhr.weg%=lang;schritt(o.boden)}}else uhr.weg=.5;
/* Glocke zur vollen Stunde, tagsüber */
if(o.std!=null){const h=Math.floor(o.std)%24;if(uhr.std!==null&&h!==uhr.std&&h>=7&&h<=21&&!still)glocke(T,(h+11)%12+1>3?3:(h+11)%12+1);uhr.std=h}
if(drin||still)return;
if(o.stimmen>1&&(uhr.stimme-=dt)<0){uhr.stimme=Math.max(.6,2.6-o.stimmen*.3)+Math.random()*1.5;plaudern(T,Math.min(1,o.stimmen/5))}
const ufer=o.ufer??99;if(!nacht&&ufer<60&&(uhr.moewe-=dt)<0){uhr.moewe=4+Math.random()*9;moewe(T,1-ufer/80)}
/* Brandung am Ufer */
if(ufer<40&&(uhr.brandung-=dt)<0){uhr.brandung=2.8+Math.random()*2.4;const src=ac.createBufferSource(),g=G(0),l=.2*(1-ufer/45);src.buffer=rausch_;src.loop=true;src.connect(F('lowpass',850,.4,g));g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(l,T+1.3);g.gain.exponentialRampToValueAtTime(.0004,T+3.6);src.start(T);src.stop(T+3.7)}
if(!nacht&&(uhr.vogel-=dt)<0){uhr.vogel=1.5+Math.random()*5;const f=2600+Math.random()*2200,n=2+Math.random()*4|0;for(let k=0;k<n;k++){const o=ton(f*(1+Math.random()*.25),T+k*.13,.09,.022);o.frequency.exponentialRampToValueAtTime(f*(.8+Math.random()*.6),T+k*.13+.08)}}
if(nacht&&(uhr.grille-=dt)<0){uhr.grille=.55+Math.random()*.4;for(let k=0;k<5;k++)ton(4350,T+k*.035,.028,.012)}
if(schiff&&(uhr.welle=(uhr.welle||0)-dt)<0){uhr.welle=3+Math.random()*3;const src=ac.createBufferSource(),g=G(0);src.buffer=rausch_;src.connect(F('lowpass',600,.5,g));g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.08,T+1.2);g.gain.linearRampToValueAtTime(0,T+2.8);src.start(T,0,3)}}
