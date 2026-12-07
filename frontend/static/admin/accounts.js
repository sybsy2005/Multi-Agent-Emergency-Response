'use strict';

async function accountDirectory(epoch){
 const [initialUsers,catalog]=await Promise.all([api('accounts'),api('accounts/roles')]);
 if(ui.epoch!==epoch)return;
 let users=initialUsers,roles=catalog.roles,section='users',selectedRole='admin';
 let search='',filterRole='',filterState='',request=0;
 const root=el('content'),alive=()=>ui.epoch===epoch&&root.isConnected;
 const fmtTime=v=>v?new Date(v*1000).toLocaleString('zh-CN',{hour12:false}):'暂无记录';
 const roleName=id=>roles.find(r=>r.id===id)?.label||id;
 const roleOptions=()=>roles.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.label)+'</option>').join('');
 root.innerHTML='<nav class="system-sections" aria-label="账号管理分类">'+
   [['users','账号列表'],['roles','角色与权限'],['log','操作记录']].map(([k,v])=>'<button type="button" data-tab="'+k+'">'+v+'</button>').join('')+
   '</nav><section id="account-panel"></section>';
 const panel=el('account-panel');
 async function refresh(){
   const [next,meta]=await Promise.all([api('accounts'),api('accounts/roles')]);
   if(alive()){users=next;roles=meta.roles;draw();}
 }
 function editor(title,fields,label,save){
   modal('<div class="account-editor"><h2>'+esc(title)+'</h2><form class="form">'+fields+
     '<div class="actions"><button type="submit" class="account-primary">'+esc(label)+'</button></div><p role="status"></p></form></div>');
   const f=box.querySelector('form'),msg=f.querySelector('[role=status]');
   f.onsubmit=async e=>{
     e.preventDefault();const values=formData(f),controls=[...f.elements];controls.forEach(c=>c.disabled=true);
     try{
       await save(values);if(f.isConnected&&dlg.open)dlg.close();
       if(alive())await refresh();
     }catch(error){if(f.isConnected&&dlg.open)feedback(msg,error.message,true);else if(alive())notice(error.message);}
     finally{controls.forEach(c=>c.disabled=false);}
   };
   return f;
 }
 function newUser(){
   const f=editor('新建账号','<label>账号<input name="name" autocomplete="off" required minlength="2" maxlength="32"></label>'+
     '<label>角色<select name="role">'+roleOptions()+'</select></label><label>临时密码<input type="password" name="password" autocomplete="new-password" required minlength="10" maxlength="128"></label>'+
     '<p class="hint">首次登录时，使用者需要设置自己的密码。</p>','创建账号',values=>api('accounts',values));
   f.elements.role.value='operator';
 }
 function editUser(u,action){
   const id={name:u.name,version:u.version};
   if(action==='role'){
     const f=editor('编辑角色 · '+u.name,'<label>分配角色<select name="role">'+roleOptions()+'</select></label>'+
       '<p class="hint">角色变更后，该账号需要重新登录。</p>','保存角色',v=>api('accounts/role',{...id,role:v.role}));
     f.elements.role.value=u.role;
   }else if(action==='reset'){
     editor('重置密码 · '+u.name,'<label>临时密码<input type="password" name="password" minlength="10" maxlength="128" required autocomplete="new-password"></label>'+
       '<label>再次输入临时密码<input type="password" name="again" required autocomplete="new-password"></label>'+
       '<p class="hint">旧会话会立即失效，下次登录时需修改密码。</p>','确认重置',v=>{
         if(v.again!==v.password)throw Error('两次输入的临时密码不同');
         return api('accounts/reset',{...id,password:v.password});
       });
   }else{
     const verb=u.enabled?'冻结':'解冻';
     editor(verb+'账号 · '+u.name,u.enabled?'<label>冻结原因<textarea name="reason" rows="3" maxlength="300" required></textarea></label><p class="hint">冻结后，该账号将退出所有已登录的会话。</p>':
       '<p>解冻后，此账号可重新登录。</p>','确认'+verb,v=>api('accounts/status',{...id,enabled:!u.enabled,reason:v.reason||''}));
   }
 }
 function userList(){
   panel.innerHTML='<section class="card account-directory"><div class="account-filters"><input type="search" class="search" aria-label="搜索账号" placeholder="搜索账号">'+
     '<select aria-label="筛选角色"><option value="">全部角色</option>'+roleOptions()+'</select>'+
     '<select aria-label="筛选状态"><option value="">全部状态</option><option value="1">正常</option><option value="0">已冻结</option></select><small></small></div>'+
     '<div class="table-wrap"><table><thead><tr><th>账号</th><th>角色</th><th>状态</th><th>最近登录</th><th>操作</th></tr></thead><tbody></tbody></table></div></section>';
   const fields=panel.querySelector('.account-filters'),input=fields.querySelector('input'),[role,state]=fields.querySelectorAll('select');
   input.value=search;role.value=filterRole;state.value=filterState;
   const tbody=panel.querySelector('tbody');
   function rows(){
     search=input.value;filterRole=role.value;filterState=state.value;
     const found=users.filter(u=>u.name.toLowerCase().includes(search.trim().toLowerCase())&&(!filterRole||u.role===filterRole)&&(!filterState||String(u.enabled)===filterState));
     fields.querySelector('small').textContent=found.length+' 个账号';
     tbody.innerHTML=found.map(u=>{
       const self=u.name===ui.user.name;
       return '<tr data-user="'+esc(u.name)+'"><td><b>'+esc(u.name)+'</b>'+(self?'<small class="current-account">当前账号</small>':'')+
         '</td><td>'+esc(roleName(u.role))+'</td><td><span class="user-state '+(u.enabled?'is-enabled':'is-disabled')+'">'+(u.enabled?'正常':'已冻结')+'</span>'+
         (u.freeze_reason?'<small class="account-note">'+esc(u.freeze_reason)+'</small>':u.must_change?'<small class="account-note">待修改密码</small>':'')+
         '</td><td>'+esc(fmtTime(u.last_login))+'</td><td><div class="account-ops"><button data-action="role">编辑角色</button>'+
         (self?'':'<details name="account-row-actions"><summary>更多</summary><button data-action="reset">重置密码</button><button data-action="status">'+(u.enabled?'冻结账号':'解冻账号')+'</button></details>')+'</div></td></tr>';
     }).join('')||'<tr><td colspan="5" class="empty">没有匹配的账号。</td></tr>';
   }
   tbody.onclick=e=>{
     const b=e.target.closest('[data-action]');if(!b)return;
     const row=b.closest('tr'),u=users.find(x=>x.name===row.dataset.user);
     const menu=b.closest('details');if(menu)menu.open=false;
     editUser(u,b.dataset.action);
   };
   input.oninput=role.onchange=state.onchange=rows;rows();
 }
 function roleList(create=false){
   const role=create?{id:null,label:'',permissions:[]}:roles.find(r=>r.id===selectedRole)||roles[0],locked=role.id==='admin';
   panel.innerHTML='<div class="settings role-settings"><aside class="card"><div class="bar"><h2>角色</h2></div>'+roles.map(r=>
     '<button class="choice" data-role="'+esc(r.id)+'" aria-pressed="'+(r.id===role.id)+'"><b>'+esc(r.label)+'</b><small>'+users.filter(u=>u.role===r.id).length+' 个账号</small></button>').join('')+
     '</aside><form class="card form permission-editor"><h2>'+esc(create?'新建角色':role.label)+'</h2><label>角色名称<input name="label" maxlength="32" required '+(locked?'readonly':'')+' value="'+esc(role.label)+'"></label>'+
     '<fieldset><legend>功能权限</legend>'+Object.entries(catalog.permissions).map(([key,label])=>
       '<label><input type="checkbox" value="'+esc(key)+'" '+(role.permissions.includes(key)?'checked ':'')+(locked||key==='accounts.admin'?'disabled':'')+'>'+esc(label)+'</label>').join('')+'</fieldset>'+
     (locked?'<p class="hint">系统管理员始终拥有全部权限。</p>':'<div class="actions"><button class="account-primary">保存角色</button>'+
       (!create&&!['operator','viewer','maintainer'].includes(role.id)?'<button type="button" class="secondary" id="remove-role">删除角色</button>':'')+'</div>')+'<p role="status"></p></form></div>';
   panel.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{selectedRole=b.dataset.role;roleList();});
   const f=panel.querySelector('form'),checks=[...f.querySelectorAll('[type=checkbox]')];
   if(el('remove-role'))el('remove-role').onclick=()=>editor('删除角色','<p>确认删除自定义角色「'+esc(role.label)+'」？</p>','确认删除',async()=>{
     await api('accounts/roles/delete',{id:role.id,version:role.version});selectedRole='admin';
   });
   f.onchange=e=>{
     const b=e.target;if(b.type!=='checkbox')return;
     for(const c of checks){
       if(b.checked&&c.value===catalog.requires[b.value])c.checked=true;
       if(!b.checked&&catalog.requires[c.value]===b.value)c.checked=false;
     }
   };
   f.onsubmit=async e=>{
     e.preventDefault();if(locked)return;
     const submit=f.querySelector('button');submit.disabled=true;
     try{const r=await api('accounts/roles',{id:role.id,version:role.version,label:f.elements.label.value,permissions:checks.filter(c=>c.checked).map(c=>c.value)});
       selectedRole=r.id;if(alive())await refresh();
     }catch(error){feedback(f.querySelector('[role=status]'),error.message,true);}
     finally{submit.disabled=false;}
   };
 }
 function audit(ticket){
   panel.innerHTML='<section class="card account-directory"><div class="table-wrap"><table><thead><tr><th>操作时间</th><th>操作人</th><th>对象</th><th>操作</th><th>详情</th></tr></thead><tbody></tbody></table></div><button type="button" class="secondary audit-more">加载更多</button><p role="status"></p></section>';
   const body=panel.querySelector('tbody'),more=panel.querySelector('.audit-more'),msg=panel.querySelector('[role=status]');
   let before;
   async function load(){
     more.disabled=true;feedback(msg,'正在读取…');
     try{
       const batch=await api('accounts/audit'+(before?'?before='+before:''));
       if(!alive()||ticket!==request)return;
       body.insertAdjacentHTML('beforeend',batch.map(r=>'<tr>'+[fmtTime(r.at),r.actor,r.target,r.action,r.detail||'—'].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join(''));
       more.hidden=batch.length<50;feedback(msg,!before&&!batch.length?'暂无账号操作记录。':'');before=batch.at(-1)?.seq;
     }catch(error){if(body.isConnected)feedback(msg,error.message,true);}
     finally{more.disabled=false;}
   }
   more.onclick=load;load();
 }
 function draw(){
   request++;
   root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(section===b.dataset.tab)));
   const scope=el('scope');scope.replaceChildren();
   if(section!=='log'){
     const add=document.createElement('button');add.type='button';add.className='account-primary';add.textContent=section==='users'?'新建账号':'新建角色';
     add.onclick=section==='users'?newUser:()=>roleList(true);scope.append(add);
   }
   if(section==='users')userList();else if(section==='roles')roleList();else audit(request);
 }
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{section=b.dataset.tab;draw();});
 draw();
}
