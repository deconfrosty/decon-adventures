(async function(){
'use strict';
const cfg=window.DECON_COMMUNITY;
if(!cfg?.enabled || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(cfg.url)||!cfg.publishableKey?.startsWith('sb_publishable_')||(!cfg.reactionsEnabled&&!cfg.commentsEnabled))return;
const reader=document.querySelector('#reader'), foot=reader.querySelector('.reader-foot');
const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const btn=(txt,fn)=>{const b=make('button',txt);b.type='button';b.addEventListener('click',fn);return b;};
const panel=make('section',undefined,'decon-community-panel');panel.hidden=true;panel.setAttribute('aria-label','Community interactions');const layout=make('div',undefined,'decon-reader-layout');const canvas=reader.querySelector('#canvas');canvas.before(layout);layout.append(canvas,panel);
const toggle=btn('Hide community',()=>setVisible(panel.hidden));toggle.setAttribute('aria-expanded','true');reader.querySelector('.reader-bar').insertBefore(toggle,reader.querySelector('#close'));function setVisible(show){panel.hidden=!show;toggle.textContent=show?'Hide community':'Show community';toggle.setAttribute('aria-expanded',String(show));if(show)load();else version++;}
const emojis={love:'❤️',funny:'😂',wipe:'💀',epic:'🔥',mushroom:'🍄',legendary:'🏆',decon:'🤦'};
let client,authPromise,activeId,version=0,summary={},busy=false,replyTo=null,replyLabel='', refreshPromise, renderedSignature='', renderedId=null, polling=false;
const getId=()=>Number(location.hash.match(/^#episode-(\d+)$/)?.[1])||null;
const current=()=>getId()===activeId;
async function rpc(name,args={}){const {data,error}=await client.rpc(name,args);if(error)throw Error(error.message);return data;}
let turnstileScript;
function loadTurnstile(){
 if(window.turnstile?.render)return Promise.resolve();
 if(!turnstileScript)turnstileScript=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
  const timer=setTimeout(()=>{script.remove();reject(Error('Verification timed out. Try again.'));},15000);
  script.onload=()=>{clearTimeout(timer);if(window.turnstile?.render)resolve();else reject(Error('Verification unavailable.'));};
  script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Could not load verification. Check your connection or blocker.'));};document.head.append(script);
 }).catch(e=>{turnstileScript=null;throw e;});return turnstileScript;
}
async function verifyGuest(){
 if(location.protocol==='file:')throw Error('Guest verification requires an HTTP or HTTPS website.');
 await loadTurnstile();
 return new Promise((resolve,reject)=>{
  const box=make('div',undefined,'decon-verification');box.setAttribute('role','group');box.setAttribute('aria-label','Guest verification');
  const widget=make('div');let widgetId,finished=false,timer;
  function finish(error,token){if(finished)return;finished=true;clearTimeout(timer);try{if(widgetId!==undefined)window.turnstile.remove(widgetId);}catch{}box.remove();if(error)reject(error);else resolve(token);}
  box.append(make('p','One-time guest verification'),widget,btn('Cancel verification',()=>finish(Error('Verification cancelled.'))));panel.append(box);box.scrollIntoView({block:'nearest'});
  timer=setTimeout(()=>finish(Error('Verification timed out. Try again.')),180000);
  try{widgetId=window.turnstile.render(widget,{sitekey:'0x4AAAAAAGwftYOcPU4D9lse',theme:'dark',size:'flexible',callback:token=>finish(null,token),'error-callback':()=>{finish(Error('Verification failed. Try again.'));return true;},'expired-callback':()=>finish(Error('Verification expired. Try again.')),'timeout-callback':()=>finish(Error('Verification timed out. Try again.'))});}catch(e){finish(e);}
 });
}
async function guest(){if(!authPromise)authPromise=(async()=>{const {data,error}=await client.auth.getSession();if(error)throw error;if(!data.session){const captchaToken=await verifyGuest();const result=await client.auth.signInAnonymously({options:{captchaToken}});if(result.error)throw result.error;}})().finally(()=>{authPromise=null;});return authPromise;}
const countLabel=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
function cards(){document.querySelectorAll('[data-artwork-id]').forEach(a=>{let n=a.querySelector('.decon-community-count');if(!n){n=make('div',undefined,'decon-community-count');a.querySelector('.caption')?.append(n);}const s=summary[a.dataset.artworkId];n.replaceChildren();if(!s)return;const row=make('div',undefined,'decon-card-activity');if(cfg.reactionsEnabled){for(const [k,e] of Object.entries(emojis)){const c=Number(s.reactions?.[k]||0);if(c){const chip=make('span',`${e} ${c}`,'decon-card-chip');chip.title=k;row.append(chip);}}if(!row.childNodes.length)row.append(make('span','No reactions yet','decon-card-muted'));}if(cfg.commentsEnabled)row.append(make('span',`💬 ${countLabel(Number(s.comments||0),'comment')}`,'decon-card-chip'));n.append(row);if(cfg.commentsEnabled&&s.latest_name&&s.latest_body)n.append(make('span',`Latest: ${s.latest_name} — ${s.latest_body}`,'decon-card-latest'));});}
async function refresh(){if(refreshPromise)return refreshPromise;refreshPromise=(async()=>{try{const ids=window.EPISODES.map(x=>x.id);let rows=[];for(let i=0;i<ids.length;i+=500){const args={p_ids:ids.slice(i,i+500)};let batch;try{batch=await rpc('dc_summary_v151',args);}catch{batch=await rpc('dc_summary',args);}rows.push(...batch);}summary=Object.fromEntries(rows.map(x=>[x.artwork_id,x]));cards();}catch{/* retain last successful counts */}})().finally(()=>{refreshPromise=null;});return refreshPromise;}
function editing(){return !!(replyTo||panel.querySelector('textarea')?.value||panel.querySelector('form')?.contains(document.activeElement));}
async function poll(){if(polling||busy||document.hidden)return;polling=true;try{await refresh();if(reader.open&&!panel.hidden&&!busy&&!editing())await load(true);}finally{polling=false;}}
function nameSaved(){try{return localStorage.getItem('decon_display_name')||'';}catch{return '';}}
function saveName(n){try{localStorage.setItem('decon_display_name',n);}catch{}}
async function load(quiet=false){if(panel.hidden||!reader.open)return;if(!client){panel.replaceChildren(make('p','Connecting to community…'));return;}activeId=getId();if(!activeId)return;const id=activeId, v=++version;if(!quiet){renderedSignature='';panel.replaceChildren(make('p','Loading community…'));}try{
const data=await rpc('dc_read',{p_id:id});if(!data)throw Error('Community disabled');if(v!==version||getId()!==id||panel.hidden||!reader.open)return;const signature=JSON.stringify([data,summary[id]?.comments]);if(quiet&&(busy||editing()||(renderedId===id&&renderedSignature===signature)))return;renderedId=id;renderedSignature=signature;
panel.replaceChildren(make('h3','Guild community'));const total=Object.values(data.reactions||{}).reduce((a,b)=>a+Number(b),0);panel.append(make('p',`${countLabel(total,'reaction')} · ${countLabel(Number(summary[id]?.comments??(data.comments||[]).length),'comment')}`,'decon-community-totals'));const status=make('p','','decon-community-status');status.setAttribute('role','status');
const action=async(fn)=>{if(busy)return;busy=true;try{await guest();if(getId()!==id)return;await fn();await refresh();if(getId()===id)await load();}catch(e){status.textContent='Could not save: '+e.message;}finally{busy=false;}};
if(cfg.reactionsEnabled){const row=make('div',undefined,'decon-reactions');for(const [key,emoji] of Object.entries(emojis)){const b=btn(`${emoji} ${data.reactions?.[key]||0}`,()=>action(()=>rpc('dc_toggle',{p_id:id,p_kind:key})));b.title=key;b.setAttribute('aria-label',key+' reaction, '+(data.reactions?.[key]||0));b.setAttribute('aria-pressed',String((data.mine||[]).includes(key)));row.append(b);}panel.append(row);}
if(cfg.commentsEnabled){const list=make('div');const comments=data.comments||[];const add=(c,isReply)=>{const item=make('article',undefined,'decon-comment'+(isReply?' reply':''));item.append(make('strong',c.display_name+' '),make('small',new Date(c.created_at).toLocaleString()),make('p',c.body));if(!isReply)item.append(btn('Reply',()=>{replyTo=c.id;replyLabel=c.display_name;formTitle.textContent='Reply to '+replyLabel;cancel.hidden=false;body.focus();}));if(c.mine)item.append(btn('Delete',()=>{if(confirm('Delete your comment and any replies?'))action(()=>rpc('dc_delete',{p_comment:c.id}));}));list.append(item);};
const form=make('form'),formTitle=make('h3',replyTo?'Reply to '+replyLabel:'Leave a comment');const name=make('input');name.required=true;name.maxLength=32;name.placeholder='In-game name (unverified)';name.setAttribute('aria-label','Display name');name.value=nameSaved();const body=make('textarea');body.required=true;body.maxLength=500;body.placeholder='Your comment…';body.setAttribute('aria-label','Comment');const submit=make('button','Post comment');submit.type='submit';const cancel=btn('Cancel reply',()=>{replyTo=null;replyLabel='';formTitle.textContent='Leave a comment';cancel.hidden=true;});cancel.hidden=!replyTo;form.append(formTitle,name,body,submit,cancel);form.addEventListener('submit',e=>{e.preventDefault();const n=name.value.trim(),b=body.value.trim();if(!n||!b)return;action(async()=>{await rpc('dc_post',{p_id:id,p_name:n,p_body:b,p_parent:replyTo});saveName(n);replyTo=null;replyLabel='';});});
for(const c of comments.filter(c=>!c.parent_id||!comments.some(p=>p.id===c.parent_id)).sort((a,b)=>Number(b.id)-Number(a.id))){add(c,false);for(const r of comments.filter(r=>r.parent_id===c.id))add(r,true);}if(!comments.length)list.append(make('p','No comments yet. Be the first!'));panel.append(make('small','Public comments · display names are not verified.'),make('h3','Latest comments','decon-latest-title'),list,form);}
panel.append(status);
}catch(e){if(!quiet&&v===version&&getId()===id){panel.replaceChildren(make('p','Community temporarily unavailable.'),btn('Retry',()=>load()));}}}
window.addEventListener('decon:artwork',()=>{replyTo=null;replyLabel='';version++;if(!panel.hidden)load();});reader.addEventListener('close',()=>{panel.hidden=false;toggle.textContent='Hide community';toggle.setAttribute('aria-expanded','true');version++;});
panel.hidden=false;try{const lib=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');client=lib.createClient(cfg.url,cfg.publishableKey);await refresh();if(!panel.hidden)load();const gallery=document.querySelector('#gallery');new MutationObserver(()=>cards()).observe(gallery,{childList:true});setInterval(poll,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();});}catch{panel.replaceChildren(make('p','Community temporarily unavailable. Reload the page to retry.'));}
})();
