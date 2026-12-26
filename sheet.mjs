import {loadImage,createCanvas} from '@napi-rs/canvas';
import {libs,desc} from './mark.js';
import fs from 'node:fs';
const [root='look',tags='1',frames='0,30,55,75,105,130,160,192,220',size='310',name='sheet',columns,back='#0a0c10']=process.argv.slice(2);
let rows=tags.split(',').map(Number),ks=frames.split(',').map(Number),m=+columns||Math.min(5,ks.length),b=+size,H=b+30;
let c=createCanvas(b*m,H*Math.ceil(ks.length*rows.length/m)),g=c.getContext('2d');g.fillStyle=back;g.fillRect(0,0,c.width,c.height);
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
let counter=0;
for(let i of rows)for(let j of ks){
 const name=root+'/'+String(i).padStart(2,'0')+'/'+String(j).padStart(4,'0')+'.png';
 const x=b*(counter%m),y=H*Math.floor(counter/m);counter++;
 if(fs.existsSync(name)){let im=await loadImage(name);g.drawImage(im,x,y,b,b)}
 g.font='16px Consolas';g.textAlign='center';g.fillStyle='#949da8';g.fillText(libs[i-1]+'  /  '+j,x+b/2,y+b+12);
}fs.writeFileSync(name+'.png',c.toBuffer('image/png'))
