'use strict';
const app=document.querySelector('#app'), dlg=document.querySelector('#dialog'), box=document.querySelector('#dialog-content');
const ui={user:null,page:'home',kind:'chat',settingsSection:'models',profile:null,epoch:0};
const labels={home:'综合态势',events:'演练事件',replays:'推演事件',knowledge:'知识库',models:'系统设置',accounts:'账号管理'};
function can(permission){return ui.user?.role==='admin'||ui.user?.permissions?.includes(permission);}
const settingsSections=[['models','模型配置'],['knowledge','知识库配置'],['agents','Agent 配置']];
function allowedSettings(){return settingsSections.filter(([key])=>can('settings.'+key));}
function allowedPages(){
 return Object.keys(labels).filter(k=>k==='models'?allowedSettings().length:can({home:'map.view',events:'archive.view',replays:'archive.view',knowledge:'knowledge.view',accounts:'accounts.admin'}[k]));
}
function esc(v){return String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function el(id){return document.getElementById(id);}
function brand(navigation=false){
 const mountain=navigation?'<svg viewBox="0 0 48 30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 25c8 0 9-10 14-10 4 0 4-11 10-11 5 0 7 12 11 12 4 0 4 6 9 7M3 27c10 0 12-7 17-7 4 0 5-8 9-8 5 0 7 10 16 13M12 27c6 0 9-4 13-4 4 0 6-3 9-2 4 1 7 6 12 6"/></svg>':'';
 return '<div class="brand"><i class="mark" aria-hidden="true">'+mountain+'</i>应急救援指挥系统</div>';
}
function formData(form){return Object.fromEntries(new FormData(form));}
function notice(s){el('toast').textContent=s;el('toast').classList.add('visible');clearTimeout(ui.timer);ui.timer=setTimeout(()=>el('toast').classList.remove('visible'),3200);}
async function api(path,data){
 const opt={credentials:'same-origin'};if(data!==undefined){opt.method='POST';opt.headers={'Content-Type':'application/json','X-CSRF':ui.user?.csrf||''};opt.body=JSON.stringify(data);}
 const r=await fetch('/api/'+path,opt),j=await r.json();
 if(r.status===401){await boot();throw Error('会话已过期，请重新登录');}
 if(!r.ok)throw Error(j.error||'请求失败');return j;
}
function feedback(node,msg,error=false){node.className='feedback'+(error?' bad':'');node.textContent=msg;}
function modal(html,label=''){dlg.classList.remove('document-reader');box.innerHTML=html;if(label)dlg.setAttribute('aria-label',label);else dlg.removeAttribute('aria-label');if(!dlg.open)dlg.showModal();}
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
 const s=await api('session');ui.user=s.user;if(!s.user){auth(s.setup);return;}if(s.user.must_change){passwordForm(true);return;}if(location.hash.startsWith('#knowledge')){
   const [route,query]=location.hash.split('?');kbTab=({graph:'graph',search:'graph',editions:'changes',changes:'changes',policies:'library',library:'library',proof:'graph'})[route.split('/')[1]]||'graph';
   const params=new URLSearchParams(query);kbDoc=params.get('doc')||'';await page('knowledge');
   if(route==='#knowledge/search')el('kb-question')?.focus({preventScroll:true});
   if(can('knowledge.view')&&route==='#knowledge/proof'&&/^[a-f0-9]{32}$/.test(params.get('id')||''))await openKbProof(params.get('id'));
 }else if(allowedSettings().length&&['#settings','#settings/models','#settings/knowledge','#settings/agents'].includes(location.hash)){
   ui.settingsSection=location.hash.split('/')[1]||'models';await page('models');
 }else{
   if(await openArchiveRoute(location.hash))return;
   if(location.hash.startsWith('#reviews/signoff'))await page('signoff');
   else if(location.hash.startsWith('#reviews')){
     const id=location.hash.match(/^#reviews\/([a-f0-9]{32})/)?.[1];
     const old=id&&(await api('assessments')).find(r=>r.id===id&&r.activity_id);
     if(old)await page(old.activity_kind==='replay'?'replays':'events',old.activity_id,old.round_seq,null,{seq:old.round_seq,role:new URLSearchParams(location.hash.split('?')[1]).get('role')});
     else await page('events');
   }else await page('home');
 }
 }catch(e){app.textContent=e.message;}}
function shell(){
 activeArchiveBook=null;
 const pages=allowedPages();
 app.innerHTML='<header class="top operations-nav">'+brand(true)+'<nav aria-label="主导航">'+pages.map(k=>'<button data-page="'+k+'" class="nav '+(ui.page===k?'on':'')+'">'+labels[k]+'</button>').join('')+'</nav><div class="user"><span class="avatar">'+esc(ui.user.name[0])+'</span><button id="profile" class="plain">'+esc(ui.user.name)+' ▾</button></div></header><section class="wrap"><div class="heading"><div class="bar-title"><h1>'+(labels[ui.page]||(ui.page==='signoff'?'签收核查':'工作台'))+'</h1></div><span id="scope"></span></div><div id="content">正在读取…</div></section>';
 app.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>page(b.dataset.page));
 el('profile').onclick=openProfile;
}
function openProfile(){
 modal(el('profile-card-template').innerHTML,'个人账号');
 box.querySelector('.profile-initial').textContent=Array.from(ui.user.name)[0];
 el('profile-name').textContent=ui.user.name;el('profile-role').textContent=ui.user.role_label;
 box.querySelector('.profile-close').onclick=()=>dlg.close();
 el('passwd').onclick=()=>{passwordForm();el('pw').elements.old.focus();};
 const exit=el('exit'),msg=box.querySelector('.profile-error');
 exit.onclick=async()=>{
   exit.disabled=true;msg.textContent='';
   try{await api('logout',{});await boot();}
   catch(error){if(exit.isConnected){msg.textContent=error.message;exit.disabled=false;}}
 };
}
function passwordForm(required=false){
 const title=required?'设置新密码':'修改密码';
 const html='<h2>'+title+'</h2>'+(required?'<p class="hint">账号 '+esc(ui.user.name)+' 使用临时密码登录。请设置新密码后重新登录。</p>':'')+
  '<form id="pw"><label>当前密码<input name="old" type="password" autocomplete="current-password" required></label><label>新密码<input type="password" autocomplete="new-password" minlength="10" maxlength="128" name="password" required></label><label>再次输入新密码<input type="password" autocomplete="new-password" name="again" required></label><button class="primary">保存并重新登录</button><p id="pw-msg" role="status"></p></form>';
 if(required){
   app.innerHTML='<section class="password-gate card">'+html+'<button class="secondary" id="pw-exit">退出登录</button></section>';
   el('pw-exit').onclick=async()=>{await api('logout',{});await boot();};
 }else modal(html);
 el('pw').onsubmit=async e=>{e.preventDefault();const v=formData(e.target);try{if(v.again!==v.password)throw Error('两次输入新密码不一致');await api('password',v);await boot();notice('密码已修改，请重新登录');}catch(x){feedback(el('pw-msg'),x.message,true);}};
}
async function page(k,archiveId=null,seq=null,readSeq=null,rolesView=null){
 if(k!=='models'&&location.hash.startsWith('#settings'))history.replaceState(null,'',location.pathname+location.search);
 if(/^#(?:events|replays)(?:[/?]|$)/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);
 if((k!=='signoff' && location.hash.startsWith('#reviews'))||(k!=='knowledge'&&location.hash.startsWith('#knowledge'))) history.replaceState(null,'',location.pathname+location.search);
 if(ui.page==='knowledge' && typeof disposeKnowledgeAtlas==='function')disposeKnowledgeAtlas();
 if(k==='knowledge' && ui.page!=='knowledge' && !location.hash.startsWith('#knowledge'))kbTab='graph';
 if(ui.user.must_change){passwordForm(true);return;}
 const available=allowedPages();
 if(!(k==='signoff'&&can('archive.view'))&&!available.includes(k)){k=available[0]||'empty';archiveId=null;}
 ui.page=k;const epoch=++ui.epoch;shell();
 try{
 if(k==='empty'){el('content').textContent='当前角色尚未分配业务权限。';return;}
 if(k==='home'){home();return;}
 app.querySelector('.wrap').classList.add('operations-page');
 if(k==='events'||k==='replays')app.querySelector('.wrap').classList.add('exercise-page');
 if(archiveId && (k==='replays'||k==='events')){await openArchive(archiveId,seq,readSeq,rolesView);return;}
 if(k==='signoff'){await signoffPage();return;}
 if(k==='knowledge'){await knowledgePage();return;}
 if(k==='models'){const v=await api('models');if(epoch!==ui.epoch)return;ui.profile=v;settings();return;}
 if(k==='accounts'){await accountDirectory(epoch);return;}
 const archived=await api('activities/archive?kind='+(k==='replays'?'replay':'exercise'));
 if(epoch!==ui.epoch)return;
 el('scope').innerHTML='<button class="secondary" id="refresh">刷新</button>';el('refresh').onclick=()=>page(k);
 events(archived);
 }catch(x){if(epoch===ui.epoch)el('content').innerHTML='<div class="card empty">'+esc(x.message)+' <button class="secondary" id="retry">重试</button></div>';if(el('retry'))el('retry').onclick=()=>page(k);}
}
function home(){
 const workspace=el('content').closest('.wrap');
 workspace.className='home-workspace';
 workspace.innerHTML='<iframe class="city-map-frame" src="/city-map.html" title="综合态势城市地图"></iframe>';
 const frame=workspace.querySelector('iframe');
 frame.onload=()=>{
   if(!frame.contentDocument?.getElementById('surface')){
     workspace.innerHTML='<p class="empty">城市地图未载入，请确认已启动新版工作台服务。</p>';
   }
 };
}
boot();


window.addEventListener('hashchange',()=>{if(ui.user && location.hash.startsWith('#knowledge'))boot();});
