import {RUBRIC,MAX_SCORE,validScore,total,csvCell} from './scoring.mjs';
const app=document.querySelector('#app');
const E=(tag,attrs={},...children)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v);}for(const c of children.flat(Infinity)){if(c!=null)e.append(c instanceof Node?c:document.createTextNode(String(c)));}return e;};
const card=(...children)=>E('section',{class:'card'},children), p=(s,c='')=>E('p',{class:c},s), h=(s)=>E('h1',{},s), button=(s,fn,cls='')=>E('button',{class:cls,type:'button',onclick:fn},s), link=(s,url,cls='')=>E('a',{class:'button '+cls,href:url},s), actions=(...c)=>E('div',{class:'actions'},c);
const render=(...c)=>app.replaceChildren(...c); const err=(e)=>e?.message||String(e); const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const cfg=window.SMACKDOWN_CONFIG;
async function rpc(name,args){if(!cfg)throw Error('Missing site configuration. Check Vercel build settings.');const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),20000);try{const headers={'Content-Type':'application/json',apikey:cfg.key};if(cfg.key.startsWith('eyJ'))headers.Authorization='Bearer '+cfg.key;const r=await fetch(cfg.url+'/rest/v1/rpc/'+name,{method:'POST',headers,body:JSON.stringify(args),signal:ctrl.signal});const d=await r.json();if(!r.ok)throw Error(d.message||'Database error '+r.status);return d;}catch(e){if(e.name==='AbortError')throw Error('Connection timed out. Please try again.');throw e;}finally{clearTimeout(timer);}}
function showError(e){render(card(h('Something went wrong'),p(err(e),'error'),button('Try again',()=>location.reload())));}
function browserId(){const key='cs2-browser-id';let id;try{id=localStorage.getItem(key);if(!UUID.test(id||'')){id=crypto.randomUUID();localStorage.setItem(key,id);}if(localStorage.getItem(key)!==id)throw Error();return id;}catch{throw Error('Please open this link in a regular browser with local storage enabled. Private browsing or QR scanner previews may not retain your vote.');}}
const adminPath=(id,key)=>`/admin/${id}#${key}`;const resultsPath=(id,key)=>`/results/${id}#${key}`;const votePath=id=>`/vote/${id}`;
const absolute=path=>location.origin+path;
function download(name,url){const a=E('a',{download:name,href:url});document.body.append(a);a.click();a.remove();}
function fileSafe(s){return s.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,80)||'cookie';}
async function copy(text,btn){try{await navigator.clipboard.writeText(text);btn.textContent='Copied!';setTimeout(()=>btn.textContent='Copy link',1600);}catch{window.prompt('Copy this link:',text);}}
function copyButton(text){const b=button('Copy link',()=>copy(text,b),'alt');return b;}
function qrData(url){const qr=new window.QRCode(-1,window.QRErrorCorrectLevel.M);qr.addData(url);qr.make();const n=qr.getModuleCount(),quiet=4,scale=12;const canvas=document.createElement('canvas');canvas.width=canvas.height=(n+quiet*2)*scale;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);return canvas.toDataURL('image/png');}
function home(){render(card(h('Welcome to Cookie Smackdown'),p('Scan the QR code next to a cookie to judge it.'),p('Organizers can set up a new contest here.'),link('Create contest','/admin/new')));}
function create(){const name=E('input',{id:'name',maxlength:120,value:'Cookie Smackdown',required:''});const names=E('textarea',{id:'cookies',rows:8,placeholder:'Chocolate Chip Bliss\nSnickerdoodle Supreme\nMidnight Molasses Magic',required:''});const status=p('');const submit=E('button',{type:'submit'},'Create contest');const form=E('form',{},E('label',{for:'name'},'Contest name'),name,E('label',{for:'cookies'},'Cookie names — one per line'),names,p('Enter the initial cookie names. You can add late entries from the organizer page. Up to 200 unique names.','muted'),submit,status);form.addEventListener('submit',async e=>{e.preventDefault();const list=names.value.split('\n').map(s=>s.trim()).filter(Boolean);submit.disabled=true;status.className='muted';status.textContent='Creating contest…';try{const r=await rpc('cs2_create',{p_name:name.value.trim(),p_cookies:list});location.href=adminPath(r.id,r.admin_key);}catch(e){status.className='error';status.textContent=err(e);submit.disabled=false;}});render(card(h('Create Cookie Smackdown'),p('Voting starts closed so you can print and check your QR codes first.'),form));}
// Print one card without exposing the organizer link or printing other entries.
function printCookie(panel){
  const grid=panel.parentElement;
  for(const el of grid.querySelectorAll('.print-selected'))el.classList.remove('print-selected');
  grid.classList.add('print-single'); panel.classList.add('print-selected');
  const cleanup=()=>{grid.classList.remove('print-single');panel.classList.remove('print-selected');};
  window.addEventListener('afterprint',cleanup,{once:true});
  try{window.print();}catch(e){cleanup();throw e;}
}
async function admin(id,key){
  const args={p_contest:id,p_key:key};
  const data=await rpc('cs2_admin',args);
  const status=p(''); const adminUrl=absolute(adminPath(id,key));
  const grid=E('div',{class:'qr-grid'});
  const count=p('','muted'); const addedStatus=p('');
  const name=E('input',{id:'late-cookie-name',maxlength:120,required:'',placeholder:'e.g. Lemon Cloud'});
  const add=E('button',{type:'submit'},'Add cookie & generate QR code');
  const refresh=button('Refresh cookie list',()=>refreshList().catch(e=>{addedStatus.className='error';addedStatus.textContent=err(e);}), 'alt');
  let busy=false;
  function makePanel(k){
    const url=absolute(votePath(k.id)); const png=qrData(url);
    const panel=E('section',{class:'card qr-card',id:'cookie-'+k.id},E('p',{class:'muted'},'Cookie '+k.position),E('h3',{},k.name),E('img',{src:png,alt:'Voting QR code for '+k.name}),p('Scan to score this cookie'),E('a',{class:'url',href:url},url));
    panel.append(E('div',{class:'actions no-print'},copyButton(url),button('Download PNG',()=>download(fileSafe(k.name)+'-QR.png',png),'alt'),button('Print this cookie',()=>printCookie(panel),'alt'),link('Open ballot',url,'alt')));
    return panel;
  }
  const panels=new Map();
  function updateList(cookies){
    for(const k of cookies){if(!panels.has(k.id))panels.set(k.id,makePanel(k));grid.append(panels.get(k.id));}
    count.textContent=cookies.length+' of 200 cookie entries';
    add.disabled=busy||cookies.length>=200;
  }
  const state=p('', 'muted');
  function updateState(open){data.is_open=open;state.textContent=open?'Voting is OPEN':'Voting is CLOSED';state.className=open?'success':'muted';toggle.textContent=open?'Close voting':'Open voting';}
  async function refreshList(){const fresh=await rpc('cs2_admin',args);updateList(fresh.cookies);updateState(fresh.is_open);return fresh;}
  const toggle=button('Open voting',async()=>{toggle.disabled=true;try{const open=await rpc('cs2_toggle',{...args,p_open:!data.is_open});updateState(open);await refreshList();status.textContent='';}catch(e){status.className='error';status.textContent=err(e);}finally{toggle.disabled=false;}});
  updateState(data.is_open);updateList(data.cookies);
  const form=E('form',{},E('label',{for:'late-cookie-name'},'Additional cookie name'),name,add,addedStatus);
  form.addEventListener('submit',async e=>{
    e.preventDefault(); if(busy)return;
    const value=name.value.trim();if(!value){addedStatus.className='error';addedStatus.textContent='Enter a cookie name.';return;}
    busy=true;add.disabled=true;name.disabled=true;refresh.disabled=true;toggle.disabled=true;
    addedStatus.className='muted';addedStatus.textContent='Adding cookie…';
    let saved=null;
    try{
      saved=await rpc('cs2_add_cookie',{...args,p_name:value});
      name.value='';
      // The returned ID is permanent; render immediately even if refresh fails.
      if(!panels.has(saved.id)){const panel=makePanel(saved);panels.set(saved.id,panel);grid.append(panel);}
      addedStatus.className='success';addedStatus.replaceChildren(document.createTextNode(saved.name+' added. '),E('a',{href:'#cookie-'+saved.id,onclick:e=>{e.preventDefault();panels.get(saved.id)?.scrollIntoView({block:'center'});}},'Go to new QR code'));
      count.textContent=panels.size+' of 200 cookie entries';
      try{await refreshList();}catch{addedStatus.append(document.createTextNode(' (Refresh the list to check for other new entries.)'));}
    }catch(e){addedStatus.className='error';addedStatus.textContent=saved?'Cookie saved. Refresh the cookie list to display its QR code.':err(e)+' If the request timed out, refresh the list before retrying.';}
    finally{busy=false;name.disabled=false;refresh.disabled=false;toggle.disabled=false;add.disabled=panels.size>=200;}
  });
  const printHeader=E('div',{class:'print-only'},E('img',{src:'/logo.png',alt:'Cobalt LLP'}),E('strong',{},data.name+' — Hosted by Cobalt LLP'));
  render(E('div',{class:'no-print'},card(h(data.name),state,p('Save your private organizer link now. Anyone with this link can manage the contest. Do not share it with judges.','notice'),E('a',{class:'url',href:adminUrl},adminUrl),actions(copyButton(adminUrl),toggle,link('View results',resultsPath(id,key),'alt')),status),card(E('h2',{},'Add a late cookie'),p('Add entries before or during voting. Existing QR codes and scores stay unchanged.'),form,count,refresh),card(E('h2',{},'Cookie QR codes'),p('Print these cards and place one beside each cookie. Each code opens only that cookie’s ballot.'),actions(button('Print all QR codes',()=>{grid.classList.remove('print-single');for(const el of grid.querySelectorAll('.print-selected'))el.classList.remove('print-selected');window.print();}),link('Create another contest','/admin/new','alt')))),printHeader,grid);
}
async function vote(id){const browser=browserId();const data=await rpc('cs2_cookie',{p_cookie:id,p_browser:browser});const base=()=>[p(data.contest,'muted'),h(data.name),p('Cookie '+data.position,'muted')];const done=(already=false)=>render(E('section',{class:'card ballot center'},base(),E('h2',{class:'success'},already?'Already voted':'Thank you for voting!'),p(already?'This browser has already submitted a score for this cookie.':'Your score has been recorded.'),p('Scan another cookie’s QR code to continue judging.','muted')));if(data.voted){done(true);return;}if(!data.is_open){render(E('section',{class:'card ballot'},base(),p('Voting is closed.'),button('Check again',()=>location.reload(),'alt')));return;}
const scores={};const current=E('strong',{},'0 / '+MAX_SCORE), completed=p('0 of 5 categories selected','muted'), status=p('');const submit=E('button',{type:'submit',class:'full',disabled:''},'Submit score');const fields=RUBRIC.map(([label,k,values])=>{const opts=E('div',{class:'options'});for(const v of values){const b=button(String(v),()=>{scores[k]=v;for(const node of opts.children)node.setAttribute('aria-pressed',node===b?'true':'false');current.textContent=total(scores)+' / '+MAX_SCORE;completed.textContent=Object.keys(scores).length+' of 5 categories selected';submit.disabled=!validScore(scores);},'choice');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',label+' '+v);opts.append(b);}return E('fieldset',{class:'category'},E('legend',{},label),opts);});const form=E('form',{},fields,E('div',{class:'total'},E('span',{},'Total score'),current),completed,submit,status);let busy=false;form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!validScore(scores))return;busy=true;submit.disabled=true;for(const b of form.querySelectorAll('button'))b.disabled=true;status.className='muted';status.textContent='Submitting…';try{const args={p_cookie:id,p_browser:browser};for(const [,k] of RUBRIC)args['p_'+k]=scores[k];const r=await rpc('cs2_vote',args);done(r.status==='already_voted');}catch(e){busy=false;for(const b of form.querySelectorAll('button'))b.disabled=false;status.className='error';status.textContent=err(e);}});render(E('section',{class:'card ballot'},base(),p('Choose one score in every category. No name or password required.'),form));}
const fmt=v=>v==null?'—':Number(v).toFixed(2);
async function results(id,key){const data=await rpc('cs2_results',{p_contest:id,p_key:key});const headings=['Rank','Cookie','Votes','Average / 27','Appearance','Texture','Uniformity','Taste','Originality'];const rows=data.rows;const csvRows=rows.map(r=>[r.rank??'',r.name,r.votes,r.average==null?'':fmt(r.average),...RUBRIC.map(([,k])=>r[k]==null?'':fmt(r[k]))]);const downloadCsv=()=>{const blob=new Blob([[headings,...csvRows].map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);download('cookie-smackdown-results.csv',url);setTimeout(()=>URL.revokeObjectURL(url),1000);};const table=E('table',{},E('thead',{},E('tr',{},headings.map(x=>E('th',{},x)))),E('tbody',{},rows.map(r=>E('tr',{class:r.rank===1?'winner':''},E('td',{},r.rank??'—'),E('td',{},r.name),E('td',{},r.votes),E('td',{},fmt(r.average)),RUBRIC.map(([,k])=>E('td',{},fmt(r[k])))))));render(card(h(data.name+' — Results'),p(data.is_open?'Voting is open · provisional results':'Voting is closed · current results','muted'),p('Total ballots: '+rows.reduce((n,r)=>n+Number(r.votes),0)),p('Highest average wins. Exact ties share a rank; cookies with no ballots are unranked.'),actions(button('Refresh results',()=>results(id,key).catch(showError)),button('Download CSV',downloadCsv,'alt'),link('Back to organizer',adminPath(id,key),'alt'))),card(E('div',{class:'table-wrap'},table),p('Averages displayed to two decimals. Ranking uses the database average before display rounding.','muted')));}
const NOTICE_KEY='cs2-cookie-notice-v1';
function cookieNotice(){
  try{if(localStorage.getItem(NOTICE_KEY)==='accepted')return Promise.resolve();}catch{}
  return new Promise(resolve=>{
    const accept=E('button',{type:'button',class:'full'},'Accept All Cookies');
    const status=E('p',{class:'muted',role:'status'});
    const dialog=E('dialog',{class:'cookie-notice', 'aria-labelledby':'cookie-notice-title','aria-describedby':'cookie-notice-copy'},
      E('h2',{id:'cookie-notice-title'},'Cookie Notice'),
      E('div',{id:'cookie-notice-copy'},E('p',{},'This contest uses cookies and other snacking technologies to enhance your tasting experience. Cookies may be collected, transferred to your plate, shared with third parties, and processed by your digestive system.'),E('p',{},'By clicking “Accept All Cookies,” you consent to these activities.')),accept,status);
    dialog.addEventListener('cancel',e=>e.preventDefault());
    accept.addEventListener('click',()=>{
      try{localStorage.setItem(NOTICE_KEY,'accepted');if(localStorage.getItem(NOTICE_KEY)!=='accepted')throw Error();}catch{status.textContent='Your browser could not remember acceptance. Enable browser storage and try again.';return;}
      dialog.close();dialog.remove();resolve();
    });
    document.body.append(dialog);dialog.showModal();accept.focus();
  });
}
async function start(){const parts=location.pathname.split('/').filter(Boolean);const [route,id]=parts;const key=location.hash.slice(1);if(!route)return home();if(route==='admin'&&id==='new')return create();if(!UUID.test(id||''))throw Error('This is not a valid Cookie Smackdown link.');if(route==='vote'){await cookieNotice();return vote(id);}if((route==='admin'||route==='results')&&!UUID.test(key))throw Error('Use the full private organizer link, including the part after #.');if(route==='admin')return admin(id,key);if(route==='results')return results(id,key);throw Error('Page not found.');}
start().catch(showError);
