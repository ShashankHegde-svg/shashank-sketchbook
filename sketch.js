(() => {
 'use strict';
 const canvas=document.querySelector('#pad'),ctx=canvas.getContext('2d');
 const inkNames=document.querySelectorAll('.palette button');
 const cw=900,ch=592;
 const undo=$('#undo'),clearBtn=$('#clear'),note=$('#pad-status'),eraser=$('#eraser');
 const palette={
  web:['Web development','React, Next.js, JavaScript and CSS','</>', '#bcd7ff'],
  api:['Backend development','Node.js, Express, FastAPI and MongoDB','{ }','#addfc7'],
  ai:['AI and voice','Python, LangGraph, LiveKit and Deepgram','AI','#ffcbde'],
  ui:['Interface design','Figma, wireframes and interactive prototypes','✎','#fce67b']
 };
 const coords=[[208,261,-.2],[662,171,.17],[690,415,-.14],[408,453,.19],[404,175,-.08],[240,420,.23],[595,310,-.2],[482,321,.05]];
 canvas.width=2*cw;canvas.height=2*ch;ctx.scale(2,2);
 let active=null,brush='#2441eb',touch=null,erase=false;
 const tile=document.createElement('canvas');tile.width=tile.height=30;
 const paper=tile.getContext('2d');
 paper.fillStyle='#fffefb';paper.fillRect(0,0,30,30);paper.fillStyle='#cad0df';paper.beginPath();paper.arc(15,15,1.72,0,Math.PI*2);paper.fill();
 const clean=ctx.createPattern(tile,'repeat');
 function chooseEraser(on){
  erase=on;eraser.setAttribute('aria-pressed',String(on));canvas.classList.toggle('rubbing',on);
  inkNames.forEach(b=>b.setAttribute('aria-pressed',!on&&b.style.getPropertyValue('--pen')===brush));
 }
 eraser.addEventListener('click',()=>chooseEraser(!erase));
 let drawn=[{kind:'seed'}],snapshots=[];
 function line(points,colour,width){
  let c=ctx;
  c.beginPath();c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.strokeStyle=colour;
  c.moveTo(points[0][0],points[0][1]);
  if(points.length===1)c.lineTo(points[0][0]+.15,points[0][1]+.15);
  for(let i=1;i<points.length;i++){
   let p=points[i-1],q=points[i];c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)
  }
  c.lineTo(...points.at(-1));c.stroke();
 }
 function drawPath(d,col,width){
  ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap=ctx.lineJoin='round';ctx.stroke(new Path2D(d))
 }
 function seed(){
  ctx.save();ctx.translate(456,268);ctx.rotate(-.1);
  ctx.font='700 91px Note, cursive';ctx.fillStyle='#2947ed';ctx.textAlign='center';ctx.fillText('Doodle here!',0,10);
  drawPath('M-173 39Q20 20 192 39Q24 34 -101 54','#2947ed',6);
  ctx.restore();
  ctx.save();ctx.translate(199,378);ctx.rotate(.22);
  ctx.beginPath();ctx.ellipse(0,0,62,65,.03,0,Math.PI*2);ctx.fillStyle='#ffd545';ctx.fill();ctx.strokeStyle='#19191b';ctx.lineWidth=6;ctx.stroke();
  ctx.fillStyle='#19191b';for(const x of [-17,18]){ctx.beginPath();ctx.ellipse(x,-12,6,13,0,0,Math.PI*2);ctx.fill()}
  drawPath('M-31 14Q0 60 35 9','#19191b',6);ctx.restore();
  drawPath('M660 349C770 399 688 495 640 447C593 401 713 344 767 450M734 434L768 455L775 417','#181914',6);
  drawPath('M121 130L146 181L188 151L167 204L215 206M697 96Q704 138 747 139Q705 144 697 186Q693 144 650 140Q691 136 697 96Z','#f35556',7);
  drawPath('M281 432L313 458M294 406L337 415M272 449L287 482','#2947ed',6);
 }
 function stamp(obj){
  let [,,symbol,colour]=palette[obj.skill];
  ctx.save();ctx.translate(...obj.pos.slice(0,2));ctx.rotate(obj.pos[2]);
  ctx.lineWidth=5;ctx.strokeStyle='#171812';
  for(let i=0;i<2;i++){
   ctx.fillStyle=i?colour:'#171812';ctx.beginPath();
   ctx.roundRect(-91+(i?0:6),-57+(i?0:8),182,114,57);ctx.fill();ctx.stroke()
  }
  ctx.font='bold 66px '+(obj.skill==='ui'?'sans-serif':'DM,sans-serif');ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#171812';ctx.fillText(symbol,0,3);
  ctx.restore();
 }
 function render(){
  ctx.fillStyle='#fffefb';ctx.fillRect(0,0,cw,ch);
  ctx.fillStyle=clean;ctx.fillRect(0,0,cw,ch);
  for(let obj of (active?[...drawn,active]:drawn)){
   if(obj.kind==='seed'){if(!(active&&!active.erase&&drawn.length===1))seed()}
   else if(obj.kind==='stamp')stamp(obj);
   else line(obj.points,obj.erase?clean:obj.colour,obj.erase?39:7.25);
  }
  undo.disabled=snapshots.length===0;clearBtn.disabled=drawn.length===0;
 }
 function commit(next){
  snapshots.push(drawn);if(snapshots.length>100)snapshots.shift();
  drawn=next;render()
 }
 function add(obj){
  const cleared=!obj.erase&&drawn.length===1&&drawn[0].kind==='seed'?[]:drawn;
  commit([...cleared,obj])
 }
 function coordinates(e){
  const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*cw/r.width,(e.clientY-r.top)*ch/r.height];
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||active)return;
  canvas.setPointerCapture(e.pointerId);
  touch=e.pointerId;active={kind:'line',erase,points:[coordinates(e)],colour:brush};
  render()
 });
 canvas.addEventListener('pointermove',e=>{
  if(touch!==e.pointerId||!active)return;
  const pack=e.getCoalescedEvents?.()||[];
  for(let sample of pack.length?pack:[e])active.points.push(coordinates(sample));
  render()
 });
 function release(e){
  if(!active||touch!==e.pointerId)return;
  const mark=active;active=null;touch=null;
  add(mark)
 }
 for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
 inkNames.forEach(b=>b.addEventListener('click',()=>{
  chooseEraser(false);
  brush=b.style.getPropertyValue('--pen');
  inkNames.forEach(other=>other.setAttribute('aria-pressed',String(b===other)))
 }));
 for(const button of all('[data-stamp]')){
  const k=button.dataset.stamp;
  function describe(){
   $('#tool-title').textContent=palette[k][0];$('#tool-list').textContent=palette[k][1];
  }
  button.addEventListener('pointerenter',describe);button.addEventListener('focus',describe);
  button.addEventListener('click',()=>{
   describe();
   const i=drawn.filter(x=>x.kind==='stamp').length;
   add({kind:'stamp',skill:k,pos:coords[i%coords.length]});note.textContent=palette[k][0]+' sticker added.';
   animate($('.page'),[{transform:'rotate(0deg)'},{transform:'rotate(-.9deg) scale(.996)'},{transform:'none'}],340)
  });
 }
 undo.addEventListener('click',()=>{
  if(snapshots.length){drawn=snapshots.pop();render();note.textContent='Last action undone.'}
 });
 clearBtn.addEventListener('click',()=>{commit([]);note.textContent='Drawing cleared. Undo to restore it.'});
 render();Promise.all([document.fonts.load('700 90px Note'),document.fonts.load('700 66px DM')]).then(render);
})();
