import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {join,resolve} from 'node:path';
const bin=process.env.FFMPEG||'ffmpeg',output=resolve(process.env.OUT_DIR||'delivery');
function concat(name,files,out,audio=false){
 const list='cuts/'+name+'.txt';
 fs.writeFileSync(list,files.map(f=>"file '"+f+".mp4'").join('\n')+'\n');
 const args=['-y','-loglevel','error','-f','concat','-safe','1','-i',list,...audio?['-i','foley.wav','-map','0:v','-map','1:a','-c:a','aac','-b:a','192k']:['-an'],'-c:v','copy','-movflags','+faststart','-metadata','title='+name,'-video_track_timescale','60000',join('cuts',name+'-joined.mp4')];
 execFileSync(bin,args,{stdio:'inherit'});
 fs.copyFileSync(join('cuts',name+'-joined.mp4'),join(output,out));console.log('Exported',out)
}
let choice=process.argv[2]||'all';
if(choice!=='portrait')concat('gallery',['wall','wall','wall'],'12种动效_横屏同播.mp4');
if(choice!=='gallery')concat('portrait',['open','pair1','pair2','pair3','pair4','pair5','pair6','end'],'同一个Logo_12种动效_竖屏对比.mp4',true);
