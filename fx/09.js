import {scaleLinear,scaleSequential,interpolateRgbBasis,extent,arc,mean,range,quantileSorted} from 'd3';
import {canvas,drawspace,tau,paths,wig,ramp,mix,rot,step,clamp} from '../mark.js';
import measurements from '../motion.json';
export function init({size}){
 const c=canvas(size),g=c.getContext('2d');
 const palette=scaleSequential(interpolateRgbBasis(['#925aff','#7259ff','#2686ff','#28cfde','#61ffc1','#f7ff79','#ffb425','#ff5540'])).domain([0,1]);
 const rings=24,r0=77,r1=385,band=(r1-r0)/rings;
 const series=measurements.channels.map((channel,i)=>{
  const sm=channel.delta.map((d,k,a)=>mean(a.slice(Math.max(0,k-5),k+6)));
  const sorted=[...sm].sort((a,b)=>a-b),lims=[quantileSorted(sorted,.03),quantileSorted(sorted,.96)];
  const amplitude=scaleLinear().domain(lims).range([.10,1]).clamp(true);
  return {clip:new Path2D(paths[i]),levels:sm.map(amplitude),name:channel.name};
 });
 const arcPath=arc().startAngle(0).endAngle(tau).context(g);const colors=range(rings).map(j=>palette(j/(rings-1)));
 return {canvas:c,details:'D3 | 6 measured frame-difference series, 240 values each, 11-frame smooth, independent 3–96% scaling, 24 concentric bands',
 draw(s,t,k){
  drawspace(c);const f=wig(.035,.51,3.07,3.71,s);
  const frame=Math.min(239,Math.floor(t*240));
  const bandPath=(a,b)=>{g.beginPath();arcPath({innerRadius:a,outerRadius:b});g.fill()};
  for(let i=0;i<6;i++){
   const item=series[i],level=mix(1,item.levels[frame],f),limit=r0+level*(r1-r0);
   g.save();g.clip(item.clip);
   for(let j=0;j<rings;j++){
    let low=r0+band*j,hi=low+band-2.9;g.fillStyle=colors[j];g.globalAlpha=.175;bandPath(low,hi);
    g.globalAlpha=1;
    if(low<limit)bandPath(low,Math.min(hi,limit))
   }
   g.fillStyle='#fffde7';g.globalAlpha=.86*f;bandPath(limit-4,limit);
   g.restore();
  }
  g.globalAlpha=.84*f;g.lineWidth=3.3;
  for(let i=0;i<6;i++){
   const value=series[i].levels[frame],angle=step*i-.16;
   for(let j=0;j<12;j++){
    let a=angle+step*j/12;
    let [x,y]=rot(0,-407,a),[x1,y1]=rot(0,j===0?-428:-417,a);
    g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.strokeStyle=j/12<=value?palette(j/12):'#30344c';g.stroke()
   }
  }
  g.globalAlpha=1
 }}
}
