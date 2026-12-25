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
const arrows=icon("M2 12H22M8 6L2 12 8 18M16 6L22 12 16 18");
const mark='<img class="logo" src="assets/mark.svg" alt="">';
const syntax=line=>line.trim().startsWith('//')?'<em>'+line+'</em>':line.replace(/\w+|[{}]/g,(t)=>'<span class="'+(/^(using|namespace|public|static|class|const|bool|int)$/.test(t)?'kw':t=='return'?'ret':/^(Expand|Inflate|Contains)$/.test(t)?'method':/^[A-Z]/.test(t)?'type':/[{}]/.test(t)?'brace':'')+'">'+t+'</span>');
function editor(){
return '<div class="frame"><div class="titlebar">'+vs+'<span>File　Edit　Selection　View</span><b>←　→</b><label>⌕　EdgeGrip</label><aside>─　　 □　　 ×</aside></div><div class="inside"><div class="rail">'+paths.map(p=>icon(p)).join('')+'</div><div class="files"><small>EXPLORER　　 ···</small><strong>⌄　EDGEGRIP</strong>'+['›　.github','⌄　src','　⌄　Desktop','　　　Program.cs','　　　Window.cs','　　　Bounds.cs','　›　Core','›　tests','README.md'].map((v,i)=>'<div class="'+(i==5?'sel':'')+'">'+v.replace(/(\w+\.cs)/,'<b>C#</b> $1')+'</div>').join('')+'</div><div class="work"><div class="tabs"><label><b>C#</b>　Bounds.cs　 ×</label>　<b>C#</b>　Program.cs</div><div class="crumb">src　›　Desktop　›　<b>C#</b> Bounds.cs</div><div class="source">'+code.map((l,i)=>'<div><i>'+(i+1)+'</i>'+syntax(l)+'</div>').join('')+'</div><div class="map">'+Array.from({length:74},(_,i)=>'<i style="margin-left:'+(i%19<9?4:10)+'px;width:'+(6+i*17%35)+'px"></i>').join('')+'</div><div class="scroll"><div></div></div></div></div><div class="foot"><span>⌘　main　 ⟳　　 ⓧ 0　 ⚠ 0</span>Ln 11, Col 28　　 Spaces: 4　　 UTF-8　　 CRLF　　 { } C#　　 ♧</div></div><div class="grips"><i></i><i></i><i></i><i></i><div class="handle"></div><div class="resizeIcon">'+arrows+'</div></div><div class="zones">'+['↖','↑','↗','←','✥','→','↙','↓','↘'].map(x=>'<div>'+x+'</div>').join('')+'</div>'}
function bar(){return '<div class="taskbar"><div class="windows"></div><div class="search">'+icon(paths[1])+' Search</div><i class="folder"></i><i class="browser"></i>'+vs+mark+'<aside>⌃ 　 ◔　 ◖)) 　 10:24 AM</aside></div>'}
document.querySelectorAll('.editor').forEach(e=>e.innerHTML=editor());
document.querySelectorAll('.bar').forEach(e=>e.innerHTML=bar());