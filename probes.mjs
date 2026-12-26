// Isolated control renders. None of these runs overwrite the main sequence.
import {existsSync,readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {loadImage,createCanvas} from '@napi-rs/canvas';
const where=resolve('probe-render');
mkdirSync(join(where,'fx'),{recursive:true});
for(let f of ['mark.js','harness.js','render.mjs','motion.json'])copyFileSync(f,join(where,f));
for(let f of ['07','09'])copyFileSync('fx/'+f+'.js',join(where,'fx',f+'.js'));
let frames=[19,39,71,94];
function make(tag){
 execFileSync(process.execPath,['render.mjs','--ids=7,9','--jobs=2','--size=600','--out='+tag,'--frames='+frames.join(',')],{cwd:where,stdio:'inherit'})
}
make('base');
let fx=join(where,'fx','07.js'),d=readFileSync(fx,'utf8');
if(!d.includes("from:'center'"))throw Error('Missing center');
writeFileSync(fx,d.replace("from:'center'","from:1187")); // row 24, column 11
let p=join(where,'motion.json'),data=JSON.parse(readFileSync(p));[data.channels[0],data.channels[1]]=[data.channels[1],data.channels[0]];writeFileSync(p,JSON.stringify(data));
make('alt');
const g=createCanvas(600,600).getContext('2d'),result={};
for(let name of ['07','09']){
 let all=[];
 for(let k of frames){
  let pixels=[];
  for(let file of ['base','alt']){
   g.clearRect(0,0,600,600);g.drawImage(await loadImage(join(where,file,name,String(k).padStart(4,'0')+'.png')),0,0);pixels.push(g.getImageData(0,0,600,600).data)
  }
  let changed=0,left=0,right=0,moment=0;
  for(let i=0;i<360000;i++){
   let sum=0;
   for(let j=0;j<4;j++)sum+=Math.abs(pixels[0][4*i+j]-pixels[1][4*i+j]);
   if(sum>24){changed++;moment+=i%600;if(i%600<300)left++;else right++}
  }
  all.push({k,changed,left,right,avgX:Math.round(moment/(changed||1))})
 }
 result[name]=all
}
if(result['07'][0].left<result['07'][0].right||result['09'].every(q=>q.changed<2300))throw Error('No reliable control response');
writeFileSync('controls.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result))
