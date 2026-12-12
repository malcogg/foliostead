/* Foliostead dashboard. New-user empty state, with optional sample data from the homepage tour. Nothing is sent or stored on a server. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const Q=new URLSearchParams(location.search);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches||Q.has('shot')||Q.get('shot')==='1';
const KEY='foliostead-demo-v1';
const toast=(t)=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)};
const DEMO='Demo only. Nothing is saved or sent.';

const L=[
 {id:'a1a',kind:'a1a3d',addr:'1660 S Highway A1A #122',meta:'Jupiter, FL · 2 bd + den · 2 ba · 2,200 sq ft',px:'$1.435M',img:'assets/listings/a1a-122/living.webp',shot:'assets/listings/a1a-122/pool.webp',pagesDir:'brochure-demo/out/web/a1a-122',pdf:'brochure-demo/out/a1a-122.pdf',real:1,trade:'Agent',pages:14,eta:8,fields:[
  ['got','Retrieved','Address','1660 S Highway A1A #122, Jupiter'],
  ['got','Retrieved','Price','$1,435,000'],
  ['got','Retrieved','Beds, baths, size','Designed as 3 bedrooms, set up as 2 bedrooms and a den · 2 baths · 2,200 sq ft'],
  ['got','Retrieved','Built','1996'],
  ['got','Retrieved','MLS','R11132447'],
  ['got','Retrieved','Listed by','Matthew Pfohl, Active Life Properties, LLC'],
  ['got','Retrieved','Photos','The finished A1A set'],
  ['miss','Missing','Floor plan','No file. That page is left out of the book.']
 ]},
 {id:'lake',kind:'ls3d',addr:'220 Lake Shore DR #1008',meta:'Lake Park, FL · 3 bd + den · 3 full + 1 half · 2,232 sq ft',px:'$1.895M',img:'assets/listings/lake-shore-1008/living.webp',shot:'assets/listings/lake-shore-1008/water.webp',pagesDir:'brochure-demo/out/web/lake-shore-1008',pdf:'brochure-demo/out/lake-shore-1008.pdf',real:1,trade:'Agent',pages:15,eta:8,fields:[
  ['got','Retrieved','Address','220 Lake Shore DR #1008, Lake Park'],
  ['got','Retrieved','Price','$1,895,000'],
  ['got','Retrieved','Beds, baths, size','3 bedrooms plus a den · 3 full baths and 1 half bath · 2,232 sq ft'],
  ['got','Retrieved','Built','2025'],
  ['got','Retrieved','MLS','B26102093'],
  ['got','Retrieved','Listed by','Matthew Pfohl, Active Life Properties, LLC'],
  ['got','Retrieved','Photos','The finished Lake Shore set'],
  ['miss','Missing','Floor plan','No file. That page is left out of the book.']
 ]}
];

const defaultKit=()=>({name:'',paper:'#F6F5F1',ink:'#0C0D0F',accent:'#FF5A1F'});
const blank=()=>({listings:false,brochure:false,leads:false,url:'',i:0,flip:'',d3:'',flip16:'',kit:defaultKit()});
function loadState(){
  try{localStorage.removeItem(KEY)}catch(e){}
  if(Q.get('demo')==='full'){return {listings:true,brochure:true,leads:true,url:'https://activelifeproperties.com',i:0,flip:'',d3:'',flip16:'',kit:defaultKit()}}
  return blank();
}
let state=loadState();
const save=()=>{};
const sel=()=>L[state.i]||L[0];

/* ---- views / chrome ---- */
const NAV_FOR={tour3d:'brochures'};
function meta(){
  const v=view;
  if(v==='overview') return {a:'Overview',b:'Welcome',chip:state.listings||state.brochure?'In progress':'New workspace',soon:!state.brochure,b1:'Preview',b2:state.brochure?'Open brochure':'Get started'};
  if(v==='listings') return {a:'Listings',b:state.manual?'Enter details':state.listings?sel().addr:'Get started',chip:state.brochure&&sel().real?'Ready':state.listings?'Draft':'New',ok:state.brochure&&sel().real,b1:'Preview',b2:state.brochure&&sel().real?'Open brochure':'Generate'};
  if(v==='brochures') return state.brochure
    ? {a:'Brochures',b:sel().addr+(state.kit.name.trim()?' · '+state.kit.name.trim():''),chip:'Published',ok:1,b1:'Download PDF',b2:'Share'}
    : {a:'Brochures',b:'None yet',chip:'New',soon:1,b1:'Preview',b2:'New brochure'};
  if(v==='tour3d') return state.brochure
    ? {a:'Brochures',b:sel().addr+' · 360° view',chip:'360° live',ok:1,b1:'Add Matterport',b2:'Publish'}
    : {a:'Brochures',b:'360° view',chip:'New',soon:1,b1:'Add Matterport',b2:'Publish'};
  if(v==='leads') return state.leads
    ? {a:'Leads',b:sel().addr,chip:'3 new',b1:'Export CSV',b2:'Add lead'}
    : {a:'Leads',b:'All listings',chip:'None yet',soon:1,b1:'Export CSV',b2:'Add lead'};
  if(v==='showings') return state.leads
    ? {a:'Showings',b:'New showing',chip:'Scheduling',b1:'Calendar',b2:'Confirm'}
    : {a:'Showings',b:'None yet',chip:'New',soon:1,b1:'Calendar',b2:'Confirm'};
  if(v==='auto') return {a:'Automations',b:state.brochure?sel().addr+' follow-up series':'Follow-up series',chip:'Coming soon',soon:1,b1:'Preview',b2:'Turn on'};
  if(v==='brand') return {a:'Brand kit',b:state.kit.name.trim()||'Not set',chip:'This visit',b1:'Preview',b2:'Edit'};
  if(v==='wallet') return {a:'Wallet',b:'0 credits',chip:'New account',soon:1,b1:'Export CSV',b2:'Add money'};
  if(v==='usage') return {a:'Usage',b:'This month',chip:'Sample data',soon:1,b1:'Export CSV',b2:'Add money'};
  if(v==='keys') return {a:'API keys / MCP',b:'3 keys',chip:'Sample data',soon:1,b1:'Test call',b2:'Create key'};
  return {a:'Overview',b:'Welcome',chip:'New workspace',soon:1,b1:'Preview',b2:'Get started'};
}
let view='overview';
function setChip(t,cls){const c=$('#chip');c.className='m-chip'+(cls?' '+cls:'');c.querySelector('span').textContent=t}
function setView(v){
  if(!['overview','listings','brochures','tour3d','leads','showings','auto','brand','wallet','usage','keys'].includes(v)) v=state.listings&&Q.get('demo')==='full'?'listings':'overview';
  view=v;const m=meta();
  $$('.m-pane').forEach(p=>{const on=p.dataset.v===v;p.hidden=!on;p.classList.toggle('on',on)});
  const nav=NAV_FOR[v]||v;
  $$('.m-nav-i').forEach(n=>n.classList.toggle('on',n.dataset.n===nav));
  $('#crumbA').textContent=m.a;$('#crumbB').textContent=m.b;
  setChip(m.chip,m.ok?'ok':m.soon?'soon':'');
  $('#b1').textContent=m.b1;$('#b2').textContent=m.b2;
  $('#panes').scrollTop=0;
  if(v==='leads'&&state.leads)$$('#leadsFull [data-count]').forEach(tick);
  if(v!=='brochures')closeLinks();
  closeNav();
}
function tick(el){const to=+el.dataset.count;if(RM){el.textContent=to;return}el.textContent='0';let n=0;const s=performance.now();(function f(t){const p=Math.min((t-s)/700,1);el.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(f)})(s)}
addEventListener('hashchange',()=>setView(location.hash.slice(1)));

function closeNav(){document.body.classList.remove('nav-open');const b=$('#burger');if(!b)return;b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open menu')}
function openLinks(){
  const s=$('#linkSheet'),b=$('#openLinks');
  if(!s)return;
  closeNav();
  s.classList.add('open');
  s.inert=false;
  s.setAttribute('aria-hidden','false');
  document.body.classList.add('links-open');
  if(b)b.setAttribute('aria-expanded','true');
}
function closeLinks(){
  const s=$('#linkSheet'),b=$('#openLinks');
  if(s){s.classList.remove('open');s.inert=true;s.setAttribute('aria-hidden','true')}
  document.body.classList.remove('links-open');
  if(b)b.setAttribute('aria-expanded','false');
}
$('#burger').addEventListener('click',()=>{closeLinks();const o=document.body.classList.toggle('nav-open');$('#burger').setAttribute('aria-expanded',String(o));$('#burger').setAttribute('aria-label',o?'Close menu':'Open menu')});
const sideBtn=$('#sideCollapse');
function setSide(collapsed){
  document.body.classList.toggle('side-collapsed',collapsed);
  if(!sideBtn)return;
  sideBtn.setAttribute('aria-expanded',collapsed?'false':'true');
  sideBtn.title=collapsed?'Expand sidebar':'Collapse sidebar';
  sideBtn.setAttribute('aria-label',sideBtn.title);
  try{sessionStorage.setItem('fs-side',collapsed?'1':'0')}catch(e){}
}
if(sideBtn){
  try{if(sessionStorage.getItem('fs-side')==='1'&&matchMedia('(min-width:900px)').matches)setSide(true)}catch(e){}
  sideBtn.addEventListener('click',()=>setSide(!document.body.classList.contains('side-collapsed')));
}
$('#scrim').addEventListener('click',()=>{closeNav();closeLinks()});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeNav();closeLinks()}});
const openLinksBtn=$('#openLinks'),closeLinksBtn=$('#closeLinks');
if(openLinksBtn)openLinksBtn.addEventListener('click',openLinks);
if(closeLinksBtn)closeLinksBtn.addEventListener('click',closeLinks);

/* ---- paint empty / full ---- */
function paint(){
  document.body.classList.toggle('has-listings',state.listings);
  document.body.classList.toggle('has-brochure',state.brochure);
  document.body.classList.toggle('has-leads',state.leads);
  $('#url').value=state.url||'';
  const showSample=!!state.listings && !state.manual;
  $('#foundRow').hidden=!showSample;
  const manual=$('#manualRow');if(manual)manual.hidden=!state.manual;
  const found=$('#found');if(found)found.textContent=L.length+' '+(L.length===1?'listing':'listings');
  $('#listEmpty').hidden=showSample||!!state.manual;
  if(showSample)drawList();
  if(state.manual){const box=$('#manualReview');if(box)box.innerHTML=reviewBlock(MANUAL_REVIEW)}
  paintJobs();
  drawPages();
  $('#broEmpty').hidden=state.brochure;$('#broFull').hidden=!state.brochure;
  $('#d3Empty').hidden=state.brochure;$('#d3Full').hidden=!state.brochure;
  $('#leadsEmpty').hidden=state.leads;$('#leadsFull').hidden=!state.leads;
  $('#showEmpty').hidden=state.leads;$('#showFull').hidden=!state.leads;
  writeKitForm();
  applyKit();
  // checklist
  $$('#steps .step').forEach(s=>{
    const done=s.dataset.step==='listings'?state.listings:s.dataset.step==='brochure'?state.brochure:state.leads||state.brochure;
    s.classList.toggle('done',done);
    const btn=s.querySelector('a');
    if(s.dataset.step==='listings'){btn.textContent=done?'View':'Start';btn.href='#listings'}
    if(s.dataset.step==='brochure'){btn.textContent=done?'Open brochure':'Open listings';btn.href=done?'#brochures':'#listings'}
    if(s.dataset.step==='leads'){btn.textContent=done&&state.brochure?'Open brochures':'Open brochures';btn.href='#brochures'}
  });
  applyLinks();
  if(state.brochure&&(!state.flip||!state.d3)){
    ensureLinks().then(()=>paint()).catch(()=>toast('Could not create a share link. Try again.'));
  }
  if(view) setView(view);
}

function shortLink(path){
  if(!path)return 'Creating link…';
  const slug=path.split('/').pop()||'';
  return 'foliostead.app/b/'+slug.slice(0,10)+'…';
}
function wireShare(card,label,path){
  const full=path?('https://www.foliostead.app'+path):'';
  const open=card?(card.matches&&card.matches('a')?card:card.querySelector('a')):null;
  if(open){if(path){open.href=path;open.onclick=null}else open.onclick=(e)=>e.preventDefault()}
  if(label){label.textContent=shortLink(path);label.title=full}
  const btn=card&&card.querySelector('[data-copy-link]');
  if(btn){
    btn.disabled=!path;
    btn.onclick=(e)=>{
      e.preventDefault();e.stopPropagation();
      if(!full)return;
      const done=()=>toast('Link copied');
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(full).then(done,done);
      else done();
    };
  }
}
window.wireShare=wireShare;
function applyLinks(){
  const item=sel();
  const path=(item&&item.path)||'';
  state.flip=path;state.d3=path;
  const card=$('#shareCard'),label=$('#shareUrl'),flip=$('#openFlipbook'),d3=$('#open3d');
  const pdf=$('#pdfCard');
  if(pdf&&item&&item.pdf){pdf.href=item.pdf;const small=pdf.querySelector('small');if(small)small.textContent='PDF · '+item.pages+' pages'}
  const shot=$('#d3shot');
  if(shot&&item&&(item.shot||item.img)){shot.src=item.shot||item.img;shot.alt=item.addr}
  const hold=(el)=>{if(!el)return;el.onclick=(e)=>e.preventDefault()};
  wireShare(card,label,path);
  if(flip){if(path){flip.href=path;flip.onclick=null}else hold(flip)}
  if(d3){if(state.d3){d3.href=state.d3;d3.onclick=null}else hold(d3)}
}
window.applyLinks=applyLinks;

async function mintKind(kind){
  const r=await fetch('/api/flipbook',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind})});
  if(!r.ok)throw new Error('mint');
  const j=await r.json();
  if(!j.path||typeof j.path!=='string'||!j.path.startsWith('/b/'))throw new Error('mint');
  return j.path;
}
window.mintKind=mintKind;
const mints=new Map();
function ensureLinks(item){
  item=item||sel();
  const kind=item&&item.kind;
  if(!kind)return Promise.resolve();
  if(item.path){state.flip=item.path;state.d3=item.path;return Promise.resolve(item.path)}
  if(mints.has(kind))return mints.get(kind);
  const job=mintKind(kind).then(path=>{
    item.path=path;
    if(!state.flip||sel()===item){state.flip=path;state.d3=path}
    return path;
  }).catch(e=>{mints.delete(kind);throw e});
  mints.set(kind,job);
  return job;
}
window.ensureLinks=ensureLinks;

/* ---- listings ---- */
const MANUAL_REVIEW=[
  ['miss','Missing','Address','Not entered'],
  ['miss','Missing','Price','Not entered'],
  ['miss','Missing','Photos','None uploaded'],
  ['miss','Missing','Floor plan','No file'],
  ['miss','Missing','Description','Not entered']
];
function reviewBlock(rows){
  return '<div class="review"><div class="m-lab">What we have</div>'+rows.map(function(r){
    return '<div class="rv-row"><span class="rv rv-'+r[0]+'">'+esc(r[1])+'</span><div><b>'+esc(r[2])+'</b><div class="val">'+esc(r[3])+'</div></div></div>';
  }).join('')+'</div>';
}
const BLOCKED=/(^|\.)((zillow|realtor|redfin|homes)\.com)$/i;
function hostOf(u){try{return new URL(u.startsWith('http')?u:'https://'+u).hostname}catch(e){return ''}}
function drawList(){
  const picked=state.picked||{};
  $('#list').innerHTML=L.map((l,i)=>`<div class="m-li-row"><input type="checkbox" class="pick" data-i="${i}" ${picked[i]?'checked':''} aria-label="Select ${esc(l.addr)}"><button type="button" class="m-li${i===state.i?' sel':''}" data-i="${i}"><img src="${l.img}" alt="" width="64" height="46"><div><b>${esc(l.addr)}</b><small>${esc(l.meta)}</small><span class="trade">${esc(l.trade)}</span></div><span class="px">${esc(l.px)}</span></button></div>`).join('');
  const all=$('#selAll');
  if(all){all.checked=!!L.length&&L.every((_,i)=>picked[i]);all.indeterminate=!all.checked&&L.some((_,i)=>picked[i])}
}
function drawPages(){
  const empty=!state.listings;
  const l=empty?null:sel();
  if(empty){$('#thumbs').innerHTML='<div class="ph"></div>'.repeat(8);$('#pgcount').textContent='0 of 10 max';return}
  const nShow=Math.min(8,l.pages||8);
  $('#thumbs').innerHTML=l.pagesDir?Array.from({length:nShow},(_,k)=>k+1).map(n=>`<img src="${l.pagesDir}/p${n}.jpg" alt="Brochure page ${n}" loading="lazy">`).join(''):'<div class="ph"></div>'.repeat(l.pages||6);
  $('#pgcount').textContent=(l.pages||0)+' of 10 max';
}
function openItem(i){
  const item=L[i];
  if(!item)return;
  state.i=i;
  drawList();
  drawPages();
  if(item.path){state.flip=item.path;state.d3=item.path}
  if(view==='listings'){$('#crumbB').textContent=item.addr;setChip(state.brochure&&item.real?'Ready':'Draft',state.brochure&&item.real?'ok':'')}
  applyLinks();
  FModal.open({
    title:item.addr,
    light:true,
    wide:true,
    body:'<p>'+esc(item.trade)+' · '+esc(item.meta)+'</p>'+reviewBlock(item.fields)+'<p>Retrieved facts stay as they were pulled. A line marked written was not on the page. A missing price, size, or photo stays missing.</p>',
    actions:[{label:'Generate brochure',kind:'pri',close:true,onClick:()=>queueJobs([i])}]
  });
}
$('#list').addEventListener('click',e=>{
  if(e.target.closest('.pick'))return;
  const b=e.target.closest('.m-li');
  if(b)openItem(+b.dataset.i);
});
$('#list').addEventListener('change',e=>{
  const box=e.target.closest('.pick');
  if(!box)return;
  state.picked=state.picked||{};
  if(box.checked)state.picked[+box.dataset.i]=true;else delete state.picked[+box.dataset.i];
  const all=$('#selAll');
  if(all){all.checked=L.every((_,i)=>state.picked[i]);all.indeterminate=!all.checked&&L.some((_,i)=>state.picked[i])}
});
const selAll=$('#selAll');
if(selAll)selAll.addEventListener('change',()=>{
  state.picked={};
  if(selAll.checked)L.forEach((_,i)=>{state.picked[i]=true});
  drawList();
});

function clearJobs(){
  state.jobs=[];
  if(jobTimer){clearInterval(jobTimer);jobTimer=null}
}
function findListings(fromSample){
  const b=$('#find');
  if(b.dataset.busy)return Promise.resolve();
  if(fromSample&&state.listings&&!state.manual)return Promise.resolve();
  const typed=($('#url').value||'').trim();
  if(!fromSample && !typed){toast('Paste a URL, enter it yourself, or try the sample.');return Promise.resolve()}
  if(!fromSample && BLOCKED.test(hostOf(typed))){toast('Paste a page you own, or try the sample. We don’t import Zillow, Realtor, Redfin, or Homes.com.');return Promise.resolve()}
  b.dataset.busy=1;b.textContent='Scanning…';
  if(fromSample)$('#url').value='https://activelifeproperties.com';
  return new Promise(function(resolve){
    const go=()=>{delete b.dataset.busy;b.textContent='Find & Import';
      state.manual=false;state.listings=true;state.url=$('#url').value.trim()||'https://activelifeproperties.com';state.i=0;state.picked={};
      clearJobs();save();
      $('#result').innerHTML='';paint();resolve();};
    if(RM) go(); else setTimeout(go,900);
  });
}
$('#find').addEventListener('click',()=>findListings(false));
$('#url').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();findListings(false)}});
$('#trySample').addEventListener('click',()=>findListings(true));
$('#enterSelf').addEventListener('click',()=>{state.url=($('#url').value||'').trim();state.manual=true;state.listings=false;state.picked={};clearJobs();save();$('#result').innerHTML='';paint()});

/* ---- generate ---- */
let jobTimer=null;
function paintJobs(){
  const col=$('#jobCol'),box=$('#jobs'),time=$('#jobTime');
  const jobs=state.jobs||[];
  if(col)col.hidden=!jobs.length;
  if(!box)return;
  box.innerHTML=jobs.map(j=>{
    const left=j.state==='done'?0:Math.max(1,Math.ceil((j.eta||8)*(1-j.pct/100)));
    const label=j.state==='done'?'Ready':(j.pct<45?'Reading the page':'Laying out the brochure');
    return `<div class="job"><b>${esc(j.name)}</b><small>${label}${j.state==='done'?'':' · About '+left+' second'+(left===1?'':'s')}</small><div class="bar"><i style="width:${Math.round(j.pct)}%"></i></div></div>`;
  }).join('');
  if(!time)return;
  const working=jobs.filter(j=>j.state==='working');
  if(!jobs.length)time.textContent='';
  else if(!working.length)time.textContent='Done';
  else{
    const left=Math.max.apply(null,working.map(j=>Math.max(1,Math.ceil((j.eta||8)*(1-j.pct/100)))));
    time.textContent='About '+left+' second'+(left===1?'':'s');
  }
}
function showJobResult(){
  const done=(state.jobs||[]).filter(j=>j.state==='done');
  if(!done.length)return;
  const bits=done.map(j=>{
    const item=L[j.i];
    const path=j.path||(item&&item.path);
    if(item&&item.real&&path)return `<a class="m-btn-s pri" href="#brochures">Open brochure</a><a class="m-btn-s" href="${path}" target="_blank" rel="noopener">Open brochure ↗</a>`;
    return `<span class="m-btn-s">${esc(item?item.addr:'Brochure')} · ${item&&item.pages?item.pages:6}-page sample</span>`;
  }).join('');
  $('#result').innerHTML=`<div class="m-card m-result"><div><b>Brochure job finished <span class="m-sample">sample</span></b><small>Demo. Nothing was saved.</small></div><div class="acts">${bits}</div></div>`;
}
function finishJob(j){
  const item=L[j.i];
  if(!item||!item.real){showJobResult();return}
  state.i=j.i;
  ensureLinks(item).then(path=>{j.path=path||item.path;state.brochure=true;save();paint();showJobResult()}).catch(()=>toast('Could not create a share link. Try again.'));
}
function queueJobs(indexes){
  state.jobs=state.jobs||[];
  let added=0;
  indexes.forEach(i=>{
    if(state.jobs.some(j=>j.i===i&&(j.state==='working'||j.state==='done')))return;
    const item=L[i];
    if(!item)return;
    state.jobs.push({i,name:item.addr,pct:0,eta:item.eta||8,state:'working'});
    added++;
  });
  if(!added){toast('That brochure is already in the queue.');return}
  paintJobs();
  if(!jobTimer)jobTimer=setInterval(tickJobs,RM?40:250);
}
function tickJobs(){
  let live=false;
  (state.jobs||[]).forEach(j=>{
    if(j.state!=='working')return;
    live=true;
    const step=RM?50:100/(((j.eta||8)*1000)/250);
    j.pct=Math.min(100,j.pct+step);
    if(j.pct>=100){j.state='done';j.pct=100;finishJob(j)}
  });
  paintJobs();
  if(!live&&jobTimer){clearInterval(jobTimer);jobTimer=null}
}
function chosenIndexes(){
  const picked=state.picked||{};
  const ix=L.map((_,i)=>i).filter(i=>picked[i]);
  return ix.length?ix:(state.listings?[state.i]:[]);
}
function generate(){
  if(view!=='listings'){location.hash='#listings';return}
  if(state.manual){toast('Nothing is imported yet. Try the sample to generate a brochure.');return}
  if(!state.listings){toast('Find & Import first, or try the sample.');return}
  queueJobs(chosenIndexes());
}
$('#goGen').addEventListener('click',generate);

/* ---- top buttons ---- */
const B1={
  overview:()=>location.hash='#listings',
  listings:()=>state.brochure&&sel().real&&(sel().path||state.flip)?window.open(sel().path||state.flip,'_blank','noopener'):toast('Preview is available after you generate the sample brochure.'),
  brochures:()=>state.brochure&&sel().pdf?window.open(sel().pdf,'_blank'):location.hash='#listings',
  tour3d:()=>toast('Pasting a Matterport link is coming soon.'),
  leads:()=>toast(state.leads?DEMO:'No leads to export yet.'),
  showings:()=>toast(DEMO),
  auto:()=>toast('Automations are coming soon.'),
  brand:()=>{if(!state.brochure){toast('Generate a brochure to see this kit on the cover.');return}location.hash='#brochures';spI=0;showFrame()},
  wallet:()=>toast(DEMO),
  usage:()=>toast(DEMO),
  keys:()=>toast('Test call OK (demo). Nothing was sent or charged.')
};
const B2={
  overview:()=>location.hash=state.brochure?'#brochures':'#listings',
  listings:generate,
  brochures:()=>state.brochure&&state.flip?(navigator.clipboard&&navigator.clipboard.writeText('https://www.foliostead.app'+state.flip),toast('Share link copied')):location.hash='#listings',
  tour3d:()=>state.brochure?toast('Published (demo).'):location.hash='#listings',
  leads:()=>state.leads?toast(DEMO):loadLeads(),
  showings:()=>state.leads?$('#schOk').click():loadLeads(),
  auto:()=>toast('Automations are coming soon.'),
  brand:()=>{$('#kitNameIn').focus()},
  wallet:()=>{const el=document.getElementById('broBuy');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})},
  usage:()=>{location.hash='#wallet'},
  keys:()=>toast('New key created (demo). Real keys are shown once.')
};
$('#b1').addEventListener('click',()=>B1[view]&&B1[view]());
$('#b2').addEventListener('click',()=>B2[view]&&B2[view]());

/* ---- leads sample ---- */
function loadLeads(){state.leads=true;save();paint();toast('Sample leads loaded. Names are made up.');}
function showBrochure(){
  if(state.brochure&&state.flip&&state.d3)return Promise.resolve();
  state.listings=true;state.url='https://activelifeproperties.com';state.i=0;state.brochure=true;
  return ensureLinks().then(function(){paint()});
}
window.FS={sample:function(){return findListings(true)},showBrochure:showBrochure,showLeads:loadLeads,openLinks:openLinks,closeLinks:closeLinks};
$$('[data-load-leads]').forEach(b=>b.addEventListener('click',loadLeads));

/* ---- brochure spread (same spreads as the tour) ---- */
const SP=[[2,3],[4,5],[6,7]];let spI=0;
/* v2.1: v2.js can swap the sample brochure per plan (Free shows the 6-page 16ft Studio) */
function spCfg(){
  if(window.V2_SPREAD)return window.V2_SPREAD;
  const item=sel();
  const pairs=[];
  const total=(item&&item.pages)||14;
  for(let n=2;n+1<=total;n+=2)pairs.push([n,n+1]);
  return {list:pairs.length?pairs:SP,dir:(item&&item.pagesDir?item.pagesDir+'/':'brochure-demo/out/web/a1a-122/'),total};
}
function frames(){const C=spCfg();return [{cover:1}].concat(C.list.map(pair=>({pair})))}
function showFrame(){
  const L=frames();if(!L.length)return;
  spI=(spI%L.length+L.length)%L.length;
  const frame=L[spI],cover=$('#broCover'),sp=$('#spread');
  if(frame.cover){cover.hidden=false;sp.hidden=true;$('#spLbl').textContent='Cover';paintCover();return}
  cover.hidden=true;sp.hidden=false;
  const C=spCfg(),S=frame.pair;
  $('#spL').src=`${C.dir}p${S[0]}.jpg`;$('#spR').src=`${C.dir}p${S[1]}.jpg`;
  $('#spL').alt='Brochure page '+S[0];$('#spR').alt='Brochure page '+S[1];
  $('#spLbl').textContent=`${S[0]}–${S[1]} / ${C.total}`;
}
function spread(d){
  const prev=frames()[spI];
  const L=frames();spI=((spI+d)%L.length+L.length)%L.length;const sp=$('#spread');
  if(RM||frames()[spI].cover||(prev&&prev.cover)){showFrame();return}
  sp.classList.remove('flip');void sp.offsetWidth;sp.classList.add('flip');setTimeout(showFrame,330);
}
[['spPrev',-1],['spNext',1]].forEach(([id,d])=>{const b=$('#'+id);b.addEventListener('click',()=>spread(d));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();spread(d)}})});

/* ---- showings scheduler (same as the tour) ---- */
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],TIMES=['8:00 AM','10:00 AM','12:00 PM','2:00 PM','5:00 PM'];
let sd='Sat',st='10:00 AM';
const HEAT=[[0,0,1,0,1,2,1],[1,1,1,1,1,3,2],[0,1,0,1,1,2,1],[0,0,0,0,1,1,0],[0,0,0,0,0,1,0]];
$('#heat').innerHTML=HEAT.map(r=>r.map(v=>`<i class="${['','m','h','x'][v]}"></i>`).join('')).join('')+'MTWTFSS'.split('').map(c=>`<em>${c}</em>`).join('');
function schDraw(){$('#days').innerHTML=DAYS.map(d=>`<button type="button" class="${d===sd?'on':''}" data-d="${d}">${d}</button>`).join('');
  $('#times').innerHTML=TIMES.map(t=>`<button type="button" class="${t===st?'on':''}" data-t="${t}">${t}</button>`).join('');
  const s=$('#sum');s.classList.remove('ok');s.textContent=`${sd}, ${st}`;$('#schOk').textContent='Confirm'}
schDraw();
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sd=b.dataset.d;schDraw()});
$('#times').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st=b.dataset.t;schDraw()});
$('#schCancel').addEventListener('click',()=>{sd='Sat';st='10:00 AM';schDraw()});
$('#schOk').addEventListener('click',()=>{const s=$('#sum');s.classList.add('ok');s.textContent=`Confirmed · ${sd}, ${st} (demo)`;$('#schOk').textContent='Confirmed ✓'});

/* ---- brand kit (this visit only) ---- */
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function hexOk(v){return /^#[0-9A-Fa-f]{6}$/.test(v||'')}
function writeKitForm(){
  const k=state.kit,a=document.activeElement;
  if(a!==$('#kitNameIn'))$('#kitNameIn').value=k.name;
  [['kitPaper','kitPaperHex',k.paper],['kitInk','kitInkHex',k.ink],['kitAccent','kitAccentHex',k.accent]].forEach(([pick,hex,val])=>{
    $('#'+pick).value=val;
    if(a!==$('#'+hex))$('#'+hex).value=val;
  });
}
function paintCover(){
  const k=state.kit,el=$('#broCover');if(!el)return;
  el.style.setProperty('--kpaper',k.paper);el.style.setProperty('--kink',k.ink);el.style.setProperty('--kaccent',k.accent);
  $('#coverBrand').textContent=k.name.trim()||'Your brand';
  $('#coverAddr').textContent=sel().addr;
  $('#coverPx').textContent=sel().px;
}
function applyKit(){
  const k=state.kit,page=$('#kitpage');
  page.style.setProperty('--kpaper',k.paper);page.style.setProperty('--kink',k.ink);page.style.setProperty('--kaccent',k.accent);
  $('#kitName').textContent=k.name.trim()||'Not set yet';
  $('#kitPrevTitle').textContent=k.name.trim()||'Your brochure';
  $('#kitPrevBrand').textContent=k.name.trim()||'Your brand';
  $('#kitChip').textContent='Brand kit: '+(k.name.trim()||'Not set');
  paintCover();
  if(state.brochure)showFrame();
}
function setKitColor(key,value){
  if(!hexOk(value))return;
  const next=value.toUpperCase();
  if(state.kit[key]===next)return;
  state.kit[key]=next;
  writeKitForm();applyKit();
}
$('#kitNameIn').addEventListener('input',()=>{state.kit.name=$('#kitNameIn').value.slice(0,60);applyKit()});
[['kitPaper','kitPaperHex','paper'],['kitInk','kitInkHex','ink'],['kitAccent','kitAccentHex','accent']].forEach(([pick,hex,key])=>{
  $('#'+pick).addEventListener('input',()=>setKitColor(key,$('#'+pick).value));
  $('#'+hex).addEventListener('input',()=>{const v=$('#'+hex).value.trim();if(hexOk(v))setKitColor(key,v)});
});

/* ---- reset ---- */
$('#resetDemo').addEventListener('click',()=>{
  try{localStorage.removeItem(KEY)}catch(e){}
  const u=new URL(location.href);u.searchParams.delete('demo');u.hash='#overview';
  location.replace(u.pathname+u.search+'#overview');
  state=blank();view='overview';paint();
});

/* ---- boot ---- */
view=location.hash.slice(1)||(Q.get('demo')==='full'?'listings':'overview');
paint();
