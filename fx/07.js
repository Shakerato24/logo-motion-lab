import anime from 'animejs/lib/anime.es.js';
import {inside,canvas,drawspace,wig,ramp,tau,clamp,mix} from '../mark.js';
const pal=[[26,128,194],[53,231,214],[163,255,179],[255,252,201],[211,154,255],[95,64,252],[59,70,196]];
function rgb(x){let t=clamp(x)*5.999,k=Math.floor(t);return 'rgb('+pal[k].map((q,l)=>Math.round(mix(q,pal[k+1][l],t-k))).join(',')+')'}
export function init({size}){
 const c=canvas(size),M=49,pitch=18.85,insideMark=inside(),grid=[];
 for(let i=0;i<M*M;i++){
  let x=(i%M-24)*pitch,y=(Math.floor(i/M)-24)*pitch,dist=Math.hypot(x,y);
  grid.push({x,y,dist,inMark:insideMark(x,y),z:0,b:0})
 }
 const stagger=anime.stagger(46.5,{grid:[M,M],from:'center'});
 const waves=[0,1120,2120].map((start,k)=>{
   const cues=grid.map(()=>({value:0}));let anim=anime({targets:cues,autoplay:false,delay:stagger,
   keyframes:[{value:1,duration:247,easing:'easeOutSine'},{value:0,duration:404,easing:'easeInOutSine'}]});
   return {cues,anim,start}
 });
 const colors=new Array(301).fill(0).map((_,i)=>rgb(i/300));
 return {canvas:c,details:'Anime.js | 49 × 49 stagger grid | '+grid.filter(q=>q.inMark).length+' active cells | 3 radial waves',
 draw(s,t){
  let g=drawspace(c);
  for(let w of waves)w.anim.seek(Math.max(0,s*1000-w.start));
  let sprites=[];
  for(let i=0;i<grid.length;i++){
   const {x,y,dist,inMark}=grid[i];
   if(dist>464)continue;
   const [a,b,d]=waves.map(w=>w.cues[i].value);
   let lift=(a-.89*b+d*.78);
   let e=Math.max(a,b,d);
   let grad=.25+.105*Math.sin(x*.006-y*.009)+.04*Math.cos(dist*.024);
   let shade=grad+a*.59+b*.23+d*.55,sz=inMark?.84+lift*.53: e>0?.35*e:0;
   if(sz<.015)continue;
   let u=x/(dist+.01),v=y/(dist+.01);
   sprites.push({x:x+u*lift*14,y:y+v*lift*14-lift*27,e,lift,shade,sz,inMark,dist});
  }
  sprites.sort((a,b)=>a.lift-b.lift);
  for(let p of sprites){
   const {x,y,e,lift,shade,sz,inMark,dist}=p;
   g.globalAlpha=inMark?1:.72*(1-ramp(388,461,dist));
   let w=sz*pitch/2,h=w*(1-.31*e);
   if(inMark&&e>.06){g.fillStyle=lift>0?'#1467af':'#272d8f';g.beginPath();g.ellipse(x,y+4.5*e,w,h,0,0,tau);g.fill()}
   g.fillStyle=colors[Math.floor(clamp(shade)*300)];g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill();
   if(e>.4&&inMark){g.globalAlpha=.68*e;g.fillStyle='#f4ffff';g.beginPath();g.ellipse(x-.17*w,y-.42*h,.44*w,.17*h,0,0,tau);g.fill()}
  }
  g.globalAlpha=1
 }}
}
