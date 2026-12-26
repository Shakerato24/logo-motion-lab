import {createCanvas,loadImage} from '@napi-rs/canvas';
import {makeLayout,overlay,imagefile,pad,preview} from './layout.mjs';
import {libs,desc,svg} from './mark.js';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve,join} from 'node:path';
import {writeFileSync,mkdirSync,existsSync} from 'node:fs';
const bin=process.env.FFMPEG||'ffmpeg';
const output=resolve(process.env.OUT_DIR||'delivery');
for(let dir of ['cuts','solo',output])mkdirSync(dir,{recursive:true});
const basename=mode=>mode.startsWith('clean')?'solo/'+pad(+mode.slice(5))+'_'+libs[+mode.slice(5)-1]+'.mp4':'cuts/'+mode+'.mp4';
const mp4args=(w,h,crf)=>['-hide_banner','-loglevel','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','60','-i','pipe:0','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-pix_fmt','yuv420p','-crf',String(crf),'-preset','fast','-g','120','-sc_threshold','0','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-video_track_timescale','60000','-movflags','+faststart'];
function stage(mode){
 const layout=makeLayout(mode),{W,H}=layout,c=createCanvas(W,H),g=c.getContext('2d');
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const proc=spawn(bin,[...mp4args(W,H,mode==='wall'?15:15),basename(mode)],{windowsHide:true,stdio:['pipe','inherit','inherit']});
 let closed=once(proc,'close');let failure=null;
 proc.stdin.on('error',err=>{failure=err});
 return {layout,proc,c,g,closed,update:async(k,pictures)=>{
  g.drawImage(layout.c,0,0);
  for(const {i,x,y,side} of layout.slots)g.drawImage(pictures.get(i),x,y,side,side);
  overlay(layout,g,k);if(failure)throw failure;
  const bytes=c.data();await new Promise((ok,err)=>proc.stdin.write(bytes,e=>e?err(e):ok()))
 }}
}
async function render(modes,limit=240){
 const jobs=modes.map(stage),ids=[...new Set(jobs.flatMap(j=>j.layout.slots.map(sl=>sl.i)))];
 const start=Date.now();console.log('Begin',modes.join('+'),ids.join(','));
 try{
  for(let k=0;k<limit;k++){
   const pictures=new Map(await Promise.all(ids.map(async i=>[i,await loadImage(imagefile(i,k))])));
   await Promise.all(jobs.map(q=>q.update(k,pictures)));
   pictures.clear();if(k%12===11&&global.gc)global.gc();
   if((k+1)%60===0)console.log(' '+modes.join('+'),k+1,'f',(Date.now()-start)/1000+'s',Math.round(process.memoryUsage().rss/1048576)+'MiB');
  }
 }finally{
  for(let j of jobs)j.proc.stdin.end();
  for(let j of jobs){let [code]=await j.closed;if(code!==0)throw Error(j.layout.mode+' exit '+code)}
 }
 console.log('Finished',modes.join('+'),(Date.now()-start)/1000+'s')
}
async function run(){
 let modes=process.argv.slice(2);
 if(!modes.length)modes=['open+end+wall','pair1','pair2','pair3','pair4','pair5','pair6'];
 for(let group of modes){
  if(group==='cover'){
   await preview('open',[43,55,13,162,7,220,38,30,5,39,104,28],1,join(output,'十二种动效一览'));
   writeFileSync(join(output,'回旋.svg'),svg);
  }else if(group==='solos'){for(let i=1;i<=12;i++)await render(['clean'+i])}
  else await render(group.split('+'),+process.env.TEST_FRAMES||240);
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
