import {createCanvas,Path2D,loadImage,GlobalFonts} from '@napi-rs/canvas';
import {desc,libs,d,clamp,ramp,tau} from './mark.js';
import fs from 'node:fs';
const chalk='#f3f4f5',dim='#a2a6ae',lime='#ccfc5c',base='#0b0c10',rule='#282a31';
const DIN='"DIN Next LT Pro", "Bahnschrift", "Arial"',US='"Segoe UI", "Arial"',CN='"Noto Sans SC", "Microsoft YaHei", sans-serif';
const tone=['#798fa4','#9480ff','#ffc046','#8cff63','#55cbff','#ffaa67','#4feec8','#ff4688','#49bce3','#ed83bc','#4ad1bb','#ff8d95'];
export const pad=(i,n=2)=>String(i).padStart(n,'0');
const text=(g,str,x,y,sz,font=DIN,w=500,col=chalk,align='left')=>{
 g.font=w+' '+sz+'px '+font;g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=col;g.fillText(str,x,y);
 return g.measureText(str).width;
};
const line=(g,x,y,x2,y2,c=rule,w=2)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const wash=(g,x,y,r,color,alpha=.075)=>{
 let a=g.createRadialGradient(x,y,r*.025,x,y,r);a.addColorStop(0,color+'30');a.addColorStop(.6,color+'10');a.addColorStop(1,color+'00');
 g.save();g.fillStyle=a;g.globalAlpha=alpha/.188;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
};
function lettering(g,x,y,end){
 g.save();g.translate(x+21,y-10);g.scale(.057,.057);g.fillStyle=lime;g.fill(new Path2D(d));g.restore();
 let xx=x+63;
 for(let ch of 'MOTION STUDY'){xx+=text(g,ch,xx,y,26,DIN,500,'#c6c9ce')+3.8}
 text(g,end?'同步回放':'动画库实测',1018,y,26,CN,500,'#bfc2ca','right')
}
function title(g,end){
 lettering(g,62,86,end);let xx=57,yy=196;
 let lines=[['同一个 ',81,CN,700,chalk],['Logo',88,US,700,chalk],['，',77,CN,700,chalk],['12',101,DIN,700,lime],[' 种动效',81,CN,700,chalk]];
 let w=0;
 for(let [t,s,f,b] of lines){g.font=b+' '+s+'px '+f;w+=g.measureText(t).width}
 g.save();g.translate(xx,yy);g.scale(962/w,1);xx=0;
 for(let [t,s,f,b,col] of lines){xx+=text(g,t,xx,0,s,f,b,col)}g.restore()
}
function label(g,x,y,i,widescreen=false){
 let id=pad(i+1),name=libs[i],f=widescreen?37:36,n=widescreen?27:26;
 g.font='600 '+f+'px '+US;let L=g.measureText(name).width;
 g.font='500 '+n+'px '+DIN;let A=g.measureText(id).width;
 if(widescreen){
  let cn=28;let width=L+A+cn*4+60;
  let left=x-width/2;left+=text(g,id,left,y-1,n,DIN,500,lime)+18;
  left+=text(g,name,left,y,f,US,600)+22;line(g,left,y-25,left,y+1,'#62656a',1.5);
  text(g,desc[i],left+20,y-1,cn,CN,500,'#c2c6cc');
 }else{
  let left=x-(L+A+12)/2;left+=text(g,id,left,y-1,n,DIN,500,lime)+12;
  text(g,name,left,y,f,US,600);
  text(g,desc[i],x,y+43,28,CN,500,'#b7bac3','center')
 }
}
export function makeLayout(mode='open'){
 const wide=mode==='wall',pair=String(mode).startsWith('pair'),single=String(mode).startsWith('clean');
 let W=wide?2560:1080,H=wide?1440:single?1080:1920;
 const c=createCanvas(W,H),g=c.getContext('2d'),slots=[],lines=[];
 g.fillStyle=base;g.fillRect(0,0,W,H);
 function place(i,cx,cy,size,strength){
  slots.push({i,x:Math.round(cx-size/2),y:Math.round(cy-size/2),side:size});
  wash(g,cx,cy,size*.61,tone[i],strength)
 }
 if(single){
  let i=+mode.slice(5)-1;place(i,540,540,1080,.062)
 }else if(wide){
  for(let i=0;i<12;i++){
   let x=640*(i%4),y=480*Math.floor(i/4);
   place(i,x+320,y+210,404,.066);label(g,x+320,y+440,i,true)
  }
  for(let i=1;i<=2;i++)line(g,32,i*480,W-32,i*480);
  for(let i=1;i<4;i++)line(g,i*640,28,i*640,H-28);
 }else if(pair){
  const j=(+mode.slice(4)-1)*2;
  for(let a=0;a<2;a++){
   let i=j+a,top=a*960;
   place(i,540,top+521,846,.085);
   let y=top+106,x=66;
   text(g,pad(i+1),x,y-1,38,DIN,500,lime);
   let w=text(g,libs[i],133,y,59,US,600,chalk);
   let f=text(g,desc[i],W-66,y-2,41,CN,500,'#e4e4e6','right');
   lines.push([133+w+36,y-18,W-66-f-36]);
   line(g,133+w+36,y-18,W-66-f-36,y-18,'#383b43',2);
  }
  line(g,64,960,1016,960,'#31333a',2)
 }else{
  let end=mode==='end';title(g,end);
  const l=27,top=250,cw=342,ch=400;
  for(let i=0;i<12;i++){
   let x=l+cw*(i%3),y=top+ch*Math.floor(i/3);
   place(i,x+171,y+157,292,.070);label(g,x+171,y+313,i)
  }
  for(let i=0;i<=4;i++)line(g,53,top+i*ch,1027,top+i*ch,i===0||i===4?'#42454d':rule,i===0||i===4?2:1.5);
  for(let i=1;i<=2;i++)line(g,l+i*cw,top,l+i*cw,top+ch*4,rule,1.5)
 }
 return {c,g,mode,W,H,slots,lines}
}
export function overlay(layout,g,k){
 if(layout.lines.length){
  for(let [x,y,z] of layout.lines){
   let t=k/239;line(g,x,y,x+(z-x)*t,y,'#899e58',2.2);
   let m=x+(z-x)*t;g.fillStyle=lime;g.fillRect(Math.round(m-5),y-2,10,4)
  }
 }
}
export function imagefile(i,f){return 'frames/'+pad(i+1)+'/'+pad(f,4)+'.png'}
export async function preview(mode,frames=[41,0,12,161,3,222,39,31,107,35,96,23],scale=.5,file='test'){
 const layout=makeLayout(mode),{W,H,c,g,slots}=layout;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 for(let {i,x,y,side} of slots){
  let im=await loadImage(imagefile(i,typeof frames==='number'?frames:frames[i]));g.drawImage(im,x,y,side,side)
 }
 overlay(layout,g,typeof frames==='number'?frames:96);
 let z=createCanvas(W*scale,H*scale),d=z.getContext('2d');d.imageSmoothingQuality='high';d.drawImage(c,0,0,z.width,z.height);
 fs.writeFileSync(file+'.png',z.toBuffer('image/png'))
}
