/* Fortbewegung der Spielfigur: Masse mit begrenzter Beschleunigung statt Schieberegler.
   Geh- und Laufschritt folgen den Zusammenhängen aus der Ganganalyse (Schrittlänge, Standanteil, Wechsel bei rund 2 m/s). */
const kl=(a,b,x)=>Math.max(a,Math.min(b,x)),weich=x=>x*x*(3-2*x);
export const GEHEN=1.45,RENNEN=5;
/* Doppelschrittlänge und Standanteil je Tempo; r = Laufanteil */
export const schritt=(v,r)=>{const a=1.25*Math.pow(Math.max(.12,v),.45),b=.9+.42*v;return{S:a+(b-a)*r,D:(.64-.03*v)*(1-r)+r*kl(.31,.42,.5-.036*v)}};
export const laufanteil=v=>weich(kl(0,1,(v-1.85)/.85));
/* Steigung bremst (Wandererfunktion nach Tobler) */
export const steigung=s=>kl(.5,1.06,Math.exp(-3.5*Math.abs(s+.05))/.8395);
export function neueBewegung(){const z={om:0,a:0};
/* d = Winkel zum Ziel, soll = Zieltempo, halt = Haftung 0..1; liefert neues Tempo und Drehung */
z.tick=(v,d,soll,dt,halt=1)=>{const ad=Math.abs(d);let om=0;
/* im Stand erst drehen, dann losgehen; im Lauf vor einer Kehre abbremsen */
if(soll>0){soll*=v<.5?kl(0,1,(2-ad)/1.1):kl(.22,1,1.25-ad*.62);
 /* Körper dreht mit begrenzter Winkelbeschleunigung und läuft weich in die Zielrichtung ein */
 const omMax=Math.min(4.8,4.6*halt/Math.max(.55,v));om=kl(-omMax,omMax,Math.sign(d)*Math.min(ad*6,Math.sqrt(2*16*ad)))}
z.om+=kl(-22*dt,22*dt,om-z.om);
/* Anfahren in zwei bis drei Schritten, bei hohem Tempo zäher; Ruck begrenzt, damit nichts schnappt */
const an=(v<1.6?2.4:3*(1-v/8.5))*halt,ab=(soll<.05?3.2+.3*v:3)*halt,ziel=kl(-ab,an,(soll-v)*4.5),v0=v;
z.a+=kl(-22*dt,22*dt,ziel-z.a);v+=z.a*dt;if((soll-v0)*(soll-v)<=0){v=soll;z.a=0}if(v<.03&&soll<.05||v<0){v=0;z.a=0}return[v,z.om*dt]};return z}
/* gedämpfte Feder für Neigung und Einfedern */
export const feder=(w=10,z=.72)=>{const f={x:0,v:0,t(ziel,dt){for(let r=dt;r>0;r-=.012){const h=Math.min(.012,r);f.v+=(w*w*(ziel-f.x)-2*z*w*f.v)*h;f.x+=f.v*h}return f.x}};return f};
