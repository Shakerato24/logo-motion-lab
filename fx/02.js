import {Renderer,Program,Mesh,Texture,Triangle} from 'ogl';
import {canvas,mask,tau} from '../mark.js';
// Inflate a membrane in each blade by solving a Dirichlet problem for the height field.
function membrane(size){
 const n=480,alpha=mask(n).getContext('2d').getImageData(0,0,n,n).data,h=new Float32Array(n*n),active=[];
 for(let i=0;i<n*n;i++)if(alpha[i*4+3]>125)active.push(i);
 for(let j=0;j<172;j++){
  for(let k=0;k<active.length;k++){let i=active[k];h[i]+=1.892*(.25*(1+h[i-1]+h[i+1]+h[i-n]+h[i+n])-h[i])}
 }
 const r=canvas(n),g=r.getContext('2d'),im=g.createImageData(n,n);
 for(let i=0;i<n*n;i++){
  let dx=(Math.sqrt(h[i+1])-Math.sqrt(h[i-1]))*.81,dy=(Math.sqrt(h[i+n])-Math.sqrt(h[i-n]))*.81,l=Math.sqrt(1+dx*dx+dy*dy);
  im.data.set([127.5-127.5*dx/l,127.5+127.5*dy/l,255*Math.min(1,Math.sqrt(h[i])/26),255],i*4)
 }
 g.putImageData(im,0,0);
 const big=canvas(size),ctx=big.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(r,0,0,size,size);
 return big;
}
const vertex=`attribute vec2 uv;attribute vec2 position;varying vec2 vUV;
void main(){vUV=uv; gl_Position=vec4(position,0.,1.);}`;
const fragment=`precision highp float;
varying vec2 vUV;uniform float phase;uniform sampler2D shape;uniform sampler2D dome;
float bell(float x,float a,float w){return exp(-pow(abs((x-a)/w),2.));}
void main(){
 vec2 p=vUV-.5;
 float a=texture2D(shape,vUV).a;if(a<.001){gl_FragColor=vec4(0.);return;}
 vec3 tex=texture2D(dome,vUV).rgb;vec2 n=(tex.rg-.5)*2.;
 float t=phase;
 vec2 q=p*8.;
 q+=.39*vec2(cos(q.y*1.37-t),sin(q.x*1.97+t));
 vec2 b=vec2(sin(q.x+.68*sin(q.y*1.29+t)+t),cos(q.y*.98+.67*sin(q.x*1.32-t)-t));
 b+=.33*vec2(sin(q.x*2.71-q.y+2.*t),cos(q.y*2.32+q.x-2.*t));
 n+=.35*b*smoothstep(.0,.65,tex.b);
 vec3 normal=normalize(vec3(n,.93-.51*length(n)));vec3 r=reflect(vec3(0.,0.,-1.),normal);
 float u=.75*r.x+.60*r.y+.13*r.z+.12*sin(t+2.8*q.x);
 float v=r.y-.4*r.x+.29*sin(q.y+q.x*.6-t)+.25*r.z;
 vec3 deep=vec3(.038,.026,.16),sky=vec3(.055,.64,.99),purple=vec3(.42,.18,.98);
 vec3 col=deep+(.5+.5*cos(u*8.+1.75))*mix(purple,sky,smoothstep(-.6,.4,v))*.66;
 col+=vec3(.42,.89,1.)*bell(u,-.54,.205);
 col+=vec3(.72,.86,1.)*bell(u,-.45,.056);
 col+=vec3(.96,.27,.69)*bell(u,-.13,.078);
 col+=vec3(.98,.71,.43)*bell(u,-.078,.041);
 col+=vec3(.97,.51,.92)*bell(u,.56,.22);
 col+=vec3(1.,1.,1.)*bell(u,.63,.11);
 col+=vec3(.15,.91,.99)*bell(u,.83,.058);
 col+=vec3(.54,.3,.98)*bell(v,.59,.18);
 col+=vec3(.97,.92,.8)*bell(v,.62,.043);
 col+=vec3(.28,.84,1.)*bell(v,-.42,.14)*.74;
 col+=vec3(.9,1.,1.)*(1.-smoothstep(.01,.13,tex.b));
 col=pow(clamp((col*.91)/(vec3(.83)+.285*col),0.,1.),vec3(1.22));
 gl_FragColor=vec4(col,a);
}`;
export function init({size}){
 let renderer=new Renderer({width:size,height:size,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance',depth:false});
 let gl=renderer.gl;gl.clearColor(0,0,0,0);
 const tex=image=>new Texture(gl,{image,generateMipmaps:false,minFilter:gl.LINEAR,magFilter:gl.LINEAR});
 const program=new Program(gl,{vertex,fragment,depthTest:false,depthWrite:false,uniforms:{phase:{value:0},shape:{value:tex(mask(size))},dome:{value:tex(membrane(size))}}});
 if(!gl.getProgramParameter(program.program,gl.LINK_STATUS))throw Error('OGL shader did not link');
 const mesh=new Mesh(gl,{geometry:new Triangle(gl),program,frustumCulled:false});
 return {canvas:gl.canvas,details:'OGL | '+gl.getParameter(gl.VERSION)+' | height-field normals + fragment shader',
 draw(s,t){program.uniforms.phase.value=tau*t;renderer.render({scene:mesh,sort:false,frustumCull:false})}}
}
