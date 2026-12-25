const icon=(path,view=24)=>'<svg viewBox="0 0 '+view+' '+view+'" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
const paths=['M4 17V3h11l5 5v13H8V6h6v4h6','M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M6 7v10m12-10q0 5-6 5t-6 5M8 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M8 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0','M3 2l14 9-14 9zM15 18h7m-4-4v9','M3 4h7v7H3zM3 14h7v7H3zM13 14h7v7h-7zM17 2l5 5-5 5-5-5z'];
const code=`using System.Drawing;
using EdgeGrip.Core;

namespace EdgeGrip.Desktop;

public static class WindowBounds
{
    // Leave the scrollbar within reach.
    public static Rectangle Expand(Rectangle frame)
    {
        const int grip = 12;
        frame.Inflate(grip, grip);
        return frame;
    }

    public static bool Contains(Point cursor)
    {
        return Bounds.Contains(cursor);
    }
}`.split('\n');
const vs='<svg viewBox="0 0 32 32"><path fill="#219bfa" fill-rule="evenodd" d="M1 9L5 6 12 12 24 1 31 4V28L24 31 12 20 5 26 1 23 9 16ZM16 16L24 22V10Z"/></svg>';
const pointer='<svg class="pointer" viewBox="0 0 38 45"><path d="M4 3L34 26L21 27L27 39L20 42L14 29L4 38Z" fill="#101424" stroke="white" stroke-linejoin="round" stroke-width="2.4"/></svg>';
const mark='<img class="logo" src="assets/mark.svg" alt="">';
const syntax=line=>line.trim().startsWith('//')?'<em>'+line+'</em>':line.replace(/\w+|[{}]/g,(t)=>'<span class="'+(/^(using|namespace|public|static|class|const|bool|int)$/.test(t)?'kw':t=='return'?'ret':/^(Expand|Inflate|Contains)$/.test(t)?'method':/^[A-Z]/.test(t)?'type':/[{}]/.test(t)?'brace':'')+'">'+t+'</span>');
function editor(){
return '<div class="frame"><div class="titlebar">'+vs+'<span>File　Edit　Selection　View</span><b>←　→</b><label>⌕　EdgeGrip</label><aside>─　　 □　　 ×</aside></div><div class="inside"><div class="rail">'+paths.map(p=>icon(p)).join('')+'</div><div class="files"><small>EXPLORER　　 ···</small><strong>⌄　EDGEGRIP</strong>'+['›　.github','⌄　src','　⌄　Desktop','　　　Program.cs','　　　Window.cs','　　　Bounds.cs','　›　Core','›　tests','README.md'].map((v,i)=>'<div class="'+(i==5?'sel':'')+'">'+v.replace(/(\w+\.cs)/,'<b>C#</b> $1')+'</div>').join('')+'</div><div class="work"><div class="tabs"><label><b>C#</b>　Bounds.cs　 ×</label>　<b>C#</b>　Program.cs</div><div class="crumb">src　›　Desktop　›　<b>C#</b> Bounds.cs</div><div class="source">'+code.map((l,i)=>'<div><i>'+(i+1)+'</i>'+syntax(l)+'</div>').join('')+'</div><div class="map">'+Array.from({length:74},(_,i)=>'<i style="margin-left:'+(i%19<9?4:10)+'px;width:'+(6+i*17%35)+'px"></i>').join('')+'</div><div class="scroll"><div></div></div></div></div><div class="foot"><span>⌘　main　 ⟳　　 ⓧ 0　 ⚠ 0</span>Ln 11, Col 28　　 Spaces: 4　　 UTF-8　　 CRLF　　 { } C#　　 ♧</div></div><div class="grip" hidden></div>'}
function bar(){return '<div class="taskbar"><div class="windows"></div><div class="search">'+icon(paths[1])+' Search</div><i class="folder"></i><i class="browser"></i>'+vs+mark+'<aside>⌃ 　 ◔　 ◖)) 　 10:24 AM</aside></div>'}
document.querySelectorAll('.editor').forEach(e=>e.innerHTML=editor());
document.querySelectorAll('.bar').forEach(e=>e.innerHTML=bar());
// Geometry and opacity follow HandleOverlayManager at 1 CSS pixel per dp.
let gripId=0;
function showGrip(host,dir,x=0,y=0,drag=false,color='#0078D4'){
 const node=host.querySelector('.grip');
 if(!dir||!['w','e','n','s','nw','ne','sw','se'].includes(dir)){
  node.hidden=true;node.replaceChildren();node.removeAttribute('data-dir');node.removeAttribute('data-key');return;
 }
 const w=host.clientWidth,h=host.clientHeight;
 const corner=dir.length===2,vertical=dir==='w'||dir==='e';
 const thick=corner?(drag?7:5.5):(drag?7.5:6);
 const W=corner?22:vertical?thick:44,H=corner?22:vertical?44:thick;
 const limit=(p,size)=>Math.min(size-54,Math.max(10,p-22));
 const gap=corner?4:2;
 const X=corner?(dir.includes('w')?-4:w-18):dir.includes('w')?-W-gap:dir.includes('e')?w+gap:limit(x,w);
 const Y=corner?(dir.includes('n')?-4:h-18):dir.includes('n')?-H-gap:dir.includes('s')?h+gap:limit(y,h);
 const key=[dir,drag,color].join('/');
 node.hidden=false;
 Object.assign(node.style,{width:W+'px',height:H+'px',left:X+'px',top:Y+'px'});
 if(node.dataset.key===key)return;
 node.dataset.key=key;node.dataset.dir=dir;
 const a=drag?1:.88;
 const tint=(c,amount)=>'rgb('+c.map(v=>Math.round(amount>=0?v+(255-v)*amount:v*(1+amount))).join(',')+')';
 let rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16));
 if(drag)rgb=rgb.map(v=>Math.round(v+(255-v)*.22));
 const core=tint(rgb,0);
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" style="display:block;overflow:visible">';
 if(corner){
  const flipX=dir.includes('e'),flipY=dir.includes('s');
  s+='<g transform="translate('+(flipX?22:0)+' '+(flipY?22:0)+') scale('+(flipX?-1:1)+' '+(flipY?-1:1)+')" fill="none" stroke-linecap="round" stroke-linejoin="round">';
  for(const [stroke,size,alpha] of [['black',thick+3.4,.24],['black',thick+1.6,.36],['white',thick+.6,.52],[core,thick,1],['white',thick*.32,.38]])
   s+='<path d="M0 22V10.56A10.56 10.56 0 0 1 10.56 0H22" stroke="'+stroke+'" stroke-width="'+size+'" opacity="'+(alpha*a)+'"/>';
  s+='</g>';
 }else{
  const id='tone'+(++gripId);
  s+='<defs><linearGradient id="'+id+'" x2="'+(+vertical)+'" y2="'+(+!vertical)+'"><stop stop-color="'+tint(rgb,.20)+'"/><stop offset="1" stop-color="'+tint(rgb,-.12)+'"/></linearGradient></defs>';
  const rect=(i,fill,opacity,stroke='none',sw=0)=>'<rect x="'+i+'" y="'+i+'" width="'+(W-i*2)+'" height="'+(H-i*2)+'" rx="'+(thick/2-i)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" opacity="'+(opacity*a)+'"/>';
  s+=rect(-2.2,'black',.22)+rect(-1.1,core,.24)+rect(0,'url(#'+id+')',1)+rect(0,'none',.34,'black',1)+rect(.9,'none',.55,'white',.9);
  s+='<path d="'+(vertical?'M'+W/2+' 13.2v17.6':'M13.2 '+H/2+'h17.6')+'" stroke="white" opacity="'+(.5*a)+'" stroke-width="1.2" stroke-linecap="round"/>';
 }
 node.innerHTML=s+'</svg>';
}
