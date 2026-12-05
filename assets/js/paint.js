/* Original scenery, painted with canvas 2D. */
(function(){
"use strict";
const TAU=Math.PI*2;
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const N=512,noise=new Float32Array(N*N);
(function(){const r=rng(7);for(const [cells,amp] of [[4,.5],[8,.25],[16,.13],[32,.07],[64,.035],[128,.02]]){const g=Array.from({length:cells*cells},r),s=N/cells;
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const gx=x/s,gy=y/s,x0=gx|0,y0=gy|0;let fx=gx-x0,fy=gy-y0;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const x1=(x0+1)%cells,y1=(y0+1)%cells;
const a=g[y0*cells+x0],b=g[y0*cells+x1],c=g[y1*cells+x0],d=g[y1*cells+x1];noise[y*N+x]+=amp*((a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy)}}})();
const n2=(x,y)=>noise[((y|0)&511)*N+((x|0)&511)];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function canvas(w,h){const c=document.createElement("canvas");c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
function grad(g,w,h,stops,x0=0,y0=0,x1=0,y1=h){const l=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>l.addColorStop(s[0],s[1]));g.fillStyle=l;g.fillRect(0,0,w,h)}
function glow(g,x,y,r,color,mode="lighter"){g.save();g.globalCompositeOperation=mode;const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,color);l.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
/* painterly cumulus: blobs shaped by noise, lit from the sun side */
function clouds(g,w,h,blobs,{light="#ffffff",mid="#cfdcf4",shade="#7e9bd0",sun=[.5,.7],alpha=1,seed=1,rough=1.5}={}){
 const q=Math.min(1,760/w),cw=Math.ceil(w*q),ch=Math.ceil(h*q),c=canvas(cw,ch),x=c.getContext("2d"),img=x.createImageData(cw,ch),d=img.data;
 const L=hex(light),M=hex(mid),S=hex(shade),B=blobs.map(b=>[b[0]*cw,b[1]*ch,b[2]*cw,b[3]*ch]),k=900/cw,off=seed*97;
 const dens=(px,py)=>{let m=-1;for(const b of B){const dx=(px-b[0])/b[2],dy=(py-b[1])/b[3],v=1-Math.sqrt(dx*dx+dy*dy*(dy>0?2.6:1));if(v>m)m=v}if(m<-.8)return m;
  return m+(n2(px*k*1.1+off,py*k*1.4+off)-.5)*rough+(n2(px*k*3.7+off*3,py*k*3.7)-.5)*rough*.45};
 const sx=sun[0]*cw,sy=sun[1]*ch;
 for(let py=0;py<ch;py++)for(let px=0;px<cw;px++){const v=dens(px,py);if(v<=0)continue;
  let ax=sx-px,ay=sy-py;const n=Math.hypot(ax,ay)||1,step=13/k;const t=clamp((v-dens(px+ax/n*step,py+ay/n*step))*2.1+.42);
  const A=t<.5?S:M,Bc=t<.5?M:L,f=t<.5?t*2:(t-.5)*2,tx=n2(px*k*6,py*k*6)*16-8,i=(py*cw+px)*4;
  for(let j=0;j<3;j++)d[i+j]=A[j]+(Bc[j]-A[j])*f+tx;
  let a=clamp(v/.3);d[i+3]=a*a*(3-2*a)*255*alpha}
 x.putImageData(img,0,0);g.drawImage(c,0,0,w,h)}
function stars(g,w,h,count,seed,maxY=1){const r=rng(seed);for(let i=0;i<count;i++){const x=r()*w,y=r()*h*maxY,s=Math.pow(r(),4)*1.8+.35;g.fillStyle=`rgba(${215+r()*40|0},${225+r()*30|0},255,${.25+r()*.75})`;g.beginPath();g.arc(x,y,s,0,TAU);g.fill();if(s>1.7)glow(g,x,y,s*6,"rgba(160,200,255,.35)")}}
function comet(g,x,y,tx,ty,wd,color="150,205,255"){g.save();g.globalCompositeOperation="lighter";const dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,r=rng(Math.abs(x*3+y)|0);
 for(const [m,a] of [[3.4,.12],[1.5,.25],[.55,.55],[.18,.95]]){const l=g.createLinearGradient(x,y,tx,ty);l.addColorStop(0,`rgba(255,255,255,${a})`);l.addColorStop(.25,`rgba(${color},${a*.85})`);l.addColorStop(1,`rgba(${color},0)`);g.fillStyle=l;g.beginPath();g.moveTo(x+nx*wd*m*.18,y+ny*wd*m*.18);g.quadraticCurveTo(x+dx*.5+nx*wd*m*.4,y+dy*.5+ny*wd*m*.4,tx+nx*wd*m,ty+ny*wd*m);g.lineTo(tx-nx*wd*m,ty-ny*wd*m);g.quadraticCurveTo(x+dx*.5-nx*wd*m*.4,y+dy*.5-ny*wd*m*.4,x-nx*wd*m*.18,y-ny*wd*m*.18);g.fill()}
 for(let i=0;i<140;i++){const t=Math.pow(r(),1.3),s=(r()-.5)*wd*5*t;g.fillStyle=`rgba(${color},${(1-t)*r()})`;g.fillRect(x+dx*t+nx*s,y+dy*t+ny*s,1.8,1.8)}
 glow(g,x,y,wd*4,`rgba(255,255,255,.95)`);g.restore()}
function ridge(g,w,h,base,amp,seed,fill,{pines=0,pineColor,peaks=[]}={}){const pts=[];const step=Math.max(3,w/320);
 for(let x=-step;x<=w+step;x+=step){let y=base*h-(n2(x/w*210+seed*53,seed*31)-.5)*amp*h*2-(n2(x/w*900+seed,seed*11)-.5)*amp*h*.5;for(const p of peaks){const d=Math.abs(x/w-p[0])/p[2];if(d<1)y-=Math.pow(1-d,1.35)*p[1]*h}pts.push([x,y])}
 g.fillStyle=fill;g.beginPath();g.moveTo(-10,h);pts.forEach(p=>g.lineTo(p[0],p[1]));g.lineTo(w+10,h);g.fill();
 if(pines){const r=rng(seed*13);g.fillStyle=pineColor;for(let i=0;i<pines;i++){const p=pts[r()*pts.length|0],depth=Math.pow(r(),1.4),x=p[0]+(r()-.5)*12,y=p[1]+depth*h*.2+4,s=h*(.012+r()*.022);pine(g,x,y,s)}}return pts}
function pine(g,x,y,s){g.beginPath();for(let i=0;i<3;i++){const top=y-s*1.7+i*s*.42,wd=s*(.22+i*.14);g.moveTo(x,top);g.lineTo(x+wd,top+s*.75);g.lineTo(x-wd,top+s*.75)}g.fill()}
function mist(g,w,h,y,th,color){const l=g.createLinearGradient(0,y*h-th*h,0,y*h+th*h);l.addColorStop(0,"rgba(0,0,0,0)");l.addColorStop(.5,color);l.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=l;g.fillRect(0,y*h-th*h,w,th*h*2)}
function foliage(g,x,y,rx,ry,colors,n,r,s){for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r()),px=x+Math.cos(a)*d*rx,py=y+Math.sin(a)*d*ry;const t=clamp((py-(y-ry))/(ry*2)+(r()-.5)*.5);g.fillStyle=colors[Math.min(colors.length-1,t*colors.length|0)];g.beginPath();g.ellipse(px,py,s*(.5+r()),s*(.35+r()*.6),r()*3,0,TAU);g.fill()}}
const poly=(g,p,fill)=>{g.fillStyle=fill;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
const line=(g,a,b,c,d,color,wd)=>{g.strokeStyle=color;g.lineWidth=wd;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};

const S={};
S.sky=(g,w,h)=>{grad(g,w,h,[[0,"#1253b8"],[.3,"#2f86e0"],[.55,"#7fc0f2"],[.72,"#f6d9cc"],[.82,"#ffc99a"],[1,"#8fa9d8"]]);
 glow(g,w*.56,h*.69,h*.55,"rgba(255,214,160,.75)");glow(g,w*.56,h*.7,h*.12,"rgba(255,255,235,.95)");
 clouds(g,w,h,[[.9,.28,.13,.17],[.82,.4,.12,.15],[.98,.5,.16,.22],[.74,.55,.12,.1],[.88,.62,.2,.14],[.98,.12,.09,.09]],{light:"#fff4e4",mid:"#f1cfc8",shade:"#6f8dca",sun:[.56,.7],seed:2});
 clouds(g,w,h,[[.07,.12,.14,.1],[.2,.2,.1,.07],[.33,.4,.09,.05],[.42,.47,.1,.05],[.64,.27,.07,.035],[.54,.13,.05,.025],[.66,.52,.13,.06]],{light:"#fffdf8",mid:"#d3e2f8",shade:"#74a2dd",sun:[.56,.7],seed:5,alpha:.92,rough:1.8});
 comet(g,w*.64,h*.29,w*1.02,h*.02,h*.017);
 ridge(g,w,h,.8,.04,3,"#8d9fd0",{peaks:[[.68,.07,.2],[.5,.05,.16]]});mist(g,w,h,.8,.05,"rgba(255,215,195,.75)");
 ridge(g,w,h,.88,.05,8,"#52679f",{peaks:[[.73,.09,.2]]});mist(g,w,h,.87,.045,"rgba(220,220,245,.7)");
 const l=g.createLinearGradient(0,h*.45,0,h);l.addColorStop(0,"#5877ac");l.addColorStop(1,"#172e57");
 ridge(g,w,h,1.04,.025,4,l,{peaks:[[.04,.56,.36],[.2,.3,.22]],pines:900,pineColor:"rgba(21,48,86,.9)"});
 const r=rng(12);g.fillStyle="rgba(190,215,250,.28)";for(let i=0;i<160;i++){const t=r();pine(g,w*(.02+t*.3),h*(.52+t*.4+r()*.05),h*.006)}
 clouds(g,w,h,[[.3,.96,.18,.1],[.52,1,.22,.09],[.75,.93,.17,.12],[.94,.96,.18,.16],[.16,1.03,.15,.08]],{light:"#fff2ea",mid:"#cfd2ee",shade:"#6d83ba",sun:[.56,.65],seed:9})};
S.celestial=(g,w,h)=>{grad(g,w,h,[[0,"#050a26"],[.45,"#0d2368"],[.75,"#1c55b5"],[1,"#3d8bd6"]]);
 clouds(g,w,h,[[.15,.55,.25,.09],[.34,.68,.28,.08],[.08,.8,.2,.12],[.55,.9,.3,.07]],{light:"#7fd0f5",mid:"#2c6cc2",shade:"#15337c",sun:[.8,.2],alpha:.75,seed:4,rough:2.1});
 stars(g,w,h,900,21);glow(g,w*.55,h*.45,w*.4,"rgba(50,110,220,.28)");
 comet(g,w*.9,h*.15,w*.06,h*.74,h*.05,"110,185,255");comet(g,w*.88,h*.19,w*.3,h*.64,h*.012,"205,160,255");
 clouds(g,w,h,[[.9,1.02,.3,.14],[.2,1.05,.35,.12]],{light:"#9bbcf0",mid:"#3a5cab",shade:"#16245c",sun:[.8,0],seed:11})};
S.dream=(g,w,h)=>{grad(g,w,h,[[0,"#5f7fd0"],[.4,"#a9a6e0"],[.65,"#f4bcd0"],[.85,"#ffd9b8"],[1,"#c99ac4"]]);
 glow(g,w*.68,h*.55,h*.7,"rgba(255,225,190,.8)");
 clouds(g,w,h,[[.08,.65,.18,.22],[.2,.82,.2,.15],[.9,.3,.14,.16],[.82,.75,.25,.18],[.5,.98,.35,.13],[.35,.25,.12,.04],[.1,.2,.14,.07]],{light:"#fff5ee",mid:"#f1b8cd",shade:"#8678bd",sun:[.68,.5],seed:14,rough:1.7});
 ridge(g,w,h,.97,.025,6,"#554a80",{peaks:[[.8,.1,.35]],pines:150,pineColor:"#463c70"})};
S.paper=(g,w,h)=>{grad(g,w,h,[[0,"#a9cfe6"],[.4,"#dcebf2"],[.7,"#f4f6f5"],[1,"#f7ece4"]]);
 clouds(g,w,h,[[.1,.95,.3,.12],[.9,.9,.3,.13]],{light:"#ffffff",mid:"#f2eef2",shade:"#d5deee",sun:[.5,0],alpha:.8,seed:17})};
S.city=(g,w,h)=>{const r=rng(42),hz=h*.55,sx=w*.22,sy=h*.37;
 grad(g,w,h,[[0,"#7678c0"],[.22,"#d78fb4"],[.4,"#ffad84"],[.55,"#ffd495"],[1,"#8c5a72"]]);
 clouds(g,w,h,[[.72,.1,.18,.07],[.9,.2,.15,.09],[.5,.19,.12,.035],[.12,.14,.15,.045],[.37,.07,.1,.03],[.83,.34,.14,.035],[.05,.3,.1,.03]],{light:"#ffd7a6",mid:"#e8919f",shade:"#77649f",sun:[.22,.5],seed:23,rough:2});
 glow(g,sx,sy,h*.55,"rgba(255,160,75,.6)");glow(g,sx,sy,h*.11,"rgba(255,225,160,.9)");g.fillStyle="#fffbe4";g.beginPath();g.arc(sx,sy,h*.033,0,TAU);g.fill();
 ridge(g,w,h,.54,.015,15,"#9c6c8c",{peaks:[[.9,.07,.16]]});
 const tower=(x,top,bw,c,lit)=>{g.fillStyle=c;g.fillRect(x,top,bw,hz+h*.03-top);g.fillStyle=lit;g.fillRect(x,top,bw*.34,hz+h*.03-top);g.fillStyle="rgba(255,225,180,.4)";for(let y=top+5;y<hz;y+=6)if(r()>.35)g.fillRect(x+2,y,bw-4,1.2)};
 for(let i=0;i<46;i++){const t=r();tower(w*(.28+t*.55),hz-h*(.025+r()*.085),w*(.008+r()*.017),"#a26e8e","#d9968e")}
 [[.465,.25],[.5,.29],[.575,.23],[.6,.31],[.64,.34],[.685,.37],[.55,.37]].forEach(p=>tower(w*p[0],h*p[1],w*.022,"#8b6288","#f0a583"));
 const tx=w*.76,tt=h*.12;poly(g,[[tx-w*.017,hz],[tx-w*.003,h*.22],[tx+w*.003,h*.22],[tx+w*.017,hz]],"#795984");line(g,tx,h*.22,tx,tt,"#795984",2.5);
 for(const [y,s] of [[.27,.014],[.215,.009]]){g.fillStyle="#a47798";g.beginPath();g.ellipse(tx,h*y,w*s,h*.009,0,0,TAU);g.fill();glow(g,tx,h*y,w*s,"rgba(255,200,170,.5)")}
 for(let row=0;row<13;row++){const t=row/12,y=hz+Math.pow(t,1.5)*h*.5,s=.35+t*1.5;for(let x=-r()*40;x<w;){const bw=w*(.017+r()*.032)*s,bh=h*(.018+r()*.05)*s,top=y-bh;
   const pal=[["#b9808c","#f2b693"],["#8d6a8c","#d99a8c"],["#c79a98","#ffd2a4"],["#705778","#b87c7c"],["#a45f66","#e08f6f"]][r()*5|0];
   g.fillStyle=pal[0];g.fillRect(x,top,bw,bh+h*.05);g.fillStyle=pal[1];g.fillRect(x,top,bw*(x>sx?.22:.1),bh+h*.05);g.fillStyle="rgba(255,218,180,.7)";g.fillRect(x,top,bw,2*s);
   g.fillStyle=r()>.5?"#7f6f9e":"#6a4a68";g.fillRect(x+bw*.1,top-3*s,bw*.5,3*s);if(r()>.8){g.fillStyle="#d9b3ac";g.fillRect(x+bw*.65,top-9*s,bw*.18,9*s)}if(r()>.93)line(g,x+bw*.5,top,x+bw*.5,top-18*s,"#5a415f",1);
   for(let wy=top+6*s;wy<y+h*.02;wy+=8*s)for(let wx=x+bw*.28;wx<x+bw-4*s;wx+=7*s){g.fillStyle=r()>.72?"#ffe0a0":"rgba(58,40,82,.55)";g.fillRect(wx,wy,3.4*s,3.8*s)}
   x+=bw+r()*5*s}
  if(row%3==1)for(let i=0;i<18;i++)foliage(g,r()*w,y+h*.012,8*s*2,5*s*2,["#9a9a62","#5f7456","#3b4d4a"],26,r,2*s);
  mist(g,w,h,y/h,.025,`rgba(255,168,130,${.24*(1-t)})`)}
 /* elevated railway running toward the sunset */
 const A=[w*.27,h*.575],B=[w*1.05,h*.88],C=[w*1.05,h*1.06],D=[w*.265,h*.58];
 poly(g,[[A[0],A[1]],B,[B[0],B[1]+h*.075],[A[0],A[1]+h*.006]],"#5a3d5c");poly(g,[A,[w*1.05,h*.77],B],"#8f5c62");
 for(let i=0;i<14;i++){const t=Math.pow(i/13,1.6),x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t;g.fillStyle="#46304f";g.fillRect(x,y+h*.004+t*h*.06,3+t*w*.017,h*.015+t*h*.15)}
 for(const k of [0,.34,.66,1]){line(g,A[0],A[1],w*1.05,h*(.77+.11*k),k%1?"#ffca96":"#d98d7c",k%1?2:3)}
 line(g,A[0],A[1],B[0],B[1],"#ffcf9d",3);
 for(let i=1;i<12;i++){const t=Math.pow(i/11,1.7),x=A[0]+(w*1.0-A[0])*t,y=A[1]+(h*.79-A[1])*t,ph=h*(.025+t*.3);line(g,x,y,x,y-ph,"#47304e",1+t*3);line(g,x-t*w*.045-5,y-ph*.92,x+4,y-ph*.92,"#47304e",1+t*2);line(g,x,y-ph,A[0],A[1]-h*.025,"rgba(65,40,75,.55)",1)}
 for(let i=0;i<36;i++)foliage(g,w*(.17+r()*.28),h*(.8+r()*.2),w*.025,h*.025,["#e0a85a","#8d8450","#4b5a4b","#2f3c48"],70,r,h*.0045);
 /* near rooftops */
 const near=(x,y,bw,face,side)=>{g.fillStyle=face;g.fillRect(x,y,bw,h-y);g.fillStyle=side;g.fillRect(x+bw*.74,y,bw*.26,h-y);g.fillStyle="#f3c6a8";g.fillRect(x-4,y-5,bw+8,8)};
 near(-w*.02,h*.33,w*.12,"#b9909f","#e8ad92");near(w*.07,h*.56,w*.07,"#a67f95","#f6bd94");near(w*.18,h*.9,w*.17,"#7787ae","#a58ea8");near(w*.86,h*.66,w*.16,"#6d4054","#4b2d46");
 const win=(x,y,ww,wh,lit)=>{g.fillStyle="#4a3558";g.fillRect(x-2,y-2,ww+4,wh+4);const l=g.createLinearGradient(x,y,x+ww,y+wh);l.addColorStop(0,lit?"#ffe9ae":"#8e86b6");l.addColorStop(1,lit?"#ff9d62":"#4f466e");g.fillStyle=l;g.fillRect(x,y,ww,wh);line(g,x+ww/2,y,x+ww/2,y+wh,"#4a3558",1.5)};
 for(let i=0;i<5;i++){const y=h*(.39+i*.125);win(w*.008,y,w*.026,h*.058,i<2);win(w*.046,y,w*.026,h*.058,i==1);g.fillStyle="#59405e";g.fillRect(-5,y+h*.082,w*.11,5);for(let x=0;x<w*.105;x+=7)g.fillRect(x,y+h*.052,1.6,h*.032);g.fillRect(-5,y+h*.05,w*.11,2.5)}
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)win(w*(.872+j*.032),h*(.7+i*.075),w*.02,h*.036,r()>.45);
 line(g,w*.035,h*.33,w*.035,h*.13,"#4e3858",2.5);for(let i=0;i<4;i++)line(g,w*.014,h*(.15+i*.018),w*.056,h*(.15+i*.018),"#4e3858",1.5);
 for(let x=w*.18;x<w*.35;x+=9)line(g,x,h*.9,x,h*.855,"#d8c7dd",2);line(g,w*.18,h*.855,w*.35,h*.855,"#eddbe6",3);
 foliage(g,w*.12,h*.93,w*.055,h*.08,["#f0b867","#9a8a4c","#4c5945","#2b3341"],650,r,h*.006);
 for(let i=0;i<4;i++){g.strokeStyle="rgba(48,28,60,.55)";g.lineWidth=1.2;g.beginPath();g.moveTo(w*.5,h*(.55+i*.03));g.quadraticCurveTo(w*.75,h*(.64+i*.05),w*1.02,h*(.45+i*.07));g.stroke()}
 glow(g,sx,sy,w*.55,"rgba(255,140,90,.2)")};
S.railway=(g,w,h)=>{const r=rng(77),vx=w*.54,vy=h*.64;
 grad(g,w,h,[[0,"#1769cf"],[.35,"#46a6ee"],[.6,"#b6e3fa"],[.68,"#eef6ee"],[1,"#8fa079"]]);
 clouds(g,w,h,[[.46,.38,.09,.14],[.54,.46,.12,.1],[.4,.5,.11,.07],[.7,.28,.09,.07],[.8,.4,.1,.1],[.27,.14,.1,.05],[.93,.1,.12,.07]],{light:"#ffffff",mid:"#d8e9fb",shade:"#7fabe0",sun:[.75,0],seed:31,rough:1.65});
 ridge(g,w,h,.62,.025,19,"#7ca59a",{peaks:[[.72,.09,.24]],pines:130,pineColor:"#5d8a7c"});
 poly(g,[[0,vy],[w,vy],[w,h],[0,h]],"#8f8878");const x0=w*.14,x1=w*.94;
 poly(g,[[vx-4,vy],[vx+4,vy],[x1,h],[x0,h]],"#7b6153");
 for(let i=0;i<1500;i++){const t=Math.pow(r(),.7),y=vy+(h-vy)*t,l=vx+(x0-vx)*t,rr=vx+(x1-vx)*t;g.fillStyle=["#a88c76","#5f4a42","#c6ab8e"][i%3];g.fillRect(l+r()*(rr-l),y,1+t*4,1+t*2.5)}
 for(let i=0;i<34;i++){const t=Math.pow(i/33,2.1),y=vy+(h-vy)*t;poly(g,[[vx-t*w*.26,y],[vx+t*w*.26,y],[vx+t*w*.268,y+1+t*h*.016],[vx-t*w*.268,y+1+t*h*.016]],"#4f3c36")}
 for(const e of [.29,.46,.6,.77]){const bx=w*e;poly(g,[[vx,vy],[bx-w*.006,h],[bx+w*.006,h]],"#4b4650");line(g,vx,vy,bx-w*.002,h,"#f4e6d2",2)}
 const house=(x,y,s,wall,roof,flip)=>{const bw=w*.13*s,bh=h*.2*s;g.fillStyle=wall;g.fillRect(x,y-bh,bw,bh);g.fillStyle="rgba(80,80,130,.22)";g.fillRect(flip?x:x+bw*.65,y-bh,bw*.35,bh);
  poly(g,[[x-bw*.12,y-bh],[x+bw*.2,y-bh-h*.065*s],[x+bw*.82,y-bh-h*.065*s],[x+bw*1.12,y-bh]],roof);line(g,x-bw*.12,y-bh,x+bw*1.12,y-bh,"#f6e8d4",3*s);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){const wx=x+bw*(.1+j*.3),wy=y-bh*(.86-i*.45);g.fillStyle="#efe3d0";g.fillRect(wx-2,wy-2,bw*.2+4,bh*.24+4);g.fillStyle=r()>.5?"#6d93b8":"#496c8e";g.fillRect(wx,wy,bw*.2,bh*.24);line(g,wx+bw*.1,wy,wx+bw*.1,wy+bh*.24,"#efe3d0",1.5)}
  g.fillStyle="#a08f86";g.fillRect(x-bw*.1,y-bh*.5,bw*1.2,4*s)};
 const walls=["#f4dcb4","#e6c8ad","#f6ead6","#cfd8d5","#dcb497"],roofs=["#6a6f8c","#a4604f","#586f7a","#7d5a5c"];
 for(let i=0;i<9;i++){const t=i/8,s=.22+t*t*.85;for(const side of [-1,1]){const x=side<0?vx-w*(.07+t*.35)-w*.13*s:vx+w*(.07+t*.35),y=vy+h*.015+t*t*h*.17;house(x,y,s,walls[r()*5|0],roofs[r()*4|0],side>0);foliage(g,x+r()*w*.1*s,y,w*.045*s,h*.04*s,["#b7d56e","#73a75a","#3f7350"],110,r,h*.006*s)}}
 const gantry=(t)=>{const y=vy+(h-vy)*t,xl=vx-w*.36*t,xr=vx+w*.36*t,top=y-h*1.1*t,c="#454c61";line(g,xl,y,xl,top,c,1+t*9);line(g,xr,y,xr,top,c,1+t*9);line(g,xl,top+h*.08*t,xr,top+h*.08*t,c,1+t*4);line(g,xl,top+h*.16*t,xr,top+h*.16*t,c,1+t*2);for(let i=0;i<10;i++){const a=xl+(xr-xl)*i/10;line(g,a,top+h*(i%2?.08:.16)*t,a+(xr-xl)/10,top+h*(i%2?.16:.08)*t,c,t*2)}};
 [.09,.17,.3,.52].forEach(gantry);
 for(let i=-2;i<3;i++){line(g,vx,vy-h*.03,vx+i*w*.35,h*.14,"rgba(50,55,80,.6)",1);line(g,0,h*(.17+i*.035),w,h*(.26+i*.03),"rgba(50,55,80,.45)",1)}
 const signal=(x,y,s)=>{line(g,x,y,x,y-h*.34*s,"#33333f",8*s);for(let i=0;i<9;i++){g.fillStyle=i%2?"#23232b":"#f4c431";g.fillRect(x-5*s,y-(i+1)*h*.018*s,10*s,h*.018*s)}
  for(const a of [.65,-.65]){g.save();g.translate(x,y-h*.34*s);g.rotate(a);for(let i=-4;i<4;i++){g.fillStyle=i%2?"#23232b":"#f4c431";g.fillRect(i*12*s,-6*s,12*s,12*s)}g.restore()}
  for(const dx of [-1,1]){g.fillStyle="#22222b";g.beginPath();g.arc(x+dx*17*s,y-h*.25*s,13*s,0,TAU);g.fill()}};
 signal(w*.29,h*.86,1);signal(w*.81,h*.83,.86);
 for(const [a,b] of [[0,.29],[.81,1]]){line(g,w*a,h*.83,w*b,h*.83,"#e9e1cf",3);for(let x=w*a;x<w*b;x+=22)line(g,x,h*.83,x,h*.89,"#d9d0bd",3)}
 /* cherry tree */
 g.strokeStyle="#6b4236";g.lineCap="round";const branch=(x,y,a,len,wd,depth)=>{const nx=x+Math.cos(a)*len,ny=y+Math.sin(a)*len;g.strokeStyle="#6b4236";g.lineWidth=wd;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+nx)/2+len*.12,(y+ny)/2,nx,ny);g.stroke();if(depth){branch(nx,ny,a-.45-r()*.4,len*.76,wd*.6,depth-1);branch(nx,ny,a+.4+r()*.45,len*.72,wd*.55,depth-1)}};
 branch(w*.095,h*.99,-1.62,h*.3,w*.032,4);line(g,w*.082,h,w*.1,h*.7,"#8d5a46",w*.008);
 const pk=["#ffeaf3","#ffcfe2","#f6aeca","#d887ae"];for(const [x,y,a,b] of [[.04,.18,.13,.15],[.14,.1,.12,.12],[.22,.24,.08,.09],[.01,.36,.1,.12],[.18,.39,.07,.08],[.09,.28,.1,.11],[.27,.09,.07,.07],[.03,.03,.14,.1]])foliage(g,w*x,h*y,w*a,h*b,pk,720,r,h*.0058);
 for(let i=0;i<24;i++){const x=w*(i<17?r()*.34:.86+r()*.14),y=h*(.89+r()*.11);foliage(g,x,y,w*.025,h*.03,["#9fc56f","#4f8355","#2f5a47"],60,r,h*.007);foliage(g,x,y-h*.012,w*.017,h*.021,[["#d8d6ff","#a8a6ef","#7d77cf"],["#ffd9ec","#f39fc6","#c86fa4"],["#d3ecff","#8fc4f2","#628ed0"]][i%3],75,r,h*.0048)}
 glow(g,w*.8,0,h*.8,"rgba(255,240,200,.25)")};
S.stars=(g,w,h)=>{const r=rng(55);grad(g,w,h,[[0,"#070a24"],[.5,"#161c52"],[.8,"#41356f"],[1,"#100f2c"]]);
 clouds(g,w,h,[[.62,.28,.28,.1],[.82,.16,.2,.11],[.45,.42,.2,.07]],{light:"#9a7bdc",mid:"#4b3f98",shade:"#1d1f58",sun:[.66,.28],alpha:.62,seed:41,rough:2.5});
 stars(g,w,h,1100,61);g.save();g.translate(w*.66,h*.27);g.rotate(-.34);
 glow(g,0,0,w*.12,"rgba(255,222,205,.7)");
 for(let i=0;i<5200;i++){const arm=i%3,t=Math.pow(r(),.8),a=arm*TAU/3+t*6.2+(r()-.5)*.8,R=t*w*.3,x=Math.cos(a)*R+(r()-.5)*w*.025,y=(Math.sin(a)*R+(r()-.5)*w*.025)*.36;g.fillStyle=t<.3?`rgba(255,226,214,${r()*.7})`:t<.65?`rgba(190,155,255,${r()*.65})`:`rgba(125,170,255,${r()*.55})`;const s=r()*1.9+.4;g.fillRect(x,y,s,s);if(i%90==0)glow(g,x,y,w*.025,"rgba(130,100,230,.2)")}
 g.restore();
 const mx=w*.1,my=h*.14,mr=h*.12;glow(g,mx,my,mr*2.4,"rgba(150,180,255,.3)");g.save();g.beginPath();g.arc(mx,my,mr,0,TAU);g.clip();g.fillStyle="#26305f";g.fillRect(mx-mr,my-mr,mr*2,mr*2);glow(g,mx+mr*.75,my+mr*.1,mr*1.6,"rgba(215,232,255,.95)","source-over");for(let i=0;i<70;i++){g.fillStyle=`rgba(40,55,105,${r()*.28})`;g.beginPath();g.arc(mx+(r()-.5)*mr*2,my+(r()-.5)*mr*2,r()*r()*mr*.24+1,0,TAU);g.fill()}g.restore();
 const m=g.createLinearGradient(0,h*.55,0,h);m.addColorStop(0,"#575286");m.addColorStop(1,"#141332");
 const pts=ridge(g,w,h,.93,.045,27,m,{peaks:[[.56,.31,.25],[.72,.15,.18],[.34,.1,.2]]});
 for(let i=1;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];if(p[1]>h*.82)continue;const d=h*(.82-p[1]/h)*.28;poly(g,[p,q,[q[0]+(r()-.5)*14,q[1]+d*(.3+r())],[p[0]+(r()-.5)*14,p[1]+d*(.3+r())]],`rgba(196,198,245,${.12+r()*.22})`)}
 clouds(g,w,h,[[.07,.76,.2,.2],[.18,.94,.24,.13],[.45,1,.25,.09],[.9,.9,.22,.14],[.72,1.02,.25,.1]],{light:"#c8a5d8",mid:"#625390",shade:"#232151",sun:[.6,.45],seed:47})};
S.memories=(g,w,h)=>{grad(g,w,h,[[0,"#0f62c4"],[.4,"#3f9fe8"],[.68,"#aad9f6"],[1,"#e6eefb"]]);
 clouds(g,w,h,[[.03,.18,.12,.17],[.1,.35,.14,.1],[.95,.3,.08,.05],[.74,.1,.09,.025]],{light:"#ffffff",mid:"#d4e8fb",shade:"#6ea6e2",sun:[.8,0],seed:51,rough:1.8});
 clouds(g,w,h,[[.12,.78,.2,.1],[.34,.83,.18,.07],[.6,.79,.15,.06],[.84,.75,.2,.11],[.97,.87,.2,.14],[.5,.94,.35,.1],[.15,.97,.3,.12],[.78,1,.3,.1]],{light:"#ffffff",mid:"#d9e4fa",shade:"#8ba9de",sun:[.7,.2],seed:58,rough:1.6});
 stars(g,w,h,90,8,.6);glow(g,w*.85,h*.05,h*.7,"rgba(255,255,255,.3)")};
function town(g,w,h,seed,y0){const r=rng(seed);for(let i=0;i<520;i++){const x=w*(.06+Math.pow(r(),1)*.88),y=h*(y0+Math.pow(r(),2)*.09);g.fillStyle=r()>.3?"rgba(255,205,130,.9)":"rgba(200,230,255,.85)";g.fillRect(x,y,r()*2.4+.6,1.5);if(i%26==0)glow(g,x,y,9,"rgba(255,190,110,.5)")}}
S.dusk=(g,w,h)=>{grad(g,w,h,[[0,"#4a4f96"],[.3,"#8b7cb8"],[.52,"#e6a2b4"],[.66,"#ffc999"],[1,"#3f3b6b"]]);
 const sx=w*.55,sy=h*.6;glow(g,sx,sy,h*.7,"rgba(255,180,140,.65)");
 clouds(g,w,h,[[.06,.42,.14,.19],[.16,.57,.17,.09],[.92,.45,.12,.12],[.8,.58,.18,.08],[.3,.22,.15,.035],[.74,.2,.2,.045],[.96,.1,.12,.07],[.45,.35,.09,.022]],{light:"#ffe4cf",mid:"#d898b6",shade:"#625b98",sun:[.55,.6],seed:63,rough:1.9});
 g.save();g.globalCompositeOperation="lighter";const r=rng(5);for(let i=0;i<16;i++){const a=-Math.PI*r(),L=h*(.25+r()*.35);poly(g,[[sx,sy],[sx+Math.cos(a-.025)*L,sy+Math.sin(a-.025)*L],[sx+Math.cos(a+.025)*L,sy+Math.sin(a+.025)*L]],"rgba(255,215,170,.045)")}g.restore();
 glow(g,sx,sy+h*.02,h*.15,"rgba(255,245,215,1)");
 ridge(g,w,h,.69,.025,33,"#6b5584",{peaks:[[.36,.1,.2],[.74,.11,.2]]});mist(g,w,h,.72,.035,"rgba(255,180,160,.5)");
 ridge(g,w,h,.77,.022,37,"#3f3763",{peaks:[[.1,.09,.25],[.92,.08,.24]]});
 const l=g.createLinearGradient(0,h*.8,0,h);l.addColorStop(0,"#d598a6");l.addColorStop(.3,"#6b65a0");l.addColorStop(1,"#272a55");g.fillStyle=l;g.fillRect(0,h*.8,w,h*.2);
 for(let i=0;i<110;i++){const y=h*(.805+r()*.18),spread=(y/h-.79)*w*.5;g.fillStyle=`rgba(255,226,190,${r()*.55})`;g.fillRect(sx+(r()-.5)*spread-12,y,8+r()*30,1.4)}
 town(g,w,h,91,.775);
 clouds(g,w,h,[[.02,.8,.17,.11],[.17,.86,.14,.05],[.93,.82,.15,.09]],{light:"#f6c9c8",mid:"#9a82ae",shade:"#3d3a6c",sun:[.55,.6],seed:69})};
S.night=(g,w,h)=>{grad(g,w,h,[[0,"#0a1a48"],[.32,"#1d4c92"],[.55,"#6fa6d4"],[.66,"#f0a9b4"],[.74,"#8b6595"],[1,"#12142f"]]);
 stars(g,w,h,620,13,.55);glow(g,w*.45,h*.67,h*.3,"rgba(255,170,160,.7)");
 clouds(g,w,h,[[.09,.29,.16,.028],[.18,.42,.13,.034],[.04,.52,.14,.07],[.31,.5,.1,.018],[.72,.36,.09,.02],[.84,.48,.15,.03],[.95,.28,.12,.035],[.62,.56,.14,.016]],{light:"#ffc3b4",mid:"#6e7fae",shade:"#1f3365",sun:[.45,.75],seed:73,rough:2.2});
 comet(g,w*.49,h*.34,w*.57,-h*.04,h*.012,"165,225,255");comet(g,w*.62,h*.24,w*.6,h*.05,h*.007,"245,170,225");
 for(const [x,y] of [[.75,.2],[.71,.32],[.82,.1],[.3,.12]])comet(g,w*x,h*y,w*(x+.07),h*(y-.11),h*.0022);
 ridge(g,w,h,.7,.03,39,"#283058",{peaks:[[.3,.09,.2],[.72,.12,.22]]});
 ridge(g,w,h,.78,.03,44,"#141a38",{peaks:[[.08,.08,.22],[.9,.07,.2]]});town(g,w,h,17,.82);
 ridge(g,w,h,.95,.03,48,"#080b1e",{peaks:[[.02,.15,.2]],pines:260,pineColor:"#080b1e"});
 clouds(g,w,h,[[.07,.84,.17,.06],[.25,.9,.13,.035]],{light:"#8fa6cf",mid:"#455681",shade:"#1c2449",sun:[.5,.5],alpha:.85,seed:79})};
window.Paint={scenes:S,rng,glow,comet,canvas,
 render(el,name,w,h){el.width=w;el.height=h;S[name](el.getContext("2d"),w,h)}};
})();
