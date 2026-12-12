/* Foliostead v2 dashboard layer: plan levels (Free / Pay as you go / Power user), locked features,
   wallet + usage + API keys views, and every action as a centered modal (v2/modal.js).
   Sample data only. Nothing is sent, charged or stored anywhere except this browser's localStorage. */
(function(){
'use strict';
var LS='foliostead-v2-';
var mem={};
function ls(k,v){if(v===undefined)return Object.prototype.hasOwnProperty.call(mem,k)?mem[k]:null;mem[k]=v;return v}
function fmt(n){return Math.round(n).toLocaleString('en-US')}
function money(c){return '$'+(c/100).toFixed(2)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var Q2=new URLSearchParams(location.search);

/* ---------------- prices (credits; 1 credit = $0.01). Kept in one place so every quote matches pricing.html ---------------- */
var P={discover:9,import:16,page:15,premium:5,d3:40,nearby:66,copyBasic:10,copyPrem:40,rerender:25,pdf:25,hostMonth:30,lead:10,email:1,insights:10,domain:300,badge:10};
var PACKS=[{usd:10,cr:1000,bonus:0},{usd:20,cr:2100,bonus:5},{usd:50,cr:5500,bonus:10},{usd:100,cr:11500,bonus:15},{usd:250,cr:30000,bonus:20}];
function creditsFor(usd){var b=0;PACKS.forEach(function(p){if(usd>=p.usd)b=p.bonus});return {cr:Math.round(usd*100*(1+b/100)),bonus:b}}

/* ---------------- plan levels ---------------- */
var LOCK_ICON='<svg class="v2-lk" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
var FEATURES={
  pages20:{name:'Up to 20 pages',hint:'Free brochures are capped at 10 pages.'},
  premiumTpl:{name:'Premium templates',hint:'Premium designs add 5 credits a page.'},
  d3:{name:'3D / 360 view',hint:'Add a drag-to-look-around view for 40 credits.'},
  followups:{name:'Follow-up emails',hint:'Day 1, 3, 7 and 14 follow-ups, 1 credit each.'},
  domain:{name:'Custom domain',hint:'Use your own domain for 300 credits a month, badge included.'},
  badge:{name:'Remove the Foliostead badge',hint:'10 credits per brochure per month.'},
  printpdf:{name:'Print-ready PDF with bleed',hint:'25 credits per brochure.'},
  insights:{name:'Insights',hint:'Hot-lead score and per-page time, 10 credits a month.'},
  leads:{name:'All your leads',hint:'Free shows 5 leads a month. Leads 6 to 25 are saved but locked.'},
  autotopup:{name:'Auto top-up',hint:'Needs a saved card from your first top-up.'},
  live:{name:'More than 2 live brochures',hint:'Free keeps 2 live at once, archived after 30 days.'},
  team:{name:'Team seats',hint:'Agency features are planned for later, once agencies ask.'}
};
var PLANS={
 free:{label:'Free',short:'Free',sub:'200 free credits a month',
   strip:'200 free credits a month · up to 10 pages · 2 live brochures with badge · 5 leads revealed · 30 agent calls a day',
   locked:['pages20','premiumTpl','d3','followups','domain','badge','printpdf','insights','leads','autotopup','live','team'],
   maxPages:10,liveMax:2,live:1,callsDay:30,callsToday:12,
   split:{purchased:0,bonus:0,promo:81},promoNote:'of 200, resets Jan 1',
   ledger:[['Dec 1','Free monthly credits','—',200],['Dec 3','Discover listings on a URL','Claude',-P.discover],['Dec 3','Import 1 property · 16ft Studio','Claude',-P.import],['Dec 3','Generate brochure, 6 pages','Claude',-6*P.page],['Dec 7','Hosting (4 days)','Automatic',-4]],
   stats:[['119','Credits spent this month'],['1 of 2','Live brochures'],['8','Leads captured (5 shown)'],['12 / 30','Agent calls today']],
   byAction:[['Build (pages)',90],['Import',25],['Hosting',4]],
   byKey:[['Claude',115],['Automatic (hosting)',4]],
   brochure:['16ft Studio · Simplify Further',119,[['Build',90],['Import',25],['Hosting',4]]],
   keys:[{name:'Claude',k:'3f9a',scope:'generate',day:200,month:200,call:200,used:'115 this month · 12 / 30 calls today'}],
   autoTopup:false,alerts:[true,true,true],leadsShown:5,leadsTotal:8},
 payg:{label:'Pay as you go',short:'Pay as you go',sub:'Prepaid credits, from $10',
   strip:'Prepaid credits · up to 20 pages · premium, 3D, nearby · every lead · follow-ups · purchased credits never expire',
   locked:['team'],maxPages:20,liveMax:null,live:1,callsDay:null,
   split:{purchased:1855,bonus:100,promo:0},promoNote:'of 200 used, resets Jan 1',
   ledger:[['Dec 1','Free monthly credits','—',200],['Dec 2','Top-up $20 (+5% bonus)','Wallet',2100],['Dec 3','Discover listings on a URL','Claude',-P.discover],['Dec 3','Import 1 property · 1660 S Highway A1A #122','Claude',-P.import],['Dec 3','Generate brochure, 10 pages + nearby places','Claude',-(10*P.page+P.nearby)],['Dec 4','Hosting (4 days) · A1A #122','Automatic',-4],['Dec 5','Lead captured × 2 · A1A #122','Automatic',-2*P.lead],['Dec 5','Auto-reply emails × 2','Automatic',-2],['Dec 6','Re-render after edit (1 of 3 free)','Cursor',0],['Dec 6','3D / 360 view · A1A #122','Cursor',-P.d3],['Dec 7','Hosting (3 days) · A1A #122','Automatic',-3],['Dec 7','Lead captured × 1 · A1A #122','Automatic',-P.lead],['Dec 8','Print-ready PDF with bleed','Dashboard',-P.pdf]],
   stats:[['345','Credits spent this month'],['1','Live brochure'],['3','Leads captured'],['41','Agent calls']],
   byAction:[['Build (pages, 3D, nearby)',256],['Import',25],['Print-ready PDF',25],['Leads & emails',32],['Hosting',7]],
   byKey:[['Claude',241],['Cursor',40],['Dashboard',25],['Automatic (hosting, leads)',39]],
   brochure:['1660 S Highway A1A #122 · Active Life Properties',345,[['Build and extras',281],['Hosting, leads and emails',39],['Import',25]]],
   keys:[{name:'Claude',k:'3f9a',scope:'generate',day:500,month:2000,call:300,used:'241 this month'},{name:'Cursor',k:'b71c',scope:'generate',day:300,month:1000,call:200,used:'40 this month'},{name:'Website team',k:'09de',scope:'read-only',day:0,month:0,call:0,used:'leads and embed only'}],
   autoTopup:false,alerts:[true,true,true],leadsShown:8,leadsTotal:8},
 power:{label:'Power user',short:'Power user',sub:'High-balance credits user',
   strip:'Same prices as pay as you go, at volume · 23 live brochures · custom domain · auto top-up on · 5 API keys with caps',
   locked:['team'],maxPages:20,liveMax:null,live:23,callsDay:null,
   split:{purchased:24960,bonus:3500,promo:0},promoNote:'of 200 used, resets Jan 1',
   ledger:[['Dec 1','Auto top-up $100 (+15% bonus)','Wallet',11500],['Dec 1','Free monthly credits','—',200],['Dec 2','Generate 6 standard brochures','Claude',-6*281],['Dec 3','Custom domain · homes.harborpine.com','Dashboard',-P.domain],['Dec 4','Hosting (23 brochures, 4 days)','Automatic',-92],['Dec 5','Leads captured × 18','Automatic',-18*P.lead],['Dec 5','Follow-up emails × 64','Automatic',-64],['Dec 6','Generate 4 premium brochures (3D)','Cursor',-4*401],['Dec 6','Insights × 10 brochures','Dashboard',-10*P.insights],['Dec 7','Open alerts × 22','Automatic',-22],['Dec 7','Discover + import 14 properties','Listings sync',-(P.discover+14*P.import)],['Dec 8','Hosting (23 brochures, 3 days)','Automatic',-69]],
   stats:[['4,350','Credits spent this month'],['23','Live brochures'],['61','Leads captured'],['1,284','Agent calls']],
   byAction:[['Build (pages, premium, 3D, nearby)',3290],['Custom domain',300],['Leads & emails',266],['Import',233],['Hosting',161],['Insights',100]],
   byKey:[['Claude',1686],['Cursor',1604],['Dashboard',400],['Listings sync',233],['Automatic',427]],
   brochure:['1660 S Highway A1A #122 · Active Life Properties (premium)',511,[['Build and extras',401],['Hosting, leads, emails, Insights, alerts',110]]],
   keys:[{name:'Claude',k:'3f9a',scope:'publish',day:3000,month:20000,call:600,used:'1,686 this month'},{name:'Cursor',k:'b71c',scope:'generate',day:2000,month:10000,call:600,used:'1,604 this month'},{name:'Listings sync',k:'7d20',scope:'generate',day:500,month:3000,call:300,used:'233 this month'},{name:'Website team',k:'09de',scope:'read-only',day:0,month:0,call:0,used:'leads and embed only'},{name:'Zapier',k:'e113',scope:'send',day:100,month:1000,call:10,used:'64 emails this month'}],
   autoTopup:true,alerts:[true,true,true],leadsShown:8,leadsTotal:61}
};
/* the power-user ledger has history before December; its December rows sum against the current balance */
PLANS.power.final=28460;
var ORDER=['free','payg','power'];

var plan=ls('plan');if(!PLANS[plan])plan='payg';
if(Q2.get('plan')&&PLANS[Q2.get('plan')])plan=Q2.get('plan');
function P_(){return PLANS[plan]}
function W(){var w=ls('wallet-'+plan)||{};w.extra=w.extra||[];w.revealed=w.revealed||0;if(!w.keys)w.keys=[];if(w.auto==null)w.auto=false;if(!w.alerts)w.alerts=[false,false,false];if(!w.autoCfg)w.autoCfg={under:300,usd:20,cap:100};return w}
function saveW(w){ls('wallet-'+plan,w)}
function baseFinal(){return 0}
function balance(){return W().extra.reduce(function(a,r){return a+r[3]},0)}
function locked(f){return P_().locked.indexOf(f)>=0}
function today(){return 'Dec 8'}
function addRow(label,src,delta,kind){var w=W();w.extra.push([today(),label,src,delta,kind||'']);saveW(w);refresh()}

/* ---------------- ledger rendering ---------------- */
function ledgerRows(){
  var rows=W().extra.map(function(r){return r.slice()});
  var bal=balance(),out=[];
  for(var i=rows.length-1;i>=0;i--){var r=rows[i];out.push({d:r[0],a:r[1],s:r[2],c:r[3],b:bal,demo:true});bal-=r[3]}
  return out;
}
function credCell(c){return c===0?'<td class="num2 zero">Free</td>':c>0?'<td class="num2 pos">+'+fmt(c)+'</td>':'<td class="num2 neg">−'+fmt(-c)+'</td>'}

/* Brochure packs on the wallet. Same prices as the homepage. Does not add credits. */
var broN=1;
function broBuyHTML(){
  if(!window.FolioPrice)return '<p class="w-fine">Brochure packs did not load.</p>';
  var q=FolioPrice.quote(broN);
  function opt(key,small,price,sub){
    return '<button type="button" class="bro-opt" data-bro="'+key+'" aria-pressed="'+(q.key===key?'true':'false')+'"><small>'+small+'</small><b>'+price+'</b><span>'+sub+'</span></button>';
  }
  return '<div id="broBuy">'+
    '<div class="bro-opts" role="group" aria-label="Brochure packs">'+
      opt('1','1–3','$25','each')+
      opt('7','7-pack','$100','about $14.29 each')+
      opt('20','20-pack','$250','$12.50 each')+
      opt('50','50-pack','$500','$10 each · best rate')+
    '</div>'+
    '<div class="bro-step">'+
      '<button type="button" class="m-btn-s" data-bro="minus"'+(q.n<=1?' disabled':'')+'>Fewer</button>'+
      '<div><b id="broQty">'+esc(q.qtyLabel)+'</b><span id="broCover">'+esc(q.cover)+'</span></div>'+
      '<button type="button" class="m-btn-s" data-bro="plus"'+(q.atMax?' disabled':'')+'>Add more</button>'+
    '</div>'+
    '<div class="bro-sum" aria-live="polite">'+
      '<div><small>You pay</small><b id="broPay">'+q.payLabel+'</b></div>'+
      '<div><small>Each</small><b id="broEach">'+esc(q.eachLabel)+'</b></div>'+
      '<div><small>You save</small><b id="broSave">'+(q.save>0?q.saveLabel:'—')+'</b></div>'+
    '</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="m-btn-s pri" data-bro="ask">Request this pack</button><button type="button" class="m-btn-s" data-modal="refund">Request a refund</button></div>'+
    '<div class="bro-life"><div><b>Lifetime access · $799</b><span>One-time. Unlimited brochures, still made by hand. About the same as 80 brochures at $10. Not a pack size.</span></div><button type="button" class="m-btn-s" data-bro="life">Request lifetime access</button></div>'+
    '<p class="w-fine">Made and delivered by hand at launch. A pack is a one-time purchase, and brochures you have not used stay available. Demo only: nothing is charged.</p>'+
  '</div>';
}
function paintBroCard(){
  var root=document.getElementById('broBuy');
  if(!root||!window.FolioPrice)return false;
  var q=FolioPrice.quote(broN);
  root.querySelectorAll('.bro-opt').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.bro===q.key?'true':'false')});
  var qty=document.getElementById('broQty');if(qty)qty.textContent=q.qtyLabel;
  var cov=document.getElementById('broCover');if(cov)cov.textContent=q.cover;
  var pay=document.getElementById('broPay');if(pay)pay.textContent=q.payLabel;
  var each=document.getElementById('broEach');if(each)each.textContent=q.eachLabel;
  var save=document.getElementById('broSave');if(save)save.textContent=q.save>0?q.saveLabel:'—';
  var minus=root.querySelector('[data-bro="minus"]');if(minus)minus.disabled=q.n<=1;
  var plus=root.querySelector('[data-bro="plus"]');if(plus)plus.disabled=!!q.atMax;
  return true;
}
function onBro(k){
  if(!window.FolioPrice)return;
  if(k==='ask')return M.brochures('confirm');
  if(k==='life')return M.brochures(true);
  if(k==='plus')broN=FolioPrice.step(broN,1);
  else if(k==='minus')broN=FolioPrice.step(broN,-1);
  else broN=+k;
  if(!paintBroCard())renderWallet();
}

/* ---------------- views ---------------- */
function lockBtn(f,label){return '<button type="button" class="v2-lock" data-lock="'+f+'">'+LOCK_ICON+'<span>'+(label||FEATURES[f].name)+'</span></button>'}
function renderWallet(){
  var p=P_(),w=W(),b=balance(),sec=document.querySelector('.m-pane[data-v=wallet]');if(!sec)return;
  var extraCr=w.extra.reduce(function(a,r){return a+(r[4]==='topup'?r[3]:0)},0);
  var purchased=extraCr, spentExtra=w.extra.reduce(function(a,r){return a+(r[3]<0?r[3]:0)},0);
  var promo=0, bonus=0;
  /* spend order for demo actions: promo first, then purchased */
  var s=-spentExtra; var usePromo=Math.min(promo,s); promo-=usePromo; s-=usePromo; purchased-=s;
  var autoRow=locked('autotopup')
    ? '<div class="sw-row"><div><b>Top up automatically</b><small>Unlocks after your first top-up (needs a saved card).</small></div>'+lockBtn('autotopup','Locked')+'</div>'
    : '<div class="sw-row"><div><b>Top up automatically</b><small>'+(w.auto?'On':'Off')+' · under '+fmt(w.autoCfg.under)+' credits add $'+w.autoCfg.usd+' · cap $'+w.autoCfg.cap+'/mo</small></div><button type="button" class="switch" role="switch" aria-checked="'+w.auto+'" data-modal="auto" aria-label="Auto top-up settings"><i></i></button></div>';
  var th=[500,200,0];
  var al=th.map(function(t,i){return '<div class="sw-row"><div><b>Email me at '+t+' credits</b></div><button type="button" class="switch" role="switch" aria-checked="'+w.alerts[i]+'" data-modal="alerts" aria-label="Low-balance alert settings"><i></i></button></div>'}).join('');
  var led=ledgerRows();
  var rows=led.map(function(r){return '<tr class="v2-new"><td>'+r.d+'</td><td>'+esc(r.a)+'</td><td class="hide-s">'+esc(r.s)+'</td>'+credCell(r.c)+'<td class="num2 hide-s">'+fmt(r.b)+'</td></tr>'}).join('')||'<tr><td colspan="5" style="color:#6B6E73">No transactions yet. A new visit starts at 0 credits.</td></tr>';
  var low=b<500?'<div class="m-banner v2-warn" style="margin-top:12px">'+(b<=0?'Balance is empty. Brochures stay live and new leads queue until you top up.':'Low balance: '+fmt(b)+' credits. '+(locked('autotopup')?'Add money to keep building.':'Turn on auto top-up so you never run out.'))+'</div>':'';
  sec.innerHTML=
   '<div class="w-grid">'+
    '<div class="m-card w-bal"><div class="m-lab">Balance</div>'+
     '<div class="w-big"><b id="v2Bal">'+fmt(b)+'</b><span>credits</span></div><div class="w-sub">about '+money(b)+' · 1 credit = $0.01</div>'+
     '<div class="w-split"><div><small>Purchased</small><b>'+fmt(Math.max(purchased,0))+'</b><em>never expire</em></div><div><small>Bonus</small><b>'+fmt(bonus)+'</b><em>expires in 12 months</em></div><div><small>Free monthly</small><b>'+fmt(promo)+'</b><em>'+p.promoNote+'</em></div></div>'+
     low+'<div class="m-banner" style="margin-top:12px">If your balance hits zero, your brochures stay live and new leads queue until you top up. Nothing is lost.</div></div>'+
    '<div class="m-card" style="padding:18px"><div class="m-lab">Brochure packs <span>one-time</span></div>'+broBuyHTML()+'</div>'+
   '</div>'+
   '<div class="w-grid" style="margin-top:12px">'+
    '<div class="m-card" style="padding:18px"><div class="m-lab">Auto top-up <span class="m-sample">optional</span></div>'+autoRow+
     '<p class="w-fine">At most one automatic charge a day. If a charge fails we email you, retry after 3 days, and turn it off after 3 failures.</p>'+(locked('autotopup')?'':'<button type="button" class="m-btn-s" data-modal="auto" style="margin-top:4px">Edit auto top-up</button>')+'</div>'+
    '<div class="m-card" style="padding:18px"><div class="m-lab">Low-balance alerts</div>'+al+'<p class="w-fine">Your agent also sees a low-balance warning in every response, so it can tell you to add money.</p><button type="button" class="m-btn-s" data-modal="alerts" style="margin-top:4px">Edit alerts</button></div>'+
   '</div>'+
   '<div class="m-lab" style="margin-top:22px">Transaction ledger</div>'+
   '<div class="m-card" style="padding:6px 4px;overflow-x:auto"><table class="m-tbl w-led"><thead><tr><th>Date</th><th>Activity</th><th class="hide-s">Source</th><th class="num2">Credits</th><th class="num2 hide-s">Balance</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
   '<p class="pnote" style="margin-top:10px">Every visit is a new account and starts at 0 credits. Add money or generate a brochure and the rows show up here. Nothing is saved after you leave.</p>';
}
function bars(list){var max=list.reduce(function(a,x){return Math.max(a,x[1])},1),tot=list.reduce(function(a,x){return a+x[1]},0);
  return '<div class="bars">'+list.map(function(x){return '<div><span>'+esc(x[0])+'</span><i style="--w:'+(100*x[1]/tot).toFixed(1)+'%"></i><b>'+fmt(x[1])+'</b></div>'}).join('')+'</div>'}
function renderUsage(){
  var p=P_(),w=W(),sec=document.querySelector('.m-pane[data-v=usage]');if(!sec)return;
  var spent=-w.extra.reduce(function(a,r){return a+(r[3]<0?r[3]:0)},0);
  var stats=[[fmt(spent),'Credits spent this visit'],[state&&state.brochure?'1':'0','Live brochures'],[state&&state.leads?'1':'0','Lead lists loaded'],['0','Agent calls']];
  var st=stats.map(function(s){return '<div class="m-card m-stat"><b>'+s[0]+'</b><small>'+s[1]+'</small></div>'}).join('');
  var calls=p.callsDay?'<div class="m-card" style="padding:14px 18px;margin-top:12px"><div class="m-lab">Agent calls today <span>0 / '+p.callsDay+'</span></div><div class="v2-meter"><i style="width:0%"></i></div><p class="w-fine">The free plan allows 30 agent (MCP) calls a day per key. Pay as you go has no daily call limit beyond your own key caps.</p></div>':'';
  var spendList=w.extra.filter(function(r){return r[3]<0}).map(function(r){return [r[1],-r[3]]});
  sec.innerHTML='<div class="m-stats four">'+st+'</div><p class="pnote" style="margin:8px 0 0">A new visit starts at zero. These numbers are only what happened in this tab.</p>'+calls+
   '<div class="m-card" style="padding:18px;margin-top:14px"><div class="m-lab">Spent this visit</div>'+(spendList.length?bars(spendList):'<p class="w-fine">Nothing spent yet.</p>')+'</div>'+
   '<div class="m-card" style="padding:18px;margin-top:12px"><div class="m-lab">What did this brochure cost me?</div><p class="w-fine">'+(spent?'This visit has spent '+fmt(spent)+' credits ('+money(spent)+').':'No brochure charge yet. Generating one spends credits from the balance on this visit.')+'</p>'+
   (locked('insights')?'<div style="margin-top:12px">'+lockBtn('insights','Insights: hot-lead score and per-page time')+'</div>':'')+
   '<div style="margin-top:12px"><button type="button" class="m-btn-s" data-modal="export">Export CSV</button></div></div>';
}
function renderKeys(){
  var p=P_(),w=W(),sec=document.querySelector('.m-pane[data-v=keys]');if(!sec)return;
  var rows=w.keys.map(function(k,i){return '<tr><td><b>'+esc(k.name)+'</b><small>fs_live_••••'+k.k+'</small></td><td>'+k.scope+'</td><td class="num2">'+fmt(k.day)+'</td><td class="num2">'+fmt(k.month)+'</td><td class="num2 hide-s">'+fmt(k.call)+'</td><td class="hide-s">'+esc(k.used||'new')+'</td><td class="num2"><button type="button" class="m-btn-s" data-revoke="'+i+'">Revoke</button></td></tr>'}).join('')||'<tr><td colspan="7" style="color:#6B6E73">No keys yet. Create one to connect your agent.</td></tr>';
  sec.innerHTML='<div class="m-lab">API keys</div>'+
   '<div class="m-card" style="padding:6px 4px;overflow-x:auto"><table class="m-tbl w-keys"><thead><tr><th>Key</th><th>Scope</th><th class="num2">Daily cap</th><th class="num2">Monthly cap</th><th class="num2 hide-s">Per call</th><th class="hide-s">Used</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
   (p.callsDay?'<p class="pnote" style="margin-top:8px">Free plan: '+p.callsDay+' agent calls a day per key, promo credits only.</p>':'')+
   '<div class="w-grid" style="margin-top:12px"><div class="m-card" style="padding:18px"><div class="m-lab">Create a key</div>'+
    '<div class="kvl" style="margin-top:0"><div><span>Scope</span><span>read-only · generate · publish · send</span></div><div><span>Daily / monthly cap</span><span>500 / 2,000 credits (default)</span></div><div><span>Per-call max</span><span>300 credits (default)</span></div><div><span>Ask me to confirm above</span><span>200 credits (default)</span></div></div>'+
    '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button type="button" class="m-btn-s pri" data-modal="newkey">Create key</button><button type="button" class="m-btn-s" data-modal="testcall">Send a test call</button>'+(locked('team')?lockBtn('team','Team seats'):'')+'</div>'+
    '<p class="w-fine">Keys are shown once and stored hashed. When a cap is hit, your agent gets a clear error and you see it here.</p></div>'+
   '<div class="m-card" style="padding:18px"><div class="m-lab">Connect your agent</div><p style="color:#6B6E73;font-size:12.5px;margin:0 0 12px">Point Claude, ChatGPT, Cursor or any MCP client at <b style="color:#0C0D0F">foliostead.app/mcp</b>.</p><button type="button" class="m-btn-s pri" data-modal="connect">Connect your AI agent</button><p class="w-fine">Example config for the product concept. See <a class="text-link" href="agents.html">Build from your AI agent</a>.</p></div></div>';
}

/* leads table per plan */
var LEADS=[['Jordan M.','2 min ago',7,'Sat 10:00 AM','Hot','hot'],['Priya S.','41 min ago',5,'—','Requested info',''],['Marcus T.','Yesterday',3,'—','Opened',''],['Elena R.','Yesterday',6,'Sun 1:00 PM','Showing set','ok'],['Sam K.','2 days ago',8,'—','Requested info',''],['Dana W.','2 days ago',4,'—','Opened',''],['Chris L.','3 days ago',6,'Mon 5:00 PM','Requested showing',''],['Alex P.','4 days ago',2,'—','Opened','']];
function pv(n){var s='';for(var i=0;i<8;i++)s+='<i'+(i<n?' class="f"':'')+'></i>';return '<span class="m-pv">'+s+'</span>'+n+' / 8'}
function renderLeads(){
  var tb=document.querySelector('#leadsFull .m-tbl tbody');if(!tb)return;
  var p=P_(),w=W(),shown=Math.min(LEADS.length,p.leadsShown+w.revealed);
  tb.innerHTML=LEADS.map(function(l,i){
    if(i<shown)return '<tr><td><b>'+l[0]+'</b></td><td>'+l[1]+'</td><td>'+pv(l[2])+'</td><td class="hide-s">'+l[3]+'</td><td><span class="m-pill-s '+l[5]+'">'+l[4]+'</span></td></tr>';
    return '<tr class="v2-lockrow"><td><b class="v2-blur">Hidden buyer</b></td><td class="v2-blur">'+l[1]+'</td><td class="v2-blur">'+pv(l[2])+'</td><td class="hide-s v2-blur">••••</td><td><button type="button" class="v2-lock" data-reveal="'+i+'">'+LOCK_ICON+'<span>Unlock · '+P.lead+' cr</span></button></td></tr>';
  }).join('')+(p.leadsTotal>LEADS.length?'<tr><td colspan="5" style="color:#6B6E73">+ '+(p.leadsTotal-LEADS.length)+' more leads this month (sample)</td></tr>':'');
  var lockedN=LEADS.length-shown;
  var note=document.getElementById('v2LeadNote');
  if(!note){note=document.createElement('div');note.id='v2LeadNote';tb.closest('.m-card').insertAdjacentElement('beforebegin',note)}
  note.className=lockedN?'m-banner v2-warn':'';note.style.marginBottom=lockedN?'10px':'0';
  note.innerHTML=lockedN?LOCK_ICON+' <span>'+lockedN+' more leads are waiting. Free shows 5 leads a month; leads 6 to 25 are saved but locked. <button type="button" class="text-link" data-reveal="all">Unlock all for '+(lockedN*P.lead)+' credits</button></span>':'';
  var st=document.querySelectorAll('#leadsFull .m-stat b');
  if(st.length===3){var v=plan==='power'?[412,61,19]:[24,LEADS.length,3];st.forEach(function(b,i){b.dataset.count=v[i];b.textContent=v[i]})}
}

/* locks on existing views */
function spShow(){var C=window.V2_SPREAD||{list:[[2,3],[4,5],[6,7]],dir:'assets/tour/',total:8},S=C.list[0];var l=document.getElementById('spL'),r=document.getElementById('spR'),lb=document.getElementById('spLbl');if(!l)return;l.src=C.dir+'p'+S[0]+'.jpg';r.src=C.dir+'p'+S[1]+'.jpg';l.alt='Brochure page '+S[0];r.alt='Brochure page '+S[1];if(lb)lb.textContent=S[0]+'\u2013'+S[1]+' / '+C.total}
function decorate(){
  var p=P_();
  // sidebar lock badges
  [['auto','followups'],['brand',null]].forEach(function(x){var a=document.querySelector('.m-side a[data-n='+x[0]+']');if(!a)return;var e=a.querySelector('.v2-lk');if(e)e.remove();if(x[1]&&locked(x[1]))a.insertAdjacentHTML('beforeend',LOCK_ICON)});
  // automations pane
  var ap=document.querySelector('.m-pane[data-v=auto]');
  if(ap){var b=ap.querySelector('.v2-panelock');if(b)b.remove();if(locked('followups'))ap.insertAdjacentHTML('afterbegin','<div class="m-banner v2-panelock v2-warn" style="margin-bottom:14px">'+LOCK_ICON+' <span>Follow-up emails unlock with pay as you go (1 credit per email). '+'</span><button type="button" class="m-btn-s pri" data-lock="followups" style="margin-left:auto">Unlock</button></div>')}
  // 3D pane
  var d3=document.querySelector('#d3Full');
  if(d3){var c=d3.querySelector('.v2-panelock');if(c)c.remove();d3.classList.toggle('v2-dim',locked('d3'));if(locked('d3'))d3.insertAdjacentHTML('afterbegin','<div class="m-banner v2-panelock v2-warn" style="margin-bottom:12px">'+LOCK_ICON+' <span>3D / 360 views unlock with pay as you go (40 credits).</span><button type="button" class="m-btn-s pri" data-lock="d3" style="margin-left:auto">Unlock</button></div>')}
  // Free shows the 6-page 16ft Studio sample brochure. Other plans keep the finished A1A or Lake Shore book.
  var freeB=plan==='free',BF=document.getElementById('broFull');
  if(BF){
    if(!BF.dataset.orig){BF.dataset.orig=BF.querySelector('.m-mini').innerHTML;var sl=document.getElementById('spL'),sr=document.getElementById('spR'),sb=document.getElementById('spLbl');BF.dataset.sp=[sl.getAttribute('src'),sr.getAttribute('src'),sb.textContent].join('|')}
    var miniB=BF.querySelector('.m-mini');
    if(freeB&&BF.dataset.bro!=='sf'){
      window.V2_SPREAD={list:[[1,2],[3,4],[5,6]],dir:'brochure-demo/out/web/simplify-further/',total:6};
      miniB.innerHTML='<div class="m-card m-row" id="share16"><a href="#" target="_blank" rel="noopener"><div><small>Share link <span class="m-sample">sample</span></small><b id="share16url">Creating link…</b></div></a><button type="button" class="m-copy" data-copy-link aria-label="Copy share link"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg></button></div>'+
        '<div class="m-card m-row"><img src="brochure-demo/out/qr.png" alt="QR code" width="44" height="44" style="border-radius:6px;background:#fff;padding:3px"><div><small>QR code</small><b>On the back page</b></div></div>'+
        '<a class="m-card m-row" href="brochure-demo/out/16ft-studio--simplify-further.pdf" target="_blank" rel="noopener"><div><small>PDF · 6 pages</small><b>Download sample PDF ↗</b></div></a>'+
        '<a class="m-card m-row" id="open16" href="#" target="_blank" rel="noopener"><div><small>Web brochure</small><b>Open the 16ft Studio brochure ↗</b></div></a>'+
        '<a class="m-card m-row" href="#tour3d"><div><small>360° view</small><b>Open the 3D brochure</b></div></a>';
      BF.dataset.bro='sf';spShow();fill16();
    }else if(!freeB&&BF.dataset.bro==='sf'){
      window.V2_SPREAD=null;miniB.innerHTML=BF.dataset.orig;BF.dataset.bro='a1a';var o=(BF.dataset.sp||'').split('|');if(o.length===3){document.getElementById('spL').src=o[0];document.getElementById('spR').src=o[1];document.getElementById('spLbl').textContent=o[2]}
    }
  }
  // brochures mini list: extra small actions
  var mini=document.querySelector('#broFull .m-mini');
  if(mini){var old=mini.querySelector('.v2-acts');if(old)old.remove();
    var h='<div class="v2-acts">'+
      '<button type="button" class="m-btn-s" data-modal="share">Share &amp; embed</button>'+
      (locked('domain')?lockBtn('domain','Custom domain'):'<button type="button" class="m-btn-s" data-modal="domain">Custom domain</button>')+
      (locked('badge')?lockBtn('badge','Remove badge'):'')+
      (locked('printpdf')?lockBtn('printpdf','Print PDF (bleed)'):'<button type="button" class="m-btn-s" data-modal="printpdf">Print PDF (bleed)</button>')+
      '<button type="button" class="m-btn-s" data-modal="newbro">New brochure</button>'+
      '<button type="button" class="m-btn-s" data-modal="unpublish">Unpublish</button>'+
      '<button type="button" class="m-btn-s v2-danger" data-modal="delete">Delete</button></div>'+
      (p.liveMax?'<p class="pnote" style="margin-top:4px">'+p.live+' of '+p.liveMax+' live brochures · Foliostead badge on · archived after 30 days</p>':'');
    mini.insertAdjacentHTML('beforeend',h);
    var d3a=mini.querySelector('a[href="#tour3d"]');if(d3a){var lk=d3a.querySelector('.v2-lk');if(lk)lk.remove();if(locked('d3'))d3a.querySelector('b').insertAdjacentHTML('beforeend',' '+LOCK_ICON)}
  }
  // brochures empty state: new brochure modal button
  var be=document.getElementById('broEmpty');if(be&&!be.querySelector('[data-modal=newbro]'))be.insertAdjacentHTML('beforeend','<button type="button" class="m-btn-s" data-modal="newbro" style="margin-top:8px">New brochure (with price quote)</button>');
  // listing thumbs: pages above the cap
  var th=document.querySelectorAll('#thumbs img, #thumbs .ph');
  th.forEach(function(t,i){t.classList.toggle('v2-overcap',i>=p.maxPages)});
  var pc=document.getElementById('pgcount');
  if(pc){var shown=(state&&state.listings&&state.i===0?p.maxPages:0);pc.innerHTML=shown+' of '+p.maxPages+' max'+(p.maxPages<20?' <button type="button" class="v2-lock" data-lock="pages20" style="margin-left:6px">'+LOCK_ICON+'<span>20 pages</span></button>':'')}
  // wallet pill
  var pill=document.querySelector('.m-walletpill b');if(pill)pill.textContent=fmt(balance())+' cr';
  var who=document.querySelector('.m-me');if(who)who.innerHTML='<i>'+(plan==='power'?'P':'N')+'</i>'+(plan==='free'?'Free agent':plan==='power'?'Power agent':'New agent')+' <span class="v2-planbadge '+plan+'">'+p.short+'</span>';
  if(window.applyLinks)window.applyLinks();
}
function fill16(){
  function set(path){
    var card=document.getElementById('share16'),label=document.getElementById('share16url'),open=document.getElementById('open16');
    if(!path)return;
    if(open){open.href=path;open.onclick=null}
    if(window.wireShare)window.wireShare(card,label,path);
    else if(label){label.textContent='foliostead.app'+path;label.title='https://www.foliostead.app'+path}
  }
  if(state.flip16){set(state.flip16);return}
  if(typeof mintKind!=='function')return;
  mintKind('16ft').then(function(path){state.flip16=path;set(path)}).catch(function(){if(window.toast)toast('Could not create a share link. Try again.')});
}

/* ---------------- plan strip + switcher ---------------- */
function renderStrip(){
  var s=document.getElementById('v2Strip');
  if(!s){s=document.createElement('div');s.id='v2Strip';s.className='v2-strip';var panes=document.getElementById('panes');panes.parentNode.insertBefore(s,panes)}
  var p=P_();
  var items=ORDER.map(function(k){
    return '<button type="button" role="menuitemradio" aria-checked="'+(k===plan)+'" data-plan="'+k+'"><b>'+PLANS[k].short+'</b><span>'+PLANS[k].sub+'</span></button>';
  }).join('')+'<button type="button" role="menuitem" class="dis" aria-disabled="true" data-lock="team"><b>Agency <small>later</small></b><span>Team seats are planned for later.</span></button>';
  s.innerHTML='<div class="v2-plan" id="v2Plan"><button type="button" class="v2-plan-btn" aria-expanded="false" aria-haspopup="true" aria-controls="v2PlanMenu">Viewing as: <b>'+p.short+'</b><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="v2-mega" id="v2PlanMenu" hidden role="menu" aria-label="Plan level">'+items+'</div></div>'+
    '<span class="v2-sline">'+p.strip+'</span><button type="button" class="m-btn-s" data-modal="included">What’s included</button><a class="m-btn-s v2-demo-link" href="/?tour=1">Guided tour ↗</a>';
}
function setPlan(k){if(!PLANS[k])return;plan=k;ls('plan',k);refresh();if(window.toast)toast('Viewing as '+PLANS[k].label+' (sample data)')}

function refresh(){renderStrip();renderWallet();renderUsage();renderKeys();renderLeads();decorate();
  if(typeof view!=='undefined'&&['wallet','usage','keys'].indexOf(view)>=0){var c=document.getElementById('crumbB');if(c)c.textContent=crumb(view)}
  // v2.2: plan switch while on the Brochures tab updates the top-bar title
  if(typeof view!=='undefined'&&view==='brochures'){var cb=document.getElementById('crumbB');if(cb)cb.textContent=meta().b}}
function crumb(v){return v==='wallet'?fmt(balance())+' credits':v==='usage'?'This month · '+P_().label:W().keys.length+' keys'}

/* ---------------- modals ---------------- */
function demoTag(){return '<span class="fm-demo">Demo · sample data</span>'}
var M={};
M.brochures=function(lifetime){
  if(!window.FolioPrice){if(window.toast)toast('Brochure packs did not load.');return}
  function noted(isLife){
    var q=FolioPrice.quote(broN);
    var body=isLife
      ? '<p>Lifetime access is <b>$799</b>, once. Brochures are still made and delivered by hand. This is separate from a pack. '+demoTag()+'</p><p>This is a demo confirmation. Nothing was charged or saved.</p>'
      : '<p>We would make <b>'+esc(q.qtyLabel)+'</b> for <b>'+q.payLabel+'</b> ('+esc(q.eachLabel)+' each).'+(q.save>0?' You save <b>'+q.saveLabel+'</b> versus $25 each.':'')+' Made and delivered by hand at launch. Brochures you have not used stay available. '+demoTag()+'</p><p>This is a demo confirmation. Nothing was charged or saved.</p>';
    return {title:isLife?'Lifetime access':'Request noted',body:body,actions:[{label:'OK',kind:'pri',close:true}]};
  }
  if(lifetime===true||lifetime==='life'){FModal.open(noted(true));return}
  if(lifetime==='confirm'){FModal.open(noted(false));return}
  var m=FModal.open({title:'Buy brochures',wide:true,body:'',actions:[]});
  function fill(b){
    var q=FolioPrice.quote(broN);
    b.querySelectorAll('.fm-pack').forEach(function(btn){btn.setAttribute('aria-pressed',btn.dataset.pick===q.key?'true':'false')});
    b.querySelector('#fmQty').textContent=q.qtyLabel;
    b.querySelector('#fmCover').textContent=q.cover;
    b.querySelector('#fmPay').textContent=q.payLabel;
    b.querySelector('#fmEach').textContent=q.eachLabel;
    b.querySelector('#fmSave').textContent=q.save>0?q.saveLabel:'—';
    b.querySelector('[data-pick="minus"]').disabled=q.n<=1;
    b.querySelector('[data-pick="plus"]').disabled=!!q.atMax;
  }
  m.set({title:'Buy brochures',body:function(b){
    b.innerHTML='<p>Pick a pack. Add more past 50 at $10 each. Lifetime access is separate. Made and delivered by hand at launch. '+demoTag()+'</p>'+
      '<div class="fm-packs four">'+
        '<button type="button" class="fm-pack" data-pick="1"><small>1–3</small><b>$25</b><em>each</em></button>'+
        '<button type="button" class="fm-pack" data-pick="7"><small>7-pack</small><b>$100</b><em>about $14.29</em></button>'+
        '<button type="button" class="fm-pack" data-pick="20"><small>20-pack</small><b>$250</b><em>$12.50 each</em></button>'+
        '<button type="button" class="fm-pack" data-pick="50"><small>50-pack</small><b>$500</b><em>$10 · best rate</em></button>'+
      '</div>'+
      '<div class="fm-bro"><button type="button" class="fm-btn" data-pick="minus">Fewer</button><div><b id="fmQty"></b><span id="fmCover"></span></div><button type="button" class="fm-btn" data-pick="plus">Add more</button></div>'+
      '<div class="fm-sum"><div><span>You pay</span><b id="fmPay"></b></div><div><span>Each</span><b id="fmEach"></b></div><div><span>You save</span><b id="fmSave"></b></div><div class="tot"><span>Lifetime access</span><span>$799, separate</span></div></div>'+
      '<p class="w-fine">Unused brochures stay available. This does not charge a card or add credits.</p>';
    fill(b);
    b.querySelectorAll('[data-pick]').forEach(function(btn){
      btn.addEventListener('click',function(){
        var k=btn.dataset.pick;
        if(k==='plus')broN=FolioPrice.step(broN,1);
        else if(k==='minus')broN=FolioPrice.step(broN,-1);
        else broN=+k;
        fill(b);
        paintBroCard();
      });
    });
  },actions:[
    {label:'Close',close:true},
    {label:'Request lifetime access',onClick:function(){m.set(noted(true))}},
    {label:'Request this pack',kind:'pri',onClick:function(){m.set(noted(false))}}
  ]});
};
M.add=function(pre){
  var sel=pre&&pre!=='custom'?+pre:20, custom='';
  var m=FModal.open({title:'Add money',body:'',actions:[]});
  function step1(){
    var cr=creditsFor(sel);
    m.set({title:'Add money',body:function(b){
      b.innerHTML='<div class="fm-steps"><i class="on"></i><i></i><i></i></div><p>Pick a pack or enter an amount. $10 minimum. Purchased credits never expire. '+demoTag()+'</p>'+
       '<div class="fm-packs">'+PACKS.map(function(x){return '<button type="button" class="fm-pack" aria-pressed="'+(x.usd===sel&&!custom)+'" data-usd="'+x.usd+'"><small>$'+x.usd+'</small><b>'+fmt(x.cr)+'</b><em>'+(x.bonus?'+'+x.bonus+'% bonus':'minimum')+'</em></button>'}).join('')+'</div>'+
       '<label class="fm-lab" for="fmAmt">Custom amount (USD)</label><input class="fm-in" id="fmAmt" type="number" min="10" step="1" inputmode="numeric" placeholder="e.g. 35" value="'+custom+'">'+
       '<div class="fm-err" id="fmErr"></div>'+
       '<div class="fm-sum" id="fmSum"></div>';
      function sum(){var usd=custom?+custom:sel,c=creditsFor(usd);b.querySelector('#fmSum').innerHTML='<div><span>You pay</span><b>$'+(usd||0).toFixed(2)+'</b></div><div><span>Credits</span><b>'+fmt(c.cr)+(c.bonus?' (incl. '+c.bonus+'% bonus)':'')+'</b></div><div><span>New balance</span><b>'+fmt(balance()+c.cr)+'</b></div><div class="tot"><span>Card fee</span><span>shown at checkout</span></div>'}
      b.querySelectorAll('.fm-pack').forEach(function(x){x.addEventListener('click',function(){sel=+x.dataset.usd;custom='';b.querySelector('#fmAmt').value='';b.querySelectorAll('.fm-pack').forEach(function(y){y.setAttribute('aria-pressed',y===x)});b.querySelector('#fmErr').textContent='';sum()})});
      b.querySelector('#fmAmt').addEventListener('input',function(e){custom=e.target.value.replace(/[^0-9.]/g,'');b.querySelectorAll('.fm-pack').forEach(function(y){y.setAttribute('aria-pressed',!custom&&+y.dataset.usd===sel)});b.querySelector('#fmErr').textContent=custom&&+custom<10?'The minimum top-up is $10.':'';sum()});
      sum();
    },actions:[{label:'Cancel',close:true},{label:'Continue to payment',kind:'pri',id:'fmCont',onClick:function(){var usd=custom?+custom:sel;if(!(usd>=10)){m.body.querySelector('#fmErr').textContent='The minimum top-up is $10.';return}if(usd>5000){m.body.querySelector('#fmErr').textContent='Demo limit is $5,000.';return}step2(usd)}}]});
  }
  function step2(usd){
    m.set({title:'Pay $'+usd.toFixed(2),body:'<div class="fm-steps"><i class="on"></i><i class="on"></i><i></i></div><div class="m-banner v2-warn" style="margin:4px 0 6px"><b>Demo — no real payment.</b>&nbsp;Don’t type a real card. The fields are pre-filled with a test number and nothing leaves this page.</div>'+
      '<label class="fm-lab">Card number</label><input class="fm-in" value="4242 4242 4242 4242" aria-label="Card number (demo)" autocomplete="off">'+
      '<div class="fm-card-in" style="margin-top:8px"><input class="fm-in" value="Avery Lane" aria-label="Name on card (demo)" autocomplete="off"><input class="fm-in" value="12 / 34" aria-label="Expiry (demo)" autocomplete="off"><input class="fm-in" value="123" aria-label="CVC (demo)" autocomplete="off"></div>'+
      '<p class="w-fine" style="margin-top:10px">Stripe-style checkout illustration. In the real product this is Stripe Checkout.</p>',
      actions:[{label:'Back',onClick:step1},{label:'Pay $'+usd.toFixed(2)+' (demo)',kind:'pri',id:'fmPay',onClick:function(){
        m.set({title:'Processing…',body:'<div class="fm-spin" role="status" aria-label="Processing"></div><p style="text-align:center">Demo payment, nothing is charged.</p>',actions:[]});
        setTimeout(function(){var c=creditsFor(usd);addRow('Top-up $'+usd+(c.bonus?' (+'+c.bonus+'% bonus)':''),'Wallet',c.cr,'topup');step3(usd,c)},RMx()?50:900)}}]});
  }
  function step3(usd,c){
    m.set({title:'Credits added',body:'<div class="fm-steps"><i class="on"></i><i class="on"></i><i class="on"></i></div><div class="fm-ok"><i>✓</i><b style="font-size:16px">+'+fmt(c.cr)+' credits</b><p>New balance: <b>'+fmt(balance())+' credits</b> ('+money(balance())+')</p><p class="w-fine">A demo row was added to your ledger. No money moved.</p></div>'+(plan==='free'?'<p>Adding money moves an account to <b>pay as you go</b>. Switch the view to see what unlocks.</p>':''),
      actions:(plan==='free'?[{label:'Switch to pay as you go',onClick:function(m2){m2.close();setPlan('payg')}}]:[]).concat([{label:'View ledger',kind:'pri',onClick:function(m2){m2.close();location.hash='#wallet';setTimeout(function(){var t=document.querySelector('.w-led');t&&t.scrollIntoView({block:'center'})},100)}}])});
  }
  step1();return m;
};
function RMx(){return Q2.has('shot')||matchMedia('(prefers-reduced-motion: reduce)').matches}
M.auto=function(){
  if(locked('autotopup'))return M.lock('autotopup');
  var w=W(),c=w.autoCfg;
  FModal.open({title:'Auto top-up',body:'<p>Optional and off by default. We add money only when your balance drops under the trigger. '+demoTag()+'</p>'+
    '<div class="sw-row"><div><b>Auto top-up</b></div><button type="button" class="switch" role="switch" id="fmAutoSw" aria-checked="'+w.auto+'" aria-label="Auto top-up on or off"><i></i></button></div>'+
    '<div class="fm-row2"><div><label class="fm-lab" for="fmU">When balance is under (credits)</label><input class="fm-in" id="fmU" type="number" min="100" value="'+c.under+'"></div><div><label class="fm-lab" for="fmUsd">Add (USD)</label><select class="fm-in" id="fmUsd">'+PACKS.map(function(x){return '<option value="'+x.usd+'"'+(x.usd===c.usd?' selected':'')+'>$'+x.usd+' · '+fmt(x.cr)+' credits</option>'}).join('')+'</select></div></div>'+
    '<label class="fm-lab" for="fmCap">Monthly cap (USD)</label><input class="fm-in" id="fmCap" type="number" min="10" value="'+c.cap+'"><p class="w-fine">Max one charge a day. Card: Visa •••• 4242 (demo).</p>',
    onOpen:function(m){var sw=m.body.querySelector('#fmAutoSw');sw.addEventListener('click',function(){sw.setAttribute('aria-checked',sw.getAttribute('aria-checked')!=='true')})},
    actions:[{label:'Cancel',close:true},{label:'Save',kind:'pri',onClick:function(m){var b=m.body;w.auto=b.querySelector('#fmAutoSw').getAttribute('aria-checked')==='true';w.autoCfg={under:Math.max(100,+b.querySelector('#fmU').value||300),usd:+b.querySelector('#fmUsd').value,cap:Math.max(10,+b.querySelector('#fmCap').value||100)};saveW(w);refresh();m.close();toast('Auto top-up '+(w.auto?'on':'off')+' (demo)')}}]});
};
M.alerts=function(){
  var w=W(),th=[500,200,0];
  FModal.open({title:'Low-balance alerts',body:'<p>We email you once per threshold per day. These emails are free. '+demoTag()+'</p>'+th.map(function(t,i){return '<div class="sw-row"><div><b>Email me at '+t+' credits</b></div><button type="button" class="switch" role="switch" data-i="'+i+'" aria-checked="'+w.alerts[i]+'" aria-label="Alert at '+t+' credits"><i></i></button></div>'}).join('')+'<label class="fm-lab" for="fmMail">Send to</label><input class="fm-in" id="fmMail" type="email" value="you@yourbrokerage.com">',
    onOpen:function(m){m.body.querySelectorAll('.switch').forEach(function(s){s.addEventListener('click',function(){s.setAttribute('aria-checked',s.getAttribute('aria-checked')!=='true')})})},
    actions:[{label:'Cancel',close:true},{label:'Save alerts',kind:'pri',onClick:function(m){m.body.querySelectorAll('.switch').forEach(function(s){w.alerts[+s.dataset.i]=s.getAttribute('aria-checked')==='true'});saveW(w);refresh();m.close();toast('Alerts saved (demo)')}}]});
};
M.newkey=function(){
  var m=FModal.open({title:'Create API key',body:'<p>Give the key a name and spending caps. Your agent can never spend more than this. '+demoTag()+'</p>'+
    '<label class="fm-lab" for="fmKN">Name</label><input class="fm-in" id="fmKN" placeholder="e.g. Claude" value="My agent" autofocus>'+
    '<div class="fm-row2"><div><label class="fm-lab" for="fmKD">Daily cap (credits)</label><input class="fm-in" id="fmKD" type="number" min="0" value="500"></div><div><label class="fm-lab" for="fmKM">Monthly cap (credits)</label><input class="fm-in" id="fmKM" type="number" min="0" value="2000"></div></div>'+
    '<div class="fm-row2"><div><label class="fm-lab" for="fmKC">Per-call max</label><input class="fm-in" id="fmKC" type="number" min="0" value="300"></div><div><label class="fm-lab" for="fmKS">Scope</label><select class="fm-in" id="fmKS"><option>read-only</option><option selected>generate</option><option>publish</option><option>send</option></select></div></div>'+
    (P_().callsDay?'<p class="w-fine">Free plan: '+P_().callsDay+' calls a day per key.</p>':'')+'<div class="fm-err" id="fmKE"></div>',
    actions:[{label:'Cancel',close:true},{label:'Create key',kind:'pri',onClick:function(m){var b=m.body,n=b.querySelector('#fmKN').value.trim();if(!n){b.querySelector('#fmKE').textContent='Give the key a name.';return}
      var suffix=Math.random().toString(16).slice(2,6),full='fs_live_'+Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,10)+suffix;
      var w=W();w.keys.push({name:n,k:suffix,scope:b.querySelector('#fmKS').value,day:+b.querySelector('#fmKD').value||0,month:+b.querySelector('#fmKM').value||0,call:+b.querySelector('#fmKC').value||0,used:'new'});saveW(w);refresh();
      m.set({title:'Copy your key now',body:'<p>This is the only time the full key is shown. It’s a fake demo key and won’t work anywhere.</p><div class="fm-key"><code id="fmKey">'+full+'</code><button type="button" class="fm-btn" id="fmCopy">Copy</button></div><p class="w-fine">Store it in your agent’s config as FOLIOSTEAD_API_KEY.</p>',
        actions:[{label:'Connect an agent',onClick:function(m2){m2.close();M.connect()}},{label:'Done',kind:'pri',close:true}]});
      m.body.querySelector('#fmCopy').addEventListener('click',function(e){var ok=function(){e.target.textContent='Copied ✓'};try{navigator.clipboard.writeText(full).then(ok,ok)}catch(x){ok()}})}}]});
};
M.revoke=function(i){var w=W(),k=w.keys[i];if(!k)return;
  FModal.open({title:'Revoke “'+esc(k.name)+'”?',body:'<p>Any agent using <b>fs_live_••••'+k.k+'</b> stops working right away. Brochures and leads are not affected. '+demoTag()+'</p>',
    actions:[{label:'Cancel',close:true},{label:'Revoke key',kind:'danger',onClick:function(m){w.keys.splice(i,1);saveW(w);refresh();m.close();toast('Key revoked (demo)')}}]})};
var SN={claude:'# Claude Code\nclaude mcp add --transport http foliostead https://foliostead.app/mcp \\\n  --header "Authorization: Bearer $FOLIOSTEAD_API_KEY"\n\n# Claude app: Settings > Connectors > Add custom connector\n# URL: https://foliostead.app/mcp',
 chatgpt:'# ChatGPT: Settings > Connectors > Add custom connector\nName: Foliostead\nMCP server URL: https://foliostead.app/mcp\nAuth: Sign in with Foliostead',
 cursor:'// ~/.cursor/mcp.json\n{\n  "mcpServers": {\n    "foliostead": {\n      "url": "https://foliostead.app/mcp",\n      "headers": { "Authorization": "Bearer ${env:FOLIOSTEAD_API_KEY}" }\n    }\n  }\n}',
 any:'{\n  "mcpServers": {\n    "foliostead": {\n      "type": "http",\n      "url": "https://foliostead.app/mcp",\n      "headers": { "Authorization": "Bearer fs_live_YOUR_KEY" }\n    }\n  }\n}'};
M.connect=function(){
  FModal.open({title:'Connect your AI agent',wide:true,body:function(b){
    b.innerHTML='<p>One endpoint for every client: <b>foliostead.app/mcp</b>. Paid tools always quote first. '+demoTag()+'</p><div class="fm-tabs" role="tablist">'+['claude','chatgpt','cursor','any'].map(function(k,i){return '<button type="button" role="tab" aria-selected="'+(i===0)+'" data-k="'+k+'">'+({claude:'Claude',chatgpt:'ChatGPT',cursor:'Cursor',any:'Any client'})[k]+'</button>'}).join('')+'</div><pre class="fm-code" id="fmSnip"></pre><p class="w-fine">Example config for the product concept; exact setup varies by client.</p>';
    var pre=b.querySelector('#fmSnip');pre.textContent=SN.claude;
    b.querySelectorAll('.fm-tabs button').forEach(function(t){t.addEventListener('click',function(){b.querySelectorAll('.fm-tabs button').forEach(function(x){x.setAttribute('aria-selected',x===t)});pre.textContent=SN[t.dataset.k]})});
  },actions:[{label:'Copy snippet',onClick:function(m,btn){var t=m.body.querySelector('#fmSnip').textContent;var ok=function(){btn.textContent='Copied ✓'};try{navigator.clipboard.writeText(t).then(ok,ok)}catch(x){ok()}}},{label:'Create a key',onClick:function(m){m.close();M.newkey()}},{label:'Done',kind:'pri',close:true}]});
};
M.testcall=function(){var m=FModal.open({title:'Test call',body:'<div class="fm-spin" role="status" aria-label="Calling"></div>',actions:[]});
  setTimeout(function(){m.set({title:'Test call OK',body:'<p>Simulated <b>get_balance</b> call. Free, nothing charged. '+demoTag()+'</p><pre class="fm-code">→ get_balance()\n← { "balance_credits": '+balance()+', "low_balance": '+(balance()<500)+' }</pre>',actions:[{label:'Close',kind:'pri',close:true}]})},RMx()?30:700)};
M.lock=function(f){var F=FEATURES[f]||{name:'This feature',hint:''};
  if(f==='team')return FModal.open({title:'Agency plan · coming later',body:'<p>Team seats, a bundled custom domain and more API keys are planned for an Agency plan once agencies ask for it. At launch Foliostead is credits only.</p><ul class="fm-list"><li class="no">Team seats</li><li class="no">Shared wallet for a brokerage</li><li>Everything else works today with credits</li></ul>',actions:[{label:'See pricing',onClick:function(){location.href='pricing.html'}},{label:'OK',kind:'pri',close:true}]});
  FModal.open({title:'Unlock '+F.name.toLowerCase(),body:'<p>'+LOCK_ICON+' <b>'+F.name+'</b> unlocks with pay as you go. '+F.hint+'</p><p>Add $10 or more and everything below opens up. Purchased credits never expire.</p><ul class="fm-list"><li>Up to 20 pages, premium templates</li><li>3D / 360 and nearby places</li><li>Every lead revealed, follow-up emails</li><li>Custom domain, no badge, print-ready PDF</li><li>Auto top-up and no daily agent-call limit</li></ul>',
    actions:[{label:'See pricing',onClick:function(){location.href='pricing.html'}},{label:'Preview pay as you go',onClick:function(m){m.close();setPlan('payg')}},{label:'Add money',kind:'pri',onClick:function(m){m.close();M.add(10)}}]});
};
M.reveal=function(which){var p=P_(),w=W(),shown=Math.min(LEADS.length,p.leadsShown+w.revealed),n=which==='all'?LEADS.length-shown:1;if(n<=0)return;var cost=n*P.lead;
  FModal.open({title:n>1?'Unlock '+n+' leads':'Unlock this lead',body:'<p>'+(n>1?n+' leads are':'This lead is')+' saved and waiting. Unlocking costs <b>'+cost+' credits</b> ('+money(cost)+'), including the instant alert and first auto-reply. '+demoTag()+'</p><div class="fm-sum"><div><span>Balance now</span><b>'+fmt(balance())+'</b></div><div><span>Unlock</span><b>−'+cost+'</b></div><div class="tot"><span>After</span><span>'+fmt(balance()-cost)+'</span></div></div>'+(balance()<cost?'<p class="fm-err">Not enough credits. Add money first.</p>':''),
    actions:balance()<cost?[{label:'Cancel',close:true},{label:'Add money',kind:'pri',onClick:function(m){m.close();M.add(10)}}]:[{label:'Cancel',close:true},{label:'Unlock for '+cost+' credits',kind:'pri',onClick:function(m){w.revealed+=n;saveW(w);addRow('Unlock lead'+(n>1?'s × '+n:''),'Dashboard',-cost);m.close();toast('Lead'+(n>1?'s':'')+' unlocked (demo)')}}]})};
M.included=function(){var p=P_();
  var inc={free:['200 free credits every month (expire at month end)','Brochures up to 10 pages, 2 standard templates','2 live brochures with a Foliostead badge, archived after 30 days','Hosted link, embed and QR code · 300 views a month','5 leads a month revealed, with one auto-reply','30 agent (MCP) calls a day per key'],
    payg:['Prepaid credits from $10 · purchased credits never expire','Up to 20 pages, premium templates, full-bleed spreads','3D / 360, nearby places, print-ready PDF','Every lead revealed and auto-replied, follow-up emails','Custom domain, badge removal, Insights, open alerts','Auto top-up, low-balance alerts, per-key spend caps'],
    power:['Everything in pay as you go, same prices at volume','Bigger top-ups get up to +20% bonus credits','Auto top-up on, with a monthly cap','Many live brochures on a custom domain','Several API keys with their own caps and scopes','Insights and open alerts across the portfolio']}[plan];
  var no=p.locked.map(function(f){return FEATURES[f].name+(f==='team'?' (Agency plan, coming later)':'')});
  FModal.open({title:'What’s included · '+p.label,body:'<p>'+p.sub+'. Switch levels in the “Viewing as” control to compare. Sample data.</p><ul class="fm-list">'+inc.map(function(x){return '<li>'+x+'</li>'}).join('')+no.map(function(x){return '<li class="no">'+x+'</li>'}).join('')+'</ul>',
    actions:[{label:'Compare on pricing page',onClick:function(){location.href='pricing.html'}},{label:'Close',kind:'pri',close:true}]})};
M.share=function(){
  var m=FModal.open({title:'Share & embed',wide:true,body:'<div class="fm-spin" role="status" aria-label="Creating link"></div>',actions:[]});
  var job=plan==='free'
    ?(state.flip16?Promise.resolve(state.flip16):mintKind('16ft').then(function(p){state.flip16=p;return p}))
    :(state.flip?Promise.resolve(state.flip):ensureLinks().then(function(){return state.flip}));
  job.then(function(path){
    if(!path)throw new Error('link');
    if(window.applyLinks)applyLinks();
    var url='https://www.foliostead.app'+path;
    var emb='<script src="https://foliostead.app/embed.js" data-brochure="'+path.slice(3)+'" async></'+'script>';
    m.set({title:'Share & embed',body:'<p>Your brochure is hosted for you. Send the link, print the QR, or paste the embed on your website. '+demoTag()+'</p><label class="fm-lab">Hosted link</label><div class="fm-key"><code>'+url+'</code><button type="button" class="fm-btn" data-copy="'+url+'">Copy</button></div><label class="fm-lab">Embed code</label><pre class="fm-code" id="fmEmb"></pre><div style="display:flex;gap:10px;align-items:center;margin-top:12px"><img src="brochure-demo/out/qr.png" alt="QR code" width="64" height="64" style="background:#fff;border-radius:8px;padding:4px"><p class="w-fine" style="margin:0">QR code on the back page. Hosting is about 1 credit a day while live, 300 views a month included.'+(locked('domain')?' Custom domain unlocks with pay as you go.':'')+'</p></div>',
      actions:[{label:'Open flipbook',onClick:function(){location.href=path}},{label:'Copy embed',onClick:function(modal,btn){var ok=function(){btn.textContent='Copied ✓'};try{navigator.clipboard.writeText(modal.body.querySelector('#fmEmb').textContent).then(ok,ok)}catch(e){ok()}}},{label:'Done',kind:'pri',close:true}]});
    m.body.querySelector('#fmEmb').textContent=emb;
    m.body.querySelectorAll('[data-copy]').forEach(function(x){x.addEventListener('click',function(){var ok=function(){x.textContent='Copied ✓'};try{navigator.clipboard.writeText(x.dataset.copy).then(ok,ok)}catch(e){ok()}})});
  }).catch(function(){m.set({title:'Could not create the link',body:'<p>Try again in a moment.</p>',actions:[{label:'Close',kind:'pri',close:true}]})});
};
M.domain=function(){if(locked('domain'))return M.lock('domain');
  FModal.open({title:'Custom domain',body:'<p>Serve your brochures on your own domain. <b>300 credits a month</b>, badge removal included. '+demoTag()+'</p><label class="fm-lab" for="fmDom">Domain</label><input class="fm-in" id="fmDom" value="homes.yourbrokerage.com"><p class="w-fine">You’d add one DNS record (CNAME). Nothing is checked in the demo.</p>',
    actions:[{label:'Cancel',close:true},{label:'Connect for 300 credits',kind:'pri',onClick:function(m){var d=m.body.querySelector('#fmDom').value||'your domain';addRow('Custom domain · '+d,'Dashboard',-P.domain);m.close();toast('Domain connected (demo)')}}]})};
M.printpdf=function(){if(locked('printpdf'))return M.lock('printpdf');
  FModal.open({title:'Print-ready PDF',body:'<p>A print-shop PDF with 0.125" bleed and crop-safe margins for <b>25 credits</b>. '+demoTag()+'</p>',actions:[{label:'Cancel',close:true},{label:'Make PDF for 25 credits',kind:'pri',onClick:function(m){addRow('Print-ready PDF with bleed','Dashboard',-P.pdf);m.set({title:'PDF ready',body:'<div class="fm-ok"><i>✓</i><p>Sample print-shop PDF (16ft Studio) opens in a new tab.</p></div>',actions:[{label:'Open PDF',kind:'pri',onClick:function(){window.open('brochure-demo/out/16ft-studio--simplify-further--print-shop-bleed.pdf','_blank')}}]})}}]})};
M.unpublish=function(){var shown=(plan==='free'?state.flip16:state.flip)||'';FModal.open({title:'Unpublish this brochure?',body:'<p>The link <b>'+(shown?('foliostead.app'+shown):'this brochure')+'</b> shows a polite “no longer available” page with your contact details, and the hosting meter stops. You can publish again any time. '+demoTag()+'</p>',actions:[{label:'Cancel',close:true},{label:'Unpublish',kind:'danger',onClick:function(m){m.close();toast('Unpublished (demo). Nothing changed.')}}]})};
M.delete=function(){FModal.open({title:'Delete this brochure?',body:'<p>This removes the brochure, its link and its stats. <b>Leads are kept</b> in your inbox. This can’t be undone. '+demoTag()+'</p><label class="fm-lab" for="fmDel">Type DELETE to confirm</label><input class="fm-in" id="fmDel" autocomplete="off">',
  actions:[{label:'Cancel',close:true},{label:'Delete brochure',kind:'danger',onClick:function(m){if(m.body.querySelector('#fmDel').value.trim().toUpperCase()!=='DELETE'){m.body.querySelector('#fmDel').focus();return}m.close();toast('Deleted (demo). The sample brochure stays so the demo keeps working.')}}]})};
M.export=function(){FModal.open({title:'Export CSV',body:'<p>Exports every ledger row with date, action, key, credits and balance. '+demoTag()+'</p><pre class="fm-code">date,activity,source,credits,balance\n'+ledgerRows().slice(0,3).map(function(r){return r.d+',"'+r.a+'",'+r.s+','+r.c+','+r.b}).join('\n')+'\n…</pre>',actions:[{label:'Close',kind:'pri',close:true}]})};
M.refund=function(){FModal.open({title:'Request a refund',body:'<p>Unused purchased credits can be refunded within 30 days of a top-up, minus the card fee. Bonus credits are taken back. Failed builds refund to your wallet automatically. '+demoTag()+'</p><label class="fm-lab" for="fmWhy">Reason (optional)</label><input class="fm-in" id="fmWhy" placeholder="e.g. bought the wrong pack">',actions:[{label:'Cancel',close:true},{label:'Send request (demo)',kind:'pri',onClick:function(m){m.close();toast('Refund request noted (demo). Nothing was sent.')}}]})};
/* New brochure: URL -> pick -> options + live quote -> confirm -> done */
M.newbro=function(opts){
  opts=opts||{};var p=P_();
  var o={url:opts.url||'',i:0,pages:Math.min(10,p.maxPages),tpl:'standard',nearby:true,d3:false,copy:'agent'};
  var pageOpts='';for(var n=4;n<=20;n++)pageOpts+='<option value="'+n+'"'+(n>p.maxPages?' disabled':'')+(n===o.pages?' selected':'')+'>'+n+' pages'+(n>p.maxPages?' 🔒':'')+'</option>';
  var m=FModal.open({title:'New brochure',body:'',actions:[]});
  function q(){var c={discover:P.discover,import:P.import,pages:o.pages*P.page,premium:o.tpl==='premium'?o.pages*P.premium:0,nearby:o.nearby?P.nearby:0,d3:o.d3?P.d3:0,copy:o.copy==='basic'?P.copyBasic:o.copy==='premium'?P.copyPrem:0,host:P.hostMonth};c.total=0;for(var k in c)if(k!=='total')c.total+=c[k];return c}
  function s1(){m.set({title:'New brochure',body:'<div class="fm-steps"><i class="on"></i><i></i><i></i></div><p>Paste a listings page you own or have rights to. '+demoTag()+'</p><label class="fm-lab" for="fmUrl">Listings URL</label><input class="fm-in" id="fmUrl" placeholder="https://your-listings-page.com" value="'+esc(o.url)+'" autofocus><p class="w-fine"><button type="button" class="text-link" id="fmSample">Use the sample page</button> · nothing is fetched</p><div class="fm-err" id="fmUE"></div>',
    actions:[{label:'Cancel',close:true},{label:'Find listings',kind:'pri',id:'fmFind',onClick:function(){var v=m.body.querySelector('#fmUrl').value.trim();if(!/^https?:\/\/\S+\.\S+/.test(v)){m.body.querySelector('#fmUE').textContent='Enter a full URL (https://…), or use the sample page.';return}o.url=v;find()}}]});
    m.body.querySelector('#fmSample').addEventListener('click',function(){m.body.querySelector('#fmUrl').value='https://activelifeproperties.com';m.body.querySelector('#fmUE').textContent=''})}
  function find(){m.set({title:'Finding listings…',body:'<div class="fm-spin" role="status" aria-label="Searching"></div><p style="text-align:center">Discover: '+P.discover+' credits</p>',actions:[]});setTimeout(pick,RMx()?30:800)}
  function pick(){var LL=(typeof L!=='undefined'?L:[{addr:'1660 S Highway A1A #122',meta:'Jupiter, FL',px:'$1.435M'}]);
    m.set({title:'Pick a property',body:'<div class="fm-steps"><i class="on"></i><i class="on"></i><i></i></div><p>'+LL.length+' '+(LL.length===1?'property':'properties')+' found on '+esc(o.url.replace(/^https?:\/\//,''))+' <span class="fm-demo">sample</span></p>'+LL.map(function(l,i){return '<button type="button" class="fm-pack v2-prop" style="width:100%;flex-direction:row;align-items:center;gap:10px;margin-top:6px" aria-pressed="'+(i===o.i)+'" data-i="'+i+'"><span style="flex:1"><b style="font:600 13.5px Inter">'+l.addr+'</b><br><span style="font-size:11.5px;color:var(--fm-mut)">'+l.meta+'</span></span><span>'+l.px+'</span></button>'}).join(''),
      actions:[{label:'Back',onClick:s1},{label:'Next: options',kind:'pri',onClick:opt}]});
    m.body.querySelectorAll('.v2-prop').forEach(function(b){b.addEventListener('click',function(){o.i=+b.dataset.i;m.body.querySelectorAll('.v2-prop').forEach(function(x){x.setAttribute('aria-pressed',x===b)})})})}
  function opt(){var lk=function(f){return locked(f)?' disabled':''};
    m.set({title:'Options and price',wide:true,body:function(b){
      b.innerHTML='<div class="fm-steps"><i class="on"></i><i class="on"></i><i class="on"></i></div>'+
       '<div class="fm-row2"><div><label class="fm-lab" for="fmPg">Pages</label><select class="fm-in" id="fmPg">'+pageOpts+'</select></div>'+
       '<div><label class="fm-lab" for="fmTpl">Template</label><select class="fm-in" id="fmTpl"><option value="standard">Standard</option><option value="premium"'+lk('premiumTpl')+'>Premium (+5 / page)'+(locked('premiumTpl')?' 🔒':'')+'</option></select></div></div>'+
       '<div class="fm-row2"><div><label class="fm-lab" for="fmCopy">Copy</label><select class="fm-in" id="fmCopy"><option value="agent">My agent writes it (free)</option><option value="basic">AI copy, basic (+10)</option><option value="premium">AI copy, premium (+40)</option></select></div>'+
       '<div><label class="fm-lab">Extras</label><label style="display:flex;gap:8px;align-items:center;margin-top:4px"><input type="checkbox" id="fmNb" checked> Nearby places (+'+P.nearby+')</label><label style="display:flex;gap:8px;align-items:center;margin-top:4px"><input type="checkbox" id="fmD3"'+lk('d3')+'> 3D / 360 (+'+P.d3+')'+(locked('d3')?' 🔒':'')+'</label></div></div>'+
       (p.maxPages<20?'<p class="w-fine">'+LOCK_ICON+' Free: up to 10 pages, no premium or 3D. <button type="button" class="text-link" id="fmUp">See what unlocks</button></p>':'')+
       '<div class="fm-sum v2-quote" id="fmQ"></div>';
      function draw(){var c=q(),after=balance()-c.total;b.querySelector('#fmQ').innerHTML='<div><span style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:700">Price quote · no charge yet</span><span></span></div><div><span>Discover + import</span><b>'+(c.discover+c.import)+'</b></div><div><span>'+o.pages+' pages × '+P.page+(c.premium?' + premium':'')+'</span><b>'+(c.pages+c.premium)+'</b></div>'+(c.nearby?'<div><span>Nearby places</span><b>'+c.nearby+'</b></div>':'')+(c.d3?'<div><span>3D / 360</span><b>'+c.d3+'</b></div>':'')+'<div><span>Copy</span><b>'+(c.copy||'0 (your agent)')+'</b></div><div><span>Hosting, first month</span><b>'+c.host+'</b></div><div class="tot"><span>Total</span><span>'+c.total+' credits ('+money(c.total)+')</span></div><div><span>Balance after</span><b style="color:'+(after<0?'#b42318':'inherit')+'">'+fmt(after)+'</b></div>'}
      b.querySelector('#fmPg').addEventListener('change',function(e){o.pages=+e.target.value;draw()});
      b.querySelector('#fmTpl').addEventListener('change',function(e){o.tpl=e.target.value;draw()});
      b.querySelector('#fmCopy').addEventListener('change',function(e){o.copy=e.target.value;draw()});
      b.querySelector('#fmNb').addEventListener('change',function(e){o.nearby=e.target.checked;draw()});
      b.querySelector('#fmD3').addEventListener('change',function(e){o.d3=e.target.checked;draw()});
      var up=b.querySelector('#fmUp');if(up)up.addEventListener('click',function(){m.close();M.lock('pages20')});
      draw();
    },actions:[{label:'Back',onClick:pick},{label:'Confirm & build',kind:'pri',id:'fmBuild',onClick:confirm}]})}
  function confirm(){var c=q();if(balance()<c.total){m.set({title:'Not enough credits',body:'<p>This brochure needs <b>'+c.total+' credits</b> and your balance is <b>'+fmt(balance())+'</b>. Nothing was charged.</p>',actions:[{label:'Back',onClick:opt},{label:'Add money',kind:'pri',onClick:function(){m.close();M.add(10)}}]});return}
    m.set({title:'Building…',body:'<div class="fm-spin" role="status" aria-label="Building"></div><p style="text-align:center">Rendering '+o.pages+' locked-template pages.</p>',actions:[]});
    setTimeout(function(){addRow('New brochure · '+o.pages+' pages'+(o.tpl==='premium'?' premium':'')+(o.nearby?' + nearby':'')+(o.d3?' + 3D':''),'Dashboard',-c.total);
      var finish=function(){
        try{state.listings=true;state.brochure=true;state.i=0;if(!state.url)state.url=o.url;save();paint()}catch(e){}
        m.set({title:'Brochure ready',body:'<div class="fm-ok"><i>✓</i><b style="font-size:16px">−'+c.total+' credits</b><p>New balance: <b>'+fmt(balance())+'</b>. The demo shows the 1660 S Highway A1A #122 sample brochure.</p></div>',actions:[{label:'Share & embed',onClick:function(){m.close();M.share()}},{label:'Open brochure',kind:'pri',onClick:function(){m.close();location.hash='#brochures'}}]});
      };
      (window.ensureLinks?ensureLinks():Promise.resolve()).then(finish).catch(function(){m.set({title:'Could not create the link',body:'<p>The brochure was not published. Try again.</p>',actions:[{label:'Close',kind:'pri',close:true}]})});
    },RMx()?40:1000)}
  s1();return m;
};
/* Listings generate runs the job queue in dash.js. It does not spend credits. */
function hookGenerate(){}

/* ---------------- event delegation ---------------- */
document.addEventListener('click',function(e){
  var planBtn=e.target.closest('.v2-plan-btn');
  var menu=document.getElementById('v2PlanMenu');
  if(planBtn&&menu){
    var open=menu.hasAttribute('hidden');
    if(open)menu.removeAttribute('hidden');else menu.setAttribute('hidden','');
    planBtn.setAttribute('aria-expanded',open?'true':'false');
    return;
  }
  if(menu&&!menu.hasAttribute('hidden')&&!e.target.closest('#v2PlanMenu')){
    menu.setAttribute('hidden','');
    var pb=document.querySelector('.v2-plan-btn');if(pb)pb.setAttribute('aria-expanded','false');
  }
  var bro=e.target.closest('[data-bro]');
  if(bro&&!bro.closest('.fm-box')){e.preventDefault();onBro(bro.dataset.bro);return}
  var t=e.target.closest('[data-plan],[data-lock],[data-modal],[data-add],[data-revoke],[data-reveal]');if(!t)return;
  if(t.closest('.fm-box'))return;
  e.preventDefault();
  if(t.dataset.plan){if(menu)menu.setAttribute('hidden','');return setPlan(t.dataset.plan)}
  if(t.dataset.lock){if(t.closest('#v2PlanMenu')&&menu)menu.setAttribute('hidden','');return M.lock(t.dataset.lock)}
  if(t.dataset.add)return M.add(t.dataset.add);
  if(t.dataset.revoke!=null)return M.revoke(+t.dataset.revoke);
  if(t.dataset.reveal!=null)return M.reveal(t.dataset.reveal);
  var k=t.dataset.modal;if(M[k])M[k]();
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  var menu=document.getElementById('v2PlanMenu');if(!menu||menu.hasAttribute('hidden'))return;
  menu.setAttribute('hidden','');
  var pb=document.querySelector('.v2-plan-btn');if(pb){pb.setAttribute('aria-expanded','false');pb.focus()}
});

/* ---------------- top-bar buttons + crumbs ---------------- */
try{
  Object.assign(B1,{wallet:function(){M.auto()},usage:function(){M.export()},keys:function(){M.connect()},leads:function(){M.export()},auto:function(){locked('followups')?M.lock('followups'):toast('Automations are coming soon.')},tour3d:function(){locked('d3')?M.lock('d3'):toast('Pasting a Matterport link is coming soon.')}});
  Object.assign(B2,{wallet:function(){M.brochures(false)},usage:function(){M.add(20)},keys:function(){M.newkey()},brochures:function(){state.brochure?M.share():M.newbro()},tour3d:function(){locked('d3')?M.lock('d3'):(state.brochure?toast('Published (demo).'):location.hash='#listings')},auto:function(){locked('followups')?M.lock('followups'):toast('Automations are coming soon.')}});
  var _meta=meta;meta=function(){var r=_meta.apply(this,arguments);
    if(view==='wallet')r=Object.assign({},r,{b:crumb('wallet'),b1:locked('autotopup')?'Auto top-up 🔒':'Auto top-up',b2:'Buy a pack'});
    if(view==='usage')r=Object.assign({},r,{b:crumb('usage'),b1:'Export CSV',b2:'Add money'});
    if(view==='keys')r=Object.assign({},r,{b:crumb('keys'),b1:'Connect agent',b2:'Create key'});
    if(view==='leads'&&state.leads)r=Object.assign({},r,{b1:'Export CSV'});
    if(view==='brochures'&&state.brochure)r=Object.assign({},r,{b2:'Share & embed'});
    // v2.2: Free's Brochures tab shows the 16ft Studio sample (same as the spread below), so the top bar matches
    if(view==='brochures'&&state.brochure&&plan==='free'&&(r.b.indexOf('1660 S Highway A1A')===0||r.b.indexOf('220 Lake Shore')===0))r=Object.assign({},r,{b:'16ft Studio \u00b7 Simplify Further'});
    if(view==='auto'&&locked('followups'))r=Object.assign({},r,{chip:'Locked on Free',b2:'Unlock'});
    if(view==='tour3d'&&locked('d3'))r=Object.assign({},r,{chip:'Locked on Free',b2:'Unlock'});
    return r};
  var _paint=paint;paint=function(){_paint.apply(this,arguments);try{decorate();renderLeads()}catch(e){}};
}catch(e){}
/* reset also clears v2 data */
var rb=document.getElementById('resetDemo');if(rb)rb.addEventListener('click',function(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf(LS)===0)localStorage.removeItem(k)})}catch(e){}plan='payg';refresh()},true);

window.V2={PRICES:P,PLANS:PLANS,M:M,setPlan:setPlan,plan:function(){return plan},balance:balance,refresh:refresh};
refresh();hookGenerate();
if(typeof view!=='undefined')setView(view);
})();
