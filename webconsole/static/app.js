'use strict';
const app=document.querySelector('#app'), dlg=document.querySelector('#dialog'), box=document.querySelector('#dialog-content');
const ui={user:null,page:'home',kind:'chat',profile:null,epoch:0};
const labels={home:'综合态势',events:'演练事件',replays:'推演事件',knowledge:'知识库',reviews:'研判记录',models:'模型配置',accounts:'账号管理'};
function esc(v){return String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function el(id){return document.getElementById(id);}
function brand(){return '<div class="brand"><i class="mark" aria-hidden="true"></i>应急救援指挥系统</div>';}
function formData(form){return Object.fromEntries(new FormData(form));}
function notice(s){el('toast').textContent=s;el('toast').classList.add('visible');clearTimeout(ui.timer);ui.timer=setTimeout(()=>el('toast').classList.remove('visible'),3200);}
async function api(path,data){
 const opt={credentials:'same-origin'};if(data!==undefined){opt.method='POST';opt.headers={'Content-Type':'application/json','X-CSRF':ui.user?.csrf||''};opt.body=JSON.stringify(data);}
 const r=await fetch('/api/'+path,opt),j=await r.json();
 if(r.status===401){await boot();throw Error('会话已过期，请重新登录');}
 if(!r.ok)throw Error(j.error||'请求失败');return j;
}
function feedback(node,msg,error=false){node.className='feedback'+(error?' bad':'');node.textContent=msg;}
function modal(html){dlg.classList.remove('document-reader');box.innerHTML=html;if(!dlg.open)dlg.showModal();}
el('close-dialog').onclick=()=>dlg.close();
function auth(setup){
 app.innerHTML='<section class="auth"><div class="auth-art">'+brand()+'<div><h1>应急指挥工作台</h1><p>事件态势 · 指挥协同 · 交接核查</p></div></div><div class="auth-side"><div class="auth-card"><h2>'+(setup?'创建管理员':'账号登录')+'</h2><p class="muted">'+(setup?'首次启用工作台，设置你的管理账号。':'请使用分配给你的账号登录')+'</p><form id="auth">'+
 '<label>账号<input name="name" autocomplete="username" maxlength="32" required></label><label>密码<input type="password" name="password" autocomplete="'+(setup?'new-password':'current-password')+'" '+(setup?'minlength="10" placeholder="至少 10 个字符"':'')+' required></label>'+
 (setup?'<label>确认密码<input type="password" name="again" autocomplete="new-password" required></label>':'')+
 '<label for="auth-captcha">图形验证码</label><div class="captcha-row"><input id="auth-captcha" name="captcha" placeholder="输入 4 位字符" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="4" required><button type="button" id="captcha-refresh" aria-label="更换图形验证码" title="点击换一张"><img id="captcha-image" width="148" height="48" alt="图形验证码" hidden><span id="captcha-hint">正在加载…</span></button></div><button class="primary" type="submit" disabled>'+(setup?'创建并登录':'进入指挥台')+'</button><p role="alert" id="auth-msg"></p></form></div></div></section>';
 const form=el('auth'),submit=form.querySelector('[type=submit]'),refresh=el('captcha-refresh');
 const field=el('auth-captcha'),picture=el('captcha-image'),hint=el('captcha-hint'),msg=el('auth-msg');
 let challenge='';
 async function loadPicture(){
   submit.disabled=true;refresh.disabled=true;field.value='';picture.hidden=true;hint.hidden=false;hint.textContent='正在加载…';
   try{
     const c=await api('captcha',{previous:challenge});
     picture.src=c.image;
     await picture.decode();
     challenge=c.id;picture.hidden=false;hint.hidden=true;submit.disabled=false;
   }catch(x){challenge='';hint.textContent='点击重新加载';feedback(msg,x.message,true);}
   finally{refresh.disabled=false;}
 }
 refresh.onclick=async()=>{msg.textContent='';await loadPicture();field.focus();};
 form.onsubmit=async e=>{
   e.preventDefault();
   if(submit.disabled||!challenge)return;
   const v=formData(form);
   if(setup&&v.again!==v.password){feedback(msg,'两次输入的密码不同',true);return;}
   delete v.again;v.captcha_id=challenge;submit.disabled=true;refresh.disabled=true;
   try{await api(setup?'setup':'login',v);await boot();}
   catch(x){feedback(msg,x.message,true);await loadPicture();field.focus();}
 };
 loadPicture();
}
async function boot(){ui.epoch++;ui.user=null;ui.profile=null;ui.kind='chat';if(dlg.open)dlg.close();try{
 const s=await api('session');ui.user=s.user;if(!s.user){auth(s.setup);return;}if(location.hash.startsWith('#knowledge')){
   const [route,query]=location.hash.split('?');kbTab=({graph:'graph',search:'search',editions:'editions',policies:'policies',library:'graph',proof:'graph'})[route.split('/')[1]]||'graph';
   const params=new URLSearchParams(query);kbDoc=params.get('doc')||'';kbDay=params.get('day')||'';kbCode=params.get('document_id')||'';await page('knowledge');
   if(route==='#knowledge/proof'&&/^[a-f0-9]{32}$/.test(params.get('id')||''))await openKbProof(params.get('id'));
 }else{
   const match=location.hash.match(/^#(events|replays)(?:\/([a-f0-9]{32}))?(?:\?round=(\d+)(?:&read=(\d+))?)?$/);
   if(match)await page(match[1],match[2],Number(match[3])||null,Number(match[4])||null);
   else await page(location.hash.startsWith('#reviews')?'reviews':'home');
 }
 }catch(e){app.textContent=e.message;}}
function shell(){
 activeArchiveBook=null;
 const pages=ui.user.role==='admin'?Object.keys(labels):['home','events','replays','knowledge','reviews'];
 app.innerHTML='<header class="top">'+brand()+'<nav aria-label="主导航">'+pages.map(k=>'<button data-page="'+k+'" class="nav '+(ui.page===k?'on':'')+'">'+labels[k]+'</button>').join('')+'</nav><div class="user"><span class="avatar">'+esc(ui.user.name[0])+'</span><button id="profile" class="plain">'+esc(ui.user.name)+' ▾</button></div></header><section class="wrap"><div class="heading"><div class="bar-title"><h1>'+labels[ui.page]+'</h1></div><span id="scope"></span></div><div id="content">正在读取…</div></section>';
 app.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>page(b.dataset.page));
 el('profile').onclick=()=>{modal('<h2>'+esc(ui.user.name)+'</h2><p class="muted">'+(ui.user.role==='admin'?'系统管理员':'值班员')+'</p><div class="actions"><button class="secondary" id="passwd">修改密码</button><button class="secondary" id="exit">退出登录</button></div>');el('passwd').onclick=passwordForm;el('exit').onclick=async()=>{await api('logout',{});await boot();};};
}
function passwordForm(){
 modal('<h2>修改密码</h2><form id="pw"><label>当前密码<input type="password" name="old" autocomplete="current-password" required></label><label>新密码<input type="password" name="password" minlength="10" autocomplete="new-password" required></label><label>再次输入新密码<input type="password" name="again" required></label><button class="primary">保存并重新登录</button><p id="pw-msg"></p></form>');
 el('pw').onsubmit=async e=>{e.preventDefault();const v=formData(e.target);try{if(v.again!==v.password)throw Error('两次输入的密码不同');await api('password',v);await boot();notice('密码已修改');}catch(x){feedback(el('pw-msg'),x.message,true);}};
}
async function page(k,archiveId=null,seq=null,readSeq=null){
 if(/^#(?:events|replays)(?:[/?]|$)/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);
 if((k!=='reviews' && location.hash.startsWith('#reviews'))||(k!=='knowledge'&&location.hash.startsWith('#knowledge'))) history.replaceState(null,'',location.pathname+location.search);
 if(ui.page==='knowledge' && typeof disposeKnowledgeAtlas==='function')disposeKnowledgeAtlas();
 if(k==='knowledge' && ui.page!=='knowledge' && !location.hash.startsWith('#knowledge'))kbTab='graph';
 ui.page=k;const epoch=++ui.epoch;shell();
 try{
 if(k==='home'){home();return;}
 app.querySelector('.wrap').classList.add('operations-page');
 if(k==='events'||k==='replays')app.querySelector('.wrap').classList.add('exercise-page');
 app.querySelector('.top').classList.add('operations-nav');
 if(archiveId && (k==='replays'||k==='events')){await openArchive(archiveId,seq,readSeq);return;}
 if(k==='reviews'){await reviewPage();return;}
 if(k==='knowledge'){await knowledgePage();return;}
 if(k==='models'){const v=await api('models');if(epoch!==ui.epoch)return;ui.profile=v;settings();return;}
 if(k==='accounts'){const rows=await api('accounts');if(epoch===ui.epoch)accounts(rows);return;}
 const archived=await api('activities/archive?kind='+(k==='replays'?'replay':'exercise'));
 if(epoch!==ui.epoch)return;
 el('scope').innerHTML='<button class="secondary" id="refresh">刷新</button>';el('refresh').onclick=()=>page(k);
 events(archived);
 }catch(x){if(epoch===ui.epoch)el('content').innerHTML='<div class="card empty">'+esc(x.message)+' <button class="secondary" id="retry">重试</button></div>';if(el('retry'))el('retry').onclick=()=>page(k);}
}
function home(){
 const workspace=el('content').closest('.wrap');
 workspace.className='home-workspace';
 app.querySelector('.top .mark').innerHTML='<svg viewBox="0 0 48 30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 25c8 0 9-10 14-10 4 0 4-11 10-11 5 0 7 12 11 12 4 0 4 6 9 7M3 27c10 0 12-7 17-7 4 0 5-8 9-8 5 0 7 10 16 13M12 27c6 0 9-4 13-4 4 0 6-3 9-2 4 1 7 6 12 6"/></svg>';
 workspace.innerHTML='<iframe class="city-map-frame" src="/city-map.html" title="综合态势城市地图"></iframe>';
 const frame=workspace.querySelector('iframe');
 frame.onload=()=>{
   if(!frame.contentDocument?.getElementById('surface')){
     workspace.innerHTML='<p class="empty">城市地图未载入，请确认已启动新版工作台服务。</p>';
   }
 };
}
const archiveFilters={events:{query:'',start:'',end:''},replays:{query:'',start:'',end:''}};
function events(archives){
 const replay=ui.page==='replays',kind=replay?'推演':'演练',filters=archiveFilters[ui.page];
 const openLabel=replay?'查看复盘':'查看档案';
 const root=el('content');
 root.innerHTML='<section class="exercise-directory"><header class="file-list-head"><h2>已归档'+kind+' <small id="file-count"></small></h2>'+
   '<div class="file-filters"><label>查找'+kind+'<input type="search" class="search" id="file-query" placeholder="输入名称或地区"></label>'+
   '<label>归档开始时间<input type="datetime-local" id="file-start"></label>'+
   '<label>归档结束时间<input type="datetime-local" id="file-end"></label>'+
   '<button type="button" class="file-button file-secondary" id="file-clear">清除筛选</button></div></header>'+
   '<ul class="file-list" id="file-list"></ul></section>';
 const input=el('file-query'),start=el('file-start'),end=el('file-end'),list=el('file-list');
 input.value=filters.query;start.value=filters.start;end.value=filters.end;
 function draw(){
   filters.query=input.value;
   filters.start=start.value;filters.end=end.value;
   const q=input.value.trim().toLowerCase();
   const from=start.value?new Date(start.value).getTime():-Infinity;
   const to=end.value?new Date(end.value).getTime():Infinity;
   const invalid=start.validity.badInput||end.validity.badInput||Number.isNaN(from)||Number.isNaN(to);
   const error=invalid?'请填写完整的日期和时间。':from>to?'归档结束时间不能早于开始时间。':'';
   const filteringTime=Boolean(start.value||end.value);
   // The controls have minute precision; include all seconds in the selected end minute.
   const rows=error?[]:archives.filter(r=>{
     if(!(r.title+' '+r.city).toLowerCase().includes(q))return false;
     if(!filteringTime)return true;
     const time=r.ended?Date.parse(r.ended):NaN;
     return time>=from && time<to+60000;
   });
   el('file-count').textContent=rows.length+' 场';
   const empty=error||(q||filteringTime?'没有符合筛选条件的'+kind+'。':'尚无已归档'+kind+'。结束'+kind+'后，可在这里查看档案。');
   list.innerHTML=rows.map(r=>'<li><div class="file-name"><b>'+esc(r.title)+'</b><small>'+esc(r.city)+'</small></div>'+
     '<span class="file-rounds">'+esc(r.rounds)+' 轮</span><span class="file-ended"><small>归档时间</small>'+
     esc(r.ended&&Number.isFinite(Date.parse(r.ended))?new Date(r.ended).toLocaleString('zh-CN',{hour12:false}):'未记录')+'</span>'+
     '<button type="button" class="file-button file-primary" data-archive="'+esc(r.id)+'" aria-label="'+openLabel+'：'+esc(r.title)+'">'+openLabel+'</button></li>').join('')||
     '<li class="file-empty">'+empty+'</li>';
   list.querySelectorAll('[data-archive]').forEach(b=>b.onclick=()=>openArchive(b.dataset.archive));
 }
 for(const field of [input,start,end])field.addEventListener('input',draw);
 el('file-clear').onclick=()=>{input.value=start.value=end.value='';draw();input.focus();};
 draw();
}
let activeArchiveBook=null;

function exerciseChapters(article){
 const chapters=[];
 for(const block of article.children){
   if(block.matches('h3,h4')){
     chapters.push({target:block,label:block.textContent,sub:block.tagName==='H4'});
   }else if(block.matches('p,ol')){
     const items=block.matches('ol')?[...block.children]:[block];
     for(const item of items){
       const text=item.textContent.trim();
       const boldTitle=item.children.length===1 && item.firstElementChild.matches('strong') &&
         item.firstElementChild.textContent===text;
       const numbered=/^(?:第[零一二三四五六七八九十百千0-9]+[章节篇]|[一二三四五六七八九十]+[、．]|[（(][一二三四五六七八九十]+[）)]|\d+(?:\.\d+)*[、.．])/.test(text);
       const listTitle=item.tagName==='LI' && /(?:分析|概况|原则|目标|部署|职责|安排|保障|措施|方案|建议|流程|预案|条件|清单)$/.test(text);
       if(text && text.length<=55 && (boldTitle||numbered||listTitle) && !/[。！？；]/.test(text)){
         chapters.push({target:item,label:(item.tagName==='LI'?item.value+'. ':'')+text,sub:false});
       }
     }
   }
 }
 return chapters.length?chapters:[{target:article,label:'预案正文',sub:false}];
}

function readArchivePlan(title,round,isFinal,fromUrl=false){
 const root=el('content'),wrap=root.closest('.exercise-page'),cover=root.querySelector('.archive-spread');
 const opener=document.activeElement,coverScroll=window.scrollY,archiveHash=location.hash;
 const reader=el('exercise-book-template').content.firstElementChild.cloneNode(true);
 cover.hidden=true;wrap.classList.add('book-open');root.append(reader);
 const scroll=reader.querySelector('.exercise-paper-scroll'),article=scroll.querySelector('article');
 el('exercise-reader-title').textContent=title;
 el('exercise-reader-version').textContent=[ui.page==='replays'?'本轮独立预案':isFinal?'最终预案':'当轮预案','第 '+round.seq+' 轮',ui.page==='replays'?(round.clock||round.comparison?.clock):''].filter(Boolean).join(' · ');
 article.append(formatReport(round.draft));
 const chapters=exerciseChapters(article),list=el('exercise-chapters'),toggle=reader.querySelector('.book-toc-toggle');
 const buttons=[];let active=-1,requestedTop=null;
 function menu(open){
   toggle.setAttribute('aria-expanded',String(open));
   toggle.textContent=open?'收起目录':'展开目录';
 }
 function mark(i){
   if(i===active)return;
   if(buttons[active])buttons[active].removeAttribute('aria-current');
   active=i;const button=buttons[i];button.setAttribute('aria-current','location');
   if(list.clientHeight){
     const r=button.getBoundingClientRect(),v=list.getBoundingClientRect();
     if(r.top<v.top)list.scrollTop+=r.top-v.top;
     else if(r.bottom>v.bottom)list.scrollTop+=r.bottom-v.bottom;
   }
 }
 function followScroll(){
   if(requestedTop!==null && Math.abs(scroll.scrollTop-requestedTop)<1)return;
   requestedTop=null;
   const top=scroll.getBoundingClientRect().top+18;
   let i=0;
   if(scroll.scrollTop>0 && scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-1)i=chapters.length-1;
   else while(i+1<chapters.length && chapters[i+1].target.getBoundingClientRect().top<=top)i++;
   mark(i);
 }
 chapters.forEach(({target,label,sub},i)=>{
   target.id='exercise-chapter-'+i;
   const row=document.createElement('li'),button=document.createElement('button');
   button.type='button';button.className='book-chapter'+(sub?' book-subchapter':'');
   button.textContent=label;button.setAttribute('aria-controls',target.id);
   button.onclick=()=>{
     menu(false);
     scroll.scrollTop+=target.getBoundingClientRect().top-scroll.getBoundingClientRect().top-16;
     requestedTop=scroll.scrollTop;mark(i);
     if(toggle.offsetWidth)scroll.focus({preventScroll:true});
   };
   row.append(button);list.append(row);buttons.push(button);
 });
 toggle.onclick=()=>{menu(toggle.getAttribute('aria-expanded')!=='true');};
 scroll.addEventListener('scroll',followScroll,{passive:true});
 const bookHash=archiveHash+'&read='+round.seq;
 if(fromUrl)history.replaceState(null,'',bookHash);
 else history.pushState({exerciseReturn:archiveHash},'',bookHash);
 const restore=()=>{
   reader.remove();cover.hidden=false;wrap.classList.remove('book-open');activeArchiveBook=null;
   window.scrollTo(0,coverScroll);
   const focus=opener?.isConnected && cover.contains(opener)?opener:cover.querySelector('[data-read], [data-final], button');
   focus?.focus({preventScroll:true});
 };
 activeArchiveBook={archiveHash,restore};
 el('exercise-reader-back').onclick=()=>{
   if(history.state?.exerciseReturn===archiveHash)history.back();
   else{history.replaceState(null,'',archiveHash);restore();}
 };
 window.scrollTo(0,0);mark(0);el('exercise-reader-back').focus({preventScroll:true});
}
window.addEventListener('popstate',()=>{
 if(!ui.user)return;
 if(activeArchiveBook?.archiveHash===location.hash){activeArchiveBook.restore();return;}
 const route=location.hash.match(/^#(events|replays)\/([a-f0-9]{32})(?:\?round=(\d+)(?:&read=(\d+))?)?$/);
 if(route)page(route[1],route[2],Number(route[3])||null,Number(route[4])||null);
});
function exerciseExcerpts(draft){
 if(!draft)return [{text:'本轮未交付预案。'}];
 const candidates=[],seen=new Set();let heading='';
 for(const block of formatReport(draft).children){
   if(block.matches('h3,h4')){heading=block.textContent.trim();continue;}
   if(block.querySelector('table'))continue; // Keep tabular quantities with their column headings in the full text.
   const parts=block.matches('ul,ol')?[...block.children]:[block];
   for(const part of parts){
     const text=part.textContent.trim();
     if(text.length<8 || seen.has(text))continue;
     seen.add(text);
     candidates.push({heading,text});
   }
 }
 const selected=[];
 for(const item of candidates){
   if(selected.length===3)break;
   if(item.heading && selected.some(x=>x.heading===item.heading))continue;
   selected.push(item);
 }
 return selected.length?selected:[{text:'请打开全文查看本轮预案。'}];
}
function archiveCover(root,activity,rounds){
 const first=rounds[0],replay=activity.kind==='replay';
 const wrap=root.closest('.exercise-page');
 wrap.classList.add('open-folio');
 root.innerHTML='<div class="archive-spread"><aside class="jacket"><div class="jacket-copy"><small>'+(replay?'推演档案':'演练档案')+'</small><h1>'+esc(activity.title)+'</h1>'+
   '<p class="jacket-city">'+esc(activity.city)+'</p><section class="jacket-report"><h2>'+(replay?'首阶段简报':'初始灾情')+'</h2><p id="initial-exercise-message"></p></section></div>'+
   '<dl class="jacket-index"><div><dt>归档时间</dt><dd>'+esc(new Date(activity.ended).toLocaleString('zh-CN'))+'</dd></div>'+
   '<div><dt>研判轮次</dt><dd>'+rounds.length+' 轮</dd></div></dl></aside>'+
   '<div class="folio-leaf"><div class="folio-version-picker"></div><article class="folio-summary"></article></div></div>';
 const brief=el('initial-exercise-message');
 brief.textContent=(replay && first?.facts)||first?.message||'本场没有提交报文。';
 if(brief.textContent.length>180 || brief.textContent.split('\n').length>3){
   brief.classList.add('file-collapsed');
   const expand=document.createElement('button');expand.type='button';expand.className='file-button file-secondary';
   expand.textContent='展开完整报文';expand.setAttribute('aria-controls',brief.id);expand.setAttribute('aria-expanded','false');
   expand.onclick=()=>{const collapsed=brief.classList.toggle('file-collapsed');expand.textContent=collapsed?'展开完整报文':'收起报文';expand.setAttribute('aria-expanded',String(!collapsed));};
   brief.after(expand);
 }
 return root.querySelector('.folio-summary');
}
function exerciseDossier(root,activity,rounds,last,preferred,readSeq){
 const first=rounds[0],multi=rounds.length>1,sheet=archiveCover(root,activity,rounds);
 if(!first){sheet.innerHTML='<h2>本场未生成预案</h2>';return;}
 let picker;
 if(multi){
   picker=document.createElement('nav');picker.className='folio-rounds';picker.setAttribute('aria-label','修订轮次');
   picker.innerHTML=rounds.map(r=>'<button type="button" data-round="'+esc(r.seq)+'">第 '+esc(r.seq)+' 轮'+(r===last?' · 最终版':'')+'</button>').join('');
   picker.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>select(rounds[i]));
   root.querySelector('.folio-version-picker').append(picker);
 }
 function select(r){
   const final=r===last;
   history.replaceState(null,'','#events/'+activity.id+'?round='+r.seq);
   picker?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',Number(b.dataset.round)===r.seq?'step':'false'));
   const changes=[...new Set([...(r.changes||[]),...(r.revisions||[])])];
   sheet.innerHTML='<header><span class="folio-status">'+esc(runStatus[r.status]||r.status)+'</span><h2>'+(final?'最终预案':'当轮预案')+'</h2></header>'+
     '<div class="folio-actions">'+(r.draft?'<button type="button" class="file-button file-primary" data-read>'+(final?'阅读最终预案':'阅读当轮全文')+'</button>':'')+
     (!final&&last?'<button type="button" class="file-button file-secondary" data-final>阅读最终预案</button>':'')+
     (r.id?'<button type="button" class="file-button file-secondary" data-trace>查看本轮岗位与依据</button>':'')+'</div>'+
     (r!==first?'<section><h3>本轮补报</h3><p>'+esc(r.message)+'</p></section>':'')+
     (changes.length?'<section><h3>本轮变化</h3><ul>'+changes.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></section>':'')+
     '<section class="folio-excerpts"><h3>预案摘录</h3></section>';
   const excerpts=sheet.querySelector('.folio-excerpts');
   for(const passage of exerciseExcerpts(r.draft)){
     const section=document.createElement('div');
     if(passage.heading){const h=document.createElement('h4');h.textContent=passage.heading;section.append(h);}
     const paragraph=document.createElement('p');paragraph.textContent=passage.text;section.append(paragraph);excerpts.append(section);
   }
   const read=sheet.querySelector('[data-read]'),latest=sheet.querySelector('[data-final]'),trace=sheet.querySelector('[data-trace]');
   if(read)read.onclick=()=>readArchivePlan(activity.title,r,final);
   if(latest)latest.onclick=()=>readArchivePlan(activity.title,last,true);
   if(trace)trace.onclick=()=>{history.replaceState(null,'','#reviews/'+r.id);page('reviews');};
 }
 select(rounds.find(r=>r.seq===preferred)||last||rounds.at(-1));
 const reading=rounds.find(r=>r.seq===readSeq && r.draft);
 if(reading)readArchivePlan(activity.title,reading,reading===last,true);
}
function extractPassage(text){
 const doc=formatReport(text||'');
 const blocks=[...doc.querySelectorAll('p,li,tr,blockquote,pre')].filter(n=>n.textContent.trim());
 const first=blocks.find(n=>/建议|应当|核实|优先|暂停|转移|救援|组织|确认/.test(n.textContent))||blocks[0];
 if(first?.tagName==='TR')return [...first.cells].map(c=>c.textContent.trim()).join(' · ');
 return first?.textContent.trim()||text||'';
}
function replayDossier(root,activity,rounds,preferred,readSeq){
 const sheet=archiveCover(root,activity,rounds);
 root.querySelector('.archive-spread').classList.add('replay-spread');
 if(!rounds.length){sheet.innerHTML='<h2>本场暂无推演轮次</h2>';return;}
 const timeline=document.createElement('nav');
 timeline.className='replay-timeline';timeline.setAttribute('aria-label','按历史时点选择推演轮次');
 timeline.innerHTML='<h2>历史时间线 <small>北京时间</small></h2>';
 root.querySelector('.jacket-index').before(timeline);
 let stageKey,stageButtons,clock='';
 const clocks=new Map();
 for(const round of rounds){
   clock=round.clock||round.comparison?.clock||round.message.match(/【历史简报 ([^】]+)】/)?.[1]||clock;
   clocks.set(round.seq,clock);
   const stage=round.stage??clock,newStage=!stageButtons||stage!==stageKey;
   if(newStage){
     const heading=document.createElement('h3');
     heading.textContent=clock||(round.stage!=null?'历史阶段 '+(round.stage+1):'历史简报');
     stageButtons=document.createElement('div');stageButtons.className='replay-rounds';
     timeline.append(heading,stageButtons);stageKey=stage;
   }
   const btn=document.createElement('button');
   btn.type='button';btn.className='file-button file-secondary';btn.dataset.round=round.seq;
   btn.textContent='第 '+round.seq+' 轮 · '+(round===rounds[0]?'首报':newStage?'阶段简报':'补报');
   btn.onclick=()=>select(round);stageButtons.append(btn);
 }
 function select(round){
   history.replaceState(null,'','#replays/'+activity.id+'?round='+round.seq);
   timeline.querySelectorAll('[data-round]').forEach(b=>b.setAttribute('aria-current',Number(b.dataset.round)===round.seq?'step':'false'));
   const c=round.comparison;
   sheet.innerHTML='<header><span class="folio-status">'+esc(runStatus[round.status]||round.status)+'</span><h2>第 '+esc(round.seq)+' 轮复盘</h2></header>'+
     (clocks.get(round.seq)?'<p class="replay-clock">研判时点　'+esc(clocks.get(round.seq))+'</p>':'')+
     '<section class="replay-verdict"><h3>复盘结论</h3><strong>'+esc(c?.verdict||(round.draft?'待对照':'本轮未形成预案'))+'</strong>'+(c?.note?'<p>'+esc(c.note)+'</p>':'')+'</section>'+
     '<div class="replay-pair"><section><h3>本轮独立预案</h3><p>'+esc(extractPassage(round.draft)||'本轮未交付预案。')+'</p>'+
     (round.draft?'<button type="button" class="file-button file-primary" data-read>阅读当轮全文</button>':'')+'</section>'+
     '<section><h3>历史实际处置</h3><p>'+esc(c?.decision||'本轮没有已解锁的历史处置记录。')+'</p>'+
     (c?.source&&/^https?:\/\//i.test(c.source)?'<a class="file-button file-secondary" href="'+esc(c.source)+'" target="_blank" rel="noopener noreferrer">查看报道原文</a>':'')+'</section></div>'+
     '<section><h3>当轮报文</h3><p>'+esc(round.message)+'</p></section>'+
     (round.id?'<div class="folio-actions"><button type="button" class="file-button file-secondary" data-trace>查看本轮岗位与依据</button></div>':'');
   const read=sheet.querySelector('[data-read]'),trace=sheet.querySelector('[data-trace]');
   if(read)read.onclick=()=>readArchivePlan(activity.title,round,false);
   if(trace)trace.onclick=()=>{history.replaceState(null,'','#reviews/'+round.id);page('reviews');};
 }
 select(rounds.find(r=>r.seq===preferred)||rounds.at(-1));
 const reading=rounds.find(r=>r.seq===readSeq&&r.draft);
 if(reading)readArchivePlan(activity.title,reading,false,true);
}
async function openArchive(key,preferred,readSeq){
 const epoch=++ui.epoch,root=el('content');
 try{
   const {activity:a,rounds}=await api('activities/archive?id='+encodeURIComponent(key));
   if(epoch!==ui.epoch)return;
   const replay=a.kind==='replay',pageKey=replay?'replays':'events',last=rounds.filter(r=>r.draft).at(-1);
   if(pageKey!==ui.page){await page(pageKey,key,preferred,readSeq);return;}
   app.querySelector('.bar-title h1').textContent=a.title;
   el('scope').innerHTML='<button class="secondary" id="back-archives">返回'+labels[pageKey]+'</button>';
   el('back-archives').onclick=()=>page(pageKey);
   root.innerHTML='<div class="dossier-meta">'+esc(a.city)+' · '+(replay?'历史案例推演':'假想灾情演练')+' · '+rounds.length+' 轮 · '+esc(new Date(a.ended).toLocaleString('zh-CN'))+' 归档</div>';
   history.replaceState(null,'','#'+pageKey+'/'+key);
   if(!replay){exerciseDossier(root,a,rounds,last,preferred,readSeq);return;}
   replayDossier(root,a,rounds,preferred,readSeq);
 }catch(e){if(epoch===ui.epoch){root.innerHTML='<section class="card empty">'+esc(e.message)+' <button class="secondary" id="archive-return">返回事件列表</button></section>';el('archive-return').onclick=()=>page(ui.page);}}
}
function accounts(rows){
 el('scope').innerHTML='<button class="primary" id="create">＋ 添加账号</button>';
 el('content').innerHTML='<section class="card account-directory"><div class="bar"><h2>工作台账号</h2><small>'+rows.length+' 个账号</small></div><div class="table-wrap"><table><thead><tr><th>账号</th><th>角色</th><th>状态</th><th>管理操作</th></tr></thead><tbody>'+
 rows.map(u=>'<tr><td><b>'+esc(u.name)+'</b>'+(u.name===ui.user.name?' <small class="current-account">当前账号</small>':'')+'</td><td>'+(u.role==='admin'?'管理员':'值班员')+'</td><td><span class="user-state '+(u.enabled?'is-enabled':'is-disabled')+'">'+(u.enabled?'已启用':'已停用')+'</span></td><td>'+
 (u.name===ui.user.name?'—':'<button class="secondary toggle" aria-label="'+(u.enabled?'停用':'启用')+'账号 '+esc(u.name)+'" data-name="'+esc(u.name)+'" data-enabled="'+Number(u.enabled)+'">'+(u.enabled?'停用':'启用')+'</button>')+'</td></tr>').join('')+'</tbody></table></div></section>';
 app.querySelectorAll('.toggle').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await api('accounts/status',{name:b.dataset.name,enabled:b.dataset.enabled==='0'});if(ui.page==='accounts')await page('accounts');}catch(x){notice(x.message);b.disabled=false;}});
 el('create').onclick=()=>{modal('<h2>添加账号</h2><form id="newuser"><label>账号<input name="name" minlength="2" maxlength="32" required></label><label>初始密码<input type="password" name="password" minlength="10" autocomplete="new-password" required></label><label>角色<select name="role"><option value="operator">值班员</option><option value="admin">管理员</option></select></label><button class="primary">创建账号</button><p id="user-msg"></p></form>');el('newuser').onsubmit=async e=>{e.preventDefault();try{await api('accounts',formData(e.target));dlg.close();page('accounts');}catch(x){feedback(el('user-msg'),x.message,true);}}};
}
function settings(){
 const cfg=ui.profile,kind=ui.kind,chat=kind==='chat',v=cfg[kind];
 // An already-running server may still return the previous profile format.
 const providers=cfg.providers?.[kind] ?? {
  ...(chat?{}:{local_bge:{label:'内置中文 BGE'}}),
  ollama:{label:'Ollama 本地服务'},
  dashscope:{label:'阿里云百炼',envKey:'DASHSCOPE_API_KEY',keySet:v.keySet}
 };
 el('content').innerHTML='<div class="settings"><aside class="card"><div class="bar"><h2>当前生效配置</h2></div>'+['chat','embedding'].map(k=>'<button data-kind="'+k+'" aria-pressed="'+(k===kind)+'" class="choice '+(k===kind?'on':'')+'"><b>'+(k==='chat'?'聊天模型':'向量模型')+'</b><span class="effective-model">'+esc(cfg[k].model)+'</span><small>'+esc(cfg.providers?.[k]?.[cfg[k].provider]?.label||cfg[k].provider)+'</small></button>').join('')+'</aside><article class="card"><div class="model-head"><span class="symbol">'+(chat?'✧':'≋')+'</span><div><small>编辑配置草稿</small><h2>'+(chat?'聊天模型':'向量模型')+'</h2><small>'+(chat?'专业 Agent 与综合研判':'知识库与属地预案检索')+'</small></div></div><form class="form" id="model-form"><label>模型提供方<select name="provider" id="provider">'+Object.keys(providers).map(p=>'<option value="'+p+'" '+(v.provider===p?'selected':'')+'>'+esc(providers[p].label)+'</option>').join('')+'</select></label><div id="model-inputs"></div><div class="actions"><button type="button" id="test" class="secondary">测试连接</button><button type="submit" class="primary">验证并启用</button></div><p class="hint">测试连接检查当前草稿。验证并启用成功后，左侧生效配置会更新。</p><p id="model-msg" role="status"></p></form></article></div>';
 app.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{ui.kind=b.dataset.kind;settings();});
 const drafts={};let current=v.provider;
 function inputs(){const p=el('provider').value,old=drafts[p]||{},model=old.model??(p===v.provider?v.model:p==='local_bge'?'bge-small-zh-v1.5':'');
 el('model-inputs').innerHTML=(p==='ollama'?'<label>本机服务地址<div class="tools"><input name="endpoint" required value="'+esc(old.endpoint||v.endpoint)+'"><button type="button" class="secondary" id="list">读取模型</button></div></label>':'')+
 '<label>'+ (p==='ark'?'模型 ID 或推理接入点 ID':'模型 ID') +'<input name="model" list="available" value="'+esc(model)+'" '+(p==='local_bge'?'readonly':'required')+' placeholder="输入模型 ID 或从列表选择"><datalist id="available">'+(providers[p].models||[]).map(id=>'<option value="'+esc(id)+'"></option>').join('')+'</datalist></label>'+
 (providers[p].envKey?'<label>'+esc(providers[p].label)+' API Key<input type="password" name="key" autocomplete="new-password" placeholder="'+(providers[p].keySet?'已配置 · 留空继续使用':'输入服务密钥')+'"><small>可填写此服务商的密钥，或在服务器设置 '+esc(providers[p].envKey)+'。填写的密钥加密保存。</small></label>':'')+
 (p==='ollama'&&chat?'<div class="columns"><label>上下文长度<input name="context" type="number" value="'+esc(old.context||v.context)+'" min="512" max="262144" required></label><label>生成 token 上限<input name="budget" type="number" value="'+esc(old.budget||v.budget)+'" min="1" required></label></div>':'')+
 (!chat?'<p class="note">更换向量模型会重建通用知识库索引；属地条款按生效模型重新编码。启用云端向量服务时，待索引文档会发送至该服务。</p>':'<p class="hint">启用后，下一轮研判的九个 Agent 共用此聊天模型。</p>');
 if(providers[p].envKey && old.key)el('model-form').elements.key.value=old.key;
 if(el('list'))el('list').onclick=async()=>{const msg=el('model-msg');try{const {models}=await api('models/list',{endpoint:el('model-form').elements.endpoint.value});el('available').innerHTML=models.map(m=>'<option value="'+esc(m.name)+'"></option>').join('');feedback(msg,'已读取 '+models.length+' 个模型，可在模型 ID 栏选择');el('model-form').elements.model.focus();}catch(x){feedback(msg,x.message,true);}};
 }
 inputs();el('model-form').addEventListener('input',()=>{el('model-msg').textContent='';});el('provider').onchange=()=>{drafts[current]=formData(el('model-form'));current=el('provider').value;inputs();el('model-msg').textContent='';};
 async function submit(activate){
 const f=el('model-form');if(!f.reportValidity())return;const data=formData(f),msg=el('model-msg');data.kind=kind;data.revision=cfg.revision;
 if(data.context){data.context=Number(data.context);data.budget=Number(data.budget);}
 const controls=[...f.querySelectorAll('button,input,select'),...app.querySelectorAll('[data-kind]')];controls.forEach(n=>n.disabled=true);feedback(msg,activate?'正在验证并准备启用…':'正在调用模型…');
 try{const r=await api('models/'+(activate?'apply':'test'),data);if(activate){ui.profile=await api('models');if(ui.page==='models'){settings();feedback(el('model-msg'),r.message);}}else feedback(msg,r.message);}
 catch(x){feedback(msg,x.message,true);}finally{controls.forEach(n=>n.disabled=false);}
 }
 el('test').onclick=()=>submit(false);el('model-form').onsubmit=e=>{e.preventDefault();submit(true);};
}
boot();


window.addEventListener('hashchange',()=>{if(ui.user && location.hash.startsWith('#knowledge'))boot();});
