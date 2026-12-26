import Matter from 'matter-js';
import {points,canvas,drawspace,rng,mix,rot,tau,ramp,wig,clamp,grad} from '../mark.js';
const {Engine,Bodies,Body,Composite,Vertices,Events}=Matter;
function trim(pol,A,B,C){
 const out=[],dot=q=>A*q[0]+B*q[1]-C;
 for(let i=0;i<pol.length;i++){
  let a=pol[i],b=pol[(i+1)%pol.length],u=dot(a),v=dot(b);
  if(u>=0)out.push(a);
  if((u<0)!=(v<0))out.push([mix(a[0],b[0],u/(u-v)),mix(a[1],b[1],u/(u-v))]);
 }return out;
}
const makePath=qs=>{let p=new Path2D();qs.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
export function init({size}){
 const out=canvas(size),random=rng(403),engine=Engine.create({positionIterations:10,velocityIterations:9});
 engine.gravity.y=2.22;
 const HZ=240,S=.82,F=414,B=0.40,T=2.30,end=T+.36,parts=[];
 const palette=[['#ffe8a2','#ffac37'],['#ffb841','#ff711c'],['#ff8f21','#fa4722'],['#ffcc62','#ff9a24'],['#ffd085','#ff7524'],['#ffa746','#fc4425']];
 const blade=points(0,288);
 for(let l=0;l<6;l++){
  let cuts=[0,151,224,293,349,700],slope=[.43,.24,.61,.28,.49,.43];
  for(let j=0;j<cuts.length-1;j++){
   let ps=trim(trim(blade,slope[j],-1,cuts[j]),-slope[j+1],1,-cuts[j+1]).map(([x,y])=>rot(x,y,l*tau/6));
   let hull=Vertices.hull(ps.map(([x,y])=>({x,y})));
   let {x,y}=Vertices.centre(hull);
   let shape=makePath(ps.map(([a,b])=>[a-x,b-y]));
   let poly=hull.map(p=>({x:(p.x-x)*S*.974,y:(p.y-y)*S*.974}));
   let body=Bodies.fromVertices(x*S,y*S,[poly],{restitution:.64,friction:.28,frictionAir:.003,slop:.06});
   parts.push({x,y,hull:hull.map(p=>[p.x-x,p.y-y]),shape,body,l,j,color:palette[(j+2*l)%6],delay:random()*.35,bend:(random()-.5)*129});
  }
 }
 const floor=Bodies.rectangle(0,F+65,1320,130,{isStatic:true,restitution:.58});
 const walls=[-1,1].map(q=>Bodies.rectangle(q*534,0,152,1300,{isStatic:true,restitution:.67}));
 const ceiling=Bodies.rectangle(0,-517,1000,126,{isStatic:true});
 const fused=Body.create({parts:parts.map(p=>Bodies.fromVertices(p.body.position.x,p.body.position.y,[p.body.vertices.map(v=>({x:v.x,y:v.y}))],{slop:.045})),frictionAir:0,restitution:.42});
 const zero={...fused.position};Body.setPosition(fused,{x:zero.x,y:zero.y-112});
 const boundaries=[floor,ceiling,...walls];Composite.add(engine.world,[...boundaries,fused]);
 let hit=-1,trigger=false,events=0,steps=0,records=[],maxY=-1000,maxX=0,initialY=fused.position.y;
 Events.on(engine,'collisionStart',e=>{events+=e.pairs.length;if(e.pairs.some(q=>q.bodyA===floor||q.bodyB===floor))trigger=true});
 function take(){
  if(hit<0)return parts.map(({x,y})=>[x*S,y*S+fused.position.y-initialY-112,0]);
  for(const p of parts)for(let v of p.body.vertices){maxY=Math.max(maxY,v.y);maxX=Math.max(maxX,Math.abs(v.x))}return parts.map(({body})=>[body.position.x,body.position.y,body.angle])
 }
 records.push(take());
 for(let n=1;n<=Math.ceil((end-B)*HZ)+2;n++){
  Engine.update(engine,1000/HZ);
  if(trigger&&hit<0){
   hit=B+n/HZ;Composite.remove(engine.world,fused);
   for(let part of parts){
    let b=part.body;Body.setPosition(b,{x:part.x*S,y:part.y*S+F-303.8});
    let {x,y}=b.position;
    Body.setVelocity(b,{x:7.7*x/300+random()*11-5.5,y:-6.5-13*random()+y*.009});
    Body.setAngularVelocity(b,(random()-.5)*.28);
    Composite.add(engine.world,b);
   }
  }
  records.push(take());steps++
 }
 if(hit<0)throw Error('The rigid body missed the floor');
 const pos=(s,i)=>{
  let ix=clamp((s-B)/(end-B))*(end-B)*HZ,k=Math.floor(ix);
  return records[k][i].map((q,z)=>mix(q,records[k+1][i][z],ix-k));
 };
 const sparks=Array.from({length:51},()=>({x:19+random()*88,vx:(random()-.5)*1500,vy:-200-670*random(),life:.25+.28*random(),r:random()*3+1}));
 return {canvas:out,details:'Matter '+Matter.version+' | '+parts.length+' shards | floor impact '+hit.toFixed(4)+'s | '+events+' contacts | '+steps+' ticks @240Hz | xmax '+maxX.toFixed(1)+' ymax '+maxY.toFixed(1),
 draw(s,t){
  let g=drawspace(out),lift=ramp(.035,B,s),base=wig(.0,B,2.38,3.25,s),gap=wig(hit-.01,hit+.095,2.36,3.49,s);
  let f=g.createLinearGradient(-451,0,451,0);f.addColorStop(0,'#ff731900');f.addColorStop(.5,'#ffbf6c');f.addColorStop(1,'#ff731900');
  g.fillStyle=f;g.globalAlpha=base*(.72+.28*wig(hit-.1,hit,hit+.02,hit+.33,s));g.fillRect(-452,F,904,3.1);g.globalAlpha=1;
  for(let i=0;i<parts.length;i++){
   const {shape,x,y,color,delay,bend}=parts[i];let [a,b,ang]=pos(s,i);
   let p=ramp(T+delay,3.3+delay,s);
   let zoom=mix(1,S,lift)*(1-p)+p;
   if(s<B){a=zoom*x;b=zoom*y-112*lift;ang=0}
   if(s>=T){
    a=mix(a,x,p)+Math.sin(p*Math.PI)*bend;b=mix(b,y,p)-Math.sin(p*Math.PI)*81;
    ang=(ang-Math.round(ang/tau)*tau)*(1-p);
   }
   if(b>180){let bottom=Math.max(...parts[i].hull.map(([dx,dy])=>dx*Math.sin(ang)+dy*Math.cos(ang)));b=Math.min(b,F-bottom*zoom-1)}
   g.save();g.translate(a,b);g.rotate(ang);g.scale(zoom,zoom);
   g.fillStyle=grad(g,color,-55,-78,39,80);g.fill(shape);
   g.lineJoin='round';g.lineWidth=1.65+gap*.95;g.strokeStyle='#ffdd8b';g.globalAlpha=.74;g.stroke(shape);
   g.restore()
  }
  let u=s-hit;
  if(u>0)for(let k of sparks)if(u<k.life){let xx=k.x+k.vx*u,yy=F+k.vy*u+1360*u*u;
    if(yy<F&&Math.abs(xx)<455){g.fillStyle='#ffdc80';g.globalAlpha=1-u/k.life;g.beginPath();g.arc(xx,yy,k.r,0,tau);g.fill()}}
  g.globalAlpha=1;
 }}
}
