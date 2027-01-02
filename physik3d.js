/* Jolt Physics (MIT, lib/jolt.LICENSE.txt): gerammte Wagen als 3D-Körper, sie können abheben, kippen und sich überschlagen.
   Gerechnet wird über ebenem Boden; die Geländehöhe kommt erst beim Zeichnen dazu, dadurch folgt alles dem Gelände. */
import*as T from'three';
const HH=.72,BR=.9;
export async function baue3D(){const J=await(await import('./lib/jolt.js')).default();
const S=new J.JoltSettings(),paar=new J.ObjectLayerPairFilterTable(2);paar.EnableCollision(0,1);paar.EnableCollision(1,1);
const bp=new J.BroadPhaseLayerInterfaceTable(2,2);bp.MapObjectToBroadPhaseLayer(0,new J.BroadPhaseLayer(0));bp.MapObjectToBroadPhaseLayer(1,new J.BroadPhaseLayer(1));
S.mObjectLayerPairFilter=paar;S.mBroadPhaseLayerInterface=bp;S.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,paar,2);S.mMaxBodies=600;
const welt=new J.JoltInterface(S);J.destroy(S);const bi=welt.GetPhysicsSystem().GetBodyInterface();
const v3=new J.Vec3(),r3=new J.RVec3(),qu=new J.Quat(0,0,0,1),null3=new J.RVec3(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),o=new T.Vector3();
const V=(x,y,z)=>(v3.Set(x,y,z),v3),R=(x,y,z)=>(r3.Set(x,y,z),r3);
const leg=(form,x,y,z,art,lage)=>{const s=new J.BodyCreationSettings(form,R(x,y,z),qu,art,lage);return s};
const fest=(hx,hy,hz,x,y,z)=>{qu.Set(0,0,0,1);const s=leg(new J.BoxShape(V(hx,hy,hz),.02),x,y,z,J.EMotionType_Static,0);s.mFriction=.75;const b=bi.CreateBody(s);J.destroy(s);bi.AddBody(b.GetID(),J.EActivation_DontActivate);return b};
fest(20000,1,20000,0,-1,0);
const waende=new Map(),aktiv=new Set();
/* Häuser, Zäune, Wasser: 1-m-Klötze rund um jeden bewegten Wagen, einmal angelegt */
const mauern=(x,y,sperre)=>{for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const X_=Math.floor(x)+i+.5,Y_=Math.floor(y)+j+.5,n=X_+'_'+Y_;if(waende.has(n))continue;waende.set(n,sperre(X_,Y_)?fest(.5,8,.5,X_,8,-Y_):null)}};
const lies=k=>{const b=k.koerper,P=b.GetPosition(),Q=b.GetRotation();q.set(Q.GetX(),Q.GetY(),Q.GetZ(),Q.GetW());
 o.set(k.u3,HH,0).applyQuaternion(q);p.set(P.GetX(),P.GetY(),P.GetZ()).sub(o);e.setFromQuaternion(q,'YXZ');
 k.x=p.x;k.y=-p.z;k.h=e.y;k.dz=p.y;k.rx=e.x;k.rz=e.z;o.set(0,1,0).applyQuaternion(q);k.steht=o.y>.9;
 const v=b.GetLinearVelocity();k.vx=v.GetX();k.vy=-v.GetZ();k.w=b.GetAngularVelocity().GetY()};
return{
 auf(k){if(k.koerper)return;const L=(k.vo+k.hi)/2,H_=k.art==='eigen'&&k.q.art==='bus'?1.4:HH;k.u3=(k.vo-k.hi)/2;
  const kasten=new J.BoxShapeSettings(new J.Vec3(L,HH,Math.min(BR,k.b)),.12),sv=new J.OffsetCenterOfMassShapeSettings(new J.Vec3(0,-.22,0),kasten),form=sv.Create().Get();
  qu.Set(0,Math.sin(k.h/2),0,Math.cos(k.h/2));const s=leg(form,k.x+Math.cos(k.h)*k.u3,HH+.01,-(k.y+Math.sin(k.h)*k.u3),J.EMotionType_Dynamic,1);
  s.mOverrideMassProperties=J.EOverrideMassProperties_CalculateInertia;s.mMassPropertiesOverride.mMass=k.m;s.mFriction=.72;s.mRestitution=.12;s.mAngularDamping=.6;
  const b=bi.CreateBody(s);J.destroy(s);bi.AddBody(b.GetID(),J.EActivation_Activate);k.koerper=b;bi.SetLinearVelocity(b.GetID(),V(k.vx,0,-k.vy));bi.SetAngularVelocity(b.GetID(),V(0,k.w,0));aktiv.add(k);k.dz=k.rx=k.rz=0;k.steht=true},
 /* Stoß an der Berührstelle in Stoßstangenhöhe, leicht nach oben; (ax,ay) schiebt Überlappendes auseinander */
 stoss(k,dvx,dvy,px,py,ax,ay){const id=k.koerper.GetID(),J_=Math.hypot(dvx,dvy)*k.m;if(J_>k.m*.05){const P=k.koerper.GetPosition();bi.AddImpulse(id,V(dvx*k.m,J_*(J_>k.m*6?.06:0),-dvy*k.m),R(px,P.GetY(),-py))}
  if(ax||ay){const P=k.koerper.GetPosition();bi.SetPosition(id,R(P.GetX()+ax,P.GetY(),P.GetZ()-ay),J.EActivation_Activate)}},
 schritt(dt,sperre){if(!aktiv.size)return;for(const k of aktiv)mauern(k.x,k.y,sperre);welt.Step(Math.min(dt,.05),dt>1/45?2:1);/* Blech fliegt nicht: Steig- und Überschlagtempo sind gedeckelt */for(const k of aktiv){const id=k.koerper.GetID(),v=k.koerper.GetLinearVelocity(),y=v.GetY();if(y>2)bi.SetLinearVelocity(id,V(v.GetX(),2,v.GetZ()));const a=k.koerper.GetAngularVelocity(),ax=a.GetX(),az=a.GetZ(),m=Math.hypot(ax,az);if(m>3)bi.SetAngularVelocity(id,V(ax*3/m,a.GetY(),az*3/m))}for(const k of aktiv)lies(k)},
 ab(k){const id=k.koerper.GetID();bi.RemoveBody(id);bi.DestroyBody(id);k.koerper=null;aktiv.delete(k);if(k.steht)k.dz=k.rx=k.rz=0;
  if(!aktiv.size){for(const b of waende.values())if(b){bi.RemoveBody(b.GetID());bi.DestroyBody(b.GetID())}waende.clear()}}}}
