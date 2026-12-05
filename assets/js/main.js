(function(){
"use strict";
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const media=window.MEDIA||{};
const chapters=$$(".chapter").map(el=>({el,stage:$(".stage",el),scenes:$$(".scene",el),fx:$(".fx",el),p:0,o:0,visible:false,painted:false}));
const byId=id=>chapters.find(c=>c.el.id===id);
let W=innerWidth,H=innerHeight,current=null,mx=0,my=0,sx=0,sy=0,burst=[],dirty=true;

/* scrollable length of a chapter, excluding the tail that the next one fades over */
const span=c=>Math.max(1,c.el.offsetHeight-H*(c===chapters[chapters.length-1]?1:2));

/* scenery: painted once, only when a chapter is close */
function paint(c){if(c.painted)return;c.painted=true;const sw=Math.round(Math.min(1700,Math.max(1100,W*Math.min(devicePixelRatio||1,1.5))));
 c.scenes.forEach(cv=>{if(cv.tagName!=="CANVAS")return;const name=cv.dataset.scene,src=media[name];
  const ratio=clamp(H/W,.5,.66),w=sw,h=Math.round(sw*ratio);
  Paint.render(cv,name,w,h);cv.style.objectFit="cover";
  /* keep the interesting side of each painting in frame on tall screens */
  cv.style.objectPosition=({sky:W<H?"20% 50%":"50% 50%",city:"58% 50%",railway:"52% 50%",stars:"62% 50%",night:"52% 50%"})[name]||"50% 50%";
  if(src){const video=/\.(mp4|webm)$/i.test(src),m=document.createElement(video?"video":"img");m.className=cv.className;m.style.cssText="object-fit:cover";m.dataset.scene=name;
   if(video){m.muted=true;m.loop=true;m.playsInline=true;m.preload="metadata"}else m.alt="";
   m.addEventListener(video?"loadeddata":"load",()=>{cv.replaceWith(m);c.scenes[c.scenes.indexOf(cv)]=m;dirty=true},{once:true});m.src=src}})}
function sizeFx(){const d=Math.min(devicePixelRatio||1,1.5);chapters.forEach(c=>{c.fx.width=W*d;c.fx.height=H*d;c.fx.getContext("2d").setTransform(d,0,0,d,0,0)})}

/* word-by-word lines */
$$(".words").forEach(el=>{const t=el.textContent.trim();el.setAttribute("aria-label",t);el.innerHTML=t.split(/\s+/).map(w=>`<span aria-hidden="true">${w}</span>`).join(" ")});

/* rail */
const rail=$("#rail");
chapters.forEach(c=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label",c.el.dataset.name);b.onclick=()=>go(c,.35);rail.append(b);c.dot=b});
function go(c,at=0){const top=c.el.offsetTop+(c.el.id==="home"?0:Math.max(H*.65,at*span(c)));scrollTo({top,behavior:reduce?"auto":"smooth"});Score.whoosh()}
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const c=byId(a.getAttribute("href").slice(1));if(!c)return;e.preventDefault();go(c,({about:.18,projects:.4,contact:.3,experience:.2,skills:.4})[c.el.id]||0);history.replaceState(null,"","#"+c.el.id)});

/* city places */
const places=$$(".place"),tabs=$("#placeTabs");let placeLock=null,place=-1;
places.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.textContent=p.dataset.place;b.onclick=()=>{const c=byId("about"),t=.2+i*.16+.06;scrollTo({top:c.el.offsetTop+t*span(c),behavior:reduce?"auto":"smooth"});Score.chime()};tabs.append(b)});
function showPlace(i){if(i===place)return;place=i;places.forEach((p,k)=>p.classList.toggle("on",k===i));$$("button",tabs).forEach((b,k)=>{b.classList.toggle("on",k===i);b.setAttribute("aria-pressed",k===i)})}

/* railway stations */
const stations=$$(".station"),track=$("#track"),train=$(".track-train");let station=-1,lastZone=-1,paused=false;
stations.forEach((s,i)=>{const b=document.createElement("button");b.type="button";b.innerHTML=`<b>${s.dataset.sign}</b><small>${s.dataset.sub}</small>`;b.onclick=()=>{showStation(station===i&&paused?-1:i,true);Score.chime()};track.append(b)});
function showStation(i,manual){paused=manual&&i>=0;station=i;stations.forEach((s,k)=>s.classList.toggle("on",k===i));const bs=$$("button",track);bs.forEach((b,k)=>{b.classList.toggle("on",k===i);b.setAttribute("aria-expanded",k===i)});
 if(i>=0){const b=bs[i];train.style.left=(b.offsetLeft+b.offsetWidth/2)+"px"}byId("experience").zoom=i>=0&&manual?1:0}

/* constellation */
const skills=$$(".skill"),panel=$("#skillPanel");let star=-1;
skills.forEach((s,i)=>{const d=s.dataset;s.style.setProperty("--x",d.x);s.style.setProperty("--y",d.y);s.style.setProperty("--xm",d.xM);s.style.setProperty("--ym",d.yM);
 const b=document.createElement("button");b.type="button";b.innerHTML=`<i></i><span>${$("h3",s).innerHTML}</span>`;b.setAttribute("aria-expanded","false");b.onclick=()=>pick(star===i?-1:i);s.prepend(b)});
const linked=i=>{const set=new Set((skills[i].dataset.links||"").split(",").map(Number));skills.forEach((s,k)=>{if(s.dataset.links.split(",").map(Number).includes(i))set.add(k)});set.delete(i);return[...set]};
function pick(i){star=i;const near=i<0?[]:linked(i);skills.forEach((s,k)=>{s.classList.toggle("on",k===i);s.classList.toggle("lit",k===i||near.includes(k));$("button",s).setAttribute("aria-expanded",k===i)});
 if(i<0){panel.hidden=true;return}const s=skills[i];panel.innerHTML=`<button class="close" type="button" aria-label="Close">×</button><p class="kanji" lang="ja">${s.dataset.kanji}</p><h3>${$("h3",s).innerHTML}</h3><p>${$("p",s).innerHTML}</p><ul class="two">${$("ul",s).innerHTML}</ul>`;panel.hidden=false;$(".close",panel).onclick=()=>pick(-1);Score.chime()}

/* project gallery */
const projects=$$(".project"),show=$("#show");let open=0;
projects.forEach((p,i)=>{const d=p.dataset,h=$("h3",p),text=$("p",p);let art;
 if(d.image){art=new Image();art.src=d.image;art.alt="";art.className="shot";art.loading="lazy"}else{art=document.createElement("canvas");art.setAttribute("aria-hidden","true");p.art=art}
 const body=document.createElement("div");body.className="body";body.innerHTML=`<span class="kind">${d.kind}</span>`;body.append(h,text);
 const b=document.createElement("button");b.type="button";b.className="open";b.setAttribute("aria-label","Open "+h.textContent);b.onclick=()=>present(i);p.prepend(art);p.append(body,b)});
let thumbs=false;function paintThumbs(){if(thumbs)return;thumbs=true;const big=Paint.canvas(1000,760);projects.forEach(p=>{if(!p.art)return;Paint.render(big,p.dataset.art,1000,760);p.art.width=450;p.art.height=700;const crop={city:[460,0,420,653],stars:[440,0,420,653],railway:[180,0,489,760],dusk:[310,220,347,540]}[p.dataset.art]||[260,0,489,760];p.art.getContext("2d").drawImage(big,...crop,0,0,450,700)})}
const visibleProjects=()=>projects.filter(p=>!p.hidden);
function present(i){open=i;const p=projects[i],d=p.dataset,title=$("h3",p).textContent;
 $("#showKind").textContent=d.kind;$("#showTitle").textContent=title;$("#showSub").textContent=d.sub;$("#showDesc").textContent=$(".body p",p).textContent;
 $("#showFeatures").innerHTML=d.features.split("|").map(f=>`<li>${f}</li>`).join("");$("#showTech").innerHTML=d.tech.split(",").map(f=>`<li>${f}</li>`).join("");
 $("#showLinks").innerHTML=(d.live?`<a class="pill pill-light" href="${d.live}" target="_blank" rel="noreferrer">Visit project</a>`:"")+(d.code?`<a class="pill" href="${d.code}" target="_blank" rel="noreferrer">View on GitHub</a>`:"");
 const img=$("#showImg"),cv=$("#showArt");img.hidden=!d.image;cv.hidden=!!d.image;if(d.image){img.src=d.image;img.alt=title+" screenshot"}else{cv.setAttribute("role","img");cv.setAttribute("aria-label","Illustration for "+title);Paint.render(cv,d.art,900,760)}
 const v=visibleProjects(),k=v.indexOf(p),a=v[(k-1+v.length)%v.length],z=v[(k+1)%v.length];
 $("#prev").textContent="← "+$("h3",a).textContent;$("#next").textContent=$("h3",z).textContent+" →";$("#prev").onclick=()=>present(projects.indexOf(a));$("#next").onclick=()=>present(projects.indexOf(z));
 if(!show.open){show.showModal();document.body.style.overflow="hidden";Score.whoosh()}}
$(".show-close").onclick=()=>show.close();show.addEventListener("close",()=>document.body.style.overflow="");
show.addEventListener("keydown",e=>{if(e.key==="ArrowRight")$("#next").click();if(e.key==="ArrowLeft")$("#prev").click()});
const filters=$("#filters");["All",...new Set(projects.map(p=>p.dataset.cat))].forEach((cat,i)=>{const b=document.createElement("button");b.type="button";b.textContent=cat;if(!i)b.className="on";b.onclick=()=>{$$("button",filters).forEach(x=>x.classList.toggle("on",x===b));projects.forEach(p=>p.hidden=cat!=="All"&&p.dataset.cat!==cat)};filters.append(b)});

/* sound */
const soundBtn=$("#soundBtn");
function sound(v){const on=Score.set(v);soundBtn.setAttribute("aria-pressed",!!on);$("#soundLabel").textContent=on?"Sound on":"Turn sound on";if(on&&current)Score.mood(current.el.dataset.mood)}
soundBtn.onclick=()=>sound(!Score.on);$("#volume").oninput=e=>Score.volume(e.target.value/100);
let soundTouched=false;soundBtn.addEventListener("click",()=>soundTouched=true);

/* begin: the camera moves forward into the next scene */
$("#begin").onclick=()=>{if(!soundTouched&&!Score.on)sound(true);meteor(byId("home"));const c=byId("journey"),from=scrollY,to=c.el.offsetTop+span(c)*.8;
 if(reduce){scrollTo({top:to,behavior:"instant"});return}let t0;let stop=false;const cancel=()=>stop=true;["wheel","touchstart","keydown"].forEach(n=>addEventListener(n,cancel,{once:true,passive:true}));
 document.documentElement.style.scrollBehavior="auto";requestAnimationFrame(function f(t){t0??=t;const k=clamp((t-t0)/3200),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,from+(to-from)*e);if(k<1&&!stop)requestAnimationFrame(f);else document.documentElement.style.scrollBehavior=""})};

/* easter eggs */
function meteor(c){if(reduce)return;for(let i=0;i<22;i++)burst.push({c,x:W*(.35+Math.random()*.85),y:-Math.random()*H*.4,v:9+Math.random()*13,l:70+Math.random()*180,t:-Math.random()*40});Score.meteor()}
$$(".hit-comet").forEach(b=>b.onclick=()=>{meteor(current);whisper("Make a wish. The comet is listening.")});
let wt;function whisper(t){const w=$("#whisper");w.textContent=t;w.classList.add("on");clearTimeout(wt);wt=setTimeout(()=>w.classList.remove("on"),3200)}
addEventListener("click",e=>{if(current&&current.thread&&!e.target.closest("a,button,input,textarea,dialog,.glass")){if(current.thread.some(p=>Math.hypot(p[0]-e.clientX,p[1]-e.clientY)<22))whisper("Some threads find each other again.")}});

/* contact */
function sparks(x,y){if(reduce)return;const c=byId("contact");for(let i=0;i<90;i++){const a=Math.random()*TAU,v=1+Math.random()*6;burst.push({c,spark:1,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,t:0})}}
$("#form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),text=`Hi Yusuf, I'm ${f.get("name")}.\n\n${f.get("message")}`,url="https://wa.me/6285880089081?text="+encodeURIComponent(text);
 const r=$("button[type=submit]",e.target).getBoundingClientRect();sparks(r.left+r.width/2,r.top+r.height/2);Score.chime();window.open(url,"_blank","noopener");
 $("#formNote").innerHTML=`Your message is ready. <a href="${url}" target="_blank" rel="noreferrer">Open WhatsApp</a> if it didn't appear.`});
$("#year").textContent=new Date().getFullYear();

/* cursor and parallax */
const cursor=$(".cursor"),fine=matchMedia("(pointer:fine)").matches;
addEventListener("pointermove",e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5;if(fine){cursor.classList.add("on");cursor.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;cursor.classList.toggle("hot",!!e.target.closest("a,button,input,textarea"));const h=show.open?show:document.body;if(cursor.parentNode!==h)h.append(cursor)}},{passive:true});
addEventListener("keydown",e=>{if(show.open||e.target.closest("input,textarea")||e.altKey||e.ctrlKey||e.metaKey)return;const i=chapters.indexOf(current);
 if(e.key==="j"||e.key==="ArrowRight"){const n=chapters[i+1];n&&go(n,.35)}if(e.key==="k"||e.key==="ArrowLeft"){const n=chapters[i-1];n&&go(n,.35)}if(e.key==="Escape")pick(-1)});

/* scroll */
function update(){const doc=document.documentElement.scrollHeight-H;$("#progressBar").style.transform=`scaleX(${doc>0?scrollY/doc:0})`;let cur=chapters[0];
 chapters.forEach((c,i)=>{const r=c.el.getBoundingClientRect();c.p=clamp(-r.top/span(c));c.o=i?clamp(-r.top/(H*.6)):1;
  const nx=chapters[i+1],covered=nx&&nx.el.getBoundingClientRect().top<=-H*.6;c.visible=c.o>0&&!covered&&r.bottom>0;
  if(r.top<H*2.2&&r.bottom>-H){paint(c);if(c.el.id==="projects")paintThumbs()}
  c.stage.style.opacity=c.o;c.stage.style.visibility=c.visible?"visible":"hidden";c.stage.style.pointerEvents=c.o>.6?"":"none";if(c.o>.5)cur=c;
  c.scenes.forEach(s=>{if(s.tagName==="VIDEO")c.visible?s.play().catch(()=>{}):s.pause()})});
 if(cur!==current){current=cur;const d=cur.el.dataset;$("#chapterNo").textContent=d.no;$("#chapterName").textContent=d.name;$$(".nav a[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===d.nav));chapters.forEach(c=>c.dot.classList.toggle("on",c===cur));Score.mood(d.mood)}
 chapters.forEach(c=>{if(!c.visible)return;const p=c.p;
  $$(".words",c.el).forEach(el=>{const a=+el.dataset.from,b=+el.dataset.to,out=+(el.dataset.out||9),s=el.children;for(let i=0;i<s.length;i++)s[i].classList.toggle("on",p>=a+(b-a)*i/s.length&&p<out)});
  $$(".beat",c.el).forEach(el=>el.classList.toggle("on",p>=+el.dataset.in&&p<+el.dataset.out));
  if(c.el.id==="home"){const copy=$(".hero-copy",c.el);copy.style.opacity=1-clamp((p-.25)/.35);copy.style.visibility=p>.62?"hidden":"visible";copy.style.transform=`translateY(${-p*80}px)`;$(".scroll-cue",c.el).style.opacity=p<.08?1:0}
  if(c.el.id==="about")showPlace(p<.2?-1:Math.min(places.length-1,(p-.2)/.16|0));
  if(c.el.id==="experience"){const z=p<.22?-1:Math.min(stations.length-1,(p-.22)/.19|0);if(z!==lastZone){lastZone=z;showStation(z,false)}}
  if(c.el.id==="contact"){const night=clamp((p-.55)/.25);c.el.querySelector(".night").style.opacity=night;$("#contactBlock").classList.toggle("gone",p>.64&&!$("#contactBlock").contains(document.activeElement));$("#farewell").classList.toggle("on",p>.76)}})}

/* effects layer: red thread, comet dust, petals, trains */
const seeds=Array.from({length:90},(_,i)=>{const r=Paint.rng(i+100);return[r(),r(),r(),r()]});
function thread(g,c,pts,draw,color,wd,t,dotted){if(draw<=0)return;const out=[];const P=pts.map((p,i)=>[p[0]*W,p[1]*H+Math.sin(t*.9+i*1.3)*H*.012]);
 for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],d=P[i+1],e=P[i+2]||d;for(let s=0;s<1;s+=1/40){const s2=s*s,s3=s2*s;out.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*s+(2*a[k]-5*b[k]+4*d[k]-e[k])*s2+(3*b[k]-a[k]-3*d[k]+e[k])*s3)))}}
 const n=Math.max(2,out.length*clamp(draw)|0);c.thread=out.slice(0,n);g.save();g.strokeStyle=color;g.lineWidth=wd;g.lineCap=g.lineJoin="round";g.shadowColor=color;g.shadowBlur=9;if(dotted)g.setLineDash([2,6]);g.beginPath();c.thread.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
 if(n<out.length)Paint.glow(g,out[n-1][0],out[n-1][1],18,"rgba(255,255,255,.9)");g.restore()}
function ribbon(g,t,y,amp,color,th){g.fillStyle=color;g.beginPath();const pts=[];for(let i=0;i<=60;i++){const u=i/60,x=u*W*1.2-W*.1;pts.push([x,H*y+Math.sin(u*7+t*.8)*H*amp+Math.sin(u*17-t*1.4)*H*amp*.25,Math.abs(Math.sin(u*9+t))*th+1])}pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]-p[2]):g.moveTo(p[0],p[1]));pts.reverse().forEach(p=>g.lineTo(p[0],p[1]+p[2]));g.fill()}
function motes(g,t,count,color,speed,size,petal){for(let i=0;i<count;i++){const s=seeds[i%seeds.length],x=((s[0]+t*speed*(.4+s[2])+i*.013)%1.1-.05)*W,y=((s[1]+(petal?t*speed*.7*(.5+s[3]):Math.sin(t*.4+i)*.015))%1)*H;g.fillStyle=color;g.globalAlpha=petal?.85:.25+.65*Math.abs(Math.sin(t*(.6+s[3])+i));g.beginPath();if(petal)g.ellipse(x+Math.sin(t+i)*14,y,size*(1+s[3]),size*.55,t*(s[2]*2)+i,0,TAU);else g.arc(x,y,size*(.4+s[3]),0,TAU);g.fill()}g.globalAlpha=1}
function trainOn(g,c,t){const cv=c.el.querySelector(".stage").getBoundingClientRect(),el=c.scenes[0],iw=el.width||1600,ih=el.height||900,s=Math.max(cv.width/iw,cv.height/ih),ox=(cv.width-iw*s)*.58,oy=(cv.height-ih*s)*.5,m=([x,y])=>[ox+x*iw*s,oy+y*ih*s];
 const A=[.27,.575],B=[1.05,.835],u0=(t*.045)%1.6;for(let i=7;i>=0;i--){const a=u0-i*.052,b=a+.047;if(b<0||a>1)continue;const k=v=>{v=clamp(v);const e=Math.pow(v,1.7);return[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e,e]};const p=k(a),q=k(b),hp=.004+p[2]*.07,hq=.004+q[2]*.07;
  const quad=(f,from,to)=>{g.fillStyle=f;g.beginPath();[[p[0],p[1]-hp*from],[q[0],q[1]-hq*from],[q[0],q[1]-hq*to],[p[0],p[1]-hp*to]].map(m).forEach((v,j)=>j?g.lineTo(...v):g.moveTo(...v));g.fill()};quad("#e9cbbd",0,1);quad("#6f4a6b",.48,.78);quad("#ffd99a",.55,.7);quad("#e0705a",.18,.3);quad("#fff0d8",.93,1.03)}}
function effects(t){const c=chapters;c.forEach(ch=>{if(!ch.visible)return;const g=ch.fx.getContext("2d"),p=ch.p,k=ch.fx.dataset.fx,m=W<700;g.clearRect(0,0,W,H);ch.thread=null;
 const cam={hero:1+p*p*.55,celestial:1.02+p*.16,dream:1.04+p*.12,paper:1,city:1.03+p*.11,railway:1.02+p*.07+(ch.zoom?.07:0),stars:1.03+p*.05,memories:1.04+p*.08,contact:1.03+p*.05}[k];
 ch.zs=ch.zs?ch.zs+(cam-ch.zs)*(reduce?1:.07):cam;const px=reduce?0:sx*-16,py=reduce?0:sy*-10;ch.scenes.forEach(s=>s.style.transform=reduce?"none":`translate3d(${px}px,${py}px,0) scale(${ch.zs})`);
 if(k==="hero"){thread(g,ch,m?[[-.1,.3],[.2,.25],[.42,.22],[.2,.19],[.14,.27],[.6,.46],[.88,.4],[.76,.36],[.72,.45],[1.1,.44]]:[[-.05,.31],[.14,.28],[.27,.29],[.19,.33],[.2,.43],[.36,.48],[.5,.4],[.56,.33],[.49,.35],[.55,.47],[.68,.47],[.77,.34],[.72,.36],[.8,.51],[.93,.48],[1.06,.42]],intro,"#d9233f",2.4,t);
  motes(g,t,40,"#fff",.006,1.7);if(m)Paint.comet(g,W*.6,H*.2,W*1.08,H*.07,5);
  if(p>.2){const o=clamp((p-.2)/.6),cl=g.createRadialGradient(0,0,0,0,0,1);cl.addColorStop(0,`rgba(238,244,255,${o*.8})`);cl.addColorStop(1,"rgba(238,244,255,0)");for(const dir of [-1,1])for(let i=0;i<4;i++){g.save();g.translate(W/2+dir*(W*.18+o*W*.5+i*40),H*(.55+i*.15));g.scale(W*.34,H*.2);g.fillStyle=cl;g.fillRect(-1,-1,2,2);g.restore()}}}
 if(k==="celestial"){motes(g,t,70,"#cfe6ff",.008,1.6);thread(g,ch,[[1.08,.66],[.85,.68],[.68,.65],[.57,.56],[.63,.4],[.69,.45],[.62,.62],[.5,.72],[.38,.74]],clamp((p-.15)/.55),"#e8f4ff",2,t,true);
  if(!reduce){const q=(t*.35)%1;for(let i=0;i<(p>.45?5:1);i++){const s=seeds[i+3],u=(q+s[0])%1;Paint.comet(g,W*(s[1]+.5-u*.6),H*(s[2]*.4+u*.45),W*(s[1]+.58-u*.6),H*(s[2]*.4+u*.45-.07),1.4)}}}
 if(k==="dream"){ribbon(g,t*1.1+p*6,.72-p*.18,.09,"rgba(214,35,70,.9)",m?6:11);ribbon(g,t*.7+3+p*4,.33+p*.15,.07,"rgba(244,112,150,.55)",m?3:6);motes(g,t,60,"#ee6f93",.025,4.5,true);motes(g,t,30,"#fff6e8",.005,1.8)}
 if(k==="paper"){thread(g,ch,p<.36?[[1.08,.2],[.8,.34],[.68,.44],[.75,.52],[.7,.62],[.6,.66]]:p<.64?[[-.08,.26],[.14,.32],[.31,.44],[.42,.6],[.34,.7]]:[[-.05,.7],[.18,.62],[.3,.36],[.52,.5],[.68,.27],[.84,.55],[1.05,.4]],clamp(p<.36?(p-.08)/.2:p<.64?(p-.36)/.2:(p-.66)/.24),"#e0364f",2.6,t)}
 if(k==="city"){if(ch.scenes[0].tagName==="CANVAS")trainOn(g,ch,reduce?9:t);motes(g,t,36,"#ffe0b0",.004,1.8);ribbon(g,t*.5,.22,.025,"rgba(255,150,165,.26)",3)}
 if(k==="railway"){motes(g,t,70,"#ffd3e4",.022,4,true);const blink=(t*1.4|0)%2;g.save();for(const [x,y,s] of ch.scenes[0].tagName==="CANVAS"?[[.29,.86,1],[.81,.83,.86]]:[]){const el=ch.scenes[0],iw=el.width||1600,ih=el.height||900,sc=Math.max(W/iw,H/ih)*ch.zs,cx=W/2+px,cy=H*.55,X=cx+(x*iw-iw*.5-(iw*.02)*(1-W/(iw*sc)))*sc,Y=cy+((y-.25*s)*ih-ih*.55)*sc+py;Paint.glow(g,X+(blink?17:-17)*s*sc,Y,22*sc,"rgba(255,60,60,.95)")}g.restore()}
 if(k==="stars"){motes(g,t,70,"#dbe8ff",.0025,1.4);const at=i=>{const r=$("i",skills[i]).getBoundingClientRect(),o=ch.fx.getBoundingClientRect();return[r.left+r.width/2-o.left,r.top+r.height/2-o.top]};const seen=new Set();
  skills.forEach((s,i)=>linked(i).forEach(j=>{const key=Math.min(i,j)+"-"+Math.max(i,j);if(seen.has(key))return;seen.add(key);const a=at(i),b=at(j),lit=star===i||star===j,grow=clamp(p*3-.1);g.strokeStyle=lit?"rgba(255,212,150,.95)":"rgba(190,215,255,.3)";g.lineWidth=lit?1.6:.8;g.beginPath();g.moveTo(...a);g.lineTo(a[0]+(b[0]-a[0])*grow,a[1]+(b[1]-a[1])*grow);g.stroke();if(lit&&!reduce){const from=star===i?a:b,to=star===i?b:a,u=(t*.7)%1;Paint.glow(g,from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u,11,"rgba(255,235,200,.9)")}}))}
 if(k==="memories"){ribbon(g,t*.65,.8,.045,"rgba(232,80,126,.6)",m?3:6);ribbon(g,t*.5+4,.24,.06,"rgba(240,100,140,.42)",4);motes(g,t,75,"#fff",.01,2.1);const hov=$(".project:hover");if(hov){const r=hov.getBoundingClientRect();for(let i=0;i<26;i++){const a=i/26*TAU+t*.6;Paint.glow(g,r.left+r.width/2+Math.cos(a)*r.width*.65,r.top+r.height/2+Math.sin(a)*r.height*.56,5+seeds[i][0]*7,"rgba(255,255,255,.8)")}}}
 if(k==="contact"){motes(g,t,50,"#ffe6c4",.004,1.6);thread(g,ch,[[-.05,.93],[.14,.86],[.3,.8],[.42,.73],[.5,.69]],clamp((p-.5)/.35),"#e0364f",2.4,t);if(!reduce&&p>.6){const u=(t*.22)%1;Paint.comet(g,W*(.9-u*.45),H*(.04+u*.3),W*(.99-u*.45),H*(u*.3-.05),1.7)}}
 burst=burst.filter(b=>{if(b.c!==ch)return b.c.visible;b.t++;if(b.spark){b.x+=b.vx;b.y+=b.vy;b.vy+=.09;Paint.glow(g,b.x,b.y,7*(1-b.t/80),"rgba(200,232,255,.95)");return b.t<80}if(b.t<0)return true;b.x-=b.v;b.y+=b.v*.62;Paint.comet(g,b.x,b.y,b.x+b.l*.85,b.y-b.l*.53,2);return b.y<H*1.1})})}

let intro=reduce?1:0,started=false,last=0,clock=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!reduce){clock+=dt;if(started)intro=Math.min(1,intro+dt/2.6);sx+=(mx-sx)*.05;sy+=(my-sy)*.05}
 if(dirty||!reduce){effects(reduce?4:clock);dirty=false}requestAnimationFrame(frame)}
function resize(){const nw=innerWidth,nh=innerHeight,big=Math.abs(nw-W)>60||Math.abs(nw/nh-W/H)>.35;W=nw;H=nh;sizeFx();if(big)chapters.forEach(c=>c.painted=false);update();dirty=true}
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(resize,180)});
addEventListener("scroll",()=>{update();dirty=true},{passive:true});
addEventListener("click",()=>dirty=true);
function boot(){sizeFx();paint(chapters[0]);update();const target=byId(location.hash.slice(1));
 setTimeout(()=>{$("#loader").classList.add("done");started=true;if(target&&target!==chapters[0])go(target,.3);paint(chapters[1]);},reduce?0:1500);requestAnimationFrame(frame)}
Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1800))]).then(()=>requestAnimationFrame(()=>setTimeout(boot,30)));
window.__journey={chapters};
})();
