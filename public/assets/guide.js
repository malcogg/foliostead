/* Guided tour. Starts on the homepage and continues in the workspace. */
(function(){
  var KEY='fsTour';
  var path=location.pathname;
  var home=path==='/'||path==='/index-mosaic.html';
  var dash=path==='/dashboard'||path==='/guide'||path==='/dashboard.html';
  if(!home&&!dash)return;
  var page=home?'home':'dash';
  var q=new URLSearchParams(location.search);
  var force=path==='/guide'||q.get('guide')==='1';
  var restart=q.get('tour')==='1';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEPS=[
    {page:'home',title:'Take the tour',body:'Start here. A few clicks walk the homepage, then the real workspace: the share link, the QR code, the PDF, the 3D brochure, the leads, and a showing.',spot:'.m-hero h1'},
    {page:'home',title:'The brochure',body:'This is 1660 S Highway A1A #122, a Jupiter home listed by Matthew Pfohl. The pages, the 360° look-around, and the PDF are what a client receives.',spot:'.m-visual'},
    {page:'home',title:'One workspace',body:'Paste a listing, publish the brochure, then the 3D view, the leads, the showing, and the follow-up. You will open this same app in a moment.',spot:'#tourWin',click:'#tourTabs [data-t="brochure"]'},
    {page:'home',title:'Tiny home builders',body:'16ft Studio by Simplify Further is a real builder listing, rendered as a brochure. Harbor & Pine on that demo is a fictional brand kit, so you can see a second look on the same model.',spot:'#demoBuilder',click:'[data-demo="builders"]'},
    {page:'home',title:'Active Life Properties',body:'Special thanks to Active Life Properties. Matthew Pfohl’s finished brochures, 1660 S Highway A1A #122 and 220 Lake Shore DR #1008, are the agent sample. The brochure is a Foliostead sample, not an official Active Life document.',spot:'#demoAgent',click:'[data-demo="agents"]'},
    {page:'home',title:'Open the workspace',body:'Next is the live demo workspace. We load the Active Life sample for you. A normal visit still starts empty, at 0 credits.',next:'Open the workspace',go:'/dashboard?guide=1#listings'},
    {page:'dash',hash:'listings',title:'The sample listing',body:'The finished brochures are Matthew Pfohl’s: 1660 S Highway A1A #122 and 220 Lake Shore DR #1008. Nothing was fetched from their site.',spot:'#list .m-li',run:function(){return window.FS&&window.FS.sample()}},
    {page:'dash',hash:'brochures',title:'A link you can send',body:'Every brochure gets its own unguessable share link. Send this. It is not a guessable address.',spot:'#shareCard',run:function(){return window.FS&&window.FS.showBrochure()}},
    {page:'dash',hash:'brochures',title:'QR code',body:'The same brochure prints a QR on the back page, for a sign, a flyer, or an open house.',spot:'#qrCard'},
    {page:'dash',hash:'brochures',title:'The print PDF',body:'Fourteen pages, letter size, ready to download. This file is the 1660 S Highway A1A #122 sample.',spot:'#pdfCard'},
    {page:'dash',hash:'tour3d',title:'The 3D brochure',body:'The same listing has its own 3D link. The page-turn brochure and the 3D brochure are two different URLs.',spot:'#open3d'},
    {page:'dash',hash:'leads',title:'Leads',body:'When a buyer requests info, they land here. These names are made up so you can see the inbox.',spot:'#leadsFull',run:function(){return window.FS&&window.FS.showLeads()}},
    {page:'dash',hash:'showings',title:'A showing',body:'Jordan M. asked for Saturday at 10. You pick the day and confirm. Still sample data.',spot:'#showFull'},
    {page:'dash',title:'That’s the loop',body:'Brochure, link, QR, PDF, 3D, leads, showing. Close this and the sample stays on screen. A fresh visit starts empty, at 0 credits.',next:'Done'}
  ];
  var firstDash=0;while(STEPS[firstDash]&&STEPS[firstDash].page!=='dash')firstDash++;
  function read(){
    try{var s=JSON.parse(sessionStorage.getItem(KEY)||'');if(s&&typeof s.i==='number')return s}catch(e){}
    return {i:0,hide:false};
  }
  function write(s){try{sessionStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  var st=read();
  if(restart){st={i:0,hide:false};write(st)}
  if(force){if(st.i<firstDash)st.i=firstDash;st.hide=false;write(st)}
  var i=st.i;
  var card,pill,busy=false,spotted=null;

  function clearSpot(){if(spotted){spotted.classList.remove('fs-spot');spotted=null}}
  function spot(sel){
    clearSpot();
    if(!sel)return;
    var el=document.querySelector(sel);
    if(!el)return;
    spotted=el;
    el.classList.add('fs-spot');
    try{el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}catch(e){}
  }
  function paint(){
    var s=STEPS[i];
    card.querySelector('h2').textContent=s.title;
    card.querySelector('p').textContent=s.body;
    card.querySelector('.fs-count').textContent=(i+1)+' / '+STEPS.length;
    card.querySelector('.fs-bar i').style.width=Math.round(((i+1)/STEPS.length)*100)+'%';
    card.querySelector('.fs-next').textContent=s.next||(i===STEPS.length-1?'Done':'Next');
    card.querySelector('.fs-back').hidden=i===0;
    document.body.classList.add('fs-on');
  }
  function enter(){
    var s=STEPS[i];
    var btn=card.querySelector('.fs-next');
    busy=true;btn.disabled=true;
    var job;
    try{job=s.run?s.run():null}catch(e){job=null}
    Promise.resolve(job).then(function(){
      if(s.click){var n=document.querySelector(s.click);if(n)n.click()}
      if(s.hash&&location.hash!=='#'+s.hash)location.hash=s.hash;
      requestAnimationFrame(function(){
        var el=s.spot?document.querySelector(s.spot):null;
        if(el&&el.closest&&el.closest('#linkSheet')){if(window.FS&&window.FS.openLinks)window.FS.openLinks()}
        else if(window.FS&&window.FS.closeLinks)window.FS.closeLinks();
        spot(s.spot);
      });
    }).catch(function(){
      card.querySelector('p').textContent='This step could not load. Go back, or refresh and try again.';
    }).then(function(){busy=false;btn.disabled=false});
  }
  function show(n){
    i=Math.max(0,Math.min(STEPS.length-1,n));
    write({i:i,hide:false});
    pill.hidden=true;
    card.hidden=false;
    paint();
    enter();
  }
  function hide(){
    clearSpot();
    card.hidden=true;
    pill.hidden=false;
    document.body.classList.remove('fs-on');
    write({i:i,hide:true});
  }
  function next(){
    if(busy)return;
    var s=STEPS[i];
    if(s.go){write({i:i+1,hide:false});location.href=s.go;return}
    if(i>=STEPS.length-1){hide();return}
    var nxt=STEPS[i+1];
    if(nxt.page!==page){write({i:i+1,hide:false});location.href=nxt.page==='home'?'/':'/dashboard?guide=1#'+(nxt.hash||'listings');return}
    show(i+1);
  }
  function back(){
    if(busy||i===0)return;
    var prev=STEPS[i-1];
    if(prev.page!==page){write({i:i-1,hide:false});location.href=prev.page==='home'?'/':'/dashboard?guide=1#'+(prev.hash||'listings');return}
    show(i-1);
  }

  card=document.createElement('aside');
  card.className='fs-guide';
  card.setAttribute('role','dialog');
  card.setAttribute('aria-label','Guided tour');
  card.hidden=true;
  card.innerHTML='<div class="fs-top"><span class="fs-kicker">Guided tour</span><button type="button" class="fs-x" aria-label="Close tour">×</button></div><div class="fs-bar" aria-hidden="true"><i></i></div><h2></h2><p></p><div class="fs-row"><button type="button" class="fs-back">Back</button><span class="fs-count"></span><button type="button" class="fs-next">Next</button></div>';
  pill=document.createElement('button');
  pill.type='button';pill.className='fs-pill';pill.textContent='Guided tour';pill.hidden=true;
  document.body.appendChild(card);
  document.body.appendChild(pill);
  card.querySelector('.fs-x').addEventListener('click',hide);
  card.querySelector('.fs-next').addEventListener('click',next);
  card.querySelector('.fs-back').addEventListener('click',back);
  pill.addEventListener('click',function(){
    var step=STEPS[i];
    if(page==='home'&&(!step||step.page!=='home')){show(0);return}
    if(step&&step.page!==page){location.href=step.page==='home'?'/?tour=1':'/dashboard?guide=1#'+(step.hash||'listings');return}
    show(i);
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!card.hidden)hide()});

  var step=STEPS[i]||STEPS[0];
  if(page==='home'){
    if(restart)show(0);
    else pill.hidden=false;
  }else if(force||(!st.hide&&step.page==='dash')){
    show(Math.max(i,firstDash));
  }
  window.FSTour={open:function(){write({i:0,hide:false});if(page!=='home')location.href='/?tour=1';else show(0)},close:hide};
})();
