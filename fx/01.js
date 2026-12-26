import * as THREE from 'three';
import {commands,step,tau,ramp,wig} from '../mark.js';
// A six-piece physical extrusion. Luminous flags are sampled by the reflected view ray.
const vert=`
varying vec3 nV,eyeV,localP; varying float cap;
void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 eyeV=eye.xyz; nV=normalMatrix*normal; localP=position; cap=abs(normal.z);
 gl_Position=projectionMatrix*eye;
}`;
const frag=`
precision highp float;
varying vec3 nV,eyeV,localP;varying float cap;
uniform float time;
float stripe(float v,float off,float w){float u=(v-off)/w;return exp(-u*u);}
void main(){
 vec3 V=normalize(-eyeV),N=normalize(nV);
 float dist=length(localP.xy)/400.;
 float phase=time*6.283185;
 vec2 q=eyeV.xy*.0023;
 float grain=fract(sin(dot(floor(localP.xy*1.12),vec2(13.331,57.43)))*4382.);
 N=normalize(N+vec3(q.x*.14,q.y*.17,0.)*cap);
 vec3 R=reflect(-V,N);
 float u=.64*R.x+.92*R.y+.10*R.z-.15*sin(phase);
 float v=.82*R.x-.52*R.y+.4*R.z+.34*cos(phase);
 vec3 silver=mix(vec3(.135,.177,.242),vec3(.61,.7,.84),.48+R.y*.33);
 silver+=vec3(.18,.22,.26)*sin(10.*u+1.1);
 silver+=vec3(.64,.62,.59)*stripe(u,.288,.21);
 silver+=vec3(.44,.412,.39)*stripe(u,.175,.038);
 silver-=vec3(.26,.31,.35)*stripe(u,.013,.090);
 silver+=vec3(.73,.68,.6)*stripe(u,-.29,.095);
 silver+=vec3(.46,.61,.82)*stripe(u,-.425,.028);
 silver+=vec3(.49,.66,.92)*stripe(u,.99,.19);
 silver+=vec3(.74,.62,.54)*stripe(v,-.45,.075);
 silver+=vec3(.86,.91,.96)*stripe(v,.91,.055);
 silver+=vec3(.61,.56,.45)*stripe(v,-.96,.21);
 silver+=vec3(.83,.91,1.)*stripe(u,-1.,.14);
 float facing=abs(dot(N,V));
 vec3 side=mix(silver*.62,silver,cap);
 side+=vec3(.65,.8,.97)*pow(1.-facing,3.6);
 if(abs(localP.z)<21.){float band=1.-smoothstep(1.9,2.9,abs(localP.z));side*=1.-band*.69;
 side+=vec3(.25,.28,.32)*stripe(abs(localP.z),4.,1.1);}
 side*=.76+.25*smoothstep(.18,.56,dist);
 side+=vec3(grain-.5)*.026;
 gl_FragColor=vec4(clamp(side,vec3(.042,.06,.10),vec3(1.)),1.);
}`;
export function init({size}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setSize(size,size,false);renderer.setClearColor(0,0);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(28,1,5,5000);
 camera.position.z=500/Math.tan(14*Math.PI/180)+40;
 const blade=new THREE.Shape();
 for(let [op,...v] of commands){for(let i=1;i<v.length;i+=2)v[i]*=-1;
  if(op==='M')blade.moveTo(...v);if(op==='L')blade.lineTo(...v);if(op==='C')blade.bezierCurveTo(...v);
  if(op==='Q')blade.quadraticCurveTo(...v);if(op==='Z')blade.closePath()}
 const geo=new THREE.ExtrudeGeometry(blade,{depth:52,bevelEnabled:true,bevelSegments:11,curveSegments:28,bevelThickness:12,bevelSize:9,bevelOffset:-8,steps:1});
 geo.translate(0,0,-26);
 const mat=new THREE.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{time:{value:0}}});
 const wheel=new THREE.Group();scene.add(wheel);
 for(let i=0;i<6;i++){let m=new THREE.Mesh(geo,mat);m.rotation.z=-step*i;wheel.add(m)}
 return {canvas:renderer.domElement,details:'Three r'+THREE.REVISION+' | '+geo.attributes.position.count*2+' triangles | WebGL',
 draw(s,t){
  const u=ramp(.12,3.63,s),a=wig(.1,.95,2.5,3.64,s);
  wheel.rotation.set((.38+.23*Math.sin(tau*u))*a,tau*u+.32*Math.sin(u*tau)*a,-2*step*u-.16*Math.sin(tau*u),'XYZ');
  wheel.scale.setScalar(1-.062*a);mat.uniforms.time.value=t;
  renderer.render(scene,camera)
 }}
}
