'use strict';
const runStatus={completed:'已完成',partial:'部分完成',running:'运行中',failed:'失败'};

function runLabel(x){
 return [x.activity_title,x.round_seq&&('第 '+x.round_seq+' 轮'),new Date(x.started).toLocaleString('zh-CN'),runStatus[x.status]||x.status].filter(Boolean).join(' · ');
}
function sourceButton(run,id,title,style='kb-link'){
 return '<button class="'+style+'" data-run="'+esc(run)+'" data-proof="'+esc(id)+'">'+esc(title)+'</button>';
}
function edgeButton(run,p){
 return sourceButton(run,p.proof,p.source+' → '+p.relation+' → '+p.target,'kb-route');
}
function actionSources(record,agent,action){
 if(!agent?.actions.includes(action))return '<small>本轮未列为待办</small>';
 const links=[];
 for(const c of agent.citations)for(const u of c.uses)if(u.action===action){
   links.push(sourceButton(record.id,c.hit.id,c.hit.entity+' · 原文')+
     (u.quote?'<blockquote>'+esc(u.quote)+'</blockquote>':'')+
     (u.edge?edgeButton(record.id,u.edge):'<small>仅引用片段</small>'));
 }
 if(links.length)return links.join('');
 const assessment=agent.action_evidence?.find(v=>v.action===action);
 return assessment?'<strong class="review-gap">依据不足</strong> <small>'+esc(assessment.reason)+'</small>':'<small>本项未绑定资料</small>';
}

function comparison(record,baseline,role){
 const now=record.agents[role],old=baseline?.agents[role];
 if(!old)return '';
 const actions=[...new Set([...old.actions,...now.actions])];
 return '<section id="review-compare"><h3>逐项对照</h3><div class="review-scroll"><table><thead><tr><th>待办</th><th>对照记录 · '+esc(old.seconds)+' 秒</th><th>当前记录 · '+esc(now.seconds)+' 秒</th></tr></thead><tbody>'+
 actions.map(a=>'<tr><th>'+esc(a)+'</th><td>'+actionSources(baseline,old,a)+'</td><td>'+actionSources(record,now,a)+'</td></tr>').join('')+'</tbody></table></div></section>';
}
function renderAgent(record,role,baseline){
 const a=record.agents[role],run=record.id,body=el('review-body');
 if(!a){body.textContent='等待岗位提交研判。';return;}
 const cited=a.citations.map(c=>{
   const h=c.hit,origins=h.origins.map(id=>record.agents[id]?.name||id);
   return '<li>'+sourceButton(run,h.id,h.entity)+'<small>　'+esc(h.source+' / '+h.locator)+' · '+esc(origins.join('、'))+'</small></li>';
 }).join('');
 const actions=a.actions.map(action=>{
   const retained=a.action_evidence?.some(e=>e.action===action&&e.ranked===false);
   return '<li><strong>'+esc(action)+'</strong>'+(retained?' <small>保留待核 · 模型未排序</small>':'')+'<div>'+actionSources(record,a,action)+'</div></li>';
 }).join('');
 const scopes=(a.search_trace||[]).map(t=>'<li>'+esc(t.purpose)+' · '+esc(t.reason)+
   (t.target?' · '+esc(t.target):'')+(t.radius_m?' · 目录窗口 '+esc(String(t.radius_m))+' 米':'')+
   ' · '+esc(t.outcome)+'</li>').join('');
 const queries=a.queries.map(q=>'<details class="review-query"><summary>'+esc(q.query)+' <small>'+q.hits.length+' 个候选</small></summary><p class="hint">'+esc([q.mode,q.warning].filter(Boolean).join(' · '))+'</p>'+q.hits.map(h=>'<article class="kb-hit">'+sourceButton(run,h.id,h.entity)+' <small>'+esc(h.source+' / '+h.locator)+'</small><p>'+esc(h.content)+'</p>'+h.paths.map(p=>edgeButton(run,p)).join('')+'</article>').join('')+'</details>').join('');
 body.innerHTML='<div class="bar"><h2>'+esc(a.name)+'</h2><small>'+esc(a.seconds??'—')+' 秒 · '+(a.success?'已交付':'失败')+'</small></div>'+
   (a.error?'<p class="bad">'+esc(a.error)+'</p>':'')+
   '<section class="trace-finding"><h3>岗位结论摘录</h3><p>'+esc(extractPassage(a.output)||'本轮没有交付岗位正文。')+'</p></section>'+
   (a.professional_review?.adoptions||[]).map(d=>decisionDetails(d)+sourceButton(run,d.selected.id,'核定采用原文')).join('')+conflictCards(a.professional_review?.conflicts,run)+comparison(record,baseline,role)+
   '<section><h3>核验待办与采用依据</h3><p class="hint">'+(a.action_evidence?'引用须通过待办对象、具体操作和模型适用性核对。':'历史记录保留当时的模型选择。')+'</p><ol class="review-actions">'+(actions||'<li>本岗位未交付核验待办</li>')+'</ol></section>'+
   '<section><h3>本岗位引用的资料</h3><ul class="review-refs">'+(cited||'<li>无已选引用</li>')+'</ul></section>'+
   '<details class="review-query"><summary>阅读岗位完整输出</summary><div class="reading-sheet trace-original"></div></details>'+
   (a.model_draft?'<details class="review-query"><summary>查看校验前草稿（仅供复核）</summary><pre class="reading-sheet" style="white-space:pre-wrap">'+esc(a.model_draft)+'</pre></details>':'')+
   (scopes?'<details class="review-query"><summary>本轮查询范围与停止原因</summary><ul>'+scopes+'</ul></details>':'')+
   '<details class="review-query"><summary>检索过程 · '+a.queries.length+' 次查询</summary>'+(queries||'<p>无检索返回记录。</p>')+'</details>';
 const original=body.querySelector('.trace-original');let lines=[];
 function flush(){
   if(lines.length){original.append(formatReport(lines.join('\n')));lines=[];}
 }
 for(const line of (a.output||'').split('\n')){
   const marker=line.match(/^【资料依据 (\d+)】/),citation=marker&&a.citations[Number(marker[1])-1];
   if(citation){flush();original.insertAdjacentHTML('beforeend',sourceButton(run,citation.hit.id,line));}
   else lines.push(line);
 }
 flush();
 proofButtons(body);
}
async function reviewPage(){
 if(location.hash.startsWith('#reviews/signoff'))return signoffPage();
 const epoch=ui.epoch,root=el('content');
 const list=await api('assessments');if(ui.epoch!==epoch)return;
 el('scope').innerHTML=(ui.user.role==='admin'?'<button id="quake-launch" class="primary">运行地震演练</button> ':'')+'<button class="secondary" id="review-refresh">刷新</button>';
 el('review-refresh').onclick=()=>page('reviews');
 const signoff=document.createElement('button');signoff.className='secondary';signoff.textContent='总指挥签收核查';
 signoff.onclick=()=>openSignoff();el('scope').prepend(signoff);
 if(el('quake-launch'))el('quake-launch').onclick=async e=>{
   const b=e.currentTarget;b.disabled=true;
   try{const r=await api('assessments/quake',{});if(ui.epoch!==epoch)return;history.replaceState(null,'','#reviews/'+r.id);await page('reviews');}
   catch(x){notice(x.message);b.disabled=false;}
 };
 if(!list.length){root.innerHTML='<p class="card empty">暂无研判记录。</p>';return;}
 const [route,query]=location.hash.split('?'),params=new URLSearchParams(query);
 const requested=route.match(/^#reviews\/([a-f0-9]{32})$/)?.[1];
 const r=await api('assessment?id='+encodeURIComponent(requested||list[0].id));if(ui.epoch!==epoch)return;
 const compare=params.get('compare');
 const baseline=compare!==r.id&&list.some(x=>x.id===compare)?await api('assessment?id='+encodeURIComponent(compare)):null;
 if(ui.epoch!==epoch)return;
 const selectedRun=list.find(x=>x.id===r.id)||{};
 const ok=Object.values(r.agents).filter(a=>a.success).length;
 root.innerHTML='<section class="card review-case"><div class="kb-tools"><span class="badge">'+(selectedRun.activity_kind==='replay'?'历史推演':selectedRun.activity_kind==='exercise'?'假想演练':r.city?'地图研判':'虚构演练')+'</span><label>研判记录 <select id="review-list">'+list.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===r.id?'selected':'')+'>'+esc(runLabel(x))+'</option>').join('')+'</select></label></div><h2>'+esc(selectedRun.activity_title?selectedRun.activity_title+' · 第 '+selectedRun.round_seq+' 轮':r.city?r.city+' · 预案研判':'地震救援联合研判')+'</h2><details class="trace-scenario"><summary>查看本轮输入报文</summary><p>'+esc(r.scenario)+'</p></details><p class="hint">'+esc(r.model)+'　·　'+ok+' / 9 岗位成功　·　'+esc(r.seconds==null?runStatus[r.status]:r.seconds+' 秒')+'</p>'+(r.error?'<p>'+esc(r.error)+'</p>':'')+'</section>'+
   '<div class="review-grid"><nav class="card review-roles" aria-label="研判岗位">'+Object.entries(r.agents).map(([k,a])=>'<button data-role="'+esc(k)+'">'+esc(a.name)+'<small>'+a.queries.length+' 次检索 · '+a.citations.length+' 条引用</small></button>').join('')+'</nav><article id="review-body" class="card"></article></div>';
 el('review-list').onchange=e=>{history.replaceState(null,'','#reviews/'+e.target.value);page('reviews');};
 const entries=Object.values(r.agents).flatMap(a=>a.action_evidence||[]);
 if(entries.length){
   const summary=document.createElement('p'),count=entries.filter(x=>x.status==='direct').length;
   const hw=Object.values(r.agents).find(a=>a.runtime)?.runtime;
   summary.className='hint';
   summary.textContent=count+' 项待办有直接依据　·　'+(entries.length-count)+' 项依据不足'+
     (hw?.num_ctx?'　·　上下文 '+hw.num_ctx:'')+(hw?.num_gpu!=null?'　·　GPU 层数 '+hw.num_gpu:'');
   root.querySelector('.review-case').append(summary);
 }
 const chooser=document.createElement('label');
 chooser.innerHTML='对照记录 <select id="compare-list"><option value="">单轮查看</option>'+list.filter(x=>x.id!==r.id).map(x=>'<option value="'+esc(x.id)+'" '+(baseline?.id===x.id?'selected':'')+'>'+esc(runLabel(x))+'</option>').join('')+'</select>';
 root.querySelector('.kb-tools').append(chooser);
 const setRoute=()=>history.replaceState(null,'','#reviews/'+r.id+'?'+params.toString());
 el('compare-list').onchange=e=>{if(e.target.value)params.set('compare',e.target.value);else params.delete('compare');setRoute();page('reviews');};
 const select=key=>{
   root.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===key)));
   if(key){params.set('role',key);setRoute();}
   renderAgent(r,key,baseline);
 };
 root.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>select(b.dataset.role));
 select(Object.hasOwn(r.agents,params.get('role'))?params.get('role'):(r.agents.supervisor?'supervisor':Object.keys(r.agents)[0]));
 if(r.status==='running')setTimeout(()=>{if(ui.epoch===epoch&&!dlg.open)page('reviews');},5000);
}
