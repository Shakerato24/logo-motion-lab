import Zdog from 'zdog';
import {commands,canvas,step,tau,rot,wig,ramp} from '../mark.js';
function shape(){
 const path=[];let a={x:0,y:0};
 for(let [tag,...coords] of commands){
  const vec=(j)=>({x:coords[j],y:coords[j+1]});
  if(tag==='M'||tag==='L'){a=vec(0);path.push(a)}
  if(tag==='C'){a=vec(4);path.push({bezier:[vec(0),vec(2),a]})}
  if(tag==='Q'){let b=vec(0),c=vec(2);let w=p=>({x:(p.x+2*b.x)/3,y:(p.y+2*b.y)/3});path.push({bezier:[w(a),w(c),c]});a=c}
 }return path;
}
export function init({size}){
 const c=canvas(size),art=new Zdog.Illustration({element:c,zoom:size/1000,dragRotate:false,resize:false});
 const wheel=new Zdog.Anchor({addTo:art}),parts=[];
 const colors=[['#ff6f47','#ffc99c','#863d8a'],['#ffbcc4','#fff0dd','#c63775'],['#b594ff','#ffe0f2','#5646d1']];
 for(let i=0;i<6;i++){
  let arm=new Zdog.Anchor({addTo:wheel,rotate:{z:i*step}});parts.push(arm);
  let [face,rim,side]=colors[i%3];
  for(let k=0;k<=18;k++){
   let z=k*5-45,ink=k===18?face:k>=16?rim:k>=9?side:k>=7?'#332372':k>=3?'#5244b7':'#1d195f';
   new Zdog.Shape({addTo:arm,path:shape(),closed:true,stroke:k===18?4:8,fill:true,color:ink,translate:{z}})
  }
 }
 return {canvas:c,details:'Zdog | 114 layered Bézier surfaces | orthographic depth sort',
 draw(s,t){
  let w=wig(.04,.92,2.73,3.64,s),u=ramp(.05,3.67,s);
  wheel.rotate.x=w*(-.68+.47*Math.sin(1.9*tau*t+.42));
  wheel.rotate.y=w*.83*Math.cos(tau*t-.4);
  wheel.rotate.z=3*step*u;
  let f=wig(.67,1.45,2.04,2.94,s);
  wheel.scale.set({x:1-.064*f,y:1-.064*f,z:1});
  parts.forEach((p,i)=>{
   let gap=37*f;
   let [x,y]=rot(0,-gap,i*step);
   p.translate.set({x,y,z:(i%2?1:-1)*f*54});
  });art.updateRenderGraph()
 }}
}
