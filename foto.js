/* Bildbewertung und goldene Stunde */
/* goldene Stunde: tiefe Sonne und kaum Wolken */
export const golden=s=>s.el>-1&&s.el<12&&s.grau<.5&&s.regen<.15;
export const sterne=n=>'★'.repeat(n)+'☆'.repeat(5-n);
/* Motiv im Sucher: Lage (Mitte oder Drittel), Größe und Licht. Ergebnis {n:1..5,t:Hinweis} oder null, wenn nicht im Bild */
export function bewerteBild(T,cam,x,y,z,licht){const p=new T.Vector3(x,z,-y),d=p.distanceTo(cam.position);p.project(cam);if(p.z>1||Math.abs(p.x)>.85||Math.abs(p.y)>.85)return null;
 const lage=Math.min(Math.hypot(p.x,p.y),Math.hypot(Math.abs(p.x)-.33,p.y)),gross=2.1/(2*d*Math.tan(cam.fov*Math.PI/360)),g=Math.max(0,1-Math.abs(gross-.6)/.55);
 const n=Math.max(1,Math.min(5,Math.round(1.6+Math.max(0,1-lage/.45)*1.5+g*1.5+(licht?.8:0))));
 return{n,t:licht?'Goldenes Licht!':gross<.3?'Näher ran oder zoomen':gross>1?'Etwas mehr Abstand':lage>.25?'Motiv besser ausrichten':'Schön aufgenommen'}}
