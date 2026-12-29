// Verkehr auf der Strecke: Autos aus Blender (blender/fahrzeuge.py). Rechtsverkehr, niemand fährt durch den anderen.
import * as THREE from 'three';
export async function verkehr(sz,R,M,Z,ort){
  const D=await(await fetch('fahrzeuge.json?v=250')).json(),mat=new THREE.MeshLambertMaterial({vertexColors:true});
  const FARBEN=['#b7bcc2','#23282e','#f1f1ee','#8c1f1f','#1f4e8c','#2f5d46','#d8a21c','#5b6470'];
  const geo=(n,farbe)=>{const m=D[n],P=new Float32Array(m.p.length),C=new Float32Array(m.p.length),f=m.f.map(h=>new THREE.Color(h==='#ff00ff'?farbe:h));
    for(let i=0;i<m.p.length;i++)P[i]=m.p[i]/1000;for(let t=0;t<m.c.length;t++)for(let k=0;k<3;k++){const c=f[m.c[t]],o=(t*3+k)*3;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();return g};
  const ENDE=M[M.length-1],namen=Object.keys(D),autos=[];
  for(let i=0;i<14;i++){const m=new THREE.Mesh(geo(namen[i%namen.length],FARBEN[(i*3)%FARBEN.length]),mat);m.rotation.order='YZX';m.visible=false;sz.add(m);autos.push({m,dir:i%2?1:-1,s:null,v:0})}
  const stelle=s=>{let a=0,b=M.length-1;while(b-a>1){const c=a+b>>1;M[c]>s?b=c:a=c}return a+Math.min(1,Math.max(0,(s-M[a])/((M[b]-M[a])||1)))};
  const hoehe=s=>{const f=stelle(s)/(M.length-1)*(Z.length-1),i=Math.min(Z.length-2,Math.floor(f));return Z[i]+(Z[i+1]-Z[i])*(f-i)};
  const tempo=d=>d>0?62/3.6:58/3.6;   // je Richtung gleich schnell, so holt keiner den Vordermann ein
  let richtungAlt=null;
  return{probe:new THREE.Mesh(autos[0].m.geometry,mat),
    // liefert, wie weit die Kamera in diesem Bild höchstens fahren darf
    bild(dt,s,richtung,schritt){
      const wende=richtungAlt!==null&&richtungAlt!==richtung,neu=richtungAlt===null;richtungAlt=richtung;
      for(const a of autos){
        if(a.s!==null&&(Math.abs(a.s-s)>520||a.s<3||a.s>ENDE-3||(wende&&Math.abs(a.s-s)<40))){a.s=null;a.m.visible=false}
        if(a.s===null){const wo=neu?(Math.random()-.5)*900:(a.dir===richtung?(Math.random()<.5?-1:1):richtung)*(380+Math.random()*130),p=s+wo;
          if(p<5||p>ENDE-5||Math.abs(wo)<35||autos.some(b=>b!==a&&b.s!==null&&b.dir===a.dir&&Math.abs(b.s-p)<30))continue;a.s=p}
        let weg=tempo(a.dir)*dt;
        if(a.dir===richtung){const ab=(s-a.s)*richtung;if(ab>0&&ab<60)weg=Math.min(weg,Math.max(0,ab-9))}   // hinter mir: Abstand halten
        a.s+=a.dir*weg;
        const[x,y]=ort(a.s),[ax,ay]=ort(a.s-a.dir*1.4),[bx,by]=ort(a.s+a.dir*1.4),w=Math.atan2(by-ay,bx-ax),h=hoehe(a.s);
        a.m.position.set(x+Math.sin(w)*1.55,h,-(y-Math.cos(w)*1.55));a.m.rotation.set(0,w,Math.atan2(hoehe(a.s+a.dir*1.4)-hoehe(a.s-a.dir*1.4),2.8));a.m.visible=Math.abs(a.s-s)<450;
        if(a.dir===richtung){const ab=(a.s-s)*richtung;if(ab>0&&ab<60)schritt=Math.min(schritt,Math.max(0,ab-8))}}
      return schritt}}}
