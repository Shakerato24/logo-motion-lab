import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const env={...process.env,OUT_DIR:resolve('delivery'),TMP:resolve('temp'),TEMP:resolve('temp'),PYTHONUTF8:'1'};
delete env.TEST_FRAMES;
mkdirSync(env.TEMP,{recursive:true});
const run=(exe,...args)=>execFileSync(exe,args,{stdio:'inherit',windowsHide:true,env});
const node=(...args)=>run(process.execPath,...args);
const py=(...args)=>run(env.PYTHON||'python','-B',...args);
const jobs='--jobs=2',size='--size=1080';
if(process.argv.includes('--verify')){
 py('verify.py');
 node('probes.mjs');
}else if(process.argv.includes('--sample')){
 node('render.mjs',jobs,'--size=480','--out=sample','--frames=0,55,105,170,220');
 node('sheet.mjs','sample','1,2,3,4,5,6,7,8,9,10,11,12','55','300','sample-grid','4');
}else{
 py('-c','import numpy');run(env.FFMPEG||'ffmpeg','-version');
 node('render.mjs',size,jobs,'--ids=1,2,3,4,5,6');
 node('measure.mjs');
 node('render.mjs',size,jobs,'--ids=7,8,9,10,11,12');
 node('--expose-gc','compose.mjs','cover','open+end+wall','pair1','pair2','pair3','pair4','pair5','pair6','solos');
 py('foley.py');
 node('finish.mjs');
 py('verify.py');
 node('probes.mjs');
}
