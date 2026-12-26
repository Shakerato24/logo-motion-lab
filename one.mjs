import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,join,resolve} from 'node:path';
import {mkdirSync,statSync} from 'node:fs';
import {libs} from './mark.js';

process.chdir(dirname(fileURLToPath(import.meta.url)));
const raw=process.argv[2]||'04';
if(!/^(?:0?[1-9]|1[0-2])$/.test(raw)||process.argv.length>3){
  console.error('请输入一个 01 到 12 之间的编号，例如 npm run one -- 04');
  process.exit(2);
}
const index=Number(raw),tag=String(index).padStart(2,'0');
const env={...process.env,TEMP:resolve('temp'),TMP:resolve('temp'),OUT_DIR:resolve('delivery')};
delete env.TEST_FRAMES;
mkdirSync(env.TEMP,{recursive:true});
function run(command,...args){execFileSync(command,args,{stdio:'inherit',env,windowsHide:true})}
try {execFileSync(env.FFMPEG||'ffmpeg',['-version'],{stdio:'ignore',env,windowsHide:true})}
catch {throw Error('需要 FFmpeg。只预览静帧可以用 npm run sample。')}
run(process.execPath,'render.mjs','--size=1080','--ids='+index);
run(process.execPath,'--expose-gc','compose.mjs','clean'+index);
const output=join('solo',tag+'_'+libs[index-1]+'.mp4');
if(statSync(output).size<1000)throw Error('导出失败');
console.log('已生成 '+output+' · 1080 × 1080 · 60 fps · 4 s');
