import paper from 'paper/dist/paper-core.js';
import {paths,canvas,step,tau,rot,wig,ramp} from '../mark.js';
export function init({size}){
 const c=canvas(size),scope=new paper.PaperScope();scope.setup(c);scope.view.autoUpdate=false;
 const {Point,Path,Color,Group}=scope,options={insert:false,trace:true};
 const blades=paths.map(d=>new Path({pathData:d,insert:false}));
 const P=(x,y)=>new Point(x,y),radial=(r,a)=>P(...rot(0,-r,a));
 const fill=(it,color)=>{it.fillColor=color;return it};
 const col=['#f6eecc','#ff8548','#27d3b4'],other=['#35dabc','#fff4d2','#ffac57'];
 return {canvas:c,details:'Paper.js '+scope.version+' | circle punches + radial split | intersect / subtract on 6 Bézier paths per frame',
 draw(s,t){
  scope.project.activeLayer.removeChildren();
  const art=new Group(),pieces=new Group({parent:art}),discs=new Group({parent:art});
  for(let i=0;i<6;i++){
   let a=i*step,part=blades[i],u=s-i*.075;
   let cut=wig(.09,.67,2.60,3.23,u),lift=wig(.45,1.29,1.87,2.77,u);
   let spread=wig(.56,1.42,1.96,2.76,u),spin=ramp(1.14,2.46,u);
   let here=radial(249,a+.047),radius=43*cut+.15;
   let punch=new Path.Circle({center:here,radius,insert:false});
   let holed=part.subtract(punch,options),disc=part.intersect(punch,options);
   let split=409-97*spread;
   let ring=new Path.Circle({center:P(0,0),radius:split,insert:false});
   let inner=holed.intersect(ring,options),outer=holed.subtract(ring,options);
   let tone=col[i%3],accent=other[i%3];
   outer.translate(radial(49*spread,a+.3));outer.rotate(8*spread,P(0,0));
   pieces.addChild(fill(inner,tone));pieces.addChild(fill(outer,accent));
   if(cut>.007){
    let where=radial(249-lift*157,a+.047+step*spin*lift);
    disc.scale(1-.285*lift,here);
    disc.translate(where.subtract(here));discs.addChild(fill(disc,accent));
   }
  }
  art.scale(size/1000,P(0,0));art.translate(P(size/2,size/2));
  scope.view.update()
 }}
}
