import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {libs} from './mark.js';
const n=120,frame=n*n*4,fps=60,channels=[];
for(let i=1;i<=6;i++){
 const buf=execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-framerate','60','-i','frames/0'+i+'/%04d.png','-vf','scale=120:120:flags=area','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:26*1024*1024});
 if(buf.length!==240*frame)throw Error('Cannot measure incomplete frames');
 let delta=[];
 for(let j=0;j<240;j++){
  let sum=0;for(let z=0;z<frame;z+=4){
   let a=j*frame+z,b=(j+239)%240*frame+z;
   for(let c=0;c<3;c++)sum+=Math.abs(buf[a+c]*buf[a+3]-buf[b+c]*buf[b+3])
  }
  delta.push(+(sum/(n*n*3*255)).toFixed(5))
 }
 channels.push({id:i,name:libs[i-1],delta});console.log(i,Math.min(...delta),Math.max(...delta),'peak at frame',delta.indexOf(Math.max(...delta)))
}
writeFileSync('motion.json',JSON.stringify({sample:[n,n],fps,measurement:'Mean absolute RGB change between successive frames, premultiplied by alpha in 8-bit units',channels},null,2));
