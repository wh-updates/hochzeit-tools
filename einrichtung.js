// Infrastruktur (Ladesäulen, Radbügel, Glascontainer, Hydranten, Automaten, Parkschilder) und Schilder öffentlicher Einrichtungen.
// Lage aus OpenStreetMap (bau/infra.py), Modelle aus Blender, Schilder eigene Gestaltung ohne Logos.
const NAMEN={12:'ladesaeule',13:'radbuegel',14:'glascontainer',15:'hydrant',16:'automat'},GROESSE={12:.35,13:.5,14:.8,15:.2,16:.45};
const ART={feuerwehr:['Feuerwehr','#b3161a','#ffffff'],schule:['Schule','#ffffff','#14406b'],amt:['Verwaltung','#ffffff','#14406b'],polizei:['Polizei','#14406b','#ffffff'],kirche:['Kirche','#f1ede2','#2a2a2a'],post:['Post','#f7c600','#111111'],
  bibliothek:['Bibliothek','#3a2b4a','#ffffff'],kita:['Kindergarten','#2f6f4a','#ffffff'],haus:['Gemeindehaus','#f1ede2','#14406b'],wc:['Toilette','#14406b','#ffffff'],faehre:['Anleger','#14406b','#ffffff'],museum:['Museum','#3a2b4a','#ffffff'],info:['Information','#14406b','#ffffff'],bahnhof:['Bahnhof','#14406b','#ffffff']};
export async function baueEinrichtung(X,pfad){
  const{T,sc,H,zelle}=X,leer={lod(){}};let D,M;
  try{[D,M]=await Promise.all([pfad+'infra.json','infra_modelle.json'].map(async u=>(await fetch(u)).json()))}catch{return leer}
  const teile=[],wz=X.wz||(X.wz=[]),ZELLE=220,gruppen=new Map(),gruppe=(x,y)=>{const k=Math.floor(x/ZELLE)+'|'+Math.floor(y/ZELLE);let g=gruppen.get(k);if(!g){g={d:{},g:new T.Group(),x:(Math.floor(x/ZELLE)+.5)*ZELLE,y:(Math.floor(y/ZELLE)+.5)*ZELLE};gruppen.set(k,g);sc.add(g.g)}return g};
  const stoff=new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),geo={};
  for(const[n,m]of Object.entries(M)){const P=new Float32Array(m.p.length),C=new Float32Array(m.p.length),f=m.f.map(h=>new T.Color(h));for(let i=0;i<m.p.length;i++)P[i]=m.p[i]/1000;
    for(let t=0;t<m.c.length;t++)for(let k=0;k<3;k++){const c=f[m.c[t]],o=(t*3+k)*3;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();geo[n]=g}
  const tafel=new T.PlaneGeometry(1,1),mast=new T.BoxGeometry(1,1,1),grau=new T.MeshStandardMaterial({color:0x4a5057,roughness:.5});
  const bild=(b,h,mal)=>{const c=document.createElement('canvas');c.width=b;c.height=h;mal(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshBasicMaterial({map:X.sicher?X.sicher(t):t})};
  const text=(c,s,x,y,gr,br)=>{c.textAlign='center';c.textBaseline='middle';do c.font=`bold ${gr}px sans-serif`;while(c.measureText(s).width>br&&(gr-=2)>10);c.fillText(s,x,y)};
  const P_=bild(128,128,c=>{c.fillStyle='#1454a3';c.fillRect(0,0,128,128);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(8,8,112,112);c.fillStyle='#fff';text(c,'P',64,68,92,100)});
  const netz=(g,ge,mat,x,y,z,w,sx,sy,sz)=>{const m=new T.Mesh(ge,mat);m.position.set(x,z,-y);m.rotation.y=w;m.scale.set(sx,sy,sz);g.add(m)};
  // Tafel zweiseitig: Vorderseite zur Straße (Richtung w), Rückseite ebenfalls beschriftet
  const tafelAn=(g,mat,x,y,z,w,br,ho)=>{for(const d of[0,Math.PI])netz(g,tafel,mat,x+Math.cos(w+d)*.03,y+Math.sin(w+d)*.03,z,w+d+Math.PI/2,br,ho,1)};
  // liegt der Punkt in einem Haus: Richtung Straße heraustreten
  const E_=[];
  const frei=(x,y,w,rand=0)=>{for(let d=0;d<=9;d+=.4){const a=x+Math.cos(w)*d,b=y+Math.sin(w)*d;if(!(zelle(a,b)&16)&&(!rand||!(zelle(a-Math.sin(w)*rand,b+Math.cos(w)*rand)&16)&&!(zelle(a+Math.sin(w)*rand,b-Math.cos(w)*rand)&16)))return[a,b]}return null};
  for(const[art,px,py,w]of D.I){const q=frei(px,py,w);if(!q)continue;const[x,y]=q;const g=gruppe(x,y),z=H(x,y);
    if(art===17){netz(g.g,mast,grau,x,y,z+1.2,w,.08,2.4,.08);tafelAn(g.g,P_,x,y,z+2.45,w,.62,.62)}
    else(g.d[art]||(g.d[art]=[])).push([x,y,z,w]);
    wz.push([x,y,GROESSE[art]||.1])}
  for(const g of gruppen.values())for(const[a,l]of Object.entries(g.d)){const m=new T.InstancedMesh(geo[NAMEN[a]],stoff,l.length),Mx=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),p=new T.Vector3(),e=new T.Vector3(1,1,1);
    l.forEach(([x,y,z,w],i)=>m.setMatrixAt(i,Mx.compose(p.set(x,z,-y),q.setFromAxisAngle(Y,w),e)));m.computeBoundingSphere();g.g.add(m)}
  // Schilder nur flach an der Fassade, neben Tür und Ladenschild, nie auf Pfählen. Ohne Hauswand: kein Schild.
  const belegt=[...(X.eingaenge||[]).map(t=>[t.x,t.y,1.6]),...X.D.SH.map(s=>[s[0],s[1],s[6]/2+1])];
  for(const[px,py,name,sorte]of D.E){const stoert=(x,y,n)=>{const tx=-Math.sin(Math.atan2(n[1],n[0])),ty=n[0]/Math.hypot(n[0],n[1]);
      for(const v of[-1,1])if(!X.WAND.innen(x+tx*v-n[0]*.3,y+ty*v-n[1]*.3))return 999;            // Wand breit genug
      return belegt.some(b=>Math.hypot(b[0]-x,b[1]-y)<b[2]+.3)?999:0};
    const p=X.WAND&&X.WAND.platz(px,py,X.WAND.innen(px,py)?30:6,stoert);if(!p)continue;
    const[unter,grund,schrift]=ART[sorte]||ART.info,g=gruppe(p.x,p.y),w=p.n,z=H(p.x+Math.cos(w)*.5,p.y+Math.sin(w)*.5),zwei=!name.toLowerCase().includes(unter.toLowerCase())&&name!=='WC';
    const mat=bild(512,160,(c,b,h)=>{c.fillStyle=grund;c.fillRect(0,0,b,h);c.strokeStyle=schrift;c.lineWidth=5;c.strokeRect(9,9,b-18,h-18);c.fillStyle=schrift;text(c,name,b/2,zwei?62:h/2+3,56,b-44);if(zwei)text(c,unter,b/2,122,32,b-44)});
    netz(g.g,tafel,mat,p.x+Math.cos(w)*.12,p.y+Math.sin(w)*.12,z+2.55,w+Math.PI/2,1.6,.5,1);belegt.push([p.x,p.y,.8]);E_.push([p.x,p.y,w])}
  // Bahnsteige mit den Umrissen und Höhen aus OpenStreetMap, begehbar
  const pm={paving_stones:0x9d9b95,asphalt:0x55585a,gravel:0x8f887a,compacted:0x9a917f,paved:0x8c8a85},kante=new T.MeshStandardMaterial({color:0xd9d6cc,roughness:.8}),sockel=new T.MeshStandardMaterial({color:0x6f6d68,roughness:.9,side:T.DoubleSide}),st=X.D.station,flach=[];
  for(const[p0,h,art,zu]of D.S||[]){let p=p0;if(st&&Math.hypot(p[0][0]-st[0],p[0][1]-st[1])<220)continue;   // Putbus hat seinen Bahnsteig schon (leben.js)
    if(!zu){if(p.length<2)continue;const l=[],r=[];p.forEach((a,i)=>{const u=p[Math.max(0,i-1)],v=p[Math.min(p.length-1,i+1)],d=Math.hypot(v[0]-u[0],v[1]-u[1])||1,nx=-(v[1]-u[1])/d*1.3,ny=(v[0]-u[0])/d*1.3;l.push([a[0]+nx,a[1]+ny]);r.unshift([a[0]-nx,a[1]-ny])});p=[...l,...r]}
    const q=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<n;k++)q.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});
    const oben=q.map(([x,y])=>new T.Vector3(x,X.H0(x,y)+h,-y)),V=[];for(const t of T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(a[0],a[1])),[])){let[a,b,c]=t.map(i=>oben[i]);if((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)>0)[b,c]=[c,b];V.push(a,b,c)}
    const belag=new T.BufferGeometry().setFromPoints(V);belag.computeVertexNormals();const g=new T.Group();g.userData.ohneKoll=1;g.add(new T.Mesh(belag,new T.MeshStandardMaterial({color:pm[art]||0x9d9b95,roughness:.95})));
    const S_=[];oben.forEach((a,i)=>{const b=oben[(i+1)%oben.length],c=a.clone(),d=b.clone();c.y-=h+.35;d.y-=h+.35;S_.push(a,c,b,b,c,d);const l=Math.hypot(b.x-a.x,b.z-a.z);const k=new T.Mesh(mast,kante);k.position.set((a.x+b.x)/2,(a.y+b.y)/2-.02,(a.z+b.z)/2);k.scale.set(l,.07,.22);k.rotation.order='YZX';k.rotation.y=Math.atan2(-(b.z-a.z),b.x-a.x);k.rotation.z=Math.atan2(b.y-a.y,l);g.add(k)});
    const sg=new T.BufferGeometry().setFromPoints(S_);sg.computeVertexNormals();g.add(new T.Mesh(sg,sockel));sc.add(g);
    const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);flach.push({p,h,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),g})}
  if(flach.length)X.PLAT.push((x,y)=>{for(const f of flach){if(x<f.x0||x>f.x1||y<f.y0||y>f.y1)continue;let c=false;for(let i=0,j=f.p.length-1;i<f.p.length;j=i++){const a=f.p[i],b=f.p[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}if(c)return X.H0(x,y)+f.h}return null});
  X.steige=flach;
  let lx=1e9,ly=0;const sicht=[180,260,360][X.Q]||260;
  const lod=(x,y)=>{if(Math.hypot(x-lx,y-ly)<20)return;lx=x;ly=y;for(const g of gruppen.values())g.g.visible=Math.hypot(g.x-x,g.y-y)<sicht+ZELLE*.7};
  lod(0,0);X.einr={schilder:E_};return{lod,gruppen}}
