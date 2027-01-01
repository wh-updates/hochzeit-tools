/* Fahrerfigur hinter dem Lenkrad, für eigene und fremde Fahrzeuge */
import {baueMensch} from './mensch.js';
/* lenk {x,y,z,r}: Lenkradmitte im Fahrzeug; Becken dahinter, beide Hände am Kranz (zehn vor zwei) */
export function fahrer(X,x,y,z,lx,o={},lenk=null){const T=X.T,m=baueMensch(X,X.ME,o);if(lenk){x=lenk.x-.4;y=lenk.y-.87;z=lenk.z}
 const hand=s=>lenk?new T.Vector3(.37,.87+lenk.r*.45,s*lenk.r*.88):new T.Vector3(.45,.9,s*.17);
 m.setz=()=>{m.sitzen(0,0,{L:hand(-1),R:hand(1)});m.fertig()};m.setz();m.mensch.position.set(x,y,z);m.mensch.userData.ohneKoll=true;m.mensch.traverse(q=>{q.castShadow=false});lx&&lx.add(m.mensch);return m}
/* Lenkrad des Pkw-Innenraums (innenAuto): gleiche Rechnung wie dort */
export function lenkPlatz(gb){let[a,b,top,w]=gb;if(b-a<1.3)a=b-2.2;if(top<1)top=1.4;const sx=Math.min(1,(b-a-.13)/2.89),sy=Math.min(.9,(top-.37)/1.36),sz=Math.min(1,(w-.03)/.86);return{x:b+.02-1.45*sx+.623*sx,y:.39+.695*sy,z:-.37*sz,r:.19*Math.min(sy,sz)}}
/* Sitzplatz eines Pkw aus den Maßen seiner Scheiben */
export function sitzPlatz(gb){const[,b,top,w]=gb;return[b-1.05,Math.max(-.12,Math.min(.4,(top||1.42)-1.42)),-Math.max(.28,Math.min(.45,(w||.8)*.45))]}
