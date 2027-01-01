'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement, avatar=$('#portrait'), head=$('.face'), eyes=$('#pupils'), lid=$('#lids'), badge=$('.look');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), pause=$('#motion');
const trail=$('#trail'), bead=$('#trail span'), ink=$('#tail');
const point={x:0,y:0,live:false,until:0,touch:false};
const rad=Math.PI/180,clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
let still=false,avatarVisible=true,historyInk=[],recent=0;
let pose={x:0,y:0,a:0,v:0}, lastFrame=0,blinkStart=2600, clock=0, eyeX=0,eyeY=0;
const sections=all('main>section,footer');
const navigation=all('nav a');
const actions=all('.magnetic');
let scrollDirty=true, measurements=null;
const logo=$('.peepers');
function measure(){
 let r=avatar.getBoundingClientRect(),l=logo.getBoundingClientRect();
 measurements={x:r.left+r.width*.5,y:r.top+r.height*.337,z:r.width, lx:l.left+l.width*.5,ly:l.top+l.height*.5};
 document.body.classList.toggle('scrolled',window.scrollY>8);
 const limit=parseFloat(getComputedStyle($('header')).height)+innerHeight*.21;
 const current=sections.filter(s=>s.getBoundingClientRect().top<=limit).at(-1)||sections[0];
 if(window.showReadingPosition)window.showReadingPosition(current.id);
 scrollDirty=false;
}
new ResizeObserver(()=>{scrollDirty=true}).observe($('main'));
window.addEventListener('scroll',()=>{scrollDirty=true},{passive:true});
window.addEventListener('resize',()=>{scrollDirty=true});
new IntersectionObserver(entries=>{avatarVisible=entries[0].isIntersecting;scrollDirty=true}).observe(avatar);
const revealWatcher=new IntersectionObserver(entries=>{
 entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('waiting');revealWatcher.unobserve(e.target)}});
},{threshold:.06,rootMargin:'0px 0px 6% 0px'});
for(const block of all('[data-reveal]')){
 if(!reduce.matches&&block.getBoundingClientRect().top>innerHeight)block.classList.add('waiting');
 revealWatcher.observe(block)
}
function resetBrush(){historyInk=[];trail.classList.remove('on');ink.setAttribute('d','')}
function setMotion(stop){
 still=stop;root.classList.toggle('quiet-mode',stop);
 const label=stop?'Resume motion':'Pause motion';
 pause.setAttribute('aria-label',label);pause.title=label;
 pause.querySelector('use').setAttribute('href',stop?'#play':'#pause');
 if(stop){
  resetBrush();
  for(const ani of document.getAnimations())if(ani.id==='doodle')ani.cancel();
  head.style.removeProperty('transform');eyes.removeAttribute('transform');badge.removeAttribute('transform');
  lid.setAttribute('d','M365 600H850V615H365Z');
  actions.forEach(x=>x.removeAttribute('style'));all('.scene').forEach(x=>x.removeAttribute('style'));
 }
 scrollDirty=true;
}
setMotion(reduce.matches);
pause.addEventListener('click',()=>setMotion(!still));
reduce.addEventListener('change',e=>setMotion(e.matches));
function animate(el,frames,time=570){
 if(still||!el.animate)return;
 el.getAnimations().filter(a=>a.id==='doodle').forEach(a=>a.cancel());
 el.animate(frames,{id:'doodle',duration:time,easing:'cubic-bezier(.23,.7,.2,1)'});
}
function redraw(el){animate(el,[{strokeDashoffset:1},{strokeDashoffset:0}],710)}
const letters=$('#letters');
const chars=Array.from(letters.textContent);
letters.textContent='';
chars.forEach((char,n)=>{
 const s=document.createElement('span');s.className='char';s.textContent=char;letters.append(s);
 const pop=()=>animate(s,[{transform:'none'},{transform:'translateY(-.126em) rotate('+(n%2?'-6':'7')+'deg)',offset:.29},{transform:'translateY(.02em)',offset:.69},{transform:'none'}],590);
 s.addEventListener('pointerenter',pop)
});
$('.name').addEventListener('pointerenter',()=>redraw($('.swash path')));
$('.marked').addEventListener('pointerenter',()=>redraw($('.marked use')));
let start=null,swiped=false;
avatar.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};swiped=false});
avatar.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)swiped=true});
avatar.addEventListener('pointerup',()=>{start=null});
avatar.addEventListener('pointercancel',()=>{start=null;swiped=false});
avatar.addEventListener('click',e=>{
 if(swiped&&e.detail){swiped=false;return}
 const show=avatar.getAttribute('aria-pressed')!=='true';
 avatar.setAttribute('aria-pressed',show);
 avatar.title=show?'See my illustration':'See my photo';
 avatar.setAttribute('aria-label',show?'Switch back to my illustrated portrait':'Switch from my illustrated portrait to my photo');
});
avatar.addEventListener('pointerenter',()=>{redraw($('.loopy path'));redraw($('.callout path'))});
const projectPanels=all('.project-toggle');
for(const button of projectPanels){
 const scene=button.querySelector('.scene');
 button.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||still)return;
  const r=scene.getBoundingClientRect();
  scene.style.setProperty('--dx',(clamp((e.clientX-r.left)/r.width,0,1)-.5)*24+'px');
  scene.style.setProperty('--dy',(clamp((e.clientY-r.top)/r.height,0,1)-.5)*21+'px');
 });
 button.addEventListener('pointerenter',()=>{let path=scene.querySelector('.flourish path');if(path)redraw(path)});
 button.addEventListener('pointerleave',()=>scene.removeAttribute('style'));
 button.addEventListener('click',()=>{
  const panel=document.getElementById(button.getAttribute('aria-controls')),willOpen=panel.hidden;
  button.setAttribute('aria-expanded',String(willOpen));panel.hidden=!willOpen;
  if(willOpen)animate(panel,[{opacity:.1,transform:'translateY(-9px)'},{opacity:1,transform:'none'}],320);
  scrollDirty=true;
 });
}
for(const anchor of actions){
 anchor.addEventListener('pointermove',e=>{
  if(still||e.pointerType==='touch')return;
  const r=anchor.getBoundingClientRect();
  anchor.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5)*13+'px');
  anchor.style.setProperty('--ty',((e.clientY-r.top)/r.height-.5)*10+'px');
 });
 anchor.addEventListener('pointerleave',()=>anchor.removeAttribute('style'));
}
function follow(e){
 if(still)return;
 const now=performance.now();point.x=e.clientX;point.y=e.clientY;point.live=true;point.touch=e.pointerType==='touch';point.until=Infinity;
 if(point.touch||e.target.closest('#pad,input,textarea')||e.target.closest('footer,#message,#contact')){resetBrush();return}
 const onControl=Boolean(e.target.closest('a,button'));
 const prev=historyInk.at(-1);
 if(prev&&Math.hypot(prev.x-e.clientX,prev.y-e.clientY)>220)historyInk.length=0;
 if(!prev||Math.hypot(prev.x-e.clientX,prev.y-e.clientY)>1.5)historyInk.push({x:e.clientX+5,y:e.clientY+8,t:now});
 if(historyInk.length>26)historyInk.shift();
 trail.classList.toggle('over',onControl);trail.classList.add('on');
 bead.style.transform='translate('+(e.clientX+1)+'px,'+(e.clientY+4)+'px)';
 recent=now;
}
document.addEventListener('pointermove',follow,{passive:true});
document.addEventListener('pointerdown',follow,{passive:true});
for(let ev of ['pointerup','pointercancel'])document.addEventListener(ev,e=>{
 if(e.pointerType==='touch')point.until=performance.now()+1100;
},{passive:true});
function leave(){
 point.live=false;start=null;swiped=false;resetBrush();
}
document.documentElement.addEventListener('pointerleave',leave);
window.addEventListener('blur',leave);
function drawTail(ms){
 while(historyInk.length&&ms-historyInk[0].t>156)historyInk.shift();
 if(ms-recent>580){if(trail.classList.contains('on'))resetBrush();return}
 if(historyInk.length<2){ink.setAttribute('d','');return}
 const a=historyInk;
 let d='M'+a[0].x+' '+a[0].y;
 for(let i=1;i<a.length;i++){
  let b=a[i],p=a[i-1];
  d+=' Q'+p.x+' '+p.y+' '+(b.x+p.x)*.5+' '+(p.y+b.y)*.5;
 }
 const end=a.at(-1);ink.setAttribute('d',d+' L'+end.x+' '+end.y);
}
function trackGaze(ms,dt){
 const {x,y,z,lx,ly}=measurements;
 const cur=point.live&&ms<point.until;
 const dx=cur?point.x-x:-70,dy=cur?point.y-y:10;
 const m=cur?Math.hypot(point.x-lx,point.y-ly):1;
 const pupilDx=cur?5.8*(point.x-lx)/(m+34):1,pupilDy=cur?6.2*(point.y-ly)/(m+34):1.4;
 if(cur||Math.abs(pose.x)>0.01)badge.setAttribute('transform','translate('+pupilDx.toFixed(2)+' '+pupilDy.toFixed(2)+')');
 if(!avatarVisible||avatar.getAttribute('aria-pressed')==='true')return;
 const targetH=cur?Math.tanh(dx/(z*.5)):-.13,targetV=cur?Math.tanh(dy/(z*.55)):.005;
 const speed=1-Math.exp(-dt*9.3);
 pose.x+=(targetH-pose.x)*speed;pose.y+=(targetV-pose.y)*speed;
 const desired=10*pose.x+Math.sin(clock*1.6)*.78;
 pose.v+=((desired-pose.a)*145-19*pose.v)*dt;pose.a+=pose.v*dt;
 const translateX=pose.x*z*.007,translateY=(pose.y*2+1.2*Math.sin(clock*2.4))*z/640;
 head.style.transform='perspective(950px) translate3d('+translateX.toFixed(2)+'px,'+translateY.toFixed(2)+'px,0) rotate('+pose.a.toFixed(3)+'deg) rotateY('+(pose.x*15).toFixed(2)+'deg) rotateX('+(-pose.y*12).toFixed(2)+'deg)';
 // Transform the gaze target to the head's coordinate frame before limiting it to the sockets.
 const angle=pose.a*rad,c=Math.cos(angle),s=Math.sin(angle),h=z*.195;
 const aimX=dx-translateX-s*h,aimY=dy-translateY-(1-c)*h;
 const radius=Math.hypot(aimX,aimY)+Math.max(25,z*.084);
 const lag=1-Math.exp(-dt*27);
 eyeX+=((cur?(aimX*c+aimY*s)/radius*44:-12)-eyeX)*lag;
 eyeY+=((cur?(-aimX*s+aimY*c)/radius*27:2)-eyeY)*lag;
 eyes.setAttribute('transform','translate('+eyeX.toFixed(2)+' '+eyeY.toFixed(2)+')');
 const period=clock*1000-blinkStart;
 if(period>=0&&period<190){
  const p=Math.sin(period/190*Math.PI),b=609+153*p;
  lid.setAttribute('d','M352 582H865V'+b+' Q743 '+(b-32)+' 614 '+b+' Q470 '+(b-32)+' 352 '+b+'Z');
 }else if(period>=190){
  lid.setAttribute('d','M365 600H850V615H365Z');blinkStart=clock*1000+2650+Math.random()*2900;
 }
}
function loop(ms){
 if(scrollDirty)measure();
 const dt=Math.min(.036,Math.max(.001,(ms-lastFrame)/1000));lastFrame=ms;
 if(!still&&!document.hidden){clock+=dt;trackGaze(ms,dt);drawTail(ms)}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
let cancelNotice;
$('#copy').addEventListener('click',async()=>{
 const email=$('.email a').textContent;
 let copied=false;
 try{await navigator.clipboard.writeText(email);copied=true}catch{
  let range=document.createRange();range.selectNodeContents($('.email a'));
  window.getSelection().removeAllRanges();window.getSelection().addRange(range);
  try{copied=document.execCommand('copy');if(copied)window.getSelection().removeAllRanges()}catch{}
 }
 $('#copy-status').textContent=copied?'Email copied':'Email selected. Copy it to your clipboard.';
 if(copied)$('#copy use').setAttribute('href','#tick');
 clearTimeout(cancelNotice);cancelNotice=setTimeout(()=>{$('#copy-status').textContent='';$('#copy use').setAttribute('href','#copy-icon')},2400)
});
