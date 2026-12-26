export async function run(init){
 const {size,fps,frames,id,key,total}=window.job;
 const send=async (action,body)=>{const r=await fetch(key+action,{method:'POST',body});if(!r.ok)throw Error('Write failure '+action)};
 const log=msg=>send('log',String(msg));
 const scene=await init({size,fps,log,id,total});
 if(!scene?.draw||!scene.canvas)throw Error('Missing scene');
 const target=scene.canvas;
 if(target.width!==size||target.height!==size)throw Error('Invalid size '+target.width+'×'+target.height);
 let pending=[];const renderClock=performance.now();
 for(let k of frames){
  await scene.draw(k/fps,k/total,k);
  const data=await new Promise(ok=>target.toBlob(ok,'image/png'));
  if(!data)throw Error('Canvas export failed');
  pending.push(send(String(k),data));if(pending.length>=3)await pending.shift()
 }
 await Promise.all(pending);
 await send('done',JSON.stringify({details:scene.details||'',renderMs:Math.round(performance.now()-renderClock)}))
}
