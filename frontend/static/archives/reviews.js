'use strict';
const runStatus={completed:'已完成',partial:'部分完成',running:'运行中',failed:'失败'};

function sourceButton(run,id,title,style='kb-link'){
 return '<button class="'+style+'" data-run="'+esc(run)+'" data-proof="'+esc(id)+'">'+esc(title)+'</button>';
}
function edgeButton(run,p){
 return sourceButton(run,p.proof,p.source+' → '+p.relation+' → '+p.target,'kb-route');
}
function actionSources(record,agent,action){
 if(!agent?.actions?.includes(action))return '<small>本轮未列入</small>';
 const links=[];
 for(const c of agent.citations||[])for(const u of c.uses||[])if(u.action===action){
   links.push('<small>'+esc([c.hit.source,c.hit.locator].filter(Boolean).join(' / '))+'</small>'+sourceButton(record.id,c.hit.id,'查看原文','review-button compact')+
     (u.quote?'<blockquote>'+esc(u.quote)+'</blockquote>':'')+
     (u.edge?edgeButton(record.id,u.edge):'<small>仅引用片段</small>'));
 }
 if(links.length)return links.join('');
 const assessment=agent.action_evidence?.find(v=>v.action===action);
 return assessment?'<strong class="review-gap">依据不足</strong> <small>'+esc(assessment.reason)+'</small>':'<small>本项未绑定资料</small>';
}

function evidenceSignature(agent,action){
 const refs=[];
 for(const c of agent.citations||[])for(const u of c.uses||[])if(u.action===action){
   refs.push(JSON.stringify([c.hit.id,u.quote||'',u.edge?.proof||'',u.edge?.source||'',u.edge?.relation||'',u.edge?.target||'']));
 }
 const assessment=agent.action_evidence?.find(x=>x.action===action);
 return JSON.stringify([refs.sort(),assessment?.status||'',assessment?.reason||'']);
}
function comparison(record,baseline,role,labels){
 if(!baseline)return '';
 const now=record.agents[role],old=baseline.agents[role];
 const heading='<h3>轮次对比</h3><p class="review-caption">'+esc(labels.old)+' → '+esc(labels.now)+'</p>';
 if(!old)return '<section class="review-section">'+heading+'<p>对照记录未收录该岗位输出。</p></section>';
 const before=old.actions||[],after=now.actions||[],changed=[],same=[];
 for(const action of new Set([...after,...before])){
   const change=!before.includes(action)?'本轮新增':!after.includes(action)?'本轮未列入':
     evidenceSignature(old,action)!==evidenceSignature(now,action)?'依据有变化':'';
   const row='<tr><th scope="row">'+esc(action)+(change?'<small>'+change+'</small>':'')+'</th><td>'+actionSources(baseline,old,action)+'</td><td>'+actionSources(record,now,action)+'</td></tr>';
   (change?changed:same).push(row);
 }
 const table=rows=>'<div class="review-scroll"><table><thead><tr><th>核验事项</th><th>'+esc(labels.old)+'</th><th>'+esc(labels.now)+'</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
 return '<section class="review-section">'+heading+(changed.length?table(changed):'<p class="review-caption">'+(same.length?'待办和采用依据均未变化。':'两条记录均未列出该岗位待办。')+'</p>')+
   (same.length?'<details data-fold="unchanged"><summary>查看沿用事项（'+same.length+'）</summary>'+table(same)+'</details>':'')+'</section>';
}
function reviewExcerpt(agent,role,agents){
 const decision=role==='supervisor'&&agent.decision_plan?.decisions?.find(x=>typeof x.action==='string'&&x.action.trim());
 if(decision)return {label:'总指挥行动摘录',text:decision.action};
 const output=agent.output||'';
 const conclusion=output.match(/^(?:#{1,6}\s*|【|\*\*)?(?:总指挥结论|总体判断|综合研判结论|岗位结论)(?:】|\*\*)?\s*[：:]\s*(.+)$/m);
 const text=conclusion?.[1]?.trim()||extractPassage(output);
 const quoted=Object.entries(agents).find(([key,other])=>key!==role&&other.name&&
   [other.name+'Agent：',other.name+'Agent:',other.name+'：',other.name+':'].some(prefix=>text?.startsWith(prefix)));
 return {label:quoted?quoted[1].name+'岗位意见（引自本轮输出）':conclusion?'岗位结论':'岗位输出摘录',text};
}
function appendRoleOutput(paper,record,agent){
 let lines=[];
 function flush(){if(lines.length){paper.append(formatReport(lines.join('\n')));lines=[];}}
 for(const line of (agent.output||'').split('\n')){
   const marker=line.match(/^【资料依据 (\d+)】/),citation=marker&&agent.citations?.[Number(marker[1])-1];
   if(citation){flush();paper.insertAdjacentHTML('beforeend',sourceButton(record.id,citation.hit.id,line,'review-button compact'));}
   else lines.push(line);
 }
 flush();
}
function renderAgent(body,record,role,baseline,labels){
 const a=record.agents[role],run=record.id;
 if(!a){body.innerHTML='<p class="review-empty">'+(record.status==='running'?'等待岗位提交研判。':'本轮没有岗位输出。')+'</p>';return;}
 const finding=reviewExcerpt(a,role,record.agents);
 const actions=(a.actions||[]).map(action=>{
   const retained=a.action_evidence?.some(e=>e.action===action&&e.ranked===false);
   return '<li><strong>'+esc(action)+'</strong>'+(retained?' <small>保留待核 · 模型未排序</small>':'')+'<div>'+actionSources(record,a,action)+'</div></li>';
 });
 const otherRefs=(a.citations||[]).filter(c=>!c.uses?.some(u=>a.actions?.includes(u.action))).map(c=>{
   const h=c.hit,origins=(h.origins||[]).map(id=>record.agents[id]?.name||id);
   return '<li><strong>'+esc(h.entity)+'</strong><small>'+esc([h.source,h.locator,...origins].filter(Boolean).join(' / '))+'</small>'+sourceButton(run,h.id,'查看原文','review-button compact')+'</li>';
 });
 const scopes=(a.search_trace||[]).map(t=>'<li>'+esc([t.purpose,t.reason,t.target,t.radius_m&&('目录窗口 '+t.radius_m+' 米'),t.outcome].filter(Boolean).join(' · '))+'</li>');
 const queries=(a.queries||[]).map((q,i)=>'<details data-fold="query-'+i+'"><summary>'+esc(q.query)+' <small>'+q.hits.length+' 个候选</small></summary><p class="hint">'+esc([q.mode,q.warning].filter(Boolean).join(' · '))+'</p>'+q.hits.map(h=>'<article class="kb-hit">'+sourceButton(run,h.id,h.entity+' · 原文','review-button compact')+' <small>'+esc([h.source,h.locator].filter(Boolean).join(' / '))+'</small><p>'+esc(h.content)+'</p>'+(h.paths||[]).map(p=>edgeButton(run,p)).join('')+'</article>').join('')+'</details>');
 body.innerHTML='<header class="review-agent-head"><div><h2>'+esc(a.name)+'</h2><small>'+[a.success?'已交付':'交付失败',a.seconds!=null?a.seconds+' 秒':'',(a.queries||[]).length+' 次检索',(a.citations||[]).length+' 条引用'].filter(Boolean).map(esc).join(' · ')+'</small></div>'+
   (role==='supervisor'?'<button class="review-button" id="review-signoff">签收核查</button>':'')+'</header>'+
   (a.error?'<p class="bad">'+esc(a.error)+'</p>':'')+
   '<section class="review-finding"><h3>'+esc(finding.label)+'</h3><p>'+esc(finding.text||'本轮没有交付岗位正文。')+'</p></section>'+
   (a.professional_review?.adoptions||[]).map(d=>decisionDetails(d)+sourceButton(run,d.selected.id,'核定采用原文','review-button compact')).join('')+conflictCards(a.professional_review?.conflicts,run)+comparison(record,baseline,role,labels)+
   (actions.length?'<section class="review-section"><h3>核验待办与依据</h3><ol class="review-actions">'+actions.join('')+'</ol></section>':'')+
   (otherRefs.length?'<section class="review-section"><h3>引用资料</h3><ul class="review-refs">'+otherRefs.join('')+'</ul></section>':'')+
   (!(a.citations||[]).length?'<p class="review-caption">本岗位未附资料引用。</p>':'')+
   (a.output?'<section class="role-full"><h3>岗位完整输出</h3><div data-role-output></div></section>':'')+
   (a.model_draft?'<details data-fold="draft"><summary>校验前草稿</summary><pre class="review-output">'+esc(a.model_draft)+'</pre></details>':'')+
   (scopes.length?'<details data-fold="scope"><summary>查询范围与停止原因</summary><ul>'+scopes.join('')+'</ul></details>':'')+
   (queries.length?'<details data-fold="queries"><summary>检索过程 · '+queries.length+' 次查询</summary>'+queries.join('')+'</details>':'')+
   (record.message||record.scenario?'<details data-fold="input"><summary>本轮输入报文</summary><p class="review-output">'+esc(record.message||record.scenario)+'</p></details>':'')+
   (record.model||a.runtime?'<details data-fold="runtime"><summary>运行信息</summary><p class="review-caption">'+
     esc([record.model,a.runtime?.num_ctx&&('上下文 '+a.runtime.num_ctx),a.runtime?.num_gpu!=null&&('GPU 层数 '+a.runtime.num_gpu)].filter(Boolean).join(' · '))+'</p></details>':'');
 if(a.output)appendRoleOutput(body.querySelector('[data-role-output]'),record,a);
 if(el('review-signoff'))el('review-signoff').onclick=()=>openSignoff();
 proofButtons(body);
}

function readArchiveRoles(activity,round,rounds,fromUrl=false,options={}){
 const {reader,article,scroll}=openArchiveBook(activity.title,'本轮岗位与依据 · 第 '+round.seq+' 轮','roles='+round.seq,fromUrl);
 reader.classList.add('role-book');
 const directory=reader.querySelector('.book-directory'),list=directory.querySelector('ol'),toggle=directory.querySelector('.book-toc-toggle');
 directory.setAttribute('aria-label','研判岗位');
 directory.querySelector('h2').textContent='研判岗位';
 function menu(open){toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'收起岗位目录':'展开岗位目录';}
 menu(false);toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true');
 const alternatives=rounds.filter(r=>r.id!==round.id);
 const selector=document.createElement('select');selector.setAttribute('aria-label','选择同场对照轮次');
 if(alternatives.length){
   const label=document.createElement('label');label.className='role-compare-picker';label.textContent='对照轮次';
   selector.add(new Option('仅查看本轮',''));
   for(const r of alternatives)selector.add(new Option('第 '+r.seq+' 轮',String(r.seq)));
   selector.value=alternatives.some(r=>r.seq===options.compare)?String(options.compare):'';
   label.append(selector);directory.append(label);
 }
 let record,baseline,role=options.role,request=0;
 function paint(){
   if(!record||!reader.isConnected)return;
   const params=new URLSearchParams(location.hash.split('?')[1]);
   if(role)params.set('role',role);else params.delete('role');
   if(selector.value)params.set('compare',selector.value);else params.delete('compare');
   history.replaceState(history.state,'',location.hash.split('?')[0]+'?'+params);
   for(const button of list.querySelectorAll('button'))button.setAttribute('aria-current',button.dataset.role===role?'location':'false');
   renderAgent(article,record,role,baseline,{old:'第 '+selector.value+' 轮',now:'第 '+round.seq+' 轮'});
   scroll.scrollTop=0;
 }
 function errorPane(error,retry){
   if(!reader.isConnected)return;
   const p=document.createElement('p'),b=document.createElement('button');
   p.textContent=error.message;b.type='button';b.className='file-button file-secondary';b.textContent='重新读取';b.onclick=retry;
   article.replaceChildren(p,b);
 }
 async function compare(){
   const token=++request,other=alternatives.find(r=>String(r.seq)===selector.value);
   baseline=null;
   if(other){
     article.textContent='正在读取对照轮次…';
     try{const data=await api('assessment?id='+encodeURIComponent(other.id));if(token!==request)return;baseline=data;}
     catch(error){if(token===request)errorPane(error,compare);return;}
   }
   paint();
 }
 selector.onchange=compare;
 async function load(){
   article.textContent='正在读取本轮岗位与依据…';selector.disabled=true;
   try{
     record=await api('assessment?id='+encodeURIComponent(round.id));
     if(!reader.isConnected)return;
     const keys=Object.keys(record.agents||{}).sort((a,b)=>Number(b==='supervisor')-Number(a==='supervisor'));
     if(!keys.includes(role))role=keys[0];
     list.replaceChildren();
     for(const key of keys){
       const row=document.createElement('li'),btn=document.createElement('button');
       btn.type='button';btn.className='book-chapter';btn.dataset.role=key;btn.textContent=record.agents[key].name;
       btn.onclick=()=>{role=key;menu(false);paint();if(toggle.offsetWidth)scroll.focus({preventScroll:true});};
       row.append(btn);list.append(row);
     }
     selector.disabled=false;await compare();
   }catch(error){errorPane(error,load);}
 }
 load();
}
