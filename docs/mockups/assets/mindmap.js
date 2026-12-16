
var D=window.FS_EVENTS;
var COL={"Email":"#FF5A1F","In-app toast/alert":"#2B6CB0","Modal/popup":"#7B4FD6","Push/SMS (optional)":"#0F8F8F","System/background job":"#5b5f66","Analytics event":"#B08D4C"};
var SHORT={"Email":"Email","In-app toast/alert":"Toast","Modal/popup":"Modal","Push/SMS (optional)":"Push/SMS","System/background job":"System","Analytics event":"Analytics"};
var byId={},kids={};var OPEN0={root:1,start:1,intake:1,i02:1,i04:1};D.nodes.forEach(function(n){byId[n.id]=n;n.children=[];n.open=!!OPEN0[n.id];});
D.nodes.forEach(function(n){if(n.parent)byId[n.parent].children.push(n);});
var evBy={};D.events.forEach(function(e){(evBy[e.node]=evBy[e.node]||[]).push(e);});
var root=byId.root,sel=null,filt=null;
var p=D.events.filter(function(e){return e.status==="proposed"}).length;
document.getElementById('counts').textContent=D.nodes.length+' nodes · '+D.events.length+' event slots ('+p+' proposed, '+(D.events.length-p)+' blank)';
var fl=document.getElementById('filters');
D.channels.forEach(function(c){var s=document.createElement('span');s.className='chip fchip';s.innerHTML='<span class="leg" style="background:'+COL[c]+'"></span>'+SHORT[c];s.onclick=function(){filt=(filt===c?null:c);[].forEach.call(fl.children,function(x){x.classList.remove('on')});if(filt)s.classList.add('on');draw();};fl.appendChild(s);});
var W=250,H=46,CW=300,RH=62;
function layout(){var y=0;function walk(n,d){n.x=d*CW;var ch=n.open?n.children:[];if(!ch.length){n.y=y*RH;y++;}else{ch.forEach(function(c){walk(c,d+1)});n.y=(ch[0].y+ch[ch.length-1].y)/2;}}walk(root,0);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function draw(){layout();var g=document.getElementById('vp'),out='';
 function links(n){if(!n.open)return;n.children.forEach(function(c){var x1=n.x+W,y1=n.y+H/2,x2=c.x,y2=c.y+H/2,mx=(x1+x2)/2;out+='<path class="lk" d="M'+x1+','+y1+' C'+mx+','+y1+' '+mx+','+y2+' '+x2+','+y2+'"/>';links(c);});}
 links(root);
 function nodes(n){var ev=evBy[n.id]||[];var dim=filt&&!ev.some(function(e){return e.channel===filt});
  out+='<g class="nd '+n.kind+(sel===n?' sel':'')+(dim?' dim':'')+'" data-id="'+n.id+'" transform="translate('+n.x+','+n.y+')"><rect width="'+W+'" height="'+H+'"/><text x="12" y="19">'+esc(n.label.length>34?n.label.slice(0,33)+'…':n.label)+'</text>';
  var cx=12;D.channels.forEach(function(c){var pr=ev.filter(function(e){return e.channel===c&&e.status==='proposed'}).length,bl=ev.filter(function(e){return e.channel===c&&e.status==='blank'}).length;
   if(pr){out+='<circle cx="'+(cx+5)+'" cy="33" r="5" fill="'+COL[c]+'"/>'+(pr>1?'<text x="'+(cx+12)+'" y="37" style="font-size:9.5px;fill:#555">'+pr+'</text>':'');cx+=pr>1?24:15;}
   else if(bl){out+='<circle cx="'+(cx+5)+'" cy="33" r="4.5" fill="none" stroke="'+COL[c]+'" stroke-dasharray="2 2"/>';cx+=15;}});
  if(n.children.length)out+='<text x="'+(W-18)+'" y="28" style="font-size:14px">'+(n.open?'–':'+')+'</text>';
  out+='</g>';if(n.open)n.children.forEach(nodes);}
 nodes(root);g.innerHTML=out;
 [].forEach.call(g.querySelectorAll('.nd'),function(el){el.onclick=function(ev){el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},450);var n=byId[el.getAttribute('data-id')];if(ev.target.tagName==='text'&&ev.offsetX>0&&el.querySelector('text:last-child')===ev.target&&n.children.length){n.open=!n.open;}sel=n;draw();panel(n);};el.ondblclick=function(){var n=byId[el.getAttribute('data-id')];n.open=!n.open;draw();};});
 apply();}
function panel(n){var ev=evBy[n.id]||[],h='<div class="eyebrow">'+esc(n.kind)+'</div><h2 class="mt8">'+esc(n.label)+'</h2>';
 if(n.screen)h+='<p class="small mt8"><a href="screens/'+n.screen+'">Open mockup: '+n.screen+' →</a></p>';
 if(!ev.length)h+='<p class="small muted mt12">Group node. Select a step to see its events. Double-click to collapse.</p>';
 D.channels.forEach(function(c){var list=ev.filter(function(e){return e.channel===c});if(!list.length)return;h+='<div class="chh"><span class="leg" style="background:'+COL[c]+'"></span>'+esc(c)+'</div>';
  list.forEach(function(e){if(e.status==='proposed')h+='<div class="slot"><div class="row between"><span class="nm">'+esc(e.name)+'</span><span class="chip ok" style="height:20px;font-size:10.5px">proposed</span></div><div class="meta">'+esc(e.id)+' · to '+esc(e.audience)+' · when '+esc(e.trigger)+'</div><div class="mt8">'+esc(e.copy)+'</div></div>';
   else h+='<div class="slot blank"><div class="row between"><span class="nm" style="color:#9a5b00">Empty slot</span><span class="chip warn" style="height:20px;font-size:10.5px">blank</span></div><div class="meta">'+esc(e.id)+' · Michael to fill, or write “none”</div><textarea rows="2" data-e="'+e.id+'" placeholder="Name · audience · copy">'+(e.copy.indexOf('[Michael')===0?'':esc(e.copy))+'</textarea></div>';});});
 h+='<div class="hr"></div><p class="xs muted">Legend: filled dot = proposed event, dashed ring = empty slot. Edits stay in this browser until you click “Download my edits”.</p>';
 var pn=document.getElementById('panel');pn.innerHTML=h;
 [].forEach.call(pn.querySelectorAll('textarea'),function(ta){ta.oninput=function(){var e=D.events.filter(function(x){return x.id===ta.getAttribute('data-e')})[0];e.copy=ta.value;e.status=ta.value.trim()?'filled by Michael':'blank';};});}
var s=0.62,tx=30,ty=20;function apply(){document.getElementById('vp').setAttribute('transform','translate('+tx+','+ty+') scale('+s+')');}
var wrap=document.getElementById('wrap'),drag=null;
wrap.addEventListener('wheel',function(e){e.preventDefault();var r=wrap.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,k=Math.exp(-e.deltaY*0.0015),ns=Math.min(2.5,Math.max(0.2,s*k));tx=mx-(mx-tx)*ns/s;ty=my-(my-ty)*ns/s;s=ns;apply();},{passive:false});
wrap.addEventListener('mousedown',function(e){if(e.target.closest('.nd')||e.target.closest('button'))return;drag={x:e.clientX-tx,y:e.clientY-ty};wrap.classList.add('drag');});
window.addEventListener('mousemove',function(e){if(!drag)return;tx=e.clientX-drag.x;ty=e.clientY-drag.y;apply();});
window.addEventListener('mouseup',function(){drag=null;wrap.classList.remove('drag');});
function fit(){var b=document.getElementById('vp').getBBox(),r=wrap.getBoundingClientRect();s=Math.max(0.45,Math.min((r.width-40)/b.width,(r.height-40)/b.height,1.1));tx=20-b.x*s;ty=20-b.y*s;apply();}
document.getElementById('zi').onclick=function(){s*=1.2;apply()};document.getElementById('zo').onclick=function(){s/=1.2;apply()};document.getElementById('zf').onclick=fit;
document.getElementById('ex').onclick=function(){D.nodes.forEach(function(n){n.open=true});draw();fit();};
document.getElementById('dl').onclick=function(){var out={channels:D.channels,nodes:D.nodes.map(function(n){return {id:n.id,parent:n.parent,label:n.label,screen:n.screen,kind:n.kind}}),events:D.events};var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));a.download='events-edited.json';a.click();};
sel=byId.i02_fail;draw();fit();panel(byId.i02_fail);
