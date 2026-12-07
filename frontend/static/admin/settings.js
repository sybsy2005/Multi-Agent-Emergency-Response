'use strict';
function settings(){
 const root=el('content'),sections=allowedSettings();
 if(!sections.some(([key])=>key===ui.settingsSection))ui.settingsSection=sections[0][0];
 history.replaceState(null,'','#settings/'+ui.settingsSection);
 root.innerHTML='<nav class="system-sections" aria-label="系统设置分类">'+
   sections.map(([key,label])=>'<button type="button" data-section="'+key+'" aria-pressed="'+(key===ui.settingsSection)+'">'+label+'</button>').join('')+'</nav><div id="settings-panel"></div>';
 root.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{
   if(ui.settingsSection!==b.dataset.section){ui.settingsSection=b.dataset.section;settings();}
 });
 if(ui.settingsSection==='knowledge'){knowledgeSettings(el('settings-panel'),ui.profile);return;}
 if(ui.settingsSection==='agents'){agentSettings(el('settings-panel'),ui.profile);return;}
 const cfg=ui.profile,kind=ui.kind,chat=kind==='chat',v=cfg[kind];
 // An already-running server may still return the previous profile format.
 const providers=cfg.providers?.[kind] ?? {
  ...(chat?{}:{local_bge:{label:'内置中文 BGE'}}),
  ollama:{label:'Ollama 本地服务'},
  dashscope:{label:'阿里云百炼',envKey:'DASHSCOPE_API_KEY',keySet:v.keySet}
 };
 el('settings-panel').innerHTML='<div class="settings"><aside class="card"><div class="bar"><h2>当前生效配置</h2></div>'+['chat','embedding'].map(k=>'<button data-kind="'+k+'" aria-pressed="'+(k===kind)+'" class="choice '+(k===kind?'on':'')+'"><b>'+(k==='chat'?'聊天模型':'向量模型')+'</b><span class="effective-model">'+esc(cfg[k].model)+'</span><small>'+esc(cfg.providers?.[k]?.[cfg[k].provider]?.label||cfg[k].provider)+'</small></button>').join('')+'</aside><article class="card"><div class="model-head"><span class="symbol">'+(chat?'✧':'≋')+'</span><div><small>编辑配置草稿</small><h2>'+(chat?'聊天模型':'向量模型')+'</h2><small>'+(chat?'专业 Agent 与综合研判':'知识库与属地预案检索')+'</small></div></div><form class="form" id="model-form"><label>模型提供方<select name="provider" id="provider">'+Object.keys(providers).map(p=>'<option value="'+p+'" '+(v.provider===p?'selected':'')+'>'+esc(providers[p].label)+'</option>').join('')+'</select></label><div id="model-inputs"></div><div class="actions"><button type="button" id="test" class="secondary">测试连接</button><button type="submit" class="primary">验证并启用</button></div><p class="hint">测试连接检查当前草稿。验证并启用成功后，左侧生效配置会更新。</p><p id="model-msg" role="status"></p></form></article></div>';
 app.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{ui.kind=b.dataset.kind;settings();});
 const drafts={};let current=v.provider;
 function inputs(){const p=el('provider').value,old=drafts[p]||{},model=old.model??(p===v.provider?v.model:p==='local_bge'?'bge-small-zh-v1.5':'');
 el('model-inputs').innerHTML=(p==='ollama'?'<label>本机服务地址<div class="tools"><input name="endpoint" required value="'+esc(old.endpoint||v.endpoint)+'"><button type="button" class="secondary" id="list">读取模型</button></div></label>':'')+
 '<label>'+ (p==='ark'?'模型 ID 或推理接入点 ID':'模型 ID') +'<input name="model" list="available" value="'+esc(model)+'" '+(p==='local_bge'?'readonly':'required')+' placeholder="输入模型 ID 或从列表选择"><datalist id="available">'+(providers[p].models||[]).map(id=>'<option value="'+esc(id)+'"></option>').join('')+'</datalist></label>'+
 (providers[p].envKey?'<label>'+esc(providers[p].label)+' API Key<input type="password" name="key" autocomplete="new-password" placeholder="'+(providers[p].keySet?'已配置 · 留空继续使用':'输入服务密钥')+'"><small>可填写此服务商的密钥，或在服务器设置 '+esc(providers[p].envKey)+'。填写的密钥加密保存。</small></label>':'')+
 (p==='ollama'&&chat?'<div class="columns"><label>上下文长度<input name="context" type="number" value="'+esc(old.context||v.context)+'" min="512" max="262144" required></label><label>生成 token 上限<input name="budget" type="number" value="'+esc(old.budget||v.budget)+'" min="1" required></label></div>':'')+
 (!chat?'<p class="note">更换向量模型会重建通用知识库索引；属地条款按生效模型重新编码。启用云端向量服务时，待索引文档会发送至该服务。</p>':'<p class="hint">启用后，下一轮研判的九个 Agent 共用此聊天模型。</p>');
 if(providers[p].envKey && old.key)el('model-form').elements.key.value=old.key;
 if(el('list'))el('list').onclick=async()=>{const msg=el('model-msg');try{const {models}=await api('models/list',{endpoint:el('model-form').elements.endpoint.value});if(!msg.isConnected)return;el('available').innerHTML=models.map(m=>'<option value="'+esc(m.name)+'"></option>').join('');feedback(msg,'已读取 '+models.length+' 个模型，可在模型 ID 栏选择');el('model-form').elements.model.focus();}catch(x){feedback(msg,x.message,true);}};
 }
 inputs();el('model-form').addEventListener('input',()=>{el('model-msg').textContent='';});el('provider').onchange=()=>{drafts[current]=formData(el('model-form'));current=el('provider').value;inputs();el('model-msg').textContent='';};
 async function submit(activate){
 const f=el('model-form');if(!f.reportValidity())return;const data=formData(f),msg=el('model-msg');data.kind=kind;data.revision=cfg.revision;
 if(data.context){data.context=Number(data.context);data.budget=Number(data.budget);}
 const controls=[...f.querySelectorAll('button,input,select'),...app.querySelectorAll('[data-kind],[data-section]')];controls.forEach(n=>n.disabled=true);feedback(msg,activate?'正在验证并准备启用…':'正在调用模型…');
 try{const r=await api('models/'+(activate?'apply':'test'),data);if(activate){ui.profile=await api('models');if(f.isConnected){settings();feedback(el('model-msg'),r.message);}}else feedback(msg,r.message);}
 catch(x){feedback(msg,x.message,true);}finally{controls.forEach(n=>n.disabled=false);}
 }
 el('test').onclick=()=>submit(false);el('model-form').onsubmit=e=>{e.preventDefault();submit(true);};
}
function agentSettings(panel,cfg){
 const roles=Object.entries(cfg.agents),drafts=new Map();
 let role=Object.hasOwn(cfg.agents,ui.agentRole)?ui.agentRole:roles[0][0];
 panel.innerHTML='<div class="settings agent-settings"><aside class="card"><div class="bar"><h2>研判岗位</h2></div><div class="agent-list"></div></aside>'+
   '<article class="card"><div class="model-head"><div><h2 id="agent-title"></h2><small>配置用于该岗位下一轮演练和历史推演的报告。</small></div></div>'+
   '<form class="form" id="agent-form"><label>关注重点<textarea name="focus" rows="4" placeholder="例如：优先列出尚需现场核实的信息及其依据"></textarea></label>'+
   '<label>输出要求<textarea name="report" rows="4" placeholder="例如：按当前判断、待核事项、回报条件分段"></textarea></label>'+
   '<p class="hint">以上要求会补充到岗位原有指令中。留空并保存即可使用系统默认指令。</p>'+
   '<div class="actions"><button type="submit" class="primary">保存岗位配置</button><button type="button" class="secondary" id="agent-default">使用默认指令</button></div><p id="agent-msg" role="status"></p></form></article></div>';
 const list=panel.querySelector('.agent-list'),form=el('agent-form'),msg=el('agent-msg');
 for(const input of form.querySelectorAll('textarea'))input.maxLength=cfg.agent_text_limit;
 function draft(){return {focus:form.elements.focus.value,report:form.elements.report.value};}
 function draw(){
   const saved=cfg.agents[role],value=drafts.get(role)||saved;
   ui.agentRole=role;el('agent-title').textContent=saved.name;
   form.elements.focus.value=value.focus||'';form.elements.report.value=value.report||'';msg.textContent='';
   list.replaceChildren();
   for(const [key] of roles){
     const profile=cfg.agents[key],b=document.createElement('button');
     b.type='button';b.className='choice';b.setAttribute('aria-pressed',String(key===role));
     b.innerHTML='<b>'+esc(profile.name)+'</b><small>'+(profile.focus||profile.report?'已自定义':'系统默认')+'</small>';
     b.onclick=()=>{drafts.set(role,draft());role=key;draw();};list.append(b);
   }
 }
 el('agent-default').onclick=()=>{
   form.elements.focus.value=form.elements.report.value='';
   feedback(msg,'已清空补充要求，保存后生效。');
 };
 form.oninput=()=>{msg.textContent='';};
 form.onsubmit=async e=>{
   e.preventDefault();
   const values=draft(),controls=[...form.elements,...list.children,...app.querySelectorAll('[data-section]')];
   controls.forEach(c=>c.disabled=true);feedback(msg,'正在保存…');
   try{
     const r=await api('settings/agent',{role,revision:cfg.revision,...values});
     const latest=await api('models');if(!form.isConnected)return;
     ui.profile=cfg=latest;drafts.delete(role);draw();feedback(msg,r.message);
   }catch(error){if(form.isConnected)feedback(msg,error.message,true);}
   finally{controls.forEach(c=>c.disabled=false);}
 };
 draw();
}
function knowledgeSettings(panel,cfg){
 const {values,limits,defaults}=cfg.knowledge;
 function numeric(key,label,hint){
   const [min,max]=limits[key];
   return '<label>'+label+'<input name="'+key+'" type="number" min="'+min+'" max="'+max+'" step="'+(key==='vector_min_score'?'0.01':'1')+'" value="'+values[key]+'" required><small>'+hint+'（'+min+'–'+max+'）</small></label>';
 }
 panel.innerHTML='<form class="card knowledge-settings" id="kb-settings-form">'+
   '<section><header><h2>文档分块</h2><p>用于新导入或重新导入的专业文本、Markdown、文本 PDF 和 Word 文档。</p></header><div class="parameter-fields">'+
   '<label>长段落切分方式<select name="chunk_mode"><option value="sentence">优先按句切分</option><option value="fixed">按固定字数切分</option></select><small>保留章节与段落结构，超长段落按此方式拆分。</small></label>'+
   numeric('chunk_chars','片段长度上限','每个片段最多包含的字符数')+'</div></section>'+
   '<section><header><h2>检索</h2><p>设置默认返回数量和语义匹配条件。</p></header><div class="parameter-fields">'+
   numeric('query_top_k','知识查询返回条数','图谱下方知识查询的结果上限')+
   numeric('top_k','Agent 默认返回条数','岗位检索未指定数量时使用')+
   numeric('vector_min_score','向量召回阈值','仅依靠向量召回时，最低余弦相似度')+
   numeric('max_paths','每条结果的关联路径上限','设为 0 可省略关系路径')+'</div></section>'+
   '<section><header><h2>向量索引</h2><p>重建时使用当前已保存的配置，对启用资料的现有片段重新计算向量。</p></header><div class="parameter-fields">'+
   numeric('embedding_batch','向量计算批量','每次提交给向量模型的片段数')+
   '<div class="index-action"><button type="button" class="secondary" id="settings-reindex">重建向量索引</button><small>需要调整现有文档的分块时，请保存设置后重新导入该文档。</small></div></div></section>'+
   '<footer><div class="actions"><button type="submit" class="primary">保存配置</button><button type="button" class="secondary" id="kb-defaults">填入默认值</button></div><p id="kb-settings-msg" role="status"></p></footer></form>';
 const form=el('kb-settings-form'),msg=el('kb-settings-msg');
 form.elements.chunk_mode.value=values.chunk_mode;
 form.oninput=()=>{msg.textContent='';};
 el('kb-defaults').onclick=()=>{
   for(const [key,value] of Object.entries(defaults))form.elements[key].value=value;
   feedback(msg,'已填入默认值，点击保存配置后生效。');
 };
 async function apply(reindex){
   const draft={};
   if(!reindex){
     if(!form.reportValidity())return;
     for(const key of Object.keys(values))draft[key]=key==='chunk_mode'?form.elements[key].value:form.elements[key].valueAsNumber;
   }
   const controls=[...form.elements,...app.querySelectorAll('[data-section]')];
   controls.forEach(c=>c.disabled=true);feedback(msg,reindex?'正在重建向量索引…':'正在保存…');
   try{
     if(reindex){
       const r=await api('knowledge/reindex',{});
       if(form.isConnected)feedback(msg,'已重建 '+r.updated+' 个片段的向量索引。');
     }else{
       const r=await api('settings/knowledge',{revision:cfg.revision,values:draft});
       const profile=await api('models');
       if(form.isConnected){ui.profile=profile;settings();feedback(el('kb-settings-msg'),r.message);}
     }
   }catch(error){if(form.isConnected)feedback(msg,error.message,true);}
   finally{controls.forEach(c=>c.disabled=false);}
 }
 form.onsubmit=e=>{e.preventDefault();apply(false);};
 el('settings-reindex').onclick=()=>apply(true);
}
