import rough from 'roughjs';
import {canvas,drawspace,paths,rng,rot,tau,ramp,wig,clamp} from '../mark.js';
export function init({size}){
 let c=canvas(size),rc=rough.canvas(c),G=rc.generator,rand=rng(1105),cream='#fff3d2',ochre='#ffae53';
 const partial=(a,r)=>{if(r<=0)return;if(r>.999)rc.draw(a);else rc.draw({...a,sets:a.sets.map(q=>({...q,ops:q.ops.slice(0,Math.ceil(q.ops.length*r))}))})};
 const guides=[89,282,377].map((r,k)=>G.circle(0,0,2*r,{stroke:'#e7d9c3',roughness:.48,strokeWidth:k===2?1.55:1.1,seed:k+54}));
 for(let k=0;k<3;k++){
  let [x,y]=rot(448,0,k*tau/6+.335);
  guides.push(G.line(x,y,-x,-y,{seed:k+98,stroke:'#ffba77',strokeWidth:1.45,roughness:.82}))
 }
 const crosses=[];
 for(let i=0;i<6;i++){
  let [x,y]=rot(80,-371,i*tau/6);
  for(let j of [0,1])crosses.push(G.line(x-13*j,y-13*(1-j),x+13*j,y+13*(1-j),{seed:i+211,stroke:'#ff9655',strokeWidth:2,roughness:.77}))
 }
 const set=paths.map((d,i)=>{
  let odd=i%2===1;
  let outside=G.path(d,{seed:112+i,stroke:cream,strokeWidth:4.55,roughness:1.64,bowing:1.48});
  let center=G.path(d,{seed:355+i,stroke:'none',fill:odd?'#ffae5c':'#faedd3',fillStyle:'hachure',hachureAngle:-49+i*60,hachureGap:9,fillWeight:3.6,roughness:1.45});
  let shade=G.path(d,{seed:890+i,stroke:'none',fill:odd?'#ffda97':'#ffefd7',fillStyle:'hachure',hachureAngle:26+i*60,hachureGap:14,fillWeight:1.9,roughness:2.25});
  let inside=G.path(d,{seed:i+25,stroke:odd?ochre:cream,strokeWidth:1.75,roughness:2.9,bowing:2.1});
  return {outside,inside,center,shade}
 });
 const splotches=Array.from({length:500},()=>{let a=rand()*tau,r=rand()*324+83;return [Math.cos(a)*r,Math.sin(a)*r,.8+rand()*1.8]});
 return {canvas:c,details:'Rough.js | '+set.reduce((n,p)=>n+Object.values(p).reduce((a,x)=>a+x.sets.reduce((b,z)=>b+z.ops.length,0),0),0)+' seed-locked sketch operations',
 draw(s,t){
  const g=drawspace(c);g.lineCap='round';g.lineJoin='round';
  let show=wig(.055,.71,2.73,3.58,s);
  for(let j=0;j<guides.length;j++){
   g.globalAlpha=.21+.33*show;rc.draw(guides[j])
  }
  g.globalAlpha=.48+.43*show;for(let q of crosses)rc.draw(q);
  g.globalAlpha=.21;g.fillStyle=cream;for(let [x,y,r] of splotches)g.fillRect(x,y,r,r);
  set.forEach(({outside,inside,center,shade},i)=>{
    let z=s-i*.073,erase=1-ramp(.01,.48,z),line=ramp(.47+i*.088,1.07+i*.088,z),hatch=ramp(.94+i*.20,1.84+i*.20,z),extra=ramp(1.41+i*.20,2.24+i*.20,z);
    g.globalAlpha=.31;rc.draw(inside);
    g.globalAlpha=1;partial(outside,Math.max(erase,line));
    g.globalAlpha=.90;partial(center,Math.max(erase,hatch));
    g.globalAlpha=.59;partial(shade,Math.max(erase,extra));
    g.globalAlpha=.77;partial(inside,Math.max(erase,extra))
  });g.globalAlpha=1;
 }}
}
