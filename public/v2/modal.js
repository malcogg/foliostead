/* Foliostead v2: one reusable centered modal. FModal.open({title, body, actions, wide, onOpen, onClose}).
   body: HTML string or (el)=>void. actions: [{label, kind:'pri'|'ghost'|'danger', onClick(m), close:true}].
   Esc, backdrop click and the × close it. Focus is trapped inside and restored on close. Nothing is sent anywhere. */
(function(){
  var stack=[];
  var FOC='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
  function open(o){
    o=o||{};
    var prev=document.activeElement;
    var back=el('div','fm-back'+(o.light||document.body.classList.contains('v2p')?' fm-light':''));
    var box=el('div','fm-box'+(o.wide?' wide':''));
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    var tid='fm-t-'+Math.random().toString(36).slice(2,8);
    box.setAttribute('aria-labelledby',tid);
    var head=el('div','fm-head');
    var t=el('h2','fm-title');t.id=tid;t.textContent=o.title||'';
    var x=el('button','fm-x','&times;');x.type='button';x.setAttribute('aria-label','Close');
    head.appendChild(t);head.appendChild(x);
    var body=el('div','fm-body');
    var foot=el('div','fm-foot');
    box.appendChild(head);box.appendChild(body);box.appendChild(foot);
    back.appendChild(box);document.body.appendChild(back);
    document.documentElement.classList.add('fm-lock');
    var m={el:box,body:body,foot:foot,title:t,closed:false,
      close:function(){if(m.closed)return;m.closed=true;back.classList.remove('on');document.removeEventListener('keydown',key,true);
        setTimeout(function(){back.remove()},180);stack.splice(stack.indexOf(m),1);
        if(!stack.length)document.documentElement.classList.remove('fm-lock');
        try{prev&&prev.focus&&prev.focus()}catch(e){} if(o.onClose)o.onClose(m)},
      set:function(n){ /* replace content: {title, body, actions} */
        if(n.title!=null)t.textContent=n.title;
        body.innerHTML='';if(typeof n.body==='function')n.body(body,m);else body.innerHTML=n.body||'';
        foot.innerHTML='';(n.actions||[]).forEach(function(a){var b=el('button','fm-btn '+(a.kind||'ghost'),a.label);b.type='button';if(a.id)b.id=a.id;
          b.addEventListener('click',function(){if(a.onClick)a.onClick(m,b);if(a.close)m.close()});foot.appendChild(b)});
        foot.hidden=!(n.actions&&n.actions.length);
        setTimeout(function(){var f=box.querySelector('[autofocus]')||foot.querySelector('.fm-btn.pri')||x;try{f.focus({preventScroll:true})}catch(e){}},30);
      }};
    function key(e){
      if(stack[stack.length-1]!==m)return;
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();m.close();return}
      if(e.key==='Tab'){var f=[].slice.call(box.querySelectorAll(FOC)).filter(function(n){return n.offsetParent!==null});if(!f.length)return;
        var a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
    }
    document.addEventListener('keydown',key,true);
    x.addEventListener('click',function(){m.close()});
    back.addEventListener('mousedown',function(e){if(e.target===back)m.close()});
    stack.push(m);
    m.set(o);
    requestAnimationFrame(function(){back.classList.add('on')});
    if(o.onOpen)o.onOpen(m);
    return m;
  }
  function closeAll(){stack.slice().forEach(function(m){m.close()})}
  window.FModal={open:open,closeAll:closeAll,top:function(){return stack[stack.length-1]||null}};
})();
