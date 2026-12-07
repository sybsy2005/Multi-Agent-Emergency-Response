'use strict';

cityReady.then(() => {
  const form = byId('brief-form'), input = byId('brief-input'), submit = byId('submit-brief');
  const agents = byId('agent-panel'), draft = byId('draft-panel'), replies = byId('agent-replies');
  const reader = createReportReader();
  const board = createSituationBoard(reader, id=>request(null,id));
  byId('read-draft').onclick = event => reader.open('supervisor',event.currentTarget);
  let user, activeKey, runId, timer, version = 0, busy = false, submitting = false, pending;
  let activity=null, cases=[], creating='', linkedView=false;
  const activityDialog=byId('activity-dialog');
  const isReplay=()=>activity?.kind==='replay';
  const mayRun=()=>user?.role==='admin'||user?.permissions?.includes('activity.run');
  async function activityApi(action,data) {
    const r=await fetch('/api/activities/'+action,data?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF':user.csrf},body:JSON.stringify(data)}:{});
    const value=await r.json();if(!r.ok)throw Error(value.error||'活动服务不可用');return value;
  }
  function activityBar(){
    board.title(activity,linkedView);
    form.hidden=!activity && !linkedView && (activityDialog.open || form.querySelector('.brief-info').hidden);
    byId('activity-strip').hidden=!isReplay();
    byId('finish-activity').hidden=!activity||!mayRun();
    form.querySelector('.brief-entry').hidden=!activity||!mayRun();
    if(!activity)return;
    byId('finish-activity').textContent=isReplay()?'结束推演':'结束演练';
    byId('finish-activity').disabled=busy||submitting;
    byId('case-packet').hidden=!isReplay();
    byId('show-comparison').hidden=!isReplay()||!reader.has('compare');
    byId('next-stage').hidden=!mayRun()||!isReplay()||!activity.canAdvance||activity.stage+1>=activity.stages;
    byId('next-stage').disabled=busy||submitting;
    if(isReplay()){
      byId('case-clock').textContent='阶段 '+(activity.stage+1)+' / '+activity.stages+' · '+activity.clock+'（北京时间）';
      byId('case-facts').textContent=activity.facts;
    }
  }
  function showActivityChoice(confirmation=''){
    if(!mayRun())return;
    const previous=creating;
    creating='';
    byId('activity-heading').textContent='请选择活动类型';
    byId('activity-form').hidden=true;
    byId('activity-start').hidden=false;
    byId('archive-confirmation').textContent=confirmation;
    byId('archive-confirmation').hidden=!confirmation;
    if(!activityDialog.open)activityDialog.showModal();
    byId(previous==='replay'?'start-replay':previous==='exercise'?'start-exercise':'activity-heading').focus();
  }
  function enter(value,confirmation='') {
    activity=value;activeKey='';linkedView=false;
    if(activity){
      if(activityDialog.open)activityDialog.close();
      const target=cities.find(c=>cityLabel(c)===activity.city)||cities.find(c=>c.id===activity.city_id);
      if(target)chooseCity(target);
    } else showActivityChoice(confirmation);
    openCity();activityBar();
  }
  function createDialog(kind){
    creating=kind;const replay=kind==='replay';
    byId('activity-start').hidden=true;
    byId('activity-form').hidden=false;
    byId('activity-heading').textContent=replay?'开始案例推演':'新建演练';
    byId('case-field').hidden=!replay;
    byId('case-choice').replaceChildren(...cases.map(c=>new Option(c.title,c.id)));
    byId('activity-name').value=replay?(cases[0]?.title||''):'';
    byId('activity-name').placeholder='例如：金发科技园地震演练';
    byId('activity-help').textContent=replay?'按历史时点释放简报，生成预案后查看当时的实际处置。':'开始后输入假想灾情，可以持续补报并修订预案。';
    byId(replay?'case-choice':'activity-name').focus();
  }
  byId('start-exercise').onclick=()=>createDialog('exercise');
  byId('start-replay').onclick=()=>createDialog('replay');
  byId('case-choice').onchange=e=>byId('activity-name').value=e.target.selectedOptions[0].text;
  byId('cancel-activity').onclick=()=>showActivityChoice();
  activityDialog.oncancel=e=>{
    e.preventDefault();
    if(creating && !byId('confirm-activity').disabled)showActivityChoice();
  };
  byId('activity-form').onsubmit=async e=>{
    e.preventDefault();const button=byId('confirm-activity');if(button.disabled)return;
    button.disabled=byId('cancel-activity').disabled=true;
    try{
      const value=await activityApi('create',{kind:creating,title:byId('activity-name').value,case:byId('case-choice').value,city:cityLabel(selected),city_id:selected.id});
      enter(value);byId('case-packet').open=isReplay();input.focus();
    }catch(err){byId('activity-help').textContent=err.message;}finally{button.disabled=byId('cancel-activity').disabled=false;}
  };
  byId('finish-activity').onclick=async()=>{
    if(!activity||busy||submitting)return;
    const target=isReplay()?'推演事件':'演练事件';
    if(!confirm('结束“'+activity.title+'”并归档到“'+target+'”？结束后可回看全部轮次。'))return;
    submitting=true;status('正在归档…');
    try{await activityApi('finish',{id:activity.id,last:runId||''});MapTools.reset();enter(null,'已保存到“'+target+'”');}
    catch(e){status(e.message);}finally{submitting=false;activityBar();}
  };
  byId('next-stage').onclick=()=>submitMessage(input.value.trim()||'生成阶段预案',true,false,true);
  byId('show-comparison').onclick=e=>reader.open('compare',e.currentTarget);
  let drawnRun=null;
  let retainingMap=false,siteSignature='';
  let siteRun=null, openCurrentSite=null, markerRequest=0;
  const locationPanel=byId('site-resolution'), routeState=byId('site-route-state');
  const changeSite=byId('change-event-site');
  changeSite.onclick=()=>submitMessage(input.value.trim()||'更改事发地点',Boolean(input.value.trim()),true);

  function renderSite(record){
    const site=record.site||{};
    locationPanel.hidden=false;
    byId('site-summary').textContent=site.coordinates?'事发地点 · '+site.label:
      (site.label?'事发点待核 · '+site.label:'事发点待核');
    const signature=JSON.stringify([site.coordinates,site.label,site.source]);
    if(site.coordinates)siteRun=record.id;
    if(site.coordinates && siteSignature!==signature){
      siteSignature=signature;
      view.clear('current-site');
      const point=CityMap.wgs(site.coordinates.split(',').map(Number));
      const label='事发地点 · '+site.label;
      const popup=document.createElement('p');popup.textContent=label+'（'+(site.source||'地图候选')+'）';
      openCurrentSite=view.marker('current-site',point,label,popup,null,'site',MapTools.siteInfo(site));
      view.focus(point,16);
    }
    const route=record.routes?.['群众疏散'];
    const evacuation=Object.entries(record.routes||{}).filter(([key,r])=>r.status==='map_candidate'&&
      (r.kind==='assembly'||r.kind==='shelter'||key==='群众疏散'));
    routeState.textContent=evacuation.length
      ? evacuation.length+' 条疏散候选 · '+new Set(evacuation.map(([,r])=>r.origin)).size+' 个地图起点；通行和接收容量待核。'
      : record.evacuation_search===false?'本轮核查楼外接应；楼内通道情况等现场消防回报。'
      : route?'疏散路线待核 · '+(route.reason||'暂无可用地图路径'):record.status==='running'?'正在等待路径岗生成疏散路线…':'本轮没有可用的疏散路线。';
  }
  const routeStrip = byId('evac-strip');
  let routeRequest, routeReport;

  function closeRoute() {
    routeRequest?.abort();
    routeRequest = routeReport = null;
    view.unpick(pickOrigin);
    view.clear('evac');
    routeStrip.hidden = true;
    document.body.classList.remove('picking-origin','evac-mode');
  }
  function startRoute(report) {
    closeRoute();
    board.showMap();
    routeReport = report;
    view.closePopup();
    document.body.classList.add('picking-origin','evac-mode');
    routeStrip.hidden = false;
    byId('evac-heading').textContent = '选择人员出发点';
    byId('evac-info').textContent = '请在地图上点选人员实际所在位置。';
    byId('evac-close').textContent = '取消';
    byId('evac-again').hidden = true;
    view.pick(pickOrigin);
    byId('surface').focus();
  }
  function routeButton(report) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'evac-start';
    button.textContent = '规划避险路线';
    button.onclick = () => startRoute(report);
    return button;
  }
  function endpoint(position, label, shelter=false) {
    const coord=CityMap.gcj(position).map(x=>x.toFixed(6)).join(',');
    view.marker('evac',position,label,null,null,shelter?'shelter':'origin',
      MapTools.placeInfo(shelter?'候选避难场所':'人员出发点',label,null,coord,shelter?'#00bdb5':'#5782ad'));
  }
  async function pickOrigin(origin) {
    view.unpick(pickOrigin);
    document.body.classList.remove('picking-origin');
    const report=routeReport;
    const controller = new AbortController();
    routeRequest = controller;
    endpoint(origin,'人员出发点');
    byId('evac-heading').textContent = '正在筛选步行路线';
    byId('evac-info').textContent = '正在查询周边避险场所，并对照报文路段校验路线。';
    try {
      const response = await fetch('/api/map-evacuation',{method:'POST',signal:controller.signal,
        headers:{'Content-Type':'application/json','X-CSRF':user.csrf},
        body:JSON.stringify({id:runId,report:report.id,origin})});
      const route = await response.json();
      if (controller !== routeRequest) return;
      if (!response.ok) throw Error(route.error || '无法读取路线，请稍后重试');
      for (const shape of route.avoided) view.line('evac',shape,'#e56f49',5,true);
      const start=CityMap.gcj(origin).map(x=>x.toFixed(6)).join(',');
      view.route('evac',[route.line],'#168997',5,MapTools.routeInfo('避险绕行','walking',start,
        route.shelter,route.distance,route.minutes*60,'#00c4d0'));
      endpoint(route.line[route.line.length-1],route.shelter,true);
      byId('evac-heading').textContent = route.shelter + ' · 步行约 ' + route.distance + ' 米';
      byId('evac-info').textContent = '地图估算 '+route.minutes+' 分钟。已筛除与'+route.roads.join('、')+
        '已识别路段相交的方案。现场通行、场所开放和容量待核实。';
      view.fit('evac');
      byId('evac-close').textContent = '清除路线';
    } catch (error) {
      if (controller !== routeRequest) return;
      byId('evac-heading').textContent = '暂未生成候选路线';
      byId('evac-info').textContent = error.message;
      byId('evac-close').textContent = '关闭';
    } finally {
      if (controller === routeRequest) byId('evac-again').hidden = false;
    }
  }
  byId('evac-again').onclick = () => startRoute(routeReport);
  byId('evac-close').onclick = closeRoute;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !routeStrip.hidden) closeRoute();
    if (event.key === 'Enter' && event.target === byId('surface') && document.body.classList.contains('picking-origin')) {
      event.preventDefault();
      pickOrigin(view.center());
    }
  });

  function remember(key, value) {
    try { value ? sessionStorage.setItem(key, value) : sessionStorage.removeItem(key); } catch {}
  }
  function recall(key) {
    try { return sessionStorage.getItem(key) || ''; } catch { return ''; }
  }
  async function request(data, id) {
    const options = data ? {method: 'POST', headers: {'Content-Type':'application/json','X-CSRF':user.csrf},
      body: JSON.stringify(data)} : {};
    const url = '/api/map-assessment' + (id ? '?id=' + encodeURIComponent(id) : '');
    const response = await fetch(url, options);
    if (response.status === 401) throw Error('登录已过期，请刷新工作台并重新登录');
    const result = await response.json();
    if (!response.ok) throw Error(result.error || '研判服务暂时不可用');
    return result;
  }
  function status(text, reconnect = false) {
    byId('brief-status').textContent = text;
    byId('refresh-brief').hidden = !reconnect;
    form.querySelector('.brief-info').hidden = !text && !runId;
    submit.disabled = !user || busy || submitting;
    changeSite.disabled = submit.disabled || !runId || !activity;
    submit.textContent = submitting ? '提交中' : busy ? '生成中' : runId ? '补报并修订' : '生成预案';
    input.placeholder = runId ? '补充本次活动的信息或修订要求…' : isReplay()?'可补充推演条件，或直接生成阶段预案…':'描述假想灾情，例如金发科技园发生地震…';
    activityBar();
  }
  function showRoster(open) {
    const button = agents.querySelector('.fold');
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? '收起' : '全部岗位回复';
    byId('agent-body').hidden = !open;
  }
  agents.querySelector('.fold').onclick = () => showRoster(byId('agent-body').hidden);
  function clearPanels(keepMap=false) {
    board.clear();
    view.clear('route-focus');
    retainingMap=keepMap;
    ++markerRequest;
    if(!keepMap){
      siteRun=null;siteSignature='';openCurrentSite=null;locationPanel.hidden=true;
      routeState.textContent='';view.clear('current-site');
      byId('assessment-routes').replaceChildren();drawnRun=null;MapTools.clearAssessment();
    }else routeState.textContent='正在核对续报，地图暂示上一轮候选。';
    closeRoute();view.clear('comparison');byId('alt-routes').replaceChildren();
    byId('retry-supervisor').hidden=true;
    view.clear('reports');
    byId('report-place').hidden = true;
    agents.hidden = draft.hidden = true;
    replies.replaceChildren();
    reader.reset();
    showRoster(false);
  }
  async function locateReports(key, cityKey) {
    const place = byId('report-place');
    place.hidden = false;
    place.textContent = '正在识别报文地点…';
    const attempt=++markerRequest;
    const current = () => runId === key && activeKey === cityKey && attempt===markerRequest;
    try {
      const response = await fetch('/api/map-markers?id=' + encodeURIComponent(key));
      if (!response.ok) throw Error();
      const {markers} = await response.json();
      if (!current()) return;
      view.clear('reports');
      place.textContent = siteRun===key?'':'事发点待核，可补充准确区县、园区门牌或接应点。';
      const groups = new Map();
      for (const report of markers) {
        const position = [report.lat,report.lon].join(',');
        if (!groups.has(position)) groups.set(position,[]);
        groups.get(position).push(report);
      }
      for (const reports of groups.values()) {
        const last = reports[reports.length-1];
        const popup = document.createElement('article');
        popup.className = 'incident-popup';
        const title = document.createElement('h3');
        title.textContent = last.label;
        popup.append(title);
        for (const report of [...reports].reverse()) {
          const detail = document.createElement('small'), body = document.createElement('p');
          detail.textContent = report.precision;
          body.textContent = report.message;
          popup.append(detail,body);
        }
        if (last.precision==='道路附近') popup.append(routeButton(last));
        const open=(last.id===siteRun && last.precision!=='道路附近' && openCurrentSite)||view.marker('reports',[last.lat,last.lon],last.label,popup,()=>{
          if(matchMedia('(max-width:720px)').matches)showRoster(false);
        },'site',{title:'报文位置 · '+last.precision,color:'#db392f',rows:[['地点',last.label],['报文',last.message]]});
        const focus=()=>view.focus([last.lat,last.lon],{'设施地图候选':16,'道路附近':16,'区县参考点':13,'城市参考点':12}[last.precision]||15);
        if (last.id === key) {
          if(!siteRun&&!drawnRun)focus();
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = last.label+' · '+last.precision+' ↗';
          button.onclick = () => { board.showMap(); focus(); open(); };
          place.replaceChildren(button);
          if (last.precision==='道路附近') place.append(routeButton(last));
        } else if (!siteRun&&!drawnRun&&last.id===markers[markers.length-1].id) {
          focus();
        }

      }
    } catch {
      if (!current()) return;
      place.textContent = '地点查询暂时不可用 ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重试';
      retry.onclick = () => locateReports(key,cityKey);
      place.append(retry);
    }
  }
  function decisionBrief(record, host){
    const plan=record.plan;
    const add=(parent,tag,text)=>{
      const node=document.createElement(tag==='p'?'div':tag);
      if(tag==='p')node.append(formatReport(text));
      else node.textContent=text;
      parent.append(node);return node;
    };
    add(host,'h3','第 '+plan.version+' 版 · 待指挥员决策');
    if(plan.version>1){
      const delta=add(host,'details','');delta.open=true;
      add(delta,'summary','续报与方案变化');
      for(const change of plan.changes||[])add(delta,'p',change.after.quote);
      for(const item of plan.delta||[])add(delta,'p',item.key+' · '+item.status+(item.previous_action&&item.status!=='沿用'?'。上版：'+item.previous_action:''));
      for(const review of plan.prior_reviews||[])add(delta,'p','上版审核 · '+review.decision+'：'+review.disposition);
    }
    plan.decisions.forEach((item,index)=>{
      const section=add(host,'section','');section.className='command-decision';
      section.dataset.decision=String(index);
      add(section,'h4',(index+1)+'　'+item.key+' · '+item.owner);
      add(section,'p',item.action);add(section,'p','理由：'+item.why);
      const details=add(section,'details','');add(details,'summary','条件、回报与依据');
      for(const [name,value] of [['启动条件',item.condition],['回报要求',item.feedback],['备选安排',item.alternative]])add(details,'p',name+'：'+value);
      for(const ref of item.refs||[])add(details,'p',ref+' · '+(plan.evidence[ref]||'依据待核'));
      const controls=add(section,'div','');
      const reviewed=record.reviews?.find(r=>r.decision===item.key);
      if(reviewed){controls.textContent='本版审核：'+reviewed.disposition;return;}
      if(!mayRun())return;
      for(const disposition of ['采纳建议','暂缓']){
        const button=add(controls,'button',disposition);button.type='button';
        button.onclick=async()=>{
          const buttons=[...controls.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
          try{
            const result=await fetch('/api/map-decision-review',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF':user.csrf},
              body:JSON.stringify({id:record.id,decision:item.key,disposition})});
            const body=await result.json();if(!result.ok)throw Error(body.error||'审核未保存');
            controls.textContent='本版审核：'+body.disposition+'（未派单）';
          }catch(e){buttons.forEach(b=>b.disabled=false);add(controls,'small',e.message);}
        };
      }
    });
  }
  function comparisonView(host,record){
    const c=record.comparison;
    const sides=document.createElement('div');sides.className='comparison-sides';host.append(sides);
    for(const [title,text] of [['本轮独立预案',record.agents.find(a=>a.role==='supervisor').output],['历史实际处置',c.decision]]){
      const section=document.createElement('section'),h=document.createElement('h3');h.textContent=title;
      section.append(h,formatReport(text));sides.append(section);
    }
    const source=document.createElement('a');source.href=c.source;source.target='_blank';source.rel='noopener noreferrer';
    source.textContent='查看历史报道';sides.lastChild.append(source);
    if(!mayRun()){
      if(c.verdict){const p=document.createElement('p');p.textContent=[c.verdict,c.note].filter(Boolean).join(' · ');host.append(p);}
      return;
    }
    const controls=document.createElement('form');controls.className='comparison-form';
    const label=document.createElement('label');label.textContent='验证结论';
    const select=document.createElement('select');
    for(const v of ['一致','部分一致','有差异','资料不足'])select.add(new Option(v,v));
    select.selectedIndex=c.verdict?[...select.options].findIndex(o=>o.value===c.verdict):-1;select.required=true;label.append(select);
    const note=document.createElement('textarea');note.setAttribute('aria-label','差异与依据');note.placeholder='记录两者的差异及依据';note.maxLength=2000;note.value=c.note;
    const save=document.createElement('button');save.textContent='保存对照结论';
    const result=document.createElement('small');result.setAttribute('role','status');
    controls.append(label,note,save,result);host.append(controls);
    controls.onsubmit=async e=>{e.preventDefault();save.disabled=true;
      try{await activityApi('verdict',{id:activity.id,run:record.id,verdict:select.value,note:note.value});result.textContent='已记录到本轮推演';}
      catch(err){result.textContent=err.message;}finally{save.disabled=false;}
    };
  }
  function render(record) {
    if(!isReplay() && record.site?.status!=='historical'){MapTools.restore(record.options||{});renderSite(record);}
    const layerVersion=JSON.stringify([record.id,record.routes,record.hazards,record.facilities,record.route_conflicts,record.map_focus,record.revision_notice]);
    if(retainingMap&&!record.map_ready&&record.status==='running')routeState.textContent='正在核对续报，地图暂示上一轮候选。';
    else if(drawnRun!==layerVersion && (drawnRun || Object.keys(record.routes||{}).length || record.hazards?.length || record.facilities?.length)){
      view.clear('route-focus');
      board.resetHighlight();
      MapTools.drawAssessment(record,!retainingMap);drawnRun=layerVersion;retainingMap=false;
      locateReports(record.id,activeKey);
    }
    agents.hidden = false;
    const experts = record.agents.filter(a => a.role !== 'supervisor');
    byId('agent-count').textContent = experts.length + ' / 8';
    for (const agent of experts) {
      if (reader.has(agent.role)) continue;
      reader.add(agent.role,agent.name,host=>host.append(formatReport(agent.output ||
        '该岗位未交付意见，请检查工作台服务日志。')));
      const button=document.createElement('button');
      button.type='button';
      button.textContent=agent.name + (agent.inherited_from?' · 沿用':agent.success ? '' : ' · 未完成');
      button.setAttribute('aria-haspopup','dialog');
      button.onclick=()=>{showRoster(false);reader.open(agent.role,agents.querySelector('.fold'));};
      replies.append(button);
    }
    const final = record.agents.find(a => a.role === 'supervisor' && a.success && a.output);
    busy = record.status === 'running';
    byId('retry-supervisor').hidden=busy||!!final||experts.length!==8||experts.some(a=>!a.success)||!mayRun()||!activity||isReplay();
    if (!busy && final && draft.hidden) {
      draft.hidden = false;
      reader.add('supervisor','最终预案',host=>host.append(formatReport(final.output)));
      if (record.plan?.decisions?.length) reader.add('review','决策审核',host=>decisionBrief(record,host));
      if(record.comparison && activity){
        activity.canAdvance=true;
        reader.add('compare','历史决策对照',host=>comparisonView(host,record));
      }
    }
    const missing = experts.filter(a=>!a.success).map(a=>a.name);
    const message = busy ? (experts.length===8 ? '总指挥正在汇总预案' : '各岗位正在研判') :
      final ? '草案已生成，待审核' : (record.error || '本轮未生成草案，请检查模型服务后再试');
    board.update(record);
    status(message + (missing.length ? ' · 未交付：' + missing.join('、') : ''));
  }
  async function poll(epoch) {
    clearTimeout(timer);
    try {
      const record = await request(null,runId);
      if (epoch !== version) return;
      render(record);
      if (busy) timer = setTimeout(() => poll(epoch),1800);
    } catch (error) {
      if (epoch === version) status(error.message + '，可重新查询进度',true);
    }
  }
  function openCity() {
    if (!user) return;
    const key = activity?.id || (linkedView?'desk.map.run.' + JSON.stringify([user.name,selected.id]):'idle');
    if (key === activeKey) return;
    const firstOpen=activeKey===undefined;
    version++;
    SiteDialog.cancel();
    clearTimeout(timer);
    activeKey = key;
    runId = activity?.last || (linkedView?recall(key):'');
    pending = null;
    submitting = false;
    busy = Boolean(runId);
    if(!firstOpen)input.value = '';
    input.readOnly = false;
    clearPanels();
    status(runId ? '正在读取本次研判…' : '');
    if (runId) { if(!isReplay())locateReports(runId,key); poll(version); }
  }
  form.onsubmit = event => {
    event.preventDefault();submitMessage(input.value.trim()||(isReplay()&&!runId?'生成阶段预案':''),true);
  };
  function reportCity(city) {
    const region = [...new Set([city.province, city.city].filter(Boolean))];
    if (!region.includes(city.name) && !region.includes(city.name+'市')) region.push(city.name);
    return region.join(' ');
  }
  async function submitMessage(message,clearInput,change=false,advance=false) {
    if (!activity || !message || !mayRun() || busy || submitting) return;
    const key = activeKey, epoch = version;
    let changed=false,reportedCity=null;
    if(message!=='生成阶段预案'){
      const hits=reportPlaces(message);
      if(hits.length>1){status('报文地名重名，请补充省市名称后提交');return;}
      reportedCity=hits[0];
      if(hits.length===1 && hits[0].id!==selected.id){
        chooseCity(hits[0]);if(!isReplay())MapTools.reset();changed=true;
        try{localStorage.setItem(storageKey,selected.id);}catch{}
      }
    }
    const retainCity=isReplay()||(runId && !reportedCity && !change);
    const city=retainCity?activity.city:reportCity(selected);
    const cityId=retainCity?activity.city_id:selected.id;
    const options=isReplay()?{}:MapTools.options();
    if (!pending || pending.city!==city || pending.advance!==advance || pending.message !== message || pending.change_site !== change || JSON.stringify(options)!==JSON.stringify(pending.options)) {
      pending = {activity:activity.id,advance,options,change_site:change,city:city || selected.name,city_id:cityId,message,previous:runId || '',request_id:crypto.randomUUID().replaceAll('-','')};
    }
    submitting = true;
    input.readOnly = true;
    status(isReplay()?'正在载入本阶段简报…':changed?'已定位到'+selected.name+'，正在核对事发点…':'正在核对事发地点…');
    try {
      let result = await request(pending);
      if(result.needs_site){
        if(epoch!==version)return;
        status('请确认事发地点');
        const lookup=async(action,args)=>{
          const response=await fetch('/api/map-tools',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF':user.csrf},
            body:JSON.stringify({action,city:(cities.find(c=>c.id===cityId)||selected).city,...args})});
          const data=await response.json();
          if(!response.ok)throw Error(data.error||'地点查询失败');
          return data;
        };
        const point=await SiteDialog.ask(result,lookup);
        if(epoch!==version)return;
        if(!point){
          pending=null;status('已返回修改，报文已保留');input.focus();return;
        }
        pending.confirmed_site={label:point.label,coordinates:point.coordinates,...(point.poi_id?{poi_id:point.poi_id}:{})};
        pending.confirmed_entrance=point.entrance||'';
        status('地点已确认，正在启动研判…');
        result=await request(pending);
      }
      if(!result.id)throw Error('研判未启动，请重新核对地点');
      remember(key,result.id);
      if (epoch !== version) {
        if (activeKey === key) { activeKey = ''; openCity(); }
        return;
      }
      pending = null;
      activity.last=result.id;activity.city=city;activity.city_id=cityId;activity.canAdvance=false;
      if(result.packet)Object.assign(activity,result.packet);
      MapTools.acceptSubmission();
      const keepMap=!!runId&&!change&&!changed&&!isReplay();
      runId = result.id;
      busy = true;
      if(clearInput)input.value = '';
      clearPanels(keepMap);
      agents.hidden = false;
      board.update({id:runId,city,message,status:'running',agents:[]});
      byId('agent-count').textContent = '0 / 8';
      status('等待首个岗位回复…');
      if(!isReplay())locateReports(runId,key);
      poll(epoch);
    } catch (error) {
      if (epoch === version) status(error.message);
    } finally {
      if (epoch === version) {
        submitting = false;
        input.readOnly = false;
        status(byId('brief-status').textContent,!byId('refresh-brief').hidden);
      }
    }
  };
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!submit.disabled) form.requestSubmit();
    }
  };
  byId('refresh-brief').onclick = () => poll(++version);
  byId('retry-supervisor').onclick=()=>submitMessage('重试总指挥',false);
  document.addEventListener('map-city-change',openCity);
  fetch('/api/session').then(r=>r.json()).then(async session=>{
    user = session.user;
    if (!user) { status('请先登录工作台'); return; }
    const url = new URL(location.href);
    const linked = url.searchParams.get('assessment');
    const state=await activityApi('state');cases=state.cases;
    if (!linked) { enter(state.active); return; }
    linkedView=true;
    try {
      if (!/^[a-f0-9]{32}$/.test(linked)) throw Error('研判编号无效');
      const record = await request(null, linked);
      const city = [selected,...cities].find(item => reportCity(item) === record.city);
      if (!city) throw Error('未找到本次研判所属城市');
      remember('desk.map.run.' + JSON.stringify([user.name,city.id]), linked);
      activeKey = undefined;
      chooseCity(city);
      url.searchParams.delete('assessment');
      history.replaceState(null, '', url);
    } catch (error) { status(error.message); }
  }).catch(()=>status('无法读取登录状态，请刷新工作台'));
});

function createReportReader() {
  const dialog=byId('report-reader'), handle=byId('reader-handle');
  const tabs=byId('reader-tabs'), pages=byId('reader-pages');
  const entries=new Map();
  let selectedKey=null, opener=null, drag=null, moved=false;

  function place(x,y) {
    dialog.style.left=Math.round(Math.max(0,Math.min(x,innerWidth-dialog.offsetWidth)))+'px';
    dialog.style.top=Math.round(Math.max(0,Math.min(y,innerHeight-dialog.offsetHeight)))+'px';
  }
  function center() {place((innerWidth-dialog.offsetWidth)/2,(innerHeight-dialog.offsetHeight)/2);}
  function select(key) {
    const entry=entries.get(key);
    if(!entry)return;
    const previous=entries.get(selectedKey);
    if(previous && previous!==entry)previous.scroll=previous.page.scrollTop;
    for(const candidate of entries.values()){
      const active=candidate===entry;
      candidate.page.hidden=!active;
      candidate.tab.setAttribute('aria-selected',String(active));
      candidate.tab.tabIndex=active?0:-1;
    }
    if(!entry.ready){entry.draw(entry.page);entry.ready=true;}
    if(previous!==entry)entry.page.scrollTop=entry.scroll;
    selectedKey=key;
    entry.tab.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function add(key,name,draw) {
    const tab=document.createElement('button'), page=document.createElement('article');
    tab.type='button';tab.id='read-tab-'+key;tab.textContent=name;tab.tabIndex=-1;
    tab.setAttribute('role','tab');tab.setAttribute('aria-selected','false');
    tab.setAttribute('aria-controls','read-page-'+key);
    page.id='read-page-'+key;page.hidden=true;page.tabIndex=0;
    page.setAttribute('role','tabpanel');page.setAttribute('aria-labelledby',tab.id);
    tab.onclick=()=>select(key);
    entries.set(key,{tab,page,draw,scroll:0,ready:false});
    if(key==='supervisor')tabs.prepend(tab);
    else if(key==='review')entries.get('supervisor').tab.after(tab);
    else tabs.append(tab);
    pages.append(page);
  }
  function open(key,button) {
    opener=button;
    if(!dialog.open){dialog.show();moved=false;center();}
    select(key);
    entries.get(key).tab.focus({preventScroll:true});
  }
  function close(){
    if(!dialog.open)return;
    drag=null;
    dialog.close();
    if(opener?.isConnected && opener.getClientRects().length)opener.focus({preventScroll:true});
    else byId('surface').focus({preventScroll:true});
  }
  byId('reader-close').onclick=close;
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && dialog.open && !document.querySelector('dialog:modal')){
      event.preventDefault();event.stopImmediatePropagation();close();
    }
  },true);
  tabs.onkeydown=event=>{
    const buttons=[...tabs.children],i=buttons.indexOf(event.target);
    if(i<0)return;
    const offsets={ArrowRight:(i+1)%buttons.length,ArrowLeft:(i+buttons.length-1)%buttons.length,Home:0,End:buttons.length-1};
    if(!(event.key in offsets))return;
    event.preventDefault();const button=buttons[offsets[event.key]];button.click();button.focus({preventScroll:true});
  };
  function resize(edge,rect,dx,dy) {
    const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));
    const minWidth=Math.min(280,rect.width), minHeight=Math.min(200,rect.height);
    let {left,top,right,bottom}=rect;
    if(edge.includes('w'))left=clamp(left+dx,0,right-minWidth);
    if(edge.includes('e'))right=clamp(right+dx,left+minWidth,innerWidth);
    if(edge.includes('n'))top=clamp(top+dy,0,bottom-minHeight);
    if(edge.includes('s'))bottom=clamp(bottom+dy,top+minHeight,innerHeight);
    dialog.style.width=Math.round(right-left)+'px';
    dialog.style.height=Math.round(bottom-top)+'px';
    place(left,top);
    moved=true;
  }
  for(const edge of ['n','e','s','w','ne','se','sw','nw']){
    const grip=document.createElement(edge==='se'?'button':'span');
    grip.className='reader-grip';grip.dataset.edge=edge;
    if(edge==='se'){
      grip.type='button';
      grip.setAttribute('aria-label','调整弹窗大小，可使用方向键');
      grip.title='拖动或按方向键调整大小';
      grip.onkeydown=event=>{
        const steps={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]};
        if(!steps[event.key])return;
        event.preventDefault();resize(edge,dialog.getBoundingClientRect(),...steps[event.key]);
      };
    } else grip.setAttribute('aria-hidden','true');
    dialog.append(grip);
  }
  dialog.onpointerdown=event=>{
    if(!event.isPrimary || event.button!==0 || drag)return;
    const grip=event.target.closest('.reader-grip');
    if(!grip && (!handle.contains(event.target) || event.target.closest('button')))return;
    drag={id:event.pointerId,edge:grip?.dataset.edge,rect:dialog.getBoundingClientRect(),x:event.clientX,y:event.clientY};
    (grip||handle).setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  dialog.onpointermove=event=>{
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(drag.edge)resize(drag.edge,drag.rect,dx,dy);
    else {moved=true;place(drag.rect.left+dx,drag.rect.top+dy);}
  };
  dialog.onlostpointercapture=event=>{if(drag?.id===event.pointerId)drag=null;};
  window.addEventListener('resize',()=>{
    if(dialog.open){if(moved)place(dialog.offsetLeft,dialog.offsetTop);else center();}
  });
  return {add,has:key=>entries.has(key),open,reset(){
    close();selectedKey=null;opener=null;entries.clear();tabs.replaceChildren();pages.replaceChildren();
  }};
}

// Compare alternatives for one reported cohort (or, on older records, one departure point).
function walkingGroups(routes){
  const groups=new Map();
  function point(raw){
    const pair=String(raw||'').trim().split(',');
    if(pair.length!==2 || pair.some(s=>!s.trim()))return '';
    const [x,y]=pair.map(Number);
    return Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=180&&Math.abs(y)<=90?
      x.toFixed(6)+','+y.toFixed(6):'';
  }
  for(const [name,route] of Object.entries(routes||{})){
    const origin=point(route.origin),destination=point(route.destination);
    if(route.status!=='map_candidate' || !origin || !destination || !route.facility ||
       !(route.mode==='walking'||(!route.mode && route.source?.includes('步行'))) ||
       !(route.kind==='shelter'||(!route.kind && name.startsWith('群众疏散'))))continue;
    const cohort=route.cohort_id??route.cohort;
    const explicit=typeof cohort==='string'?cohort.trim():Number.isFinite(cohort)?String(cohort):'';
    const key=explicit?'cohort:'+explicit:'origin:'+origin;
    const candidates=[route,...(route.alternatives||[])];
    for(const path of candidates){
      if(!path || typeof path!=='object' || (path.origin && point(path.origin)!==origin) ||
         (path.destination && point(path.destination)!==destination))continue;
      const seconds=Number(path.duration_s??path.duration);
      if(!Number.isFinite(seconds)||seconds<=0||!Array.isArray(path.steps)||!path.steps.length||
         (path.status && path.status!=='map_candidate')||(path.mode && path.mode!=='walking'))continue;
      const geometry=path.steps.map(step=>String(step?.polyline||'').split(';').map(point));
      if(geometry.some(line=>line.length<2||line.includes('')))continue;
      const points=geometry.flat().filter((p,i,all)=>i===0||p!==all[i-1]);
      if(points.length<2)continue;
      let group=groups.get(key);
      if(!group){group={key,label:key.startsWith('cohort:')?cohort:(route.origin_label||origin),paths:new Map()};groups.set(key,group);}
      const shape=points.join(';');
      if(!group.paths.has(shape))group.paths.set(shape,{
        ...route,mode:'walking',steps:path.steps.map((step,i)=>({...step,polyline:geometry[i].join(';')})),duration_s:seconds,distance_m:path.distance_m??path.distance??route.distance_m,
        purpose:name,shape
      });
    }
  }
  return [...groups.values()].map(g=>({...g,paths:[...g.paths.values()]}));
}

function createSituationBoard(reader,readRound){
  let signature='', clock='';
  function node(tag,text,cls){
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function action(text,fn){
    const b=node('button',text,'cmd-link');b.type='button';b.onclick=()=>fn(b);return b;
  }
  function empty(host,text){host.replaceChildren(node('p',text,'board-empty'));}
  const pane=selectBoardPane;
  const resize=new ResizeObserver(()=>view.resize());resize.observe(byId('surface'));
  function timestamp(){byId('board-clock').textContent=clock?'历史时点　'+clock:
    new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());}
  timestamp();setInterval(timestamp,30000);
  function title(a,linked){
    byId('board-title').textContent=a?.title||(linked?'归档研判回看':'应急预案指挥台');
    byId('board-mode').textContent=a?(a.kind==='replay'?'案例推演':'假想演练'):'综合态势';
    clock=a?.kind==='replay'?a.clock:'';timestamp();
  }
  function reports(r){return r.history?.length?r.history:[{id:r.id,message:r.message}];}
  const receipt=byId('report-receipt'),original=byId('report-original'),log=byId('board-history');
  const originalToggle=byId('original-toggle'),historyToggle=byId('history-toggle');
  let receiptId='',historySignature='';
  function foldOriginal(open){
    original.hidden=!open;
    originalToggle.setAttribute('aria-expanded',String(open));
    originalToggle.textContent=open?'收起原文':'展开原文';
  }
  function foldHistory(open){
    log.hidden=!open;
    historyToggle.setAttribute('aria-expanded',String(open));
  }
  originalToggle.onclick=()=>foldOriginal(original.hidden);
  historyToggle.onclick=()=>foldHistory(log.hidden);
  function source(id){
    setOverlay(document.querySelector('.input-toggle'),true);
    if(id===receiptId){
      foldOriginal(true);original.scrollTop=0;originalToggle.focus();return;
    }
    const row=[...log.children].find(e=>e.dataset.run===id);
    if(row){foldHistory(true);row.open=true;row.querySelector('summary').focus();row.scrollIntoView({block:'nearest'});}
  }
  function stamp(m){
    const t=new Date(m.started);
    return Number.isFinite(+t)?t.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}):'';
  }
  function history(r){
    const rows=reports(r),latest=rows.at(-1);
    receipt.hidden=false;
    if(receiptId!==latest.id){
      receiptId=latest.id;foldOriginal(true);foldHistory(false);original.scrollTop=0;
    }
    byId('receipt-label').textContent=!r.history?.length?'本轮报文':rows.length===1?'首报原文':'第 '+(rows.length-1)+' 次补报';
    byId('receipt-time').textContent=stamp(latest);
    if(original.textContent!==latest.message)original.textContent=latest.message;
    const older=rows.slice(0,-1),sig=JSON.stringify(older);
    if(sig===historySignature)return;
    historySignature=sig;
    historyToggle.hidden=!older.length;
    historyToggle.textContent='历史报文（'+older.length+'）';
    const entries=older.map((m,i)=>{
      const row=node('details',null,'receipt-previous');row.dataset.run=m.id;
      row.append(node('summary',(i?'第 '+i+' 次补报':'首报')+'　'+stamp(m)),node('p',m.message,'cmd-original'));
      return row;
    });
    log.replaceChildren(...entries.reverse());
  }
  function facts(r){
    const host=byId('board-facts');host.replaceChildren();
    const rows=reports(r), units={injured:'人',demand:'人',roster:'人',accounted:'人',capacity:'人',available_vehicles:'辆',supply_people:'人'};
    for(const f of (r.facts||[]).filter(f=>f.kind in units).slice(-4)){
      const el=node('div',null,'scene-fact');
      const value=f.low==null?(f.status||'待核实'):(f.approximate?'约 ':'')+(f.low===f.high?f.low:f.low+'–'+f.high)+' '+units[f.kind];
      el.append(node('span',[f.subject==='本事件'?'':f.subject,f.label].filter(Boolean).join(' · ')),node('b',value));host.append(el);
    }
    if(!host.children.length)empty(host,'人员与容量数据待核实');
    const delta=byId('board-changes');delta.replaceChildren();
    const priority=f=>f.kind==='access' && f.status==='封闭'?0:f.kind==='injured'?1:f.kind==='demand'?2:3;
    const changes=(r.changes||[]).filter(c=>c.after?.quote).sort((a,b)=>priority(a.after)-priority(b.after));
    const picked=changes[0]?.after;
    const raw=picked?.quote||'';
    const index=picked?.version||rows.length;
    let headline;
    if(picked?.kind==='access')headline=picked.subject+(picked.status==='封闭'?'已封闭':' · '+picked.status);
    else if(picked && picked.low!=null && picked.kind in units){
      const scope=picked.subject && picked.subject!=='本事件'?picked.subject+' · ':'';
      const label=(r.facts||[]).find(f=>f.kind===picked.kind&&f.subject===picked.subject)?.label||'报文数值';
      headline=scope+label+(picked.approximate?'约 ':' ')+(picked.low===picked.high?picked.low:picked.low+'–'+picked.high)+units[picked.kind];
    }else if(picked?.status)headline=picked.subject+' · '+picked.status;
    const held=Object.entries(r.routes||{}).filter(([,v])=>v.status==='withheld');
    const affected=held.filter(([,v])=>raw&&v.reason?.includes(raw)).map(([name])=>name);
    const abnormal=(r.hazards||[]).find(h=>h.abnormal_reported);
    if(!headline)headline=held.length?held[0][0]+' · 暂停采用':abnormal?abnormal.name+' · 异常待复核':
      (r.site?.label?'事发地点 · '+r.site.label:'现场影响待核实');
    delta.append(node('small',index===1?'首报态势':'第 '+(index-1)+' 次补报 · 现场变化','lead-source'),node('p',headline,'lead-copy'));
    if(affected.length)delta.append(node('p','影响：'+affected.join('、')+'暂缓采用','lead-note'));
    if(r.cautions?.length)delta.append(node('p',r.cautions[0],'lead-note'));
    if(rows[index-1])delta.append(action('查看依据报文',()=>source(rows[index-1].id)));
    const hazard=(r.hazards||[]).find(p=>p.coordinates&&p.field_report&&
      raw && (raw.includes(p.field_report)||p.field_report.includes(raw)));
    if(hazard)delta.append(action('在地图上查看',()=>{pane('map');view.focus(CityMap.wgs(hazard.coordinates.split(',').map(Number)),16);}));
  }
  function resetHighlight(){
    selectedShape='';
    byId('walking-options').querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  function mapRoute(name,r){resetHighlight();pane('map');MapTools.focusRoute(name,r);}
  let selectedGroup='',selectedShape='';
  function walkingRoutes(record){
    const groups=walkingGroups(record.routes);
    const panel=byId('walking-panel'),host=byId('walking-options');
    host.replaceChildren();panel.hidden=!groups.length;
    if(!groups.length)return new Set();
    const comparable=groups.filter(g=>g.paths.length>1);
    const options=comparable.length?comparable:groups;
    const group=options.find(g=>g.key===selectedGroup)||options[0];
    selectedGroup=group.key;
    const chart=group.paths.length>1;
    byId('walking-heading').textContent=chart?'候选路线耗时对比':'候选步行路线';
    if(options.length>1){
      const select=node('select');select.setAttribute('aria-label','选择比较人群或出发点');
      for(const g of options)select.add(new Option(g.label,g.key));
      select.value=selectedGroup;select.onchange=()=>{selectedGroup=select.value;selectedShape='';view.clear('route-focus');walkingRoutes(record);host.querySelector('select')?.focus();};
      host.append(select);
    }
    const sameOrigin=group.paths.every(p=>p.origin===group.paths[0].origin && p.origin_label===group.paths[0].origin_label);
    const halfMax=Math.max(1,Math.max(...group.paths.map(p=>p.duration_s))/120);
    const order=10**Math.floor(Math.log10(halfMax));
    const tick=order*[1,2,5,10].find(n=>n*order>=halfMax);
    if(chart){
      host.append(node('small',(sameOrigin?(group.paths[0].origin_label||group.paths[0].origin)+' 出发':'人群：'+group.label)+' · 预计步行时间','lead-source'));
      const axis=node('div',null,'walk-axis');
      for(const minute of [0,tick,tick*2])axis.append(node('span',minute+(minute===tick*2?' 分钟':'')));
      host.append(axis);
    }
    for(const [index,path] of group.paths.entries()){
      const button=node('button',null,'walk-choice');button.type='button';
      const sameEnd=group.paths.filter(p=>p.facility===path.facility);
      const label=chart&&sameOrigin?path.facility:(path.origin_label||path.origin)+' → '+path.facility;
      const minutes='约 '+Math.max(1,Math.ceil(path.duration_s/60))+' 分钟';
      const dest=node('span',label,'walk-label');
      if(sameEnd.length>1){
        const street=path.steps.map(s=>s.road).find(road=>road && sameEnd.every(other=>other===path||!other.steps.some(s=>s.road===road)));
        dest.append(node('small',street?'经'+street:'方案 '+(index+1)));
      }
      button.append(dest,node('strong',minutes));
      if(chart){
        const track=node('span',null,'walk-track'),fill=node('i');
        track.setAttribute('aria-hidden','true');fill.style.width=(100*path.duration_s/(120*tick))+'%';track.append(fill);button.append(track);
      }
      button.setAttribute('aria-label',label+'，'+minutes+'，在地图上高亮此路线');
      button.setAttribute('aria-pressed',String(selectedShape===path.shape));
      button.onclick=()=>{
        selectedShape=path.shape;
        for(const row of host.querySelectorAll('.walk-choice'))row.setAttribute('aria-pressed',String(row===button));
        view.clear('comparison');MapTools.focusRoute(path.purpose,path);
      };
      host.append(button);
    }
    host.append(node('small',chart?'点选横条可高亮路线。通行及接收条件待核。':'地图估算，通行及接收条件待核。','walk-footnote'));
    return new Set(options.flatMap(g=>g.paths.map(p=>p.purpose)));
  }
  function resources(record,displayedWalks){
    const routes=Object.entries(record.routes||{});
    const host=byId('board-routes');host.replaceChildren();
    const places=new Map();
    for(const p of [...(record.facilities||[]),...(record.hazards||[])])if(p.coordinates)places.set(p.kind+'|'+p.coordinates,p);
    for(const [key,r] of routes){
      const valid=r.status==='map_candidate', kind=r.kind||(key==='伤员转运'?'hospital':'shelter');
      if(valid && r.destination){
        const [x,y]=r.destination.split(',').map(Number);
        const nearby=[...places.values()].some(p=>{
          if(p.kind!==kind||p.name!==r.facility)return false;
          const [lon,lat]=p.coordinates.split(',').map(Number);
          return Math.hypot((lon-x)*Math.cos(y*Math.PI/180),lat-y)<.0009;
        });
        if(!nearby)places.set(kind+'|'+r.destination,{name:r.facility,coordinates:r.destination,kind});
      }
      if(displayedWalks.has(key))continue;
      const line=node('div',null,'cmd-route');line.dataset.kind=kind;
      line.append(node('b',key),node('p',valid?r.facility:(r.reason||'路线待核')));
      if(valid)line.append(action((r.mode==='walking'?'步行':'地图路线')+' · '+r.distance_m+' 米 · 定位',()=>mapRoute(key,r)));
      host.append(line);
    }
    if(!host.children.length)empty(host,'暂无其他路线');
    if(routes.some(([key,r])=>!displayedWalks.has(key)&&r.status==='map_candidate'))host.append(node('small','候选路线 · 通行及接收条件待核','cmd-muted'));
    byId('mapped-reports').textContent=reports(record).length;
    byId('mapped-roles').textContent=(record.agents||[]).filter(a=>a.success&&a.role!=='supervisor').length+' / 8';
    byId('mapped-routes').textContent=routes.length?String(routes.filter(([,r])=>r.status==='map_candidate').length):'—';
    const inventory=byId('board-inventory');
    const opened=new Set([...inventory.querySelectorAll('details[open]')].map(d=>d.dataset.kind));
    inventory.replaceChildren();
    const focus=new Set(record.map_focus||[]);
    const groups=[['hazard','风险核查点'],['hospital','候选医院'],['shelter','候选避难场所'],['assembly','群众临时集结候选点'],
      ['fire_station','消防救援站'],['ems_station','急救站'],['team_staging','救援队集结点']]
      .sort(([a],[b])=>Number(focus.has(b))-Number(focus.has(a)))
      .map(([kind,label])=>({kind,label,items:[...places.values()].filter(p=>p.kind===kind)})).filter(g=>g.items.length);
    for(const {kind,label,items} of groups){
      const group=node('details',null,'cmd-resource');group.dataset.kind=kind;group.open=opened.has(kind);
      const summary=node('summary'),line=node('span',label),count=node('b',items.length+' 处');
      count.id=kind+'-total';line.append(count);summary.append(line);group.append(summary);
      for(const p of items)group.append(action(p.name,()=>{pane('map');view.focus(CityMap.wgs(p.coordinates.split(',').map(Number)),16);}));
      inventory.append(group);
    }
    if(!groups.length)empty(inventory,'暂无已定位的候选点位');
  }
  const roleTopics={
    disaster_perception:/震感|起火|降雨|震中|灾情|塌方/,
    personnel_location:/人员|被困|失联|失踪|清点/,
    risk_assessment:/风险|余震|坍塌|滑坡|泄漏|积水/,
    communication_support:/失联|通信|信号|断网|基站/,
    path_planning:/路段|通道|路口|出入口|东门|西门|封闭|绕行|通行/,
    medical_rescue:/伤员|受伤|医院|接诊|急救/,
    resource_scheduling:/物资|车辆|库存|缺口|饮水/,
    evacuation_guidance:/转移|安置|避难|容量|疏散/
  };
  const findingCache=new Map();
  const normalizeQuote=text=>text.replace(/\s+/g,'').trim();
  function sectionsFor(agent){
    const cached=findingCache.get(agent.role);
    if(cached?.text===agent.output)return cached.sections;
    const primary=agent.output.split('【证据与核验明细】')[0].trim() || agent.output;
    const blocks=[...formatReport(primary).children];
    const sections=[];
    const qualifier=/^(?:[【（(]?)(?:原因|理由|依据|因此|风险提示|关键说明|注意|前提|条件|启动条件|适用条件|备选|回报要求|仅当|只有|若|如果|待核事项)/;
    let heading='', previous=null;
    for(const [index,block] of blocks.entries()){
      const text=block.textContent.trim();
      if(!text)continue;
      if(block.matches('h3,h4')||(block.matches('p')&&block.children.length===1&&
          block.firstElementChild.matches('strong')&&block.firstElementChild.textContent===text&&text.length<32)){
        heading=text;previous=null;continue;
      }
      // Keep dependent reasoning and conditions attached to the paragraph they qualify.
      const topical=/判断|影响|处置|建议|行动|备选|限制|条件|依据|待核/.test(heading);
      if(!previous || !(topical||qualifier.test(text)||qualifier.test(previous.last))){
        previous={heading,index,blocks:[],parts:[],last:''};sections.push(previous);
      }
      previous.blocks.push(block);previous.parts.push(text);previous.last=text;
    }
    findingCache.set(agent.role,{text:agent.output,sections});
    return sections;
  }
  function importance(section){
    const text=section.parts.join(' '),subject=section.heading+' '+text;
    let weight=0;
    if(/优先|首要|立即|关键判断|本岗判断|处置建议|执行指令/.test(subject))weight+=5;
    if(/暂停|封闭|中断|受阻|拒收|失联|被困|缺口|不可用|改用/.test(subject))weight+=5;
    if(/须|必须|确认后|仅当|待核|前提|启动条件|备选|接收能力/.test(subject))weight+=3;
    if(/核实|核对|疏散|转移|协调|联络|抢修|组织|救治|联系|撤离/.test(subject))weight+=2;
    if(/输入报文|资料索引|检索记录|工具调用/.test(section.heading))weight-=8;
    return weight;
  }
  function ranked(agent,seen){
    return sectionsFor(agent).filter(s=>s.parts.some(t=>!seen.has(normalizeQuote(t))))
      .map(section=>({section,score:importance(section)}))
      .sort((a,b)=>b.score-a.score || a.section.index-b.section.index);
  }
  function showSection(host,section,seen){
    const box=node('div',null,'finding-copy');
    if(section.heading)box.append(node('h4',section.heading));
    for(const block of section.blocks)box.append(block.cloneNode(true));
    for(const text of section.parts)seen.add(normalizeQuote(text));
    host.append(box);
  }
  function jump(key,button,index){
    reader.open(key,button);
    const page=byId('read-page-'+key),match=page.children[index];
    if(match)page.scrollTop+=match.getBoundingClientRect().top-page.getBoundingClientRect().top-15;
  }
  function actions(r){
    const host=byId('board-actions'),findings=byId('expert-findings');
    host.replaceChildren();findings.replaceChildren();
    const final=r.agents?.find(a=>a.role==='supervisor'&&a.success&&reader.has(a.role));
    const decisions=r.plan?.decisions||[], seen=new Set();
    const routes=Object.entries(r.routes||{}).filter(([,v])=>v.status==='map_candidate');
    function related(label,text){
      const exact=routes.filter(([name,v])=>text.includes(name)||label.includes(name)||v.facility&&text.includes(v.facility));
      if(exact.length)return exact.length===1?exact[0][0]:null;
      const thematic=routes.filter(([name,v])=>!name.includes('备选') &&
        ((/疏散|转移/.test(label+' '+text) && v.kind==='shelter') || (/医疗|伤员/.test(label+' '+text) && v.kind==='hospital')));
      return thematic.length===1?thematic[0][0]:null;
    }
    function addRoute(box,label,text){
      const name=related(label,text);
      if(name)box.append(action('在地图上查看',()=>mapRoute(name,r.routes[name])));
    }
    if(final && decisions.length){
      for(const d of decisions.slice(0,3)){
        if(!d.action)continue;
        const box=node('div',null,'brief-decision');
        box.append(node('h3',[d.key,d.owner].filter(Boolean).join(' · ')),node('p',d.action));
        if(d.why)box.append(node('p','理由：'+d.why,'brief-context'));
        if(d.condition)box.append(node('p','启动条件：'+d.condition,'brief-context'));
        for(const value of [d.action,d.why,d.condition,[d.action,d.condition||''].join(' ')])if(value)seen.add(normalizeQuote(value));
        addRoute(box,d.key||'',d.action);host.append(box);
      }
    }else if(final){
      const chosen=ranked(final,seen).slice(0,3).sort((a,b)=>a.section.index-b.section.index);
      for(const {section} of chosen)if(section.parts.some(t=>!seen.has(normalizeQuote(t))))showSection(host,section,seen);
    }

    const situation=[r.message,...decisions.slice(0,3).map(d=>d.key+' '+d.action)].join(' ');
    const experts=(r.agents||[]).filter(a=>a.role!=='supervisor' && a.success && a.output?.trim() && reader.has(a.role));
    const candidates=experts.map(agent=>{
      const choices=ranked(agent,seen);
      const topic=roleTopics[agent.role];
      const relevance=topic?.test(situation)?5:0;
      return {agent,choices,score:(choices[0]?.score||0)+relevance};
    }).sort((a,b)=>b.score-a.score);
    for(const {agent,choices} of candidates){
      const best=choices.find(c=>c.section.parts.some(t=>!seen.has(normalizeQuote(t))));
      if(!best)continue;
      const box=node('article',null,'expert-note');
      box.append(node('h3',agent.name));
      showSection(box,best.section,seen);
      const complements=choices.filter(c=>c!==best && c.score>=3 && c.section.parts.some(t=>!seen.has(normalizeQuote(t))) &&
        /原因|依据|风险|备选|条件|待核|回报/.test(c.section.heading+' '+c.section.parts.join(' ')));
      const extra=complements.find(c=>c.section.index===best.section.index+best.section.blocks.length+1)||complements[0];
      if(extra)showSection(box,extra.section,seen);
      box.append(action('岗位全文',button=>jump(agent.role,button,best.section.index)));
      addRoute(box,agent.name,best.section.parts.join(' '));
      findings.append(box);
      if(findings.children.length===3)break;
    }
    if(!findings.children.length)empty(findings,experts.length?'本轮各岗意见已汇入上方要点，可在全部岗位回复中查阅原文。':
      r.status==='running'?'等待首个岗位回复':'本轮暂无已交付的岗位意见');
  }
  const versions=byId('board-versions');
  function update(r){
    const next=JSON.stringify([r.id,r.status,r.agents?.map(a=>[a.role,a.success]),r.history,r.facts,r.changes,r.plan?.decisions,r.routes,r.facilities,r.hazards]);
    if(signature===next)return;
    signature=next;
    const siteEmpty=byId('site-empty');siteEmpty.hidden=!byId('site-resolution').hidden;
    siteEmpty.textContent=clock?'案例区域 · '+r.city:'等待事发地点';
    history(r);facts(r);resources(r,walkingRoutes(r));actions(r);
    const older=reports(r).slice(0,-1);
    versions.hidden=!older.length;
    if(older.length&&!reader.has('versions'))reader.add('versions','历版预案',page=>{
      const pick=node('select');pick.setAttribute('aria-label','选择历史版本');
      older.forEach((h,i)=>pick.add(new Option('第 '+(i+1)+' 版',h.id)));
      pick.selectedIndex=older.length-1;
      const content=node('div',null,'cmd-version-text');page.append(pick,content);
      pick.onchange=async()=>{
        const id=pick.value;content.textContent='正在读取…';
        try{const previous=await readRound(id);if(pick.value!==id)return;
          const final=previous.agents.find(a=>a.role==='supervisor'&&a.success);
          content.replaceChildren(formatReport(final?.output||'本轮未交付最终预案'));
        }catch(error){if(pick.value===id)content.textContent=error.message;}
      };pick.onchange();
    });
    versions.onclick=()=>reader.open('versions',versions);
  }
  function clear(){
    selectedGroup=selectedShape='';findingCache.clear();empty(byId('expert-findings'),'等待首个岗位回复');
    signature='';receiptId='';historySignature='';receipt.hidden=true;log.replaceChildren();original.textContent='';versions.hidden=true;byId('site-empty').textContent='等待事发地点';
    byId('site-empty').hidden=false;
    for(const [id,text] of Object.entries({'board-actions':'等待岗位交付预案','board-routes':'暂无候选路线','board-changes':'暂无已提取的变化','board-facts':'人员与容量数据待核实'}))empty(byId(id),text);
    empty(byId('board-inventory'),'等待地图候选点位');
    for(const id of ['mapped-reports','mapped-roles','mapped-routes'])byId(id).textContent='—';
    byId('walking-panel').hidden=true;byId('walking-options').replaceChildren();
  }
  return {title,update,clear,resetHighlight,showMap:()=>pane('map')};
}
