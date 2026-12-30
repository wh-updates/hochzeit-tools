/* Fahrerfigur hinter dem Lenkrad, für eigene und fremde Fahrzeuge */
import {baueMensch} from './mensch.js';
export function fahrer(X,x,y,z,lx,o={}){const T=X.T,m=baueMensch(X,X.ME,o),hand=s=>new T.Vector3(.45,.9,s*.17);
m.sitzen(0,0,{L:hand(-1),R:hand(1)});m.fertig();m.mensch.position.set(x,y,z);m.mensch.userData.ohneKoll=true;m.mensch.traverse(q=>{q.castShadow=false});lx&&lx.add(m.mensch);return m}
/* Sitzplatz eines Pkw aus den Maßen seiner Scheiben */
export function sitzPlatz(gb){const[,b,top,w]=gb;return[b-1.05,Math.max(-.12,Math.min(.4,(top||1.42)-1.42)),-Math.max(.28,Math.min(.45,(w||.8)*.45))]}
