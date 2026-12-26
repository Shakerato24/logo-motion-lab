import Two from 'two.js';
import {commands,wig,step,rot,tau,ramp,clamp,mix} from '../mark.js';
const ox=24,oy=-265;
function anchors(){
 let a=[],x=0,y=0;
 for(let [op,...q] of commands){
  if(op==='Z')break;
  let u=q.at(-2),v=q.at(-1);
  const b=new Two.Anchor(u-ox,v-oy,0,0,0,0,op==='Q'?'C':op);
  if(op==='C'){a.at(-1).controls.right.set(q[0]-x,q[1]-y);b.controls.left.set(q[2]-u,q[3]-v)}
  if(op==='Q'){a.at(-1).controls.right.set((q[0]-x)*2/3,(q[1]-y)*2/3);b.controls.left.set((q[0]-u)*2/3,(q[1]-v)*2/3)}
  a.push(b);x=u;y=v
 }
 return a;
}
export function init({size}){
 const two=new Two({width:size,height:size,type:Two.Types.canvas,autostart:false,ratio:1});
 const stack=two.makeGroup();stack.translation.set(size/2,size/2);stack.scale=size/1000;
 const ink=['#fff7e5','#ffdb9c','#ffa375','#ff745c','#ff5d88','#ff58bd','#eb61fc','#bf67ff','#a986ff','#8da6ff','#8beaff'];
 const all=[];
 for(let i=0;i<6;i++)for(let j=0;j<ink.length;j++){
  let q=new Two.Path(anchors(),true,false,true);q.noFill();q.stroke=ink[j];q.cap='round';q.join='round';stack.add(q);
  all.push({i,j,q,f:j/(ink.length-1)})
 }
 return {canvas:two.renderer.domElement,details:'Two.js '+Two.Version+' | '+all.length+' independently animated, closed, cubic Bézier paths',
 draw(s,t){
  let amp=wig(.03,.92,2.65,3.65,s),spin=step*2*ramp(.08,3.64,s);
  for(let {q,i,j,f} of all){
   let w=tau*(1.65*t-.42*f),phase=tau*(2*t-.42*f);
   const a=i*step+spin+.51*amp*f*Math.sin(w);
   let [x,y]=rot(ox,oy+48*amp*Math.sin(phase)*f,a);
   q.translation.set(x,y);
   q.rotation=a+amp*(.48*Math.sin(phase+.4)*f-.17*Math.sin(w));
   q.scale=(1-.813*f)*(1+.09*amp*Math.sin(phase*1.4));
   q.linewidth=(j===0?5:3.95)/q.scale*(1+.125*Math.cos(tau*t*2-6*f));
  }
  two.update()
 }}
}
