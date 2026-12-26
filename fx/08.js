import * as PIXI from 'pixi.js';
import {mask,tau,clamp,ramp,wig} from '../mark.js';
const fragment=`precision highp float;
varying vec2 vTextureCoord;
uniform vec4 inputSize;uniform vec4 outputFrame;
uniform sampler2D uSampler;
uniform float phase;
uniform float sec;
uniform float power;
uniform float frame;
float noise(float n){return fract(sin(n*2.193+7.123)*399.765);}
float sampleMask(vec2 uv){
 if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return 0.;
 return texture2D(uSampler,uv*outputFrame.zw*inputSize.zw).a;
}
void main(){
 vec2 uv=vTextureCoord*inputSize.xy/outputFrame.zw;
 float b=floor(uv.y*29.+frame*.47);
 float big=noise(b+frame*1.02),n=noise(floor(uv.y*133.)+frame);
 float hstep=step(.69,big)*((big-.69)/.31-.38);
 float v=uv.y-.5-.35*sin(sec*3.48);
 float stripe=exp(-v*v*160.);
 float dx=power*(hstep*.135+(.009*n-.0045)+.056*stripe*sin(sec*6.+.21));
 float sep=(.003+.002*sin(sec*6.283185)+power*(.016+.012*stripe+.009*n));
 uv.x-=clamp(dx,-.073,.073);
 uv.y+=power*.009*(big-.5);
 float r=sampleMask(uv+vec2(sep,0.));
 float g=sampleMask(uv+vec2(.001,0.));
 float b1=sampleMask(uv-vec2(sep,.0005));
 float a=max(max(r,g),b1);
 float lines=.92+.08*sin(uv.y*734.+phase*3.);
 float m=.5+.5*sin(uv.y*7.41-phase+.37*sin(uv.x*4.+phase));
 vec3 color=mix(vec3(.99,.07,.37),vec3(.99,.52,.87),m);
 color=mix(color,vec3(.99,.91,.99),smoothstep(.68,.94,m)*.87);
 color=color*vec3(r,g,b1);
 color+=vec3(.0,.76,1.)*max(b1-r,0.)+vec3(.3,.05,.13)*max(r-b1,0.);
 float glitch=noise(b+frame*3.1);
 float pulse=step(.84,glitch)*power;
 color=mix(color,vec3(.03,.96,1.)*vec3(b1,b1,g),pulse*.91);
 color*=lines*(1.-step(n,.26)*.49*power);
 float little=step(.91,noise(floor(uv.y*180.)+frame*2.7))*step(.7,noise(floor(uv.x*18.)+frame+big));
 float scan=little*power*smoothstep(.05,.16,uv.x)*(1.-smoothstep(.84,.95,uv.x))*smoothstep(.07,.15,uv.y)*(1.-smoothstep(.85,.93,uv.y));
 color+=scan*mix(vec3(.93,.08,.52),vec3(.05,.95,1.),big);
 a=max(a,scan);gl_FragColor=vec4(min(color,vec3(a)),a);
}`;
export function init({size}){
 const renderer=new PIXI.Renderer({width:size,height:size,backgroundAlpha:0,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 let world=new PIXI.Container(),tex=PIXI.Texture.from(mask(size)),icon=new PIXI.Sprite(tex);world.addChild(icon);
 let filter=new PIXI.Filter(undefined,fragment,{phase:0,sec:0,power:0,frame:0});icon.filters=[filter];icon.filterArea=new PIXI.Rectangle(0,0,size,size);filter.padding=0;
 return {canvas:renderer.view,details:'PixiJS '+PIXI.VERSION+' | WebGL sprite, RGB channel displacement + scanlines',
 draw(s,t,k){
  let power=.73*wig(.19,.38,.57,.84,s)+.95*wig(1.06,1.28,1.54,1.79,s)+.24*wig(1.85,1.97,2.14,2.39,s)+wig(2.36,2.61,2.95,3.32,s);
  Object.assign(filter.uniforms,{phase:tau*t,sec:s,power,frame:Math.floor(k/4)});
  renderer.render(world)
 }}
}
