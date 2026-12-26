// The source of truth for the six blades. Units in a 1000 × 1000 artboard.
export const commands=[['M',-57,-80],['C',-90,-174,-59,-291,43,-358],['Q',78,-381,115,-362],['L',260,-286],['Q',278,-276,258,-271],['C',137,-259,59,-194,0,-95],['Z']];
export const tau=2*Math.PI,N=6,step=tau/N;
export const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
export function pathD(i=0,scale=1,xx=0,yy=0){
 return commands.map(([op,...p])=>{let s=op; for(let j=0;j<p.length;j+=2){let [x,y]=rot(p[j],p[j+1],i*step);s+=' '+(xx+scale*x).toFixed(4)+' '+(yy+scale*y).toFixed(4)}return s}).join(' ');
}
export const paths=Array.from({length:N},(_,i)=>pathD(i)), d=paths.join(' ');
export const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><title>回旋 · Whirl</title><path fill="#FF602A" transform="translate(500 500)" d="'+d+'"/></svg>';
export const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,u)=>a+(b-a)*u;
export const ease=t=>t*t*(3-2*t);
export const ramp=(a,b,t)=>ease(clamp((t-a)/(b-a)));
export function wig(a,b,c,e,t){return ramp(a,b,t)*(1-ramp(c,e,t))}
export function rng(seed=1234){let s=seed;return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function drawspace(c,fresh=true){
 const g=c.getContext('2d');if(fresh){g.resetTransform();g.clearRect(0,0,c.width,c.height)}
 const k=c.width/1000;g.setTransform(k,0,0,k,c.width/2,c.height/2);return g
}
export function points(index=0,n=200){
 let p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',pathD(index));let L=p.getTotalLength();
 let pts=Array.from({length:n},(_,i)=>{let {x,y}=p.getPointAtLength(L*i/n);return [x,y]});pts.L=L;return pts
}
export function mask(size=1000){
 let c=canvas(size),g=drawspace(c);g.fillStyle='#fff';g.fill(new Path2D(d));return c
}
export function inside(){let g=canvas(2).getContext('2d'),path=new Path2D(d);return(x,y)=>g.isPointInPath(path,x,y)}
export function grad(g,colors,x1=-260,y1=-360,x2=260,y2=350){let z=g.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z}
export const libs=['Three.js','OGL','Matter.js','GSAP','p5.js','Rough.js','Anime.js','PixiJS','D3','Zdog','Paper.js','Two.js'];
export const desc=['金属翻转','液态流光','重力碎裂','路径描边','粒子聚合','铅笔速写','网格涟漪','信号故障','数据律动','扁平立体','布尔切割','流动线稿'];
