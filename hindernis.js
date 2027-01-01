/* Genaue Hindernisse: Laternen, Bäume, Schilder und geparkte Autos in echter Größe, Wände glatt statt stufig.
   Bit 8 im Raster: gesperrt nur wegen eines schmalen Dings, das als Form geführt wird */
export function baueHindernisse(X,o){
const{D,GR,zelle,S}=X,B=3800,L=3600,felder=new Map(),ix=(i,j)=>j*B+i,I=x=>Math.floor(x+1900),J=y=>Math.floor(y+2100),wand=(i,j)=>i>=0&&j>=0&&i<B&&j<L&&(GR[ix(i,j)]&24)===16;
const rein=(f,R)=>{for(let i=I(f.x-R);i<=I(f.x+R);i++)for(let j=J(f.y-R);j<=J(f.y+R);j++){const k=ix(i,j);(felder.get(k)||felder.set(k,[]).get(k)).push(f)}},kand=new Set(),
 dazu=(f,R)=>{rein(f,R+.4);for(let i=I(f.x-R-.72);i<=I(f.x+R+.72);i++)for(let j=J(f.y-R-.72);j<=J(f.y+R+.72);j++)if(wand(i,j)&&Math.hypot(i-1899.5-f.x,j-2099.5-f.y)<R+.95)kand.add(ix(i,j))};
for(const l of S.lam)dazu(Object.assign(l,{r:.1,art:'lampe'}),.1);
const R_={korb:.62,zelt:.9,stand:.75,tisch:.5,s_ampel:.07,s_ort:.6,s_give:.05,s_name:.05,s_20:.05,s_50:.05,s_70:.05,s_10:.05,s_40:.05,s_60:.05,s_80:.05,s_zebra:.05,s_kreis:.05,s_einf:.05,s_spiel:.05,s_prio:.05,s_30:.05,s_park:.05,s_stop:.05,leit:.05,bus:.06,post:.28,bin:.24,kasten:.42,mast:.15};for(const f of D.FU){const r=R_[f[0]];if(r&&(zelle(f[1],f[2])&16||f[5]===2))dazu({x:f[1],y:f[2],r,art:f[0]},r);if(f[0]==='bench'&&zelle(f[1],f[2])&16){const a=f[3]||0;dazu({x:f[1],y:f[2],c:Math.cos(a),s:Math.sin(a),l:.32,b:.86,r:.9,art:'bank'},.9)}}
const parkForm=c=>c.form={x:c[0],y:c[1],c:Math.cos(c[2]),s:Math.sin(c[2]),l:(c.len||4.1)/2,b:.9,r:2.6,art:'parkauto'};for(const c of D.CARS)dazu(parkForm(c),2.6);
/* Bäume auf Asphalt werden nicht gezeichnet (natur.js) und dürfen auch nicht sperren */const asphalt=(x,y)=>[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]].some(([a,b])=>(zelle(x+a,y+b)&7)===3);
for(const t of o.baeume)if(!X.KAHL?.(t[0],t[1])&&!asphalt(t[0],t[1]))dazu({x:t[0],y:t[1],r:t[2],art:'baum'},t[2]);
for(const[x,y,r]of X.wz||[])rein({x,y,r,art:'ding'},r+.4);
/* Kästchen gehört nur dann einem schmalen Ding, wenn keine Wand direkt daran hängt */
const nur=[];for(const k of kand){const i=k%B,j=k/B|0;let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&wand(i+a,j+b)&&!kand.has(ix(i+a,j+b)))n++;if(n<3)nur.push(k)}for(const k of nur)GR[k]|=8;
/* Fahrbahn ist frei: dort zählen nur echte Formen */
for(const w of D.W){if(w[4]||w[1]<4)continue;const h=w[1]/2-.35;for(let i=1;i<w[2].length;i++){const p=w[2][i-1],q=w[2][i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.05)continue;const cx=(q[0]-p[0])/l,cy=(q[1]-p[1])/l;for(let t=0;t<=l;t+=.6)for(let u=-h;u<=h;u+=.6){const a=I(p[0]+cx*t-cy*u),b=J(p[1]+cy*t+cx*u);if(a<0||b<0||a>=B||b>=L)continue;const k=ix(a,b),z=GR[k]&7;if(z<2||z>5||!(GR[k]&48))continue;GR[k]=GR[k]&~32|(GR[k]&16?8:0)}}}
for(const[k,p]of D.BL)if(p.length<2&&zelle(p[0][0],p[0][1])&16&&!/lift/.test(k)){const[x,y]=p[0];rein({x,y,r:k==='bollard'?.09:.3,art:'poller',wenn:ix(I(x),J(y))},.8)}
for(const[k,p]of D.BL)if(p.length<2&&/lift/.test(k)){const[x,y]=p[0];rein({x,y,r:.5,art:'schranke',wenn:ix(I(x),J(y))},1)}
/* übrige Einzelkästchen: schlanke Säule statt ganzer Quadratmeter */
let einzeln=0;const fund=[];for(let j=1;j<L-1;j++)for(let i=1,k=j*B+1;i<B-1;i++,k++){if((GR[k]&24)!==16)continue;let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((GR[k+b*B+a]&24)===16)n++;if(n<=2)fund.push(k)}for(const k of fund){GR[k]|=8;einzeln++;rein({x:k%B-1899.5,y:(k/B|0)-2099.5,r:.3,art:'ding',wenn:k},.7)}
/* Wandanteil an einem Punkt, zwischen den Kästchen gemittelt */
/* auf der Rügenbrücke zählt nichts, was darunter steht */const oben=(x,y)=>X.UML?.deck(x,y)!=null;
const anteil=(x,y,hecke)=>{if(oben(x,y))return 0;const u=x+1899.5,v=y+2099.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,W=(i,j)=>{if(i<0||j<0||i>=B||j>=L)return(zelle(i-1899.5,j-2099.5)&24)===16?1:0;const z=GR[ix(i,j)];return(z&24)===16||hecke&&z&32?1:0};return(W(i,j)*(1-a)+W(i+1,j)*a)*(1-b)+(W(i,j+1)*(1-a)+W(i+1,j+1)*a)*b};
const da=f=>!f.um&&(f.wenn===undefined||GR[f.wenn]&16),abst=(f,x,y)=>{const dx=x-f.x,dy=y-f.y;if(f.l===undefined)return Math.hypot(dx,dy)-f.r;const u=Math.abs(dx*f.c+dy*f.s)-f.l,w=Math.abs(dy*f.c-dx*f.s)-f.b;return Math.max(u,w)<0?Math.max(u,w):Math.hypot(Math.max(0,u),Math.max(0,w))};
/* feine Körper aus der Vermessung des fertigen Ortes (bau/t_koll.py): Kästchen von 25 cm, 16 je Quadratmeter */
const FEIN=new Map();if(D.KO){const t=atob(D.KO);let v=0,k=0,s=0,i=0;for(let n=0;n<t.length;n++){const b=t.charCodeAt(n);v|=(b&127)<<s;if(b&128){s+=7;continue}k+=v;v=s=0;const u=k%15200,w=k/15200|0,z=ix(u>>2,w>>2);FEIN.set(z,(FEIN.get(z)||0)|1<<((w&3)*4+(u&3)));i++}D.KO=null}
/* feine Kästchen unter einem Rechteck löschen: dort stand etwas, das sich jetzt bewegt */
const raeumen=(x,y,h,vo,hi,b)=>{const c=Math.cos(h),s=Math.sin(h),R=Math.hypot(Math.max(vo,hi),b)+1;for(let i=I(x-R);i<=I(x+R);i++)for(let j=J(y-R);j<=J(y+R);j++){const k=ix(i,j);let m=FEIN.get(k);if(!m)continue;for(let q=0;q<16;q++)if(m>>q&1){const dx=i-1900+(q&3)*.25+.125-x,dy=j-2100+(q>>2)*.25+.125-y,u=dx*c+dy*s,w=dy*c-dx*s;if(u<vo&&u>-hi&&Math.abs(w)<b)m&=~(1<<q)}if(m)FEIN.set(k,m);else FEIN.delete(k)}};
for(const c of D.CARS)raeumen(c[0],c[1],c[2],(c.len||4.3)/2+.3,(c.len||4.3)/2+.3,1.15);
/* Fahrspuren frei: keine Kästchen in der Mitte einer Fahrstraße */
for(const[art,br,P]of D.W)if(br>=4&&/^(residential|unclassified|secondary|tertiary|primary|living_street|service)$/.test(art))for(let i=1;i<P.length;i++){const[ax,ay]=P[i-1],[bx,by]=P[i],l=Math.hypot(bx-ax,by-ay);if(l)raeumen(ax,ay,Math.atan2(by-ay,bx-ax),l+.6,.6,Math.min(1.7,br/2-.4))}
const feinNah=(x,y,rand,fn)=>{const r=rand+.13;if(x<-1899||x>1899||y<-2099||y>1499)return;for(let j=J(y-r);j<=J(y+r);j++)for(let i=I(x-r);i<=I(x+r);i++){const m=FEIN.get(ix(i,j));if(!m)continue;for(let b=0;b<16;b++)if(m>>b&1){const px=i-1900+(b&3)*.25+.125,py=j-2100+(b>>2)*.25+.125;if(Math.hypot(px-x,py-y)<r){const e=fn({x:px,y:py,r:.13,art:'ding'});if(e)return e}}}return null};
const form=(x,y,rand)=>{if(oben(x,y))return null;if(x<-1899||x>1899||y<-2099||y>1499)return null;for(const f of felder.get(ix(I(x),J(y)))||[])if(da(f)&&abst(f,x,y)<rand)return f;return FEIN.size?feinNah(x,y,rand,f=>f):null};
/* Richtung weg von allen feinen Kästchen in der Nähe */const feinWeg=(x,y,rand)=>{let a=0,b=0;feinNah(x,y,rand+.35,f=>{const d=Math.hypot(x-f.x,y-f.y)||.01;a+=(x-f.x)/d/d;b+=(y-f.y)/d/d});return[a,b]};
/* liefert 0 frei, 1 Wand, 2 Form */
const fest=(x,y,rand=.12,hecke=false)=>anteil(x,y,hecke)>.48?1:form(x,y,rand)?2:0;
/* Richtung ins Freie */
const weg=(x,y,rand=.12,hecke=false)=>{const f=form(x,y,rand+.05);if(f&&anteil(x,y,hecke)<=.48){if(f.l===undefined)return f.r===.13&&f.art==='ding'?feinWeg(x,y,rand):[x-f.x,y-f.y];const e=.05;return[abst(f,x+e,y)-abst(f,x-e,y),abst(f,x,y+e)-abst(f,x,y-e)]}const e=.6;return[anteil(x-e,y,hecke)-anteil(x+e,y,hecke),anteil(x,y-e,hecke)-anteil(x,y+e,hecke)]};
/* Formen, die ein Rechteck berühren */
const imKasten=(x,y,h,vo,hi,b,fn)=>{if(oben(x,y))return;const c=Math.cos(h),s=Math.sin(h),R=Math.hypot(Math.max(vo,hi),b)+.2,g=new Set();if(x>-1899&&x<1899&&y>-2099&&y<1499)for(let i=I(x-R);i<=I(x+R);i++)for(let j=J(y-R);j<=J(y+R);j++)for(const f of felder.get(ix(i,j))||[]){if(g.has(f)||!da(f))continue;g.add(f);if(f.l===undefined){const dx=f.x-x,dy=f.y-y,u=dx*c+dy*s,w=dy*c-dx*s,a=Math.max(-hi,Math.min(vo,u)),q=Math.max(-b,Math.min(b,w));if(Math.hypot(u-a,w-q)<f.r)fn(f,u-a||(u>0?.01:-.01),w-q||(w>0?.01:-.01))}else{/* Rechteck gegen Rechteck: Trennachsen */const dx=f.x-x,dy=f.y-y,m=(vo-hi)/2,l=(vo+hi)/2,X_=dx-c*m,Y_=dy-s*m,co=Math.abs(c*f.c+s*f.s),si=Math.abs(c*f.s-s*f.c);const p=[Math.abs(X_*c+Y_*s)-l-f.l*co-f.b*si,Math.abs(Y_*c-X_*s)-b-f.l*si-f.b*co,Math.abs(X_*f.c+Y_*f.s)-f.l-l*co-b*si,Math.abs(Y_*f.c-X_*f.s)-f.b-l*si-b*co];if(Math.max(...p)<0)fn(f,X_*c+Y_*s,Y_*c-X_*s,Math.max(...p))}}
if(FEIN.size){let n=0;feinNah(x+c*(vo-hi)/2,y+s*(vo-hi)/2,Math.hypot((vo+hi)/2,b),f=>{const dx=f.x-x,dy=f.y-y,u=dx*c+dy*s,w=dy*c-dx*s;if(u>-hi-.1&&u<vo+.1&&Math.abs(w)<b+.1&&n++<12)fn(f,u-Math.max(-hi,Math.min(vo,u))||(u>0?.01:-.01),w-Math.max(-b,Math.min(b,w))||(w>0?.01:-.01))})}};
return{parkFrei:c=>{if(c.form)c.form.um=true},parkFest:c=>{if(c.form)c.form.um=true;rein(parkForm(c),3)},raeumen,fest,weg,form,anteil,imKasten,zahl:()=>({felder:felder.size,schmal:nur.length,einzeln})}}
