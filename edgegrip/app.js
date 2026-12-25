(()=>{
const $=s=>document.querySelector(s),win=$('#arena .editor'),area=$('#arena'),hint=$('#hint'),buttons=[...document.querySelectorAll('.tools button')];
let box,drag,mode=1;
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b)),directions=['nw','n','ne','w','move','e','sw','s','se'];
function paint({x,y,w,h}){
 box={x,y,w,h};
 Object.assign(win.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 $('#size').textContent=Math.round(w)+' × '+Math.round(h);
}
function selectZone(k){win.querySelectorAll('.zones div').forEach((v,i)=>v.classList.toggle('on',k===i))}
function trace(e,d){
 if(mode!==1||!['n','s','e','w'].includes(d)){delete win.dataset.edge;return}
 const r=win.getBoundingClientRect();
 win.style.setProperty('--px',(e.clientX-r.x)+'px');
 win.style.setProperty('--py',(e.clientY-r.y)+'px');
 win.dataset.edge=d;
}
area.onpointerleave=()=>{if(!drag)delete win.dataset.edge};
function reset(){
 delete win.dataset.edge;
 drag=null;
 const W=area.clientWidth,H=area.clientHeight,w=Math.round(Math.min(W-78,Math.max(300,W*.66))),h=Math.round(H*.82);
 paint({x:Math.round((W-w)/2),y:Math.round((H-h)/2),w,h});
 win.className='editor '+['native','','pro'][mode];selectZone(8);
 win.style.cursor='';win.querySelector('.scroll div').style.transform='';
 win.querySelector('.source') .scrollTop=0;
 hint.textContent=['Try the thin 4px border next to the scrollbar.','Drag the blue handle or any corner.','Alt + right-drag to resize. Alt + left-drag to move. Touch a zone to try it.'][mode];
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
}
buttons.forEach((b,i)=>b.onclick=()=>{mode=i;reset()});
$('#reset').onclick=reset;
new ResizeObserver(reset).observe(area);
function hit(e){
 const r=win.getBoundingClientRect(),x=e.clientX-r.x,y=e.clientY-r.y,w=r.width,h=r.height;
 if(mode===2&&x>=0&&y>=0&&x<w&&y<h){
  let k=Math.floor(y*3/h)*3+Math.floor(x*3/w);
  if(e.altKey&&(e.button===0||e.buttons===1))k=4;
  selectZone(k);return directions[k];
 }
 if(mode===1&&e.target.closest('.resizeIcon'))return 'e';
 const out=mode?12:4,inside=mode?2:0;
 if(x< -out||y< -out||x>w+out||y>h+out)return '';
 let hor=x<=inside?'w':x>=w-inside?'e':'',ver=y<=inside?'n':y>=h-inside?'s':'';
 if(hor||ver){
  if(!hor)hor=x<22?'w':x>w-22?'e':'';
  if(!ver)ver=y<22?'n':y>h-22?'s':'';
  return ver+hor;
 }
 if(y<34)return x>w-41?'close':'move';
 if(x>w-14)return 'scroll';
 return '';
}
function change(d,a,b,o){
 const W=area.clientWidth-24,H=area.clientHeight-16,minW=Math.min(205,W-24),minH=142;
 let {x,y,w,h}=o;
 if(d==='move'){x=clamp(24,x+a,W-w);y=clamp(16,y+b,H-h)}
 else{
 if(d.includes('w')){x=clamp(24,x+a,x+w-minW);w+=o.x-x}
 if(d.includes('n')){y=clamp(16,y+b,y+h-minH);h+=o.y-y}
 if(d.includes('e'))w=clamp(minW,w+a,W-x);
 if(d.includes('s'))h=clamp(minH,h+b,H-y);
 }
 paint({x,y,w,h});
}
area.onpointerdown=e=>{
 if(drag||e.button>0&&!(mode===2&&e.button===2))return;
 const d=hit(e);
 if(!d||d==='close'){hint.textContent=d?'That’s the close button. Try a little farther out.':'Missed the border. Aim just outside the window.';return}
 e.preventDefault();area.focus({preventScroll:true});area.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,d,box};
 win.classList.add('dragging');
 hint.textContent=d==='scroll'?'You caught the scrollbar. Try grabbing from outside.':d==='move'?'Moving the window.':'Resizing the window.';
};
area.onwheel=e=>{
 if(!win.contains(e.target))return;
 const doc=win.querySelector('.source'),old=doc.scrollTop;
 doc.scrollTop+=e.deltaY;
 if(old!==doc.scrollTop){e.preventDefault();win.querySelector('.scroll div').style.transform='translateY('+Math.round(176*doc.scrollTop/(doc.scrollHeight-doc.clientHeight))+'%)'}
};
area.onpointermove=e=>{
 if(!drag){
 let d=hit(e);trace(e,d);win.style.cursor=!d?'default':d==='move'?'grab':['close','scroll'].includes(d)?'pointer':d+'-resize';return
 }
 if(drag.id!==e.pointerId)return;
 let a=e.clientX-drag.x,b=e.clientY-drag.y;
 if(drag.d==='scroll'){
 let pos=clamp(0,b,box.h*.38);win.querySelector('.scroll div').style.transform='translateY('+pos+'px)';
 win.querySelector('.source').scrollTop=pos*.5;
 }else change(drag.d,a,b,drag.box)
};
function stop(cancel=false){
 if(!drag)return;
 delete win.dataset.edge;const prev=drag;drag=null;
 if(cancel){paint(prev.box);if(prev.d==='scroll'){win.querySelector('.source').scrollTop=0;win.querySelector('.scroll div').style.transform=''}}
 if(area.hasPointerCapture(prev.id))area.releasePointerCapture(prev.id);
 win.classList.remove('dragging');
 if(prev.d!=='scroll')hint.textContent=cancel?'Drag cancelled.':mode===2?'Try another zone, or Alt + left-drag to move.':'Try another edge or switch modes above.';
}
area.onpointerup=e=>{if(e.pointerId===drag?.id)stop()};
area.onlostpointercapture=area.onpointercancel=e=>{if(e.pointerId===drag?.id)stop(true)};
area.oncontextmenu=e=>{if(mode===2)e.preventDefault()};
area.onkeydown=e=>{
 if(e.key==='Escape')stop(true);
 const xy={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
 if(xy){e.preventDefault();change(e.shiftKey?'move':'se',...xy,box)}
};
const viewer=$('#viewer');
document.querySelectorAll('.gallery button,.zoom').forEach(b=>b.onclick=()=>{
 let im=b.querySelector('img');$('#viewer img').src=im.src;$('#viewer img').alt=im.alt;viewer.showModal()
});
$('#dismiss').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
document.querySelectorAll('#hashes button').forEach(b=>b.onclick=async()=>{
 let c=b.previousElementSibling;
 try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}
 catch{let s=getSelection();s.selectAllChildren(c);b.textContent='Selected'}
 setTimeout(()=>b.textContent='Copy',1800)
});
const video=$('#movie');
$('.actions a[href="#demo"]').onclick=()=>video.play().catch(()=>{});
video.querySelector('source').onerror=()=>{video.hidden=true;$('#fallback').src='assets/demo-15s.gif?v=porcelain2';$('#fallback').hidden=false};
})();