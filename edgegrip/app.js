(()=>{
const $=s=>document.querySelector(s),win=$('#arena .editor'),area=$('#arena'),hint=$('#hint'),buttons=[...document.querySelectorAll('.tools button')];
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b));
let box,drag,mode=1,color='#0078D4',last,alt=false;
const dots=[...document.querySelectorAll('#swatches button')];
const preview=new Image(),keys=document.createElement('div');
preview.className='preview';preview.alt='';keys.className='keys';keys.setAttribute('aria-hidden','true');
area.append(preview,keys);
function paint({x,y,w,h}){
 box={x,y,w,h};
 Object.assign(win.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
}
function words(){
 hint.textContent=['Try the 4px border beside the scrollbar.','Hover just outside an edge, then drag.','Alt + right-drag to resize. Alt + left-drag to move.'][mode];
}
function cursor(d){
 return ({n:'ns-resize',s:'ns-resize',w:'ew-resize',e:'ew-resize',ne:'nesw-resize',sw:'nesw-resize',nw:'nwse-resize',se:'nwse-resize',move:'move',scroll:'default',close:'default'})[d]||'default';
}
function draw(d='',x=0,y=0,shortcut=false){
 preview.hidden=true;
 area.style.cursor=cursor(d);
 showGrip(win,mode?d:'',x,y,!!drag,color);
 keys.hidden=!shortcut;
 if(shortcut){
  const kind=d==='move'?'Left':'Right';
  if(keys.dataset.kind!==kind){
   keys.innerHTML='<kbd>Alt</kbd> + <kbd>'+kind+'-Drag</kbd>';keys.dataset.kind=kind;
  }
  const px=box.x+x,py=box.y+y,kw=keys.offsetWidth;
  keys.style.left=clamp(4,px>kw+23?px-kw-18:px+18,area.clientWidth-kw-4)+'px';
  keys.style.top=clamp(4,py-20,area.clientHeight-48)+'px';
 }
}
function sample(){
 let pro=mode===2;
 let x=pro?box.w*.82:box.w+6,y=pro?box.h*.77:box.h*.5;
 draw(pro?'se':mode?'e':'',x,y,pro);
 area.style.cursor='default';
 if(!mode)return;
 preview.src=$(pro?'.insideDemo img':'.near img').src;
 preview.style.left=box.x+x-(pro?10:14)+'px';preview.style.top=box.y+y-(pro?10:6)+'px';preview.hidden=false;
}
function demos(){
 showGrip($('.near .sample'),'e',0,53,false,color);
 showGrip($('.insideDemo .sample'),'se',0,0,true,color);
}
function reset(){
 if(drag)stop(true);
 const W=area.clientWidth,H=area.clientHeight,w=Math.round(Math.min(W-78,Math.max(300,W*.66))),h=Math.round(H*.80);
 paint({x:Math.round((W-w)/2),y:Math.round((H-h)/2),w,h});
 win.querySelector('.scroll div').style.transform='';
 win.querySelector('.source').scrollTop=0;
 last=null;words();sample();demos();
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
}
buttons.forEach((b,i)=>b.onclick=()=>{mode=i;reset()});
dots.forEach(b=>{
 b.style.setProperty('--ink',b.dataset.color);
 b.onclick=()=>{
  color=b.dataset.color;
  dots.forEach(v=>v.setAttribute('aria-pressed',v===b));
  if(!mode){mode=1;reset()}else{demos();sample()}
 }
});
$('#reset').onclick=reset;
new ResizeObserver(reset).observe(area);
function resolve(x,y,w,h){
 const col=x/w<1/3?'w':x/w<2/3?'':'e',row=y/h<1/3?'n':y/h<2/3?'':'s';
 return row+col||((y<h/2?'n':'s')+(x<w/2?'w':'e'));
}
function hit(e){
 const r=win.getBoundingClientRect(),x=e.clientX-r.x,y=e.clientY-r.y,w=r.width,h=r.height;
 const inside=x>=0&&y>=0&&x<w&&y<h;
 if(mode===2&&inside&&(alt||e.altKey||e.button===2||e.pointerType==='touch'||e.button===0&&y>=34)){
  const move=e.button===0&&(e.altKey||alt||e.pointerType==='touch'&&y<34);
  return {d:move?'move':resolve(x,y,w,h),x,y,shortcut:true}
 }
 const outer=mode?12:4;
 for(let d of ['nw','ne','sw','se']){
  let a=d[1]==='e'?w-x:x,b=d[0]==='s'?h-y:y;
  const out=mode?(d==='ne'?18:16):4,inn=mode?(d==='ne'?2:6):0;
  if(a>=-out&&b>=-out&&((a<=inn&&b<22)||(b<=inn&&a<22)))return {d,x,y}
 }
 let d='';
 if(y>=0&&y<=h&&x>=-outer&&x<=w+outer){
  if(x<=(mode?3:0))d='w';else if(x>=w-(mode?2:0))d='e'
 }
 if(x>=0&&x<w&&y>=-outer&&y<=h+outer){
  if(y<=(mode?3:0))d='n';else if(y>=h-(mode?3:0))d='s'
 }
 if(!d&&inside)d=y<34?(x>w-41?'close':'move'):x>w-14?'scroll':'';
 return {d,x,y}
}
function hover(e){
 const {d,x,y,shortcut}=hit(e);
 draw(d,x,y,shortcut)
}
function change(d,a,b,o){
 const W=area.clientWidth-21,H=area.clientHeight-19,minW=Math.min(205,W-21),minH=142;
 let {x,y,w,h}=o;
 if(d==='move'){x=clamp(21,x+a,W-w);y=clamp(19,y+b,H-h)}
 else{
 if(d.includes('w')){x=clamp(21,x+a,x+w-minW);w+=o.x-x}
 if(d.includes('n')){y=clamp(19,y+b,y+h-minH);h+=o.y-y}
 if(d.includes('e'))w=clamp(minW,w+a,W-x);
 if(d.includes('s'))h=clamp(minH,h+b,H-y);
 }
 paint({x,y,w,h});
}
area.onpointerdown=e=>{
 if(drag||e.button>0&&!(mode===2&&e.button===2))return;
 let {d,x,y,shortcut}=hit(e);
 if(!d||d==='close'){draw();hint.textContent=d?'That’s the close button.':'Missed the border. Try just outside.';return}
 e.preventDefault();area.focus({preventScroll:true});area.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,d,box,shortcut};
 draw(d,x,y,shortcut);
 if(d==='scroll')hint.textContent='You caught the scrollbar.';
};
area.onpointermove=e=>{
 last=e;
 if(!drag){hover(e);return}
 if(drag.id!==e.pointerId)return;
 let a=e.clientX-drag.x,b=e.clientY-drag.y;
 if(drag.d==='scroll'){
 let pos=clamp(0,b,box.h*.38);win.querySelector('.scroll div').style.transform='translateY('+pos+'px)';
 win.querySelector('.source').scrollTop=pos*.5;
 }else change(drag.d,a,b,drag.box)
 const r=win.getBoundingClientRect();
 draw(drag.d,e.clientX-r.x,e.clientY-r.y,drag.shortcut);
};
function stop(cancel=false){
 if(!drag)return;
 const prev=drag;drag=null;
 if(cancel){paint(prev.box);if(prev.d==='scroll'){win.querySelector('.source').scrollTop=0;win.querySelector('.scroll div').style.transform=''}}
 if(area.hasPointerCapture(prev.id))area.releasePointerCapture(prev.id);
 if(prev.d!=='scroll')words();
 if(!cancel&&last&&last.pointerType==='mouse'&&!prev.shortcut)hover(last);else draw();
}
area.onpointerup=e=>{if(e.pointerId===drag?.id)stop()};
area.onlostpointercapture=area.onpointercancel=e=>{if(e.pointerId===drag?.id)stop(true)};
area.onpointerleave=()=>{last=null;if(!drag)draw()};
area.oncontextmenu=e=>{if(mode===2)e.preventDefault()};
window.addEventListener('keydown',e=>{
 if(e.key==='Alt'&&mode===2&&last){e.preventDefault();alt=true;if(!drag)hover(last)}
 if(e.key==='Escape')stop(true);
});
window.addEventListener('keyup',e=>{
 if(e.key==='Alt'){alt=false;if(!drag&&mode===2)draw()}
});
window.addEventListener('blur',()=>{alt=false;stop(true);draw()});
area.onkeydown=e=>{
 const xy={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
 if(xy&&!drag){e.preventDefault();draw();change(e.shiftKey?'move':'se',...xy,box)}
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
video.querySelector('source').onerror=()=>{video.hidden=true;$('#fallback').src='assets/demo-15s.gif?v=grip3';$('#fallback').hidden=false};
})();
