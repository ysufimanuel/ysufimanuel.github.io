/* Original generative score. Nothing is sampled or borrowed. Starts only after a user gesture. */
(function(){
"use strict";
const MOODS={ /* chords as MIDI notes */
 sky:{bpm:96,prog:[[50,57,62,66],[45,57,61,64],[47,54,59,62],[43,55,59,62]],arp:.9,pad:.9,perc:.5,bass:.6,wave:"triangle",amb:"birds",wind:.5},
 celestial:{bpm:72,prog:[[47,54,59,62],[43,55,59,66],[50,57,62,69],[45,57,61,68]],arp:.45,pad:1,perc:0,bass:.3,wave:"triangle",amb:"chime",wind:.7},
 city:{bpm:84,prog:[[48,55,59,64],[45,55,60,64],[41,57,60,64],[43,55,59,62]],arp:.55,pad:.6,perc:.35,bass:.7,wave:"sine",amb:"",wind:.2},
 railway:{bpm:100,prog:[[43,55,59,62],[50,57,62,66],[40,55,59,64],[48,55,60,64]],arp:.6,pad:.5,perc:.55,bass:.6,wave:"triangle",amb:"rail",wind:.3},
 stars:{bpm:66,prog:[[45,52,60,71],[41,53,57,64],[48,55,64,71],[43,55,62,69]],arp:.7,pad:1,perc:0,bass:.3,wave:"sine",amb:"chime",wind:.4},
 projects:{bpm:112,prog:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],arp:1,pad:.5,perc:1,bass:1,wave:"square",amb:"",wind:.1},
 contact:{bpm:68,prog:[[50,57,62,66],[47,54,59,66],[43,55,59,62],[45,57,61,64]],arp:.65,pad:1,perc:0,bass:.45,wave:"triangle",amb:"chime",wind:.5}};
let ac,master,bus,wet,windGain,noiseBuf,mood="sky",on=false,vol=.6,next=0,step=0,timer;
const hz=n=>440*Math.pow(2,(n-69)/12);
function tone(n,t,dur,gain,type,attack=.01,cut=4000){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type=type;o.frequency.value=hz(n);f.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(f).connect(g);g.connect(bus);g.connect(wet);o.start(t);o.stop(t+dur+.05)}
function hiss(t,dur,gain,freq,q=1,to){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type="bandpass";f.frequency.setValueAtTime(freq,t);if(to)f.frequency.exponentialRampToValueAtTime(to,t+dur);f.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+(to?dur*.5:.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+dur+.05)}
function schedule(){while(next<ac.currentTime+.35){const m=MOODS[mood],e=30/m.bpm,i=step%8,ch=m.prog[(step/8|0)%m.prog.length],t=next;
 if(i===0){ch.slice(1).forEach(n=>{tone(n,t,e*9.5,.022*m.pad,"sawtooth",e*2.5,900);tone(n+.08,t,e*9.5,.018*m.pad,"sawtooth",e*3,1100)});tone(ch[0]-12,t,e*7,.1*m.bass,"sine",.05)}
 if(Math.random()<m.arp){const n=ch[1+[0,1,2,1,2,0,1,2][i]%3]+(i>3?24:12);tone(n,t,e*3.6,.055,m.wave,.008,m.wave==="square"?1800:4200);if(m.wave!=="square")tone(n+12,t,e*1.8,.012,"sine")}
 if(m.perc){if(i%4===0){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.14);g.gain.setValueAtTime(.16*m.perc,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(bus);o.start(t);o.stop(t+.22)}if(i%2)hiss(t,.05,.045*m.perc,8000,.8)}
 if(m.amb==="rail"&&(i===0||i===1)){hiss(t,.07,.13,420,2);hiss(t+.11,.07,.09,380,2)}
 if(m.amb==="birds"&&Math.random()<.06){for(let k=0;k<3;k++){const o=ac.createOscillator(),g=ac.createGain(),s=t+k*.13;o.frequency.setValueAtTime(2800+Math.random()*900,s);o.frequency.exponentialRampToValueAtTime(4200,s+.07);g.gain.setValueAtTime(.014,s);g.gain.exponentialRampToValueAtTime(.0001,s+.1);o.connect(g).connect(wet);o.start(s);o.stop(s+.11)}}
 if(m.amb==="chime"&&Math.random()<.07)tone(ch[1+(Math.random()*3|0)]+36,t,2.2,.022,"sine");
 next+=e;step++}}
function init(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();master=ac.createGain();master.gain.value=0;const comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);bus=ac.createGain();bus.connect(master);
 wet=ac.createGain();wet.gain.value=.5;const d=ac.createDelay(1),fb=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=.37;fb.gain.value=.45;lp.frequency.value=2600;wet.connect(d).connect(lp).connect(fb).connect(d);lp.connect(master);
 noiseBuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const w=ac.createBufferSource(),f=ac.createBiquadFilter();w.buffer=noiseBuf;w.loop=true;f.type="lowpass";f.frequency.value=380;windGain=ac.createGain();windGain.gain.value=.03;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.11;lg.gain.value=170;lfo.connect(lg).connect(f.frequency);lfo.start();w.connect(f).connect(windGain).connect(master);w.start();next=ac.currentTime+.1;return true}
function level(){if(ac)master.gain.setTargetAtTime(on?vol:0,ac.currentTime,.4)}
window.Score={
 get on(){return on},
 set(v){if(v&&!ac&&!init())return false;on=v;if(!ac)return on;if(v){ac.resume();next=Math.max(next,ac.currentTime+.05);clearInterval(timer);timer=setInterval(schedule,90)}else setTimeout(()=>{if(!on){clearInterval(timer);ac.suspend()}},900);level();return on},
 volume(v){vol=v;level()},
 mood(m){if(m===mood||!MOODS[m])return;mood=m;if(on&&ac){windGain.gain.setTargetAtTime(.06*MOODS[m].wind,ac.currentTime,1);this.whoosh()}},
 whoosh(){if(on&&ac)hiss(ac.currentTime,1.3,.09,250,1.2,2600)},
 chime(){if(on&&ac)[74,78,81,86].forEach((n,i)=>tone(n,ac.currentTime+i*.09,1.8,.05,"sine"))},
 meteor(){if(!on||!ac)return;hiss(ac.currentTime,1.6,.14,5200,3,500);this.chime()}};
document.addEventListener("visibilitychange",()=>{if(ac&&on)document.hidden?ac.suspend():ac.resume()});
})();
