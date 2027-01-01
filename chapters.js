'use strict';
(()=>{
 const menuBtn=$('.directory-toggle'),index=$('#directory'),indexLinks=all('.directory-links a');
 const close=()=>{
  menuBtn.setAttribute('aria-expanded','false');
  index.hidden=true;
 };
 menuBtn.addEventListener('click',()=>{
  if(!index.hidden){close();return}
  index.hidden=false;
  menuBtn.setAttribute('aria-expanded','true');
  animate(index,[{transform:'translateY(-9px) scale(.96)',opacity:0},{transform:'none',opacity:1}],240);
  (index.querySelector('[aria-current]')||indexLinks[0]).focus({preventScroll:true});
 });
 document.addEventListener('click',ev=>{
  if(ev.target.closest('#directory a')||(!menuBtn.contains(ev.target)&&!index.contains(ev.target)))close();
 });
 document.addEventListener('focusin',ev=>{
  if(!index.hidden&&!index.contains(ev.target)&&!menuBtn.contains(ev.target))close()
 });
 document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&!index.hidden){close();menuBtn.focus()}
 });
 const mount=$('.photo-mount'),draw=$('.draw-photo');
 draw.addEventListener('click',()=>{
  const inked=mount.classList.toggle('inked');
  draw.setAttribute('aria-pressed',inked);
  draw.querySelector('span').textContent=inked?'Erase doodles':'Add doodles';
  const r=mount.getBoundingClientRect();
  if(r.top<$('header').offsetHeight-5||r.bottom>innerHeight)mount.scrollIntoView({block:'center'});
 });
 const pages=all('.memo>div'),topics=all('.topics button');
 const memo=$('.memo'),stack=$('.idea-stack');
 let currentPage=0;
 function showPage(n){
  if(currentPage===n)return;
  const turn=currentPage===pages.length-1&&n===0||n>currentPage?1:-1;
  topics.forEach((b,i)=>{b.setAttribute('aria-pressed',n===i);pages[i].hidden=i!==n});
  stack.dataset.page=n;
  animate(memo,[
   {transform:'rotate(-2.2deg) rotateY('+(turn*60)+'deg) translateX('+(turn*4)+'%)',opacity:.08},
   {transform:'rotate(-4deg) rotateY(-4deg)',opacity:1,offset:.63},
   {transform:'rotate(-2.2deg) rotateY(0deg)'}
  ],580);
  animate($('.idea'),[{transform:'rotate(-16deg) scale(.83)'},{transform:'rotate(17deg) scale(1.14)',offset:.5},{transform:'rotate(-13deg)'}],520);
  currentPage=n;
 }
 topics.forEach((b,i)=>b.addEventListener('click',()=>showPage(i)));
 $('.turn-note').addEventListener('click',()=>showPage((currentPage+1)%pages.length));
 const lane=$('.flight-lane'),pencil=$('.traveller'),trace=$('.ink-trace');
 const map=$('.study-map'),education=$('#education'),route=$('.route');
 const contact=$('#contact');
 let writingTimer,prev=window.scrollY;
 function setRoute(){
  const onPhone=matchMedia('(max-width:700px)').matches;
  route.style.width=onPhone?(map.lastElementChild.offsetTop-map.children[1].offsetTop+8)+'px':'';
 }
 new ResizeObserver(setRoute).observe(map);
 setRoute();
 let group,idx,curY=window.scrollY;
 // Use the hero's existing animation loop to read geometry just once on a scroll frame.
 window.showReadingPosition=(id)=>{
  curY=window.scrollY;
  const distance=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const p=clamp(curY/distance,0,1);
  const dy=curY-prev;
  const routePos=education.getBoundingClientRect().top;
  const length=lane.offsetHeight;
  const blueStarts=contact.getBoundingClientRect().top-lane.getBoundingClientRect().top;
  if(p>=.999)id='message';
  const active=['home','about','thoughts','education'].includes(id)?'home':
    ['work','projects','activities','hobbies','certificates'].includes(id)?'work':
    id==='playground'?'playground':'contact';
  if(active!==group||id!==idx){
   group=active;idx=id;
   [...navigation,...indexLinks,$('.contact-link')].forEach(a=>{
    const target=index.contains(a)?idx:group;
    if(a.hash==='#'+target)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   });
  }
  map.style.setProperty('--route-offset',still?0:1-clamp((innerHeight*.8-routePos)/(innerHeight*.59),0,1));
  if(!still){
   trace.style.setProperty('--change',Math.max(0,blueStarts).toFixed(1)+'px');
   pencil.style.transform='translate(-50%,calc(-50% + '+(length*p).toFixed(2)+'px))';
   trace.style.setProperty('--cut',(100-p*100).toFixed(3)+'%');
   if(Math.abs(dy)>.6){
    pencil.classList.toggle('rising',dy<0);
    pencil.classList.add('writing');
    clearTimeout(writingTimer);
    writingTimer=setTimeout(()=>pencil.classList.remove('writing'),230);
   }
  }
  prev=curY;
 };
 new ResizeObserver(()=>{scrollDirty=true}).observe(document.body);
 scrollDirty=true;
})();
(()=>{
 'use strict';
 const win=$('.win'),cup=$('.cup-body');
 const folio=$('.folio');
 const folderPeek=new IntersectionObserver(entries=>{
  entries.forEach(entry=>folio.classList.toggle('peek',entry.isIntersecting));
 },{threshold:.72});
 folderPeek.observe(folio);
 const colours=['#ffcb38','#ff7484','#3451ff','#ffffff','#956dff'];
 win.addEventListener('click',()=>{
  if(still||!cup.animate){
   $('.winner-note').textContent=$('.winner-note').textContent==='Hooray!'?'Tap for confetti!':'Hooray!';
   return;
  }
  win.querySelectorAll('.confetti').forEach(x=>x.remove());
  animate(cup,[{transform:'rotate(-6deg)'},{transform:'translateY(-24px) rotate(8deg)',offset:.36},{transform:'translateY(3px) rotate(-10deg)',offset:.8},{transform:'rotate(-7deg) translateY(-9px)'}],530);
  const width=win.clientWidth;
  for(let i=0;i<34;i++){
   const piece=document.createElement('span');
   piece.className='confetti';piece.setAttribute('aria-hidden','true');
   piece.style.background=colours[i%5];if(i%3===0)piece.style.borderRadius='50%';
   win.appendChild(piece);
   const speed=.35+Math.random()*.53,dx=(i%2===0?1:-1)*speed*width*.85,dy=-(.18+.41*Math.random())*width;
   const frames=Array.from({length:15},(_,n)=>{
    const t=n/14;
    return {transform:'translate('+(dx*(1-(1-t)**2))+'px,'+(dy*4*t*(1-t)+.67*t*t*width)+'px) rotate('+(t*(540+i*16))+'deg) scaleX('+Math.cos(t*14+i)+')',opacity:t>.7?1-(t-.7)/.3:1};
   });
   const a=piece.animate(frames,{id:'doodle',duration:920+Math.random()*550,easing:'linear'});
   a.onfinish=a.oncancel=()=>piece.remove();
  }
 });
 const activities=all('button.toy');
 activities.forEach((button,i)=>{
  const copy=button.querySelector('.toy-action'),initial=copy.textContent;
  const label=button.getAttribute('aria-label').split(',')[0];
  button.setAttribute('aria-label',label+', '+initial.toLowerCase());
  button.addEventListener('click',()=>{
   const active=button.getAttribute('aria-pressed')!=='true';
   button.setAttribute('aria-pressed',active);
   copy.textContent=active?['Fly back','Play again','Stop spinning','Hello there!'][i]:initial;
   button.setAttribute('aria-label',label+', '+copy.textContent.toLowerCase());
  });
 });
 const courseButtons=all('.cert-list button'),details=all('.cert-copy'),ticket=$('.ticket');
 const colour=["#ffdc56","#b2d7ff","#cdbdff","#9de8c3","#ffb7bc"];
 courseButtons.forEach((item,i)=>item.addEventListener('click',()=>{
  courseButtons.forEach((choice,k)=>{
   choice.setAttribute('aria-pressed',k===i);
   details[k].hidden=k!==i;
  });
  $('.credential').style.setProperty('--ticket-color',colour[i]);
  animate(ticket,[{transform:'rotate(-3deg) translateX(-13px)',opacity:.56},{transform:'rotate(5deg) translateX(3px)',offset:.68},{transform:'rotate(3.6deg)'}],540);
  animate($('.award'),[{transform:'scale(1.4) rotate(-15deg)',opacity:0},{transform:'scale(.94) rotate(9deg)',offset:.53,opacity:1},{transform:'scale(1) rotate(6deg)'}],530);
  if(matchMedia('(max-width:700px)').matches&&ticket.getBoundingClientRect().bottom>innerHeight){
   ticket.scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'});
  }
 }));
 const postcard=$('#postcard'),msg=$('#send-status'),letter=postcard.elements.letter,sender=postcard.elements.sender;
 const buildDraft=()=>['Dear Shashank,','',letter.value.trim(),'',sender.value.trim(),postcard.elements.email.value.trim()].join('\n');
 Portfolio.wireForm(postcard,'Sketchbook');
 const prompt=msg.textContent;
 const check=()=>{
  sender.setCustomValidity(sender.value.trim()?'':'Please enter your name.');
  letter.setCustomValidity(letter.value.trim()?'':'Please write a message.');
  return postcard.reportValidity();
 };
 postcard.addEventListener('input',ev=>{
  ev.target.setCustomValidity('');
  msg.textContent=prompt;
 });
 $('.copy-draft').addEventListener('click',async()=>{
  if(!check())return;
  const copy=buildDraft();
  let ok=false;
  try{await navigator.clipboard.writeText(copy);ok=true}
  catch{
   const el=document.createElement('textarea');
   el.value=copy;el.className='sr';document.body.appendChild(el);
   el.select();try{ok=document.execCommand('copy')}catch{}el.remove();
  }
  if(ok)msg.textContent='Message copied. Paste it into an email to '+$('.email a').textContent+'.';
  else{letter.select();msg.textContent='Message selected. Use the copy command on your device.'}
 });
})();
