'use strict';
const ledgerFields={
 id:'编号',incident_id:'事件编号',order_id:'任务编号',name:'名称',role:'岗位',team:'队伍',version:'指令版本',
 file:'文件',line:'行号',quote:'原文',sha256:'文件 SHA-256',outgoing:'交班人',incoming:'接班人',
 offered_at:'领取时间',accepted_at:'接班时间',ack_at:'签收时间',issued_at:'签发时间',action:'操作',
 commander:'签发人',body:'指令原文',reason:'原因',evidence_seq:'依据报告序号',seq:'报告序号',area:'区域',
 subject:'对象',kind:'报告类型',value:'核实结果',source:'来源',verifier:'核实人',observed_at:'观察时间',
 message:'报告原文',requested_at:'申请时间',request_id:'申请编号',released_at:'归还登记时间',release_note:'归还说明',
 pool:'资源池',code:'车辆',granted:'预留成功',revision:'修订号',catalog:'目录',jurisdiction:'辖区',
 generation:'目录版本',plan_code:'预案编号',edition:'版本',clause:'条款',line_no:'行号',issuer:'发布方',
 title:'标题',valid_from:'生效日（含）',valid_to:'截止日（不含）',hazard:'灾种',exercise:'演练',bound_at:'关联登记时间',published:'绑定版本当前已发布'
};
function openSignoff(order='',day=''){
 const current=location.hash;
 const back=current.startsWith('#reviews/signoff')?new URLSearchParams(current.split('?')[1]).get('back'):current;
 const params=new URLSearchParams();
 if(day)params.set('policy_on',day);
 if(back&&/^#(?:events|replays)\//.test(back))params.set('back',back);
 if(dlg.open)dlg.close();
 history.replaceState(null,'','#reviews/signoff'+(order?'/'+encodeURIComponent(order):'')+(params.size?'?'+params:''));
 return page('signoff');
}
function openLedger(p){
 const fields=row=>Object.entries(row).map(([k,v])=>{
   const label=p.source==='incident_ops.shift_change'&&k==='offered_at'?'交班发起时间':ledgerFields[k]||k;
   const values={issue:'首次签发',change:'变更',cancel:'撤销',commander:'指挥员',team:'现场队伍',closed:'封闭',verify:'现场核实'};
   const text=v==null?'未登记':typeof v==='boolean'?(v?'是':'否'):String(v);
   return '<dt>'+esc(label)+'</dt><dd>'+esc((['action','role','value','kind'].includes(k)&&values[text])||text)+'</dd>';
 }).join('');
 modal('<h2>'+esc(p.title)+'</h2><p class="hint">'+esc(p.source)+'</p><p>'+esc(p.where)+'</p>'+
   (p.rows.length?p.rows.map(row=>'<dl class="ledger-row">'+fields(row)+'</dl>').join(''):'<p class="note">本次查询返回 0 条记录。</p>'));
}
async function signoffPage(){
 const epoch=ui.epoch,root=el('content');
 const [route,query]=location.hash.split('?'),selected=route.split('/')[2]||'';
 const policyDay=new URLSearchParams(query).get('policy_on')||'';
 const [tasks,r]=await Promise.all([api('signoff/orders'),selected?api('signoff/check?'+new URLSearchParams(
   policyDay?{order:selected,policy_on:policyDay}:{order:selected})):null]);
 if(epoch!==ui.epoch)return;
 el('scope').innerHTML='<button class="secondary" id="so-back">返回档案</button> <button class="secondary" id="so-refresh">刷新核查</button>';
 const back=new URLSearchParams(query).get('back');
 if(back)el('so-back').textContent='返回本轮岗位与依据';
 el('so-back').onclick=()=>{if(!openArchiveRoute(back||''))page('events');};
 el('so-refresh').onclick=()=>page('signoff');
 app.querySelector('.bar-title h1').textContent='总指挥签收核查';
 root.innerHTML='<section class="card kb-tools"><label for="so-task">演练任务</label><select id="so-task"><option value="">选择任务</option>'+
 tasks.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===selected?'selected':'')+'>'+esc(t.title+' · '+(t.body||t.vehicle_code)+' · '+String(t.id).slice(0,8))+'</option>').join('')+'</select></section><div id="so-result"></div>';
 el('so-task').onchange=e=>openSignoff(e.target.value);
 if(!r)return;
 const a=r.authority,d=r.latest;
 const buttons=keys=>keys.map(k=>'<button class="kb-route" data-ledger="'+esc(k)+'">'+esc(r.proofs[k].title)+'</button>').join('');
 const section=(title,html)=>'<article class="card so-card"><h2>'+title+'</h2>'+html+'</article>';
 const who=a.names.length?a.names.join('、'):'依据不足：缺可核对的指挥员登记';
 let picker='';
 if(a.valid_to){
   const last=new Date(a.valid_to+'T00:00:00Z');last.setUTCDate(last.getUTCDate()-1);
   const options=new Map([['','按台账核查日'],[last.toISOString().slice(0,10),'试算 · 有效期最后一天'],[a.valid_to,'试算 · 到期首日']]);
   if(policyDay&&!options.has(policyDay))options.set(policyDay,'试算 · 指定日期');
   picker='<label class="so-policy-date">条款有效期核查 <select id="so-policy-on">'+Array.from(options,([v,label])=>
     '<option value="'+esc(v)+'" '+(v===policyDay?'selected':'')+'>'+esc(label+(v?'　'+v:''))+'</option>').join('')+'</select></label>';
 }
 el('so-result').innerHTML='<p class="kb-meta"><span class="badge">虚构演练</span> '+esc(r.order.title)+' · 台账核查时间 '+esc(r.order.checked_at)+'</p>'+
 section('谁有权变更指令','<h3>系统登记岗位 · '+esc(who)+'</h3>'+
   (a.cancelled?'<p>任务已撤销，系统已关闭继续变更。</p>':'')+
   (!a.rule_found?'<p class="review-gap">依据不足：缺变更操作规则原文</p>':'')+
   '<div class="kb-actions">'+buttons(a.refs)+'</div><div class="so-policy">'+picker+
   '<p class="hint">'+esc(a.simulated_date?'演练试算仅调整条款核查日。岗位、车辆、指令与签收取自本次台账快照。':'条款按台账核查日判定。')+
   ' 核查日期 '+esc(a.policy_on)+'（北京时间）</p><p class="'+(a.policy_state==='insufficient'?'review-gap':'note')+'">'+esc(a.policy_status)+'</p>'+
   '<div class="kb-actions">'+buttons(a.policy_refs)+'</div></div>')+
 section('当前指令',d?'<h3>v'+esc(d.version)+(d.action==='cancel'?' · 任务已撤销':' · 当前有效')+'</h3><p>'+esc(d.body)+'</p><p class="hint">'+esc(d.commander)+' · '+esc(d.issued_at)+' 签发</p><div class="kb-actions">'+buttons(r.version_refs)+'</div>':
   '<p class="review-gap">依据不足：缺指令签发记录</p>'+buttons(r.version_refs))+
 section('持车队伍与签收',r.teams.length?r.teams.map(t=>'<div class="so-team"><h3>'+esc(t.name)+' · '+esc(t.vehicles.length?'持有车辆预留 '+t.vehicles.join('、'):'无本任务有效车辆预留')+'</h3>'+
   '<p><strong>'+esc(d?'v'+d.version+' · ':'')+esc(t.status)+'</strong>　最近签收 '+esc(t.signed?'v'+t.signed:'无记录')+'</p><div class="kb-actions">'+buttons(t.refs)+'</div></div>').join(''):'<p class="review-gap">依据不足：缺收件队伍和车辆申请记录</p>');
 root.querySelectorAll('[data-ledger]').forEach(b=>b.onclick=()=>openLedger(r.proofs[b.dataset.ledger]));
 if(el('so-policy-on'))el('so-policy-on').onchange=e=>openSignoff(selected,e.target.value);
 if(!policyDay&&a.valid_to){
   const next=Date.parse(a.policy_on+'T00:00:00+08:00')+86400000;
   clearTimeout(ui.policyTimer);
   ui.policyTimer=setTimeout(()=>{if(ui.epoch===epoch)page('signoff');},
     Math.max(1000,next-Date.parse(r.order.checked_at.replace(' ','T'))+100));
 }
}
