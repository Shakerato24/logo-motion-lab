import P5 from 'p5';
import {inside,canvas,drawspace,tau,wig,ramp,clamp,rng} from '../mark.js';
export function init({size}){
 return new Promise((ok,bad)=>{
 new P5(p=>{
  p.setup=()=>{
   try {
    p.pixelDensity(1);let c=p.createCanvas(size,size);p.noLoop();p.noiseSeed(1408);p.randomSeed(472);p.noiseDetail(3,.5);
    const stars=[],test=inside();
    const hues=['#1b64ff','#4ac2ff','#69f7ff','#c6fcff','#fff2ab','#9f8aff'];
    const sprites=hues.map(col=>{
     let a=canvas(36),g=a.getContext('2d'),r=g.createRadialGradient(18,18,0,18,18,18);
     r.addColorStop(0,'#ffffff');r.addColorStop(.13,col);r.addColorStop(.27,col+'e5');r.addColorStop(.38,col+'5a');
     r.addColorStop(.66,col+'17');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(0,0,36,36);return a
    });
    while(stars.length<6800){
     const x=p.random(-390,390),y=p.random(-390,390);
     if(!test(x,y))continue;
     let r=p.dist(0,0,x,y),a=p.atan2(y,x),w=p.random(),q=p.noise(4+x/107,5+y/107),z=p.random(),d=p.random();
     let radius=(5.8+w*w*11.7)*(z>.985?1.83:1),color=(z>.978?4:z>.935?5:Math.min(3,Math.floor((q*.61+p.random()*.39)*4.25)));
     stars.push({x,y,r,a,w,q,z,d,radius,color,delay:.56*d+r*.00055,layer:p.random(.17,.88)});
    }
    const P=(v,s)=>{
     let intensity=wig(.04+v.delay*.44,1.0+v.delay*.71,1.24+v.delay*.74,2.78+v.delay,s);
     let dt=clamp((s-.02)/3.66),flow=ramp(.015,1.87,s)*(1-ramp(1.85,3.65,s));
     let b=v.q*2.3+v.w*.3+v.d*.36;
     let a=v.a+intensity*(b+2.95*dt+Math.cos(v.a*3+dt*8)*.45)+flow*.58;
     let r=v.r+(64+v.d*65+78*(v.q-.5)+60*Math.sin(v.a*6+v.r*.007+dt*5))*intensity;
     let f=1-ramp(415,487,r);
     r=Math.min(483,r);return [r*Math.cos(a),r*Math.sin(a),f,intensity]
    };
    const ctx=p.drawingContext;
    ok({canvas:c.elt,details:'p5.js | 6,800 seeded particle targets | p5 noise, random, drawingContext, noLoop',
     draw(s,t){
      p.clear();ctx.setTransform(size/1000,0,0,size/1000,size/2,size/2);
      ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineWidth=1.55;
      let trails=Array.from({length:6},()=>new Path2D());
      for(let v of stars){
       let [x,y,f,m]=P(v,s);if(f<.01)continue;
       if(m>.06&&v.w>.28&&f>.5){let [xx,yy]=P(v,s-.018*(.55+v.w));let path=trails[v.color];path.moveTo(xx,yy);path.lineTo(x,y)}
       const k=v.radius*(1+.07*m+.085*Math.sin(v.r+t*tau*2));ctx.globalAlpha=f*(.58+.42*v.layer);
       ctx.drawImage(sprites[v.color],x-k/2,y-k/2,k,k);
      }
      ctx.globalAlpha=.245;trails.forEach((path,i)=>{ctx.strokeStyle=hues[i];ctx.stroke(path)});
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.resetTransform()
     }
    })
   }catch(e){bad(e)}
  }
 })
 })
}
