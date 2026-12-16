/* Foliostead mockups: shared behaviours (sidebar, tooltips, tabs, toasts, popovers). No build step. */
(function(){
var d=document;
function toast(m){var t=d.getElementById('fs-toast');if(!t){t=d.createElement('div');t.id='fs-toast';t.className='toast fs-toast';t.setAttribute('role','status');d.body.appendChild(t);}t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show');},2600);}
window.fsToast=toast;
var ds=d.querySelector('.ds');
function sideKey(){return (ds&&ds.dataset.sideKey)||'fs-side';}
if(ds){var v=null;try{v=localStorage.getItem(sideKey());}catch(e){}if(v===null)v=ds.dataset.sideDefault||'open';if(v==='collapsed')ds.classList.add('collapsed');}
function markCur(){var items=d.querySelectorAll('.side a.it');if(!items.length)return;var path=location.pathname.split('/').pop();var h=location.hash||'';var best=null;
 items.forEach(function(a){var p=(a.getAttribute('href')||'').split('#');if(p[0]===path&&p[1]&&('#'+p[1])===h)best=a;});
 if(!best)items.forEach(function(a){var p=(a.getAttribute('href')||'').split('#');if(!best&&p[0]===path&&!p[1])best=a;});
 if(!best)return;items.forEach(function(a){a.classList.toggle('cur',a===best);});}
function activate(tab){var g=tab.closest('[data-tabs]');if(!g)return;g.querySelectorAll('[data-tab]').forEach(function(t){var on=t===tab;t.classList.toggle('on',on);t.setAttribute('aria-selected',on?'true':'false');});
 var sel=g.dataset.tabs;if(!sel)return;var scope=d.querySelector(sel);if(!scope)return;var k=tab.dataset.tab;
 scope.querySelectorAll('[data-pane]').forEach(function(p){var ks=p.dataset.pane.split(' ');p.hidden=p.hasAttribute('data-only')?ks.indexOf(k)<0:!(k==='all'||ks.indexOf(k)>=0);});
 var empty=scope.querySelector('[data-empty]');if(empty){var any=[].some.call(scope.querySelectorAll('[data-pane]'),function(p){return !p.hidden;});empty.hidden=any;}}
function fromHash(){markCur();var h=(location.hash||'').slice(1);if(!h)return;var t=d.querySelector('[data-tab="'+h+'"]');if(t)activate(t);}
window.addEventListener('hashchange',fromHash);
function closePops(except){d.querySelectorAll('.pop.open:not([data-manual])').forEach(function(p){if(p!==except)p.classList.remove('open');});}
d.addEventListener('click',function(e){
 var a=e.target.closest('a[href]');
 if(a&&!a.matches('[data-toast],[data-tab],[data-pop],[data-copy],[data-dismiss],[data-clear]')&&a.getAttribute('href')!=='#'&&a.target!=='_blank'){var u=new URL(a.href,location.href);
  if(u.pathname===location.pathname&&!u.hash){e.preventDefault();if(location.hash){history.pushState(null,'',u.pathname);var f=d.querySelector('[data-tabs][data-hash] [data-tab]');if(f)activate(f);markCur();}else{window.scrollTo({top:0,behavior:'smooth'});toast('You’re on this page');}return;}}
 var el=e.target.closest('[data-act],[data-clear],[data-pick-rows] tr.opt,[data-tab],[data-pop],[data-pick] > *,.tg,.ib,[data-toast],[data-copy],[data-dismiss],a[href="#"]');
 if(!el){if(!e.target.closest('.pop'))closePops();return;}
 if(el.matches('[data-clear]')){e.preventDefault();d.querySelectorAll(el.dataset.clear).forEach(function(x){x.remove();});if(el.dataset.toast)toast(el.dataset.toast);return;}
 if(el.matches('tr.opt')){el.parentElement.querySelectorAll('tr.opt').forEach(function(r){r.classList.toggle('on',r===el);});return;}
 if(el.matches('[data-act="side"]')){ds.classList.toggle('collapsed');try{localStorage.setItem(sideKey(),ds.classList.contains('collapsed')?'collapsed':'open');}catch(x){}return;}
 if(el.matches('[data-act="menu"]')){ds&&ds.classList.toggle('menu-open');return;}
 if(el.matches('[data-tab]')){e.preventDefault();activate(el);if(el.dataset.tab&&el.closest('[data-tabs][data-hash]'))history.replaceState(null,'','#'+el.dataset.tab);markCur();return;}
 if(el.matches('[data-pop]')){e.preventDefault();var p=d.getElementById(el.dataset.pop);if(p){var o=!p.classList.contains('open');closePops();p.classList.toggle('open',o);el.setAttribute('aria-expanded',o?'true':'false');}return;}
 if(el.parentElement&&el.parentElement.matches('[data-pick]')){if(el.classList.contains('on')){toast(el.dataset.toast||'Already selected');return;}[].forEach.call(el.parentElement.children,function(c){c.classList.toggle('on',c===el);});if(el.dataset.toast)toast(el.dataset.toast);return;}
 if(el.matches('.tg')){el.classList.toggle('on');el.setAttribute('aria-checked',el.classList.contains('on')?'true':'false');if(el.dataset.toast)toast(el.dataset.toast);return;}
 if(el.matches('.ib')){e.preventDefault();var on=!el.classList.contains('tip-on');d.querySelectorAll('.ib.tip-on').forEach(function(x){x.classList.remove('tip-on');});el.classList.toggle('tip-on',on);return;}
 if(el.matches('[data-copy]')){e.preventDefault();toast('Copied: '+el.dataset.copy);return;}
 if(el.matches('[data-dismiss]')){e.preventDefault();var t=el.closest(el.dataset.dismiss);if(t)t.remove();if(el.dataset.toast)toast(el.dataset.toast);return;}
 if(el.matches('[data-toast]')){e.preventDefault();toast(el.dataset.toast);return;}
 if(el.matches('a[href="#"]')){e.preventDefault();toast('Not part of this mockup');return;}
});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){closePops();d.querySelectorAll('.ib.tip-on').forEach(function(x){x.classList.remove('tip-on');});}});
d.querySelectorAll('.tg').forEach(function(t){t.setAttribute('role','switch');t.setAttribute('tabindex','0');t.setAttribute('aria-checked',t.classList.contains('on')?'true':'false');});
fromHash();
})();
