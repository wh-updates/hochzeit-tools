/* Strände, Stege, Molen und Plätze außerhalb der Ortskarten (Umrisse nach OSM über Overture Maps;
   Strandkörbe nach Regel verteilt, nicht vermessen). */
export async function baueUfer(T,I,korn,jpg){
const DATEN=await fetch('./umland/ufer.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}));
const M=(c,r=1)=>korn(new T.MeshStandardMaterial({color:c,roughness:r,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide}));
const MAT={sand:M(0xd8c596),steg:M(0x8a6f4d,.9),mole:M(0x7d7a73),platz:M(0xa39a8c)},Q=I.quader;
/* wie in Putbus: Pflaster, Bretter, Stein und Sand mit Textur (Koordinaten aus der Lage in Metern) */
const UV={sand:['gravel',3],steg:['wood',2.4],mole:['sett',3],platz:['sett',2.2]};
if(jpg)for(const[a,[n,rep]]of Object.entries(UV)){const m=new T.MeshStandardMaterial({map:jpg(n+'_d'),normalMap:jpg(n+'_n',false),roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide});m.color.set({sand:0xe8d6a8,steg:0xc9b49a,mole:0xb4b0a8,platz:0xd8d2c6}[a]);if(a==='sand'){m.map=null;m.color.set(0xd8c596)}MAT[a]=m;MAT[a].userData.rep=rep}
const KORB=Q([[1.3,.45,1,0,.22,0,0xe6e2d8],[1.3,1.1,.18,0,1,-.42,0xe6e2d8],[1.34,.14,.8,0,1.6,-.12,0x2f5f9e],[.1,1.1,.75,-.62,.95,-.1,0xe6e2d8],[.1,1.1,.75,.62,.95,-.1,0xe6e2d8],[1.1,.2,.6,0,.55,-.05,0x2f5f9e]]),
 PFAHL=Q([[.3,3.2,.3,0,-1.5,0,0x4f3e2a]]),FELS=(()=>{const g=new T.DodecahedronGeometry(1,0).toNonIndexed();g.computeVertexNormals();return g})(),fels=new T.MeshStandardMaterial({color:0x77736b,roughness:1});
/* Stege: begehbar, Höhe je Zelle von 2 m */
const DECK=new Map(),dk=(x,y)=>Math.floor(x/2)+'_'+Math.floor(y/2);
const deck=(x,y)=>DECK.get(dk(x,y))??null;
function kachel(gr,key,ox,oy,{h,meer,drin,sperre,weg,gehbar}){const d=DATEN[key];if(!d)return null;const zellen=[];
 for(const art of['sand','platz','steg','mole']){const a=d[art];if(!a)continue;const P=[];
  for(let i=0;i<a.length;i+=6){const q=[0,2,4].map(j=>[ox+a[i+j]/10,oy+a[i+j+1]/10]),cx=(q[0][0]+q[1][0]+q[2][0])/3,cy=(q[0][1]+q[1][1]+q[2][1])/3;if(!drin(cx,cy))continue;
   const Y=q.map(([x,y])=>art==='sand'?Math.max(h(x,y),meer+.05)+.06:art==='platz'?h(x,y)+.07:art==='mole'?Math.max(h(x,y),meer)+.5:Math.max(h(x,y)+.5,meer+1.1));
   if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])<0){q.reverse();Y.reverse()}
   q.forEach(([x,y],j)=>P.push(x,Y[j],-y));
   if(art==='steg'){const z=(Y[0]+Y[1]+Y[2])/3;for(let s=0;s<=1;s+=.2)for(let t=0;t<=1-s;t+=.2){const x=q[0][0]+(q[1][0]-q[0][0])*s+(q[2][0]-q[0][0])*t,y=q[0][1]+(q[1][1]-q[0][1])*s+(q[2][1]-q[0][1])*t,k=dk(x,y);if(!DECK.has(k)){DECK.set(k,z);zellen.push(k)}gehbar(x,y)}}}
  if(!P.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:P.length/3},(_,i)=>{const r=MAT[art].userData.rep||3;return[P[i*3]/r,P[i*3+2]/r]}).flat(),2));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);g.computeBoundingSphere();const m=new T.Mesh(g,MAT[art]);m.receiveShadow=true;gr.add(m)}
 /* Pfähle unter den Stegen, Steine auf den Molen */
 const pf=[],st=[],da=new Set();
 for(const k of zellen){const[i,j]=k.split('_').map(Number);if(i%2||j%2)continue;const x=i*2+1,y=j*2+1;if(h(x,y)<meer+.3)pf.push({x,y,h:DECK.get(k),r:0})}
 I.inst(gr,PFAHL,I.matt,pf);
 {const a=d.mole||[];for(let i=0;i<a.length;i+=6){const x=ox+(a[i]+a[i+2]+a[i+4])/30,y=oy+(a[i+1]+a[i+3]+a[i+5])/30,k=Math.floor(x/3)+'_'+Math.floor(y/3);if(da.has(k)||!drin(x,y))continue;da.add(k);st.push([x,y])}}
 if(st.length){const m=new T.InstancedMesh(FELS,fels,st.length),X=new T.Matrix4(),q=new T.Quaternion(),E=new T.Euler();st.forEach(([x,y],i)=>{const s=1+(i*37%10)/14;q.setFromEuler(E.set(i,i*2.4,i*.7));X.compose(new T.Vector3(x,Math.max(h(x,y),meer)+.25,-y),q,new T.Vector3(s,s*.6,s));m.setMatrixAt(i,X);sperre(x,y)});m.receiveShadow=true;gr.add(m)}
 /* Strandkörbe */
 {const a=d.korb||[],L=[];for(let i=0;i<a.length;i+=2){const x=ox+a[i]/10,y=oy+a[i+1]/10;if(!drin(x,y)||h(x,y)<meer+.15||weg(x,y))continue;L.push({x,y,h:h(x,y),r:((i*7)%5-2)*.18+Math.PI});sperre(x,y)}I.inst(gr,KORB,I.matt,L)}
 return{dispose(){for(const k of zellen)DECK.delete(k)}}}
return{daten:DATEN,kachel,deck}}
