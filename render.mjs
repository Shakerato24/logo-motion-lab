import * as esbuild from 'esbuild';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import * as fs from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {libs,svg} from './mark.js';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const opts=Object.fromEntries(process.argv.slice(2).map(q=>q.replace('--','').split('=')));
const size=+opts.size||1024, fps=+opts.fps||60,total=fps*4;
const frames=opts.frames?opts.frames.split(',').map(Number):Array.from({length:total},(_,k)=>k);
const out=resolve(opts.out||'frames');
const ids=(opts.ids?opts.ids.split(',').map(Number):libs.map((e,k)=>k+1));
const candidates=[
 ...(process.platform==='win32'?[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]
   .filter(Boolean).map(root=>join(root,'Google','Chrome','Application','chrome.exe')):[]),
 '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 '/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'
];
const bin=process.env.CHROME||candidates.find(file=>fs.existsSync(file));
if(!bin||!fs.existsSync(bin))throw Error('找不到 Chrome。请把 CHROME 设置为浏览器可执行文件的完整路径。');
if(!Number.isInteger(size)||size<16||size>2160||!Number.isInteger(fps)||fps<1||fps>120||
   ids.some(n=>!Number.isInteger(n)||n<1||n>libs.length)||new Set(ids).size!==ids.length||
   frames.some(n=>!Number.isInteger(n)||n<0||n>=total)||new Set(frames).size!==frames.length||
   (opts.jobs!==undefined&&(!Number.isInteger(+opts.jobs)||+opts.jobs<1||+opts.jobs>12)))throw Error('Check size, fps, ids, jobs and frame numbers.');
const tmp=resolve('temp');
fs.mkdirSync(tmp,{recursive:true});
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(join(out,'mark.svg'),svg);
const file=k=>String(k).padStart(4,'0')+'.png';
async function render(id,worker){
 const tag=String(id).padStart(2,'0'), loc=join(out,tag), start=Date.now(),hash=createHash('sha256');
 fs.mkdirSync(loc,{recursive:true});
 const todo=frames.filter(k=>!opts.resume||!fs.existsSync(join(loc,file(k))));
 if(!todo.length)return;
 const dir=join(tmp,'capture-'+process.pid+'-'+worker);fs.mkdirSync(dir,{recursive:true});
 const browserBundle=await esbuild.build({write:false,bundle:true,minify:false,platform:'browser',target:'chrome110',
   logLevel:'silent',format:'iife',stdin:{resolveDir:process.cwd(),contents:"import {init} from './fx/"+tag+".js';import {run} from './harness.js'; run(init);"}});
 const body=browserBundle.outputFiles[0].contents;
 let key='/'+randomBytes(12).toString('hex')+'/',job={size,fps,frames:todo,id,tag,name:libs[id-1],key,total};
 const page='<!doctype html><html><head><meta charset=utf-8><title>Offscreen frame renderer</title></head><body><script>window.job='+JSON.stringify(job)+';window.reportFault=e=>{fetch(job.key+"failure",{method:"POST",body:String(e.stack||e)})};window.addEventListener("error",e=>reportFault(e.error||e.message));window.addEventListener("unhandledrejection",e=>reportFault(e.reason))</script><script src="draw.js"></script></body></html>';
 let finish,fail,child,closed=false,timer,log='';
 const awaited=new Promise((a,b)=>{finish=a;fail=b}),received=new Set();
 const heartbeat=()=>{clearTimeout(timer);timer=setTimeout(()=>fail(new Error('No frame received in 120 seconds. '+log.slice(-600))),120000)};
 const server=createServer(async(req,res)=>{try{
   if(!req.url?.startsWith(key)){res.writeHead(404);res.end();return}
   let action=req.url.slice(key.length);
   if(action===''){res.setHeader('Content-Type','text/html;charset=utf-8');res.end(page);return}
   if(action==='draw.js'){res.setHeader('Content-Type','text/javascript');res.end(body);return}
   let chunks=[],len=0;for await(let buf of req){len+=buf.length;if(len>24000000)throw Error('Payload too big');chunks.push(buf)}
   let buf=Buffer.concat(chunks);heartbeat();
   if(action==='failure'){res.end();fail(new Error('Fx '+tag+' '+String(buf).slice(0,1600)));return}
   if(action==='log'){console.log(tag,String(buf).slice(0,400));res.end();return}
   if(action==='done'){
    if(received.size!==todo.length)throw Error('incomplete '+received.size);
    const info={...JSON.parse(String(buf)),name:job.name,id,frameCount:received.size,frames:todo.length<total?todo:'all',size,fps,seconds:(Date.now()-start)/1000,sha256:hash.digest('hex')};
    fs.writeFileSync(join(loc,'receipt.json'),JSON.stringify(info,null,2));res.end('OK');finish(info);return
   }
   const no=Number(action);
   if(!Number.isInteger(no)||!todo.includes(no)||received.has(no)||buf.readUInt32BE(0)!==0x89504e47||buf.readUInt32BE(16)!==size||buf.readUInt32BE(20)!==size)throw Error('unexpected frame '+no);
   fs.writeFileSync(join(loc,file(no)),buf);received.add(no);hash.update(buf);
   if(received.size%60===0)console.log(tag,job.name,received.size+'/'+todo.length,'frames',Math.round((Date.now()-start)/100)/10+'s');
   res.end('OK')
  }catch(e){res.writeHead(500);res.end();fail(e)}});
 try{
  await new Promise((ok,err)=>server.once('error',err).listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+server.address().port+key;
  const args=['--headless=new','--no-first-run','--no-default-browser-check','--disable-sync','--disable-extensions','--disable-translate','--disable-background-networking','--disable-component-update','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--mute-audio','--disable-breakpad','--enable-gpu','--disable-features=MediaRouter,OptimizationHints','--force-device-scale-factor=1','--allow-pre-commit-input','--user-data-dir='+dir,'--disk-cache-dir='+join(dir,'cache'),'--window-size='+size+','+size,url];
  console.log('Start',tag,job.name,'@',size);
  child=spawn(bin,args,{windowsHide:true,stdio:['ignore','ignore','pipe']});child.stderr.on('data',b=>log=(log+b).slice(-1500));
  child.on('error',fail);child.on('exit',n=>{if(!closed)fail(Error('Renderer '+tag+' exited '+n+' '+log.slice(-420)))});
  heartbeat();const proof=await awaited;console.log('Ready',tag,job.name,proof.frameCount+'f in '+proof.seconds+'s',proof.details||'')
 }finally{
  closed=true;clearTimeout(timer);server.closeAllConnections();server.close();
  if(child&&child.exitCode===null){const exit=new Promise(done=>child.on('exit',done));child.kill();await Promise.race([exit,new Promise(r=>setTimeout(r,1000).unref())])}
 }
}
let errors=0;
async function work(k){while(ids.length){const id=ids.shift();try{await render(id,k)}catch(e){console.error('Failed',id,e.message.slice(0,1800));errors++}}}
await Promise.all(Array.from({length:+opts.jobs||1},(_,k)=>work(k)));
if(errors)process.exitCode=1;
