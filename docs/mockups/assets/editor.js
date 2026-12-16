/* Foliostead editor mockup: inline editing, floating format bar, photo popover, page controls. */
(function(){
var d=document,$=function(i){return d.getElementById(i);};
var pg=$('pg'),stage=$('stage'),cv=$('cv'),img=$('pgimg'),phone=$('phone'),hint=$('hint'),fmt=$('fmt'),fmtk=$('fmtk'),colors=$('fmtcolors'),pop=$('phpop'),pk=$('pkgrid'),cropbar=$('cropbar'),saved=$('saved'),thumbs=$('thumbs');
if(!pg)return;
var zoom=1,cur=6,mode='desk',fig=null,active=null,scale=1;
function T(m){if(window.fsToast)window.fsToast(m);}
function list(){return [].slice.call(thumbs.querySelectorAll('.edth'));}
function renumber(){var l=list();l.forEach(function(b,i){b.querySelector('span').textContent=i+1;});$('pgn').innerHTML='<b>'+(l.indexOf(thumbs.querySelector('.edth.on'))+1)+'</b> / '+l.length;}
function fit(){if(mode!=='desk')return;var w=cv.clientWidth-64,h=cv.clientHeight-100;scale=Math.min(w/1056,h/816)*zoom;stage.style.transform='scale('+scale+')';stage.style.left=Math.round((cv.clientWidth-1056*scale)/2)+'px';stage.style.top=Math.round(Math.max(18,(cv.clientHeight-70-816*scale)/2))+'px';$('zl').textContent=zoom===1?'Fit':Math.round(zoom*100)+'%';place();}
function showPage(btn){list().forEach(function(b){b.classList.toggle('on',b===btn);});var n=+btn.dataset.page;cur=n;hideFmt();closePh();
 if(n===6){pg.hidden=false;img.hidden=true;hint.hidden=true;}else{pg.hidden=true;img.hidden=false;img.src='../assets/pdf/ed-'+(n<10?'0':'')+n+'.jpg';hint.hidden=false;}
 renumber();btn.scrollIntoView({block:'nearest'});}
function step(k){var l=list(),i=l.indexOf(thumbs.querySelector('.edth.on'))+k;if(i<0||i>=l.length){T(i<0?'First page':'Last page');return;}showPage(l[i]);}
/* saved indicator */
var st;pg.addEventListener('input',function(){saved.innerHTML='Saving…';clearTimeout(st);st=setTimeout(function(){saved.innerHTML='<svg class="i" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12 5 5L20 7"/></svg> Saved';},700);});
/* floating format toolbar */
function place(){if(!active||!fmt.classList.contains('show'))return;var s=window.getSelection(),r=null;
 if(s.rangeCount&&!s.isCollapsed&&active.contains(s.anchorNode))r=s.getRangeAt(0).getBoundingClientRect();if(!r||!r.width)r=active.getBoundingClientRect();
 var w=fmt.offsetWidth,x=Math.max(8,Math.min(window.innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-fmt.offsetHeight-12;if(y<44)y=r.bottom+12;fmt.style.left=x+'px';fmt.style.top=y+'px';}
function showFmt(el){active=el;fmtk.textContent=el.dataset.kind||'Text';fmt.classList.add('show');colors.hidden=true;place();}
function hideFmt(){fmt.classList.remove('show');active=null;}
pg.addEventListener('focusin',function(e){var el=e.target.closest('[contenteditable]');if(el){closePh();showFmt(el);}});
pg.addEventListener('focusout',function(){setTimeout(function(){var a=d.activeElement;if(!a||!a.closest||!a.closest('[contenteditable]'))hideFmt();},150);});
d.addEventListener('selectionchange',place);
fmt.addEventListener('mousedown',function(e){e.preventDefault();});
fmt.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!active)return;var c=b.dataset.cmd,col=b.dataset.color;
 if(col){var s=window.getSelection();if(s.isCollapsed)active.style.color=col;else d.execCommand('foreColor',false,col);colors.hidden=true;fmt.querySelector('.fmtc').style.background=col;return;}
 if(c==='bold'||c==='italic'||c==='justifyLeft'||c==='justifyCenter'){if(c.indexOf('justify')===0)active.style.textAlign=c==='justifyCenter'?'center':'left';else d.execCommand(c);place();return;}
 if(c==='smaller'||c==='bigger'){var fs=parseFloat(getComputedStyle(active).fontSize);active.style.fontSize=Math.round(fs*(c==='bigger'?1.08:0.92))+'px';place();return;}
 if(c==='color'){colors.hidden=!colors.hidden;return;}
 if(c==='link'){var s2=window.getSelection();if(s2.isCollapsed){T('Select text to link');return;}d.execCommand('createLink',false,'#');T('Link added');return;}
 if(c==='rewrite'){T('Rewrite suggestion · 3 cr');return;}
});
/* photo popover */
function closePh(){pop.classList.remove('open');pk.hidden=true;if(fig)fig.classList.remove('sel');}
function openPh(f){hideFmt();if(fig&&fig!==f)fig.classList.remove('sel');fig=f;f.classList.add('sel');var r=f.getBoundingClientRect();pop.classList.add('open');pk.hidden=true;
 var x=Math.max(8,Math.min(window.innerWidth-pop.offsetWidth-8,r.left+r.width/2-pop.offsetWidth/2)),y=r.top+12;pop.style.left=x+'px';pop.style.top=y+'px';}
pg.addEventListener('click',function(e){var f=e.target.closest('.edph');if(!f||e.target.closest('figcaption'))return;if(f.classList.contains('cropping'))return;openPh(f);});
pg.addEventListener('keydown',function(e){var f=e.target.closest&&e.target.closest('.edph');if(f&&e.target===f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPh(f);}});
pop.addEventListener('click',function(e){var b=e.target.closest('[data-ph],[data-src]');if(!b||!fig)return;
 if(b.dataset.src){fig.querySelector('img').src=b.dataset.src;fig.classList.remove('empty');fig.querySelector('img').style.objectPosition='';closePh();T('Photo swapped');return;}
 var a=b.dataset.ph;
 if(a==='swap'){pk.hidden=!pk.hidden;return;}
 if(a==='crop'){startCrop();return;}
 if(a==='upload'){T('Upload: pick a file (originals 2400 px+)');return;}
 if(a==='caption'){var c=fig.querySelector('figcaption');c.hidden=!c.hidden;T(c.hidden?'Caption hidden':'Caption shown');return;}
 if(a==='remove'){fig.classList.add('empty');closePh();T('Photo removed · click the slot to add one');return;}
});
/* crop / reposition */
var drag=null;
function startCrop(){pop.classList.remove('open');fig.classList.add('cropping');cropbar.hidden=false;var i=fig.querySelector('img');i.dataset.x=i.dataset.x||50;i.dataset.y=i.dataset.y||50;i.dataset.z=i.dataset.z||1;}
function endCrop(){if(!fig)return;fig.classList.remove('cropping','sel');cropbar.hidden=true;T('Crop saved');}
cropbar.addEventListener('click',function(e){if(e.target.closest('[data-ph="done"]'))endCrop();});
pg.addEventListener('pointerdown',function(e){var f=e.target.closest('.edph.cropping');if(!f)return;e.preventDefault();var i=f.querySelector('img');drag={i:i,x:e.clientX,y:e.clientY,ox:+i.dataset.x,oy:+i.dataset.y};});
window.addEventListener('pointermove',function(e){if(!drag)return;var i=drag.i,nx=Math.max(0,Math.min(100,drag.ox-(e.clientX-drag.x)/3)),ny=Math.max(0,Math.min(100,drag.oy-(e.clientY-drag.y)/3));i.dataset.x=nx;i.dataset.y=ny;i.style.objectPosition=nx+'% '+ny+'%';});
window.addEventListener('pointerup',function(){drag=null;});
pg.addEventListener('wheel',function(e){var f=e.target.closest('.edph.cropping');if(!f)return;e.preventDefault();var i=f.querySelector('img'),z=Math.max(1,Math.min(2.5,(+i.dataset.z||1)-e.deltaY*0.001));i.dataset.z=z;i.style.transform='scale('+z+')';},{passive:false});
/* page / view controls */
d.addEventListener('click',function(e){
 var t=e.target.closest('[data-page]');if(t&&thumbs.contains(t)){showPage(t);return;}
 var L=e.target.closest('[data-lay]');if(L){pg.className='pg lay-'+L.dataset.lay;[].forEach.call(d.querySelectorAll('[data-lay]'),function(x){x.classList.toggle('on',x===L);});T('Layout: '+L.title);return;}
 var b=e.target.closest('[data-ed]');if(!b){if(fig&&!e.target.closest('.edph,#phpop,#cropbar'))closePh();return;}
 var a=b.dataset.ed;
 if(a==='undo'||a==='redo'){var ok=d.execCommand(a);T(ok?(a==='undo'?'Undone':'Redone'):'Nothing to '+a);return;}
 if(a==='zin'){zoom=Math.min(2,zoom+0.15);fit();return;}
 if(a==='zout'){zoom=Math.max(0.5,zoom-0.15);fit();return;}
 if(a==='fit'){zoom=1;fit();return;}
 if(a==='desk'||a==='phone'){mode=a;stage.hidden=a==='phone';phone.hidden=a!=='phone';hint.hidden=true;if(a==='desk'){fit();if(cur!==6)hint.hidden=false;}hideFmt();closePh();return;}
 if(a==='prev'){step(-1);return;}if(a==='next'){step(1);return;}
 var on=thumbs.querySelector('.edth.on');
 if(a==='add'||a==='dup'){var c=on.cloneNode(true);c.classList.remove('on','hid');if(a==='add'){c.querySelector('img').src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2262%22%3E%3Crect width=%2280%22 height=%2262%22 fill=%22%23FAF8F3%22/%3E%3C/svg%3E';}on.after(c);showPage(c);T(a==='add'?'Blank page added':'Page duplicated');return;}
 if(a==='hide'){on.classList.toggle('hid');T(on.classList.contains('hid')?'Page hidden in the book':'Page shown');return;}
 if(a==='del'){var l=list();if(l.length<2)return;var n=l[l.indexOf(on)+1]||l[l.indexOf(on)-1];on.remove();showPage(n);T('Page deleted');return;}
});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){hideFmt();closePh();if(fig&&fig.classList.contains('cropping'))endCrop();if(d.activeElement&&d.activeElement.blur)d.activeElement.blur();}
 if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!(d.activeElement&&d.activeElement.isContentEditable)&&!e.target.closest('input,textarea')){step(e.key==='ArrowRight'?1:-1);}});
window.addEventListener('resize',fit);
new ResizeObserver(fit).observe(cv);
fit();
})();
