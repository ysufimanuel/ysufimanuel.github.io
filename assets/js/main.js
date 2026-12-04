const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const opening=document.querySelector(".opening");
if(opening){window.addEventListener("load",()=>window.setTimeout(()=>opening.classList.add("is-gone"),1500),{once:true});window.setTimeout(()=>opening.classList.add("is-gone"),2600)}

const menuButton=document.querySelector(".menu-toggle");
const navigation=document.querySelector(".nav");
if(menuButton&&navigation){
  menuButton.addEventListener("click",()=>{
    const expanded=menuButton.getAttribute("aria-expanded")==="true";
    menuButton.setAttribute("aria-expanded",String(!expanded));
    menuButton.setAttribute("aria-label",expanded?"Open navigation":"Close navigation");
    navigation.classList.toggle("open",!expanded);
  });
  navigation.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
    menuButton.setAttribute("aria-expanded","false");
    menuButton.setAttribute("aria-label","Open navigation");
    navigation.classList.remove("open");
  }));
  document.addEventListener("keydown",event=>{if(event.key==="Escape"){menuButton.setAttribute("aria-expanded","false");navigation.classList.remove("open")}});
}

const year=document.querySelector("#year");
if(year)year.textContent=new Date().getFullYear();
const header=document.querySelector(".site-header");
const progress=document.querySelector(".scroll-progress span");
let scrollQueued=false;
function updateScroll(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  if(header)header.classList.toggle("scrolled",window.scrollY>40);
  if(progress)progress.style.width=(max>0?window.scrollY/max*100:0)+"%";
  scrollQueued=false;
}
window.addEventListener("scroll",()=>{if(!scrollQueued){requestAnimationFrame(updateScroll);scrollQueued=true}},{passive:true});
updateScroll();

const revealTargets=document.querySelectorAll(".story-copy,.story-image-wrap,.journey-heading,.station,.work-heading,.project-preview,.project-copy,.skills-heading,.skill-detail,.journal-heading,.journal-gallery figure,.final-copy,.contact-inner");
revealTargets.forEach(element=>element.classList.add("reveal"));
if("IntersectionObserver"in window&&!reducedMotion){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target)}
  }),{threshold:.12,rootMargin:"0px 0px -35px 0px"});
  revealTargets.forEach(element=>revealObserver.observe(element));
}else revealTargets.forEach(element=>element.classList.add("visible"));

const videos=document.querySelectorAll(".scene-bg");
const saveData=Boolean(navigator.connection&&navigator.connection.saveData);
if(videos.length&&"IntersectionObserver"in window&&!reducedMotion&&!saveData){
  const videoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const video=entry.target;
    if(entry.isIntersecting){
      if(!video.src&&video.dataset.src){video.src=video.dataset.src;video.load();video.addEventListener("canplay",()=>video.classList.add("is-ready"),{once:true})}
      const playback=video.play();if(playback&&typeof playback.catch==="function")playback.catch(()=>{});
    }else video.pause();
  }),{rootMargin:"180px 0px",threshold:.04});
  videos.forEach(video=>videoObserver.observe(video));
}

const skillData={
  frontend:{title:"Frontend development",text:"Responsive interfaces, component-driven layouts, accessibility, and interaction design.",tags:["HTML","CSS","JavaScript","Tailwind CSS"]},
  backend:{title:"Backend & data",text:"Application logic, authentication, database structures, and practical integrations.",tags:["Firebase","Supabase","Firestore","REST APIs"]},
  product:{title:"Product thinking",text:"Turning requirements into usable flows, clear information, and maintainable solutions.",tags:["UI/UX","Problem solving","System design"]},
  tools:{title:"Tools & workflow",text:"Tools that support design, implementation, collaboration, and delivery.",tags:["Git","GitHub","VS Code","Vercel"]},
  creative:{title:"Creative practice",text:"Visual storytelling and editing that strengthen an eye for composition, rhythm, and detail.",tags:["Photography","Video editing","Canva","Lightroom"]}
};
const skillNodes=document.querySelectorAll(".star-node");
const skillDetail=document.querySelector(".skill-detail");
skillNodes.forEach(node=>node.addEventListener("click",()=>{
  const data=skillData[node.dataset.skill];if(!data||!skillDetail)return;
  skillNodes.forEach(item=>item.classList.toggle("active",item===node));
  const label=document.createElement("span");label.className="detail-label";label.textContent="CONSTELLATION / "+node.dataset.skill.toUpperCase();
  const title=document.createElement("h3");title.textContent=data.title;
  const paragraph=document.createElement("p");paragraph.textContent=data.text;
  const tags=document.createElement("div");tags.className="detail-tags";
  data.tags.forEach(tag=>{const item=document.createElement("span");item.textContent=tag;tags.appendChild(item)});
  skillDetail.replaceChildren(label,title,paragraph,tags);
  skillDetail.classList.remove("visible");requestAnimationFrame(()=>skillDetail.classList.add("visible"));
}));

const projects=[
  {title:"Church Management System",type:"WEB APP · MANAGEMENT SYSTEM",description:"A centralized platform for church operations, member records, finances, and service schedules. Built to bring essential church workflows into one place.",tags:["JavaScript","Firebase","Tailwind CSS"],live:"https://getchurchly.vercel.app/login",source:"https://github.com/ysufimanuel/church-managements",label:"CHURCHLY / WEB PLATFORM",theme:"church"},
  {title:"Churchly Mobile",type:"ANDROID · NATIVE APP",description:"A native Android companion for church management workflows, bringing core tools into a mobile-first experience.",tags:["Kotlin","Jetpack Compose","Android"],live:"",source:"https://github.com/ysufimanuel/churchmanagement",label:"CHURCHLY / MOBILE",theme:"mobile"},
  {title:"Store.id",type:"WEB APP · BUSINESS PLATFORM",description:"A business workspace connecting sales, finance, and inventory operations, with role-aware workflows for everyday business activity.",tags:["Next.js","Supabase","JavaScript"],live:"",source:"https://github.com/ysufimanuel/store.id",label:"STORE.ID / BUSINESS",theme:"store"},
  {title:"Pillarians Group",type:"CORPORATE · WEB EXPERIENCE",description:"A corporate digital presence built around clarity, credibility, and a refined visual system for a construction company.",tags:["HTML","CSS","Firebase","Vercel"],live:"https://pillarians-group.vercel.app/",source:"https://github.com/ysufimanuel/Growth-Axys-",label:"PILLARIANS / CORPORATE",theme:"pillarians"}
];
const projectChoices=document.querySelectorAll(".project-choice");
const projectTitle=document.querySelector("#project-title");
const projectType=document.querySelector("#project-type");
const projectDescription=document.querySelector("#project-description");
const projectTags=document.querySelector("#project-tags");
const projectLive=document.querySelector("#project-live");
const projectSource=document.querySelector("#project-source");
const previewIllustration=document.querySelector("#preview-illustration");
const previewIndex=document.querySelector("#preview-index");
function selectProject(index){
  const project=projects[index];if(!project)return;
  projectChoices.forEach((button,i)=>button.classList.toggle("active",i===index));
  if(projectTitle)projectTitle.textContent=project.title;
  if(projectType)projectType.textContent=project.type;
  if(projectDescription)projectDescription.textContent=project.description;
  if(projectTags){projectTags.replaceChildren(...project.tags.map(tag=>{const span=document.createElement("span");span.textContent=tag;return span}))}
  if(projectLive){projectLive.href=project.live||project.source;projectLive.textContent=project.live?"VIEW LIVE PROJECT ↗":"VIEW REPOSITORY ↗"}
  if(projectSource)projectSource.href=project.source;
  if(previewIllustration)previewIllustration.dataset.theme=project.theme;
  if(previewIndex)previewIndex.textContent=String(index+1).padStart(2,"0")+" / 04";

}
projectChoices.forEach(button=>button.addEventListener("click",()=>selectProject(Number(button.dataset.project))));
selectProject(0);

document.querySelectorAll(".station-more[aria-expanded]").forEach(button=>button.addEventListener("click",()=>{
  const details=button.nextElementSibling;if(!details||!details.classList.contains("station-details"))return;
  const open=button.getAttribute("aria-expanded")==="true";
  button.setAttribute("aria-expanded",String(!open));
  details.hidden=open;
  const label=button.querySelector("span");if(label)label.textContent=open?"＋":"−";
  button.firstChild.textContent=open?"READ THE DETAILS ":"CLOSE DETAILS ";
}));

const navSections=document.querySelectorAll("main section[id]");
if(navSections.length&&"IntersectionObserver"in window){
  const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting)navigation?.querySelectorAll("a").forEach(link=>link.classList.toggle("active",link.hash==="#"+entry.target.id));
  }),{rootMargin:"-38% 0px -52% 0px"});
  navSections.forEach(section=>navObserver.observe(section));
}

const soundButton=document.querySelector(".sound-toggle");
let audioContext=null,masterGain=null,ambientFilter=null,soundStarted=false;
function createAmbientSound(){
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass)return false;
  audioContext=new AudioContextClass();
  masterGain=audioContext.createGain();masterGain.gain.value=0;
  ambientFilter=audioContext.createBiquadFilter();ambientFilter.type="lowpass";ambientFilter.frequency.value=760;ambientFilter.Q.value=.55;
  ambientFilter.connect(masterGain);masterGain.connect(audioContext.destination);
  [110,164.81,220,261.63].forEach((frequency,index)=>{
    const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
    oscillator.type=index===0?"triangle":"sine";oscillator.frequency.value=frequency;oscillator.detune.value=index%2?3:-4;
    gain.gain.value=index===0?.17:.055;oscillator.connect(gain);gain.connect(ambientFilter);oscillator.start();
  });
  const lfo=audioContext.createOscillator(),lfoGain=audioContext.createGain();lfo.frequency.value=.06;lfoGain.gain.value=100;lfo.connect(lfoGain);lfoGain.connect(ambientFilter.frequency);lfo.start();
  soundStarted=true;return true;
}
function toggleSound(){
  const enabled=soundButton?.getAttribute("aria-pressed")!=="true";
  if(enabled&&!soundStarted&&!createAmbientSound())return;
  if(enabled&&audioContext?.state==="suspended")audioContext.resume();
  if(masterGain&&audioContext)masterGain.gain.setTargetAtTime(enabled?.075:0,audioContext.currentTime,.9);
  if(!enabled&&audioContext)window.setTimeout(()=>{if(soundButton?.getAttribute("aria-pressed")==="false"&&audioContext.state==="running")audioContext.suspend()},1100);
  soundButton?.setAttribute("aria-pressed",String(enabled));
  if(soundButton){soundButton.querySelector("small").textContent=enabled?"SOUND ON":"SOUND OFF";soundButton.setAttribute("aria-label",enabled?"Turn ambient sound off":"Enable ambient sound")}
}
if(soundButton)soundButton.addEventListener("click",toggleSound);

const soundScenes=[[".hero",980],[".story",730],[".city-interlude",620],[".journey",520],[".work",680],[".skills",1420],[".final-scene",490]];
if("IntersectionObserver"in window){
  const moodObserver=new IntersectionObserver(entries=>{
    const active=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if(!active||!ambientFilter||!audioContext||soundButton?.getAttribute("aria-pressed")!=="true")return;
    const mood=soundScenes.find(item=>document.querySelector(item[0])===active.target);
    if(mood)ambientFilter.frequency.setTargetAtTime(mood[1],audioContext.currentTime,2.5);
  },{threshold:[.2,.45,.65]});
  soundScenes.forEach(item=>{const section=document.querySelector(item[0]);if(section)moodObserver.observe(section)});
}

if(!reducedMotion&&window.matchMedia("(hover:hover) and (pointer:fine)").matches){
  const hero=document.querySelector(".hero");
  if(hero)hero.addEventListener("pointermove",event=>{
    const rect=hero.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
    hero.style.setProperty("--pointer-x",(x*18).toFixed(2)+"px");
    hero.style.setProperty("--pointer-y",(y*12).toFixed(2)+"px");
  });
  if(hero)hero.addEventListener("pointerleave",()=>{hero.style.setProperty("--pointer-x","0px");hero.style.setProperty("--pointer-y","0px")});
}

document.addEventListener("visibilitychange",()=>{
  if(document.hidden){videos.forEach(video=>video.pause());if(audioContext&&soundButton?.getAttribute("aria-pressed")==="true")audioContext.suspend()}
  else{
    videos.forEach(video=>{const rect=video.getBoundingClientRect();if(video.src&&rect.bottom>0&&rect.top<window.innerHeight){const playback=video.play();if(playback&&typeof playback.catch==="function")playback.catch(()=>{})}});
    if(audioContext&&soundButton?.getAttribute("aria-pressed")==="true")audioContext.resume();
  }
});
