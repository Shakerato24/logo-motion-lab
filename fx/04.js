import {gsap} from 'gsap';
import {canvas,drawspace,paths,grad,ramp,wig,clamp,tau} from '../mark.js';
// Travel is driven by a frame-seeked GSAP timeline. Distances are true SVG arc lengths.
export function init({size}){
 let out=canvas(size),tl=gsap.timeline({paused:true}),blades=paths.map((data,i)=>{
  let curve=document.createElementNS('http://www.w3.org/2000/svg','path');curve.setAttribute('d',data);
  let b={curve,path:new Path2D(data),L:curve.getTotalLength(),start:0,tip:1,fill:1,shine:0};
  let offset=i*.124;
  tl.to(b,{start:1,duration:.51,ease:'power2.in',immediateRender:false},.025+i*.045)
   .to(b,{fill:0,duration:.44,ease:'sine.inOut'},i*.045)
   .set(b,{tip:0,start:0},.55+i*.045)
   .to(b,{tip:1,duration:1.84,ease:'power1.inOut'},.57+offset)
   .to(b,{fill:1,duration:.55,ease:'sine.inOut'},2.41+offset)
   .to(b,{shine:1,duration:.16,ease:'sine.out'},2.29+offset)
   .to(b,{shine:0,duration:.37,ease:'power2.out'},2.45+offset);
  return b
 });
 gsap.ticker.sleep();
 return {canvas:out,details:'GSAP '+gsap.version+' | '+tl.getChildren().length+' timeline cues | 6 closed Bézier contours',draw(s){
  tl.time(s,false);let g=drawspace(out);g.lineJoin=g.lineCap='round';
  let outer=grad(g,['#baff44','#e2ff92','#34ffc2','#43ec9b'],-180,-340,240,300);
  let inner=grad(g,['#b8ff34','#4be496','#09ab96'],-250,-310,260,375);
  for(let b of blades){
   let {tip,start,L,path,fill,shine,curve}=b;
   g.setLineDash([]);g.strokeStyle='#a4ff78';g.globalAlpha=.37;g.lineWidth=3.5;g.stroke(path);
   if(fill>.001){g.fillStyle=inner;g.globalAlpha=(.22+shine*.34)*fill;g.fill(path)}
   let len=(tip-start)*L;
   if(len<1)continue;
   g.setLineDash(len>L-.05?[]:[len,L+10]);g.lineDashOffset=-start*L;
   for(let [w,alpha,style] of [[37,.046,'#59ff78'],[23,.11,'#47ff97'],[13,.23,'#6bff87'],[8,1,outer],[3,.81,'#efffd9']]){
    g.globalAlpha=alpha;g.lineWidth=w+shine*5;g.strokeStyle=style;g.stroke(path)}
   let u=tip<1?tip:start,fire=tip<1?ramp(.0,.065,tip)*(1-ramp(.94,1,tip)):ramp(.0,.09,start)*(1-ramp(.94,1,start));
   if(fire>.001){let {x,y}=curve.getPointAtLength(u*L);
    g.globalAlpha=fire;
    let v=g.createRadialGradient(x,y,0,x,y,58);
    ['#fffffb','#f1ffc9','#b3ff5599','#b3ff5533','#b3ff5500'].forEach((c,i)=>v.addColorStop([0,.13,.28,.51,1][i],c));
    g.fillStyle=v;g.fillRect(x-58,y-58,116,116);
    g.fillStyle='#fff';g.beginPath();g.arc(x,y,9,0,tau);g.fill()
   }
  }
  g.globalAlpha=1
 }}
}
