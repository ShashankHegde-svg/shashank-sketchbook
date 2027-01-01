'use strict';
(() => {
  const list = $('#selected-projects');
  list.innerHTML = Portfolio.projects.map(p=>`
   <details class="folio-row">
    <summary>${Portfolio.art(p)}<span class="folio-name"><strong>${p.name}</strong><span>${p.description}</span></span><span class="kind">${p.type}</span><span class="round pick-project"><svg aria-hidden="true"><use href="#add"/></svg></span></summary>
    <div class="folio-info"><p>${p.about}</p><ul>${p.stack.map(t=>'<li>'+t+'</li>').join('')}</ul>${Portfolio.links(p)}</div>
   </details>`).join('');
  for (const row of all('.folio-row')){
    row.addEventListener('toggle',()=>{
      if(row.open)animate(row.querySelector('.folio-info'),[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],320);
      scrollDirty=true;
    });
    row.addEventListener('pointermove',e=>{
      if(still||e.pointerType!=='mouse')return;
      const b=row.getBoundingClientRect();
      row.style.setProperty('--slide',((e.clientX-b.left)/b.width-.5)*19+'px');
    });
    row.addEventListener('pointerleave',()=>row.style.removeProperty('--slide'));
  }
  const folder=$('.folio'),folderEyes=$('.folder-eyes');
  folder.addEventListener('pointermove',e=>{
    if(still||e.pointerType!=='mouse')return;
    const b=folder.getBoundingClientRect();
    folderEyes.style.transform='translate('+((e.clientX-b.left)/b.width-.68)*15+'px,'+((e.clientY-b.top)/b.height-.5)*14+'px)';
  });
  folder.addEventListener('pointerleave',()=>folderEyes.style.removeProperty('transform'));
  const ticket=$('.ticket');
  ticket.addEventListener('pointermove',e=>{
    if(still||e.pointerType!=='mouse')return;
    const b=ticket.getBoundingClientRect();
    ticket.style.transform='perspective(800px) rotateX('+(0.5-(e.clientY-b.top)/b.height)*12+'deg) rotateY('+((e.clientX-b.left)/b.width-0.5)*15+'deg) rotateZ(1deg)';
  });
  ticket.addEventListener('pointerleave',()=>ticket.style.removeProperty('transform'));
  const pad=$('.sketch');
  pad.insertAdjacentHTML('afterbegin','<span class="mascot" aria-hidden="true"><i></i><i></i></span>');
  const friend=$('.mascot');
  pad.addEventListener('pointermove',e=>{
    if(still)return;
    const b=friend.getBoundingClientRect();
    const dx=e.clientX-(b.x+b.width/2),dy=e.clientY-(b.y+b.height/2),radius=30+Math.hypot(dx,dy);
    friend.style.setProperty('--look-x',dx*5/radius+'px');
    friend.style.setProperty('--look-y',dy*5/radius+'px');
  },{passive:true});
  pad.addEventListener('pointerleave',()=>friend.removeAttribute('style'));
  $('#motion').addEventListener('click',()=>{
    if(still){ticket.style.removeProperty('transform');folderEyes.style.removeProperty('transform');friend.removeAttribute('style')}
  });
  const modal=$('.instant'), box=modal.querySelector('.print-blank'), output=modal.querySelector('a');
  $('#save').addEventListener('click',()=>{
    const source=$('#pad');
    const print=document.createElement('canvas');
    print.width=source.width+140;print.height=source.height+282;
    const pen=print.getContext('2d');
    pen.fillStyle='#fffefa';pen.fillRect(0,0,print.width,print.height);
    pen.drawImage(source,70,70);pen.strokeStyle='#dedbc9';pen.lineWidth=3;pen.strokeRect(70,70,source.width,source.height);
    pen.fillStyle='#233ed8';pen.font='700 100px Note, cursive';pen.fillText('A little piece of me.',80,source.height+205);
    pen.textAlign='right';pen.font='700 48px DM, sans-serif';pen.fillStyle='#282822';pen.fillText('Shashank’s sketchbook',print.width-80,source.height+193);
    box.replaceChildren(print);output.href=print.toDataURL('image/png');
    modal.showModal();
    animate(print,[{transform:'translateY(-15%) rotate(-5deg)',opacity:.2,filter:'brightness(1.6)'},{transform:'translateY(0) rotate(0)',opacity:1,filter:'brightness(1)'}],600);
    $('#pad-status').textContent='Instant print ready to download.';
  });
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('button'))modal.close()});
  modal.addEventListener('close',()=>{box.replaceChildren();output.removeAttribute('href')});
})();
