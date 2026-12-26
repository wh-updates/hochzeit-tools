/* ein gemeinsames Lenkgefühl für Rad, Auto, Bus und Boot: weich einlenken, schneller zurückstellen; Finger zwischen den Tasten = halb lenken */
export function lenkwert(key,dt){const ziel=key.lenk??(key.ArrowLeft?1:0)-(key.ArrowRight?1:0),a=key.ls||0,raus=Math.abs(ziel)>Math.abs(a)&&ziel*a>=0,r=(raus?2.6:6)*dt,n=a+Math.max(-r,Math.min(r,ziel-a));key.ls=n;return n*(.55+.45*Math.abs(n))}
