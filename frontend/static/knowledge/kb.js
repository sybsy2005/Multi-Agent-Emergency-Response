'use strict';
let kbTab='graph', kbDoc='', kbRequest=0;
async function knowledgePage(){
 const ticket=++kbRequest;const active=()=>ticket===kbRequest&&ui.page==='knowledge';
 const admin=can('knowledge.edit'),root=el('content');
 root.closest('.wrap').classList.add('knowledge-workbench');
 const info=await api('knowledge/overview');if(!active())return;
 const docs=info.documents.filter(d=>d.active);
 root.innerHTML='<section id="kb-view" aria-label="关系图谱"></section>';
 await openKnowledgeAtlas(el('kb-view'),info,docs,admin,active);
}
function bindKnowledgeQuery(docs,active,graphNodes,locate){
  const trigger=el('kb-scope-trigger'),menu=el('kb-scope-menu');
  const relation=el('kb-rel'),cutoff=el('kb-cutoff'),question=el('kb-question');
  const findings=el('kb-findings'),box=el('kb-results'),toggle=el('kb-toggle-results');
  let revision=0;
  const scopes=[{label:'专业资料知识库',mode:'knowledge'},{label:'节点搜索',mode:'nodes'}];
  for(const event of new Set(docs.map(d=>d.event).filter(Boolean)))scopes.push({label:event,mode:'brief',event});
  let scope=scopes[0];
  function expandResults(open){
    findings.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=open?'收起结果':'展开结果';
  }
  toggle.onclick=()=>expandResults(findings.hidden);
  function clearResults(){revision++;expandResults(false);toggle.hidden=true;box.replaceChildren();}
  const nodeMode=()=>scope.mode==='nodes';
  const choices=scopes.map(option=>{
    const b=document.createElement('button');
    b.type='button';b.tabIndex=-1;b.setAttribute('role','menuitemradio');
    b.setAttribute('aria-checked',String(scope===option));b.textContent=option.label;b.dataset.mode=option.mode;
    b.onclick=()=>{
      if(scope!==option){
        scope=option;trigger.firstElementChild.textContent=option.label;
        trigger.setAttribute('aria-label','检索范围：'+option.label);
        choices.forEach(item=>item.setAttribute('aria-checked',String(item===b)));
        relation.hidden=el('kb-cutoff-label').hidden=scope.mode!=='brief';
        question.placeholder=nodeMode()?'输入节点名称或别名':'输入问题或条款关键词';
        relation.value=cutoff.value='';question.required=true;clearResults();
      }
      menu.hidePopover();question.focus({preventScroll:true});
    };
    menu.append(b);return b;
  });
  menu.onbeforetoggle=e=>{
    const open=e.newState==='open';
    trigger.setAttribute('aria-expanded',String(open));
    if(open){
      const rect=trigger.getBoundingClientRect(),width=Math.min(216,document.documentElement.clientWidth-20);
      menu.style.width=width+'px';
      menu.style.left=Math.max(10,Math.min(rect.left,document.documentElement.clientWidth-width-10))+'px';
      menu.style.bottom=(window.innerHeight-rect.top+7)+'px';
      menu.style.maxHeight=Math.max(36,Math.min(300,rect.top-17))+'px';
    }
  };
  menu.ontoggle=e=>{if(e.newState==='open')choices[scopes.indexOf(scope)].focus({preventScroll:true});};
  trigger.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();menu.showPopover();}
  };
  menu.onkeydown=e=>{
    const i=choices.indexOf(document.activeElement);
    const next={ArrowDown:(i+1)%choices.length,ArrowUp:(i+choices.length-1)%choices.length,Home:0,End:choices.length-1}[e.key];
    if(next!==undefined){e.preventDefault();choices[next].focus();}
    if(e.key==='Tab'){menu.hidePopover();trigger.focus();}
  };
  relation.onchange=()=>{question.required=!relation.value;clearResults();};
  cutoff.onchange=clearResults;
  el('kb-find').onsubmit=async e=>{
    e.preventDefault();
    const id=++revision,params=new URLSearchParams({q:question.value.trim()||relation.value,event:scope.event||'',
      relation:relation.value,cutoff:cutoff.value?cutoff.value+'+08:00':''});
    if(!params.get('q')){clearResults();question.focus();return;}
    toggle.hidden=false;expandResults(true);findings.scrollTop=0;box.innerHTML='<p class="kb-meta">检索中…</p>';
    try{
      if(nodeMode()){
        const list=await graphNodes();
        if(!active()||id!==revision)return;
        const normal=s=>s.normalize('NFKC').toLocaleLowerCase().trim();
        const term=normal(params.get('q'));
        const matches=[];
        for(const node of list){
          const names=[node.title,...(node.aliases||[])].map(normal);
          if(names.some(name=>name.includes(term)))matches.push({node,exact:names.includes(term)});
        }
        matches.sort((a,b)=>Number(b.exact)-Number(a.exact)||a.node.title.localeCompare(b.node.title,'zh-CN'));
        if(matches.length===1&&locate(matches[0].node.id)){clearResults();return;}
        box.replaceChildren();
        const count=document.createElement('p');count.className='kb-meta';
        count.textContent=matches.length?'找到 '+matches.length+' 个节点，点击定位':'当前图谱中没有匹配的节点，可尝试其他名称或别名。';
        box.append(count);
        for(const {node} of matches){
          const button=document.createElement('button'),title=document.createElement('strong'),kind=document.createElement('small');
          button.type='button';button.className='kb-node-match';title.textContent=node.title;kind.textContent=node.kind;
          button.append(title,kind);
          button.onclick=()=>{
            if(locate(node.id))expandResults(false);
            else count.textContent='图谱范围已变化，请重新查询。';
          };
          box.append(button);
        }
        return;
      }
      const r=await api('knowledge/search?'+params);
      if(!active()||id!==revision)return;
    box.innerHTML=(r.adoptions||[]).map(d=>decisionDetails(d)+'<blockquote>'+esc(d.selected.quote)+'</blockquote><button class="kb-link" data-proof="'+esc(d.selected.id)+'">核定采用原文</button>').join('')+conflictCards(r.conflicts)+'<p class="kb-meta">'+esc([r.warning||r.mode,r.event&&('事件 '+r.event),r.relation_filter].filter(Boolean).join(' · '))+' · '+r.documents.length+' 条结果</p>'+r.documents.map(d=>{
      const meta=d.metadata||{},doc=docs.find(v=>v.name===d.source)||{};
      const qualifier=[meta.jurisdiction,meta.hazard,meta.edition||doc.edition,doc.version!=null?'资料 v'+doc.version:'',meta.valid_from&&('生效 '+meta.valid_from)].filter(Boolean);
      return '<article class="kb-hit result-clause"><h3>'+esc(d.entity)+'</h3><p>'+esc(d.content)+'</p>'+
        '<small>'+esc(qualifier.join(' · '))+'</small><footer><span>'+esc([d.source,d.locator].filter(Boolean).join(' / '))+'</span>'+
        '<button class="secondary" data-proof="'+esc(d.id)+'">查看来源原文</button></footer>'+
        d.paths.map(p=>'<button class="kb-route" data-proof="'+esc(p.proof)+'">'+esc(p.source+' → '+p.relation+' → '+p.target)+'</button>').join('')+'</article>';
    }).join('')+(!r.documents.length&&!r.conflicts?.length&&!r.adoptions?.length?'<p class="empty">本次检索无匹配证据。</p>':'');proofButtons(box);
    }catch(error){if(active()&&id===revision)box.textContent=error.message;}
  };
  return ()=>{if(nodeMode())clearResults();};
}
const atlasColors = {
  '文档':'#ffc471', '章节':'#8dacf9', '条款':'#58cfc9', '专题':'#bd9bf1',
  '救援力量':'#7ad8ad', '地点':'#72b8ff', '报灾主体':'#e1a1d2', '报告事项':'#f5ab80',
  '参考来源':'#e6c98c', '主题':'#83ccd9'
};
function atlasColor(kind){
  if(Object.hasOwn(atlasColors,kind))return atlasColors[kind];
  const palette=['#8ec5ef','#e8b8a6','#a4d5bd','#aba9e9','#d3cd8f'];
  const hash=Array.from(kind||'').reduce((value,char)=>(value*31+char.codePointAt(0))>>>0,0);
  return palette[hash%palette.length];
}
let activeAtlas=null;
function disposeKnowledgeAtlas(){
  if(activeAtlas){activeAtlas.destroy();activeAtlas=null;}
}
async function openKnowledgeAtlas(view,info,docs,admin,active){
  view.className='atlas';
  view.replaceChildren(el('knowledge-atlas-template').content.cloneNode(true));
  if(admin){
    el('kb-record').onclick=kbNewRelation;
    el('kb-add').onclick=()=>kbImport();
    el('kg-admin-actions').hidden=false;
  }
  const panel=view.querySelector('.atlas-inspector');
  const side=el('kg-side'),message=el('kg-message'),allSources=el('kg-all-sources');
  const wrap=view.closest('.knowledge-workbench');
  wrap.classList.add('graph-open');
  const library=el('atlas-library'),editions=el('atlas-editions');
  const editionView=el('atlas-editions-body'),editionCount=el('kb-conflict-count');
  let editionRevision=0;
  function syncLocation(){
    const params=new URLSearchParams();
    if(kbDoc)params.set('doc',kbDoc);
    history.replaceState(null,'','#knowledge/'+kbTab+(params.size?'?'+params:''));
  }
  function refreshEditions(){
    const version=++editionRevision,current=()=>active()&&editionView.isConnected&&version===editionRevision;
    renderChangeHistory(editionView,current,editionCount).catch(err=>{
      if(!current())return;
      editionCount.textContent='';editionView.textContent=err.message+' ';
      const retry=document.createElement('button');retry.textContent='重新读取';retry.onclick=refreshEditions;editionView.append(retry);
    });
    syncLocation();
  }
  library.open=kbTab==='library';editions.open=kbTab==='changes';
  function cardChanged(){
    kbTab=library.open?'library':editions.open?'changes':'graph';syncLocation();
  }
  library.ontoggle=editions.ontoggle=cardChanged;
  el('kb-library-count').textContent=info.documents.length+' 份';
  renderSourceLibrary(el('atlas-library-body'),info,admin,d=>{
    kbDoc=d.name;library.open=false;cardChanged();load();
  });
  if(!docs.some(d=>d.name===kbDoc))kbDoc='';
  allSources.onclick=reset;
  let nodes=[],edges=[],selected='',neighborhood=null,selectionError='',loading=false;
  let revision=0,selectionRequest=0;
  const alive=()=>active()&&view.isConnected;
  let screen=null,layoutWorker=null,cancelLayout=null,topologyPromise=null;
  const spin=el('kg-spin');
  const speedSlider=el('kg-spin-speed'),rate=el('kg-spin-rate');
  function rotationSpeedChanged(speed){
    speedSlider.value=String(speed);rate.value=speed.toFixed(1)+'×';
    speedSlider.setAttribute('aria-valuetext',speed.toFixed(1)+' 倍');
  }
  speedSlider.oninput=()=>screen?.setRotationSpeed(speedSlider.valueAsNumber);
  function rotationChanged(on){
    spin.setAttribute('aria-pressed',String(on));
    spin.textContent=on?'自动旋转 · 开':'自动旋转 · 关';
    spin.parentElement.hidden=false;
  }
  spin.onclick=()=>screen?.setRotation(spin.getAttribute('aria-pressed')!=='true');
  const field=view.querySelector('.atlas-field'),frame=document.createElement('iframe');
  const chart=field.querySelector('.kg-stat-chart');
  function updateStats(nodeCount,edgeCount){
    chart.querySelector('[data-count="files"]').textContent=fmt(docs.length)+' 份';
    for(const [key,count,total] of [['nodes',nodeCount,info.nodes],['edges',edgeCount,info.edges]]){
      chart.querySelector('[data-count="'+key+'"]').textContent=fmt(count)+' / '+fmt(total);
      chart.querySelector('[data-bar="'+key+'"]').setAttribute('width',total?String(240*Math.min(1,count/total)):'0');
    }
    chart.setAttribute('aria-label',docs.length+' 份来源文件，当前显示 '+nodeCount+' / '+info.nodes+' 个节点，'+edgeCount+' / '+info.edges+' 条关系');
  }
  frame.className='galaxy-frame';frame.title='Galaxy View 银河知识图谱';
  let cancelFrame;
  const frameReady=new Promise(resolve=>{
    cancelFrame=()=>resolve(null);
    frame.onload=()=>resolve(frame.contentWindow.mountGalaxy||null);
    frame.onerror=cancelFrame;
  });
  frame.src='/galaxy-view.html';field.prepend(frame);
  activeAtlas={destroy(){
    cancelFrame();cancelLayout?.();layoutWorker?.terminate();screen?.destroy();frame.remove();
  }};
  function topology(){
    if(!topologyPromise)topologyPromise=(async()=>{
      const data=await api('knowledge/galaxy');
      if(!alive())throw Error('图谱已关闭');
      const mount=await frameReady;
      if(!alive())throw Error('图谱已关闭');
      if(mount){
        try{
          const native=await mount({account:ui.user.name,sources:docs,nodes:data.nodes,edges:data.edges,chart,updateStats,rotationChanged,rotationSpeedChanged,
            preview:id=>{if(alive())showPreview(id);},
            openNote:id=>{if(alive())selectNode(id);},
            excerpt:async id=>{
              if(!alive())return '';
              try{
                const g=await focusData(id);
                if(g.evidence?.length)return g.evidence[0].excerpt;
                const proof=g.edges.find(e=>e.src===id||e.dst===id)?.proof;
                return proof&&alive()?(await api('knowledge/proof?'+new URLSearchParams({id:proof}))).text:'';
              }catch{return '';}
            }});
          if(!alive()){native.destroy();throw Error('图谱已关闭');}
          screen=native;view.classList.add('native-galaxy');return data;
        }catch(error){if(!alive())throw error;}
      }
      field.append(chart);frame.remove();
      notice('Galaxy View 无法启动，已切换到兼容图谱');
      const {galaxyBackdrop}=await import('/galaxy-render.js');
      if(!alive())throw Error('图谱已关闭');
      screen=createAtlasCanvas(el('kg-canvas'),selectNode,galaxyBackdrop(el('kg-sky')),rotationChanged,rotationSpeedChanged);
      const coordinates=await new Promise((resolve,reject)=>{
        layoutWorker=new Worker('/galaxy-layout.js');
        cancelLayout=()=>reject(Error('图谱已关闭'));
        layoutWorker.onmessage=e=>resolve(e.data);
        layoutWorker.onerror=()=>reject(Error('星团布局未能完成'));
        layoutWorker.postMessage(data);
      }).finally(()=>{layoutWorker?.terminate();layoutWorker=cancelLayout=null;});
      const locations=new Map(coordinates.map(p=>[p.id,p]));
      for(const n of data.nodes)Object.assign(n,locations.get(n.id));
      screen.install(data.nodes);
      return data;
    })().catch(error=>{topologyPromise=null;throw error;});
    return topologyPromise;
  }
  const scopeGraph=params=>api('knowledge/graph?'+new URLSearchParams({scope:'all',view:'galaxy',doc:kbDoc,...params}));
  let focusKey,focusPromise;
  function focusData(id){
    const key=JSON.stringify([id,kbDoc]);
    if(focusKey!==key){
      focusKey=key;focusPromise=scopeGraph({focus:id}).catch(error=>{if(focusKey===key)focusKey=null;throw error;});
    }
    return focusPromise;
  }
  const fmt=n=>Number(n).toLocaleString('zh-CN');
  function showMessage(title='',action='',callback=null){
    message.hidden=!title;message.replaceChildren();
    if(!title)return;
    const heading=document.createElement('strong');heading.textContent=title;message.append(heading);
    if(action){const button=document.createElement('button');button.textContent=action;button.onclick=callback;message.append(button);}
  }
  function updateGraph(fit=false,anchor=''){
    screen?.setData(nodes,edges,{fit,doc:kbDoc,anchor});screen?.select(selected);
    if(!view.classList.contains('native-galaxy'))updateStats(nodes.length,edges.length);
    if(nodes.length)showMessage();
  }
  function section(title,contents){return '<section class="atlas-section"><h3>'+title+'</h3>'+contents+'</section>';}
  async function showPassage(ids,label){
    const reader=side.querySelector('.atlas-reading');
    if(!reader)return;
    reader.replaceChildren();
    if(!ids.length){reader.textContent=loading?'正在读取原文…':'暂无可回查的原文片段';return;}
    const heading=document.createElement('h3');heading.textContent=label;reader.append(heading);
    const body=document.createElement('div'),picker=document.createElement('select');
    picker.setAttribute('aria-label','选择原文片段');
    ids.forEach((id,i)=>picker.add(new Option('原文 '+(i+1)+' / '+ids.length,id)));
    if(ids.length>1)reader.append(picker);
    reader.append(body);
    async function read(){
      const id=picker.value;
      body.textContent='正在读取原文…';
      try{
        const p=await api('knowledge/proof?'+new URLSearchParams({id}));
        if(!body.isConnected||picker.value!==id)return;
        body.innerHTML='<blockquote>'+esc(p.text)+'</blockquote><footer><b>'+esc(p.doc)+'</b><small>'+esc(p.locator)+' · v'+esc(p.version)+'</small></footer>';
      }catch(error){
        if(!body.isConnected||picker.value!==id)return;
        body.textContent=error.message+' ';
        const retry=document.createElement('button');retry.textContent='重新读取';retry.onclick=read;body.append(retry);
      }
    }
    picker.onchange=read;await read();
  }
  function inspector(){
    const n=nodes.find(item=>item.id===selected);panel.hidden=!n;
    if(!n){side.replaceChildren();return;}
    const related=neighborhood||{nodes,edges,evidence:[]};
    const byId=new Map(related.nodes.map(node=>[node.id,node]));
    const links=related.edges.filter(e=>e.src===n.id||e.dst===n.id);
    const inView=new Set(nodes.map(node=>node.id));
    const extra=related.nodes.filter(node=>!inView.has(node.id)).length;
    const direct=related.evidence.map(p=>p.id);
    const edgeProofs=e=>e.proofs?.length?e.proofs:[e.proof].filter(Boolean);
    const proofs=direct.length?direct:[...new Set(links.flatMap(edgeProofs))];
    side.innerHTML='<header class="atlas-inspector-head"><h2>原文与来源</h2><button data-back aria-label="关闭原文面板">关闭</button></header><div class="atlas-entity"><small>'+esc(n.kind)+'</small><h3>'+esc(n.title)+'</h3>'+(n.aliases?.length?'<p>别名　'+esc(n.aliases.join('、'))+'</p>':'')+'</div>'+
      '<section class="atlas-reading" aria-live="polite"></section>'+
      (selectionError?'<p class="atlas-status">'+esc(selectionError)+' <button data-retry>重试</button></p>':'')+
      (extra?'<button class="atlas-expand" data-expand>展开相邻节点（'+extra+'）</button>':'')+
      (related.matching>related.nodes.length?'<p class="atlas-status">已载入 '+fmt(related.nodes.length-1)+' / '+fmt(related.matching-1)+' 个相邻节点。</p>':'')+
      section('关联关系 · '+fmt(links.length),links.map((e,i)=>'<button data-edge="'+i+'" class="atlas-link"><small>'+esc(e.src===n.id?'出向 · '+e.rel:'入向 · '+e.rel)+'</small><span>'+esc(byId.get(e.src===n.id?e.dst:e.src)?.title||'')+'</span></button>').join('')||'<p>当前视图暂无关系</p>');
    if(loading)side.querySelector('.atlas-reading').textContent='正在读取原文…';
    else showPassage(proofs,direct.length?'节点原文':'关联关系原文');
    side.querySelector('[data-back]').onclick=()=>{
      if(screen?.closeReader){
        const id=selected;showPreview(id);screen.closeReader();frame.focus({preventScroll:true});
      }else{selectNode('');el('kg-canvas').focus({preventScroll:true});}
    };
    const retry=side.querySelector('[data-retry]');if(retry)retry.onclick=()=>selectNode(n.id);
    const expand=side.querySelector('[data-expand]');if(expand)expand.onclick=()=>{
      nodes.push(...related.nodes.filter(node=>!inView.has(node.id)));
      const key=e=>JSON.stringify([e.src,e.rel,e.dst]);
      edges=Array.from(new Map([...edges,...related.edges].map(e=>[key(e),e])).values());
      updateGraph(false,n.id);inspector();
    };
    side.querySelectorAll('[data-edge]').forEach(b=>b.onclick=()=>{
      const edge=links[Number(b.dataset.edge)];
      showPassage(edgeProofs(edge),edge.rel+' · 关系原文');
      panel.scrollTop=0;
    });
  }
  function showPreview(id){
    ++selectionRequest;selected='';neighborhood=null;selectionError='';loading=false;
    inspector();
  }
  function locate(id){
    const node=nodes.find(n=>n.id===id);
    if(!screen||!node)return false;
    if(screen.closeReader){
      if(!screen.select(id,true))return false;
      showPreview(id);
    }else{
      showPreview(id);screen.select(id,true);
      showMessage(node.title+' · '+node.kind,'打开笔记',()=>selectNode(id));
      const close=document.createElement('button');close.textContent='关闭';
      close.onclick=()=>selectNode('');message.append(close);
    }
    return true;
  }
  async function selectNode(id,center=false){
    if(!screen?.closeReader&&nodes.length)showMessage();
    const token=++selectionRequest;
    selected=id;neighborhood=null;selectionError='';loading=Boolean(id);
    screen?.select(id,center);panel.scrollTop=0;inspector();
    if(!id)return;
    try{const data=await focusData(id);if(!alive()||token!==selectionRequest)return;neighborhood=data;}
    catch(error){if(!alive()||token!==selectionRequest)return;selectionError=error.message;}
    loading=false;inspector();
  }
  let graphReady;
  const clearNodeResults=bindKnowledgeQuery(docs,active,async()=>{
    await graphReady;
    if(docs.length&&!screen)throw Error('图谱尚未载入，请重新读取图谱后再查询。');
    return screen?.searchableNodes?.()||nodes;
  },locate);
  function load(){
    clearNodeResults();graphReady=loadGraph();return graphReady;
  }
  async function loadGraph(){
    const token=++revision;++selectionRequest;selected='';loading=false;neighborhood=null;
    screen?.select('');inspector();allSources.hidden=!kbDoc;
    syncLocation();
    if(!docs.length){
      updateGraph(true);
      if(info.documents.length)showMessage('暂无启用的图谱资料','打开资料库',()=>{library.open=true;});
      else showMessage('尚未导入图谱资料',admin?'导入第一份资料':'',()=>kbImport());
      return;
    }
    if(!topologyPromise)showMessage('正在生成银河…');
    try{
      const data=await topology();
      if(!alive()||token!==revision)return;
      nodes=kbDoc?data.nodes.filter(n=>n.docs.includes(kbDoc)):data.nodes;
      edges=kbDoc?data.edges.filter(e=>e.docs.includes(kbDoc)):data.edges;
      updateGraph(true);
      if(!nodes.length)showMessage('此来源暂无图谱节点','查看全部来源',reset);
    }catch(error){if(alive()&&token===revision)showMessage(error.message,'重新读取',load);}
  }
  function reset(){kbDoc='';load();}
  el('kg-minus').onclick=()=>screen?.zoom(1/1.25);el('kg-plus').onclick=()=>screen?.zoom(1.25);el('kg-fit').onclick=()=>screen?.fit();
  refreshEditions();
  await load();
}
function createAtlasCanvas(canvas,pick,sky,rotationChanged,rotationSpeedChanged){
  const ctx=canvas.getContext('2d'),readout=el('kg-zoom');
  const positions=new Map(),pointers=new Map();
  let items=[],links=[],byId=new Map(),adjacent=new Map(),clusters=[],overviewScale=1;
  let all=[],scopeDoc='',flight=null,framed=false,homeBounds=null;
  const halos=new Map(),motion=matchMedia('(prefers-reduced-motion: reduce)');
  function halo(ink){
    if(!halos.has(ink)){
      const sprite=document.createElement('canvas');sprite.width=sprite.height=80;
      const pen=sprite.getContext('2d'),glow=pen.createRadialGradient(40,40,0,40,40,40);
      glow.addColorStop(0,ink+'aa');glow.addColorStop(.32,ink+'55');glow.addColorStop(1,ink+'00');
      pen.fillStyle=glow;pen.fillRect(0,0,80,80);halos.set(ink,sprite);
    }
    return halos.get(ink);
  }
  let selected='',hover='',width=1,height=1,ratio=1,scale=1,ox=0,oy=0,frame=0,gesture=null;
  const settingsKey='rescue.galaxy-view.v1.'+ui.user.name;
  function savedSettings(){try{return JSON.parse(localStorage.getItem(settingsKey))||{};}catch{return {};}}
  let spinning=savedSettings().cruise??!motion.matches,yaw=0,previous=0,resumeAt=0,wake=0;
  rotationChanged(spinning);
  const savedSpeed=savedSettings().cruiseSpeed;
  let spinSpeed=Number.isFinite(savedSpeed)?Math.max(.2,Math.min(3,savedSpeed)):1;
  rotationSpeedChanged(spinSpeed);
  function setRotationSpeed(value){
    spinSpeed=value;rotationSpeedChanged(value);
    try{localStorage.setItem(settingsKey,JSON.stringify({...savedSettings(),cruiseSpeed:value}));}catch{}
  }
  function setRotation(on){
    spinning=on;previous=0;resumeAt=0;rotationChanged(on);
    try{localStorage.setItem(settingsKey,JSON.stringify({...savedSettings(),cruise:on}));}catch{}
    requestPaint();
  }
  function rest(){
    previous=0;resumeAt=performance.now()+2400;
    clearTimeout(wake);wake=0;requestPaint();
  }
  function turn(dx,dy,angle){
    const c=Math.cos(angle),s=Math.sin(angle);return {x:c*dx-s*dy,y:s*dx+c*dy};
  }
  function projected(n){
    const d=turn(ox+n.x*scale-width/2,oy+n.y*scale-height/2,yaw);
    return {x:width/2+d.x,y:height/2+d.y};
  }
  const springs=new Map();
  let springTime=0;
  function requestPaint(){if(!frame)frame=requestAnimationFrame(paint);}
  function beginNodeDrag(drag){
    const hub=drag.node;
    springs.delete(hub);
    drag.origin={x:hub.x,y:hub.y};
    drag.followers=[];
    if(motion.matches)return;
    for(const id of adjacent.get(hub.id)||[]){
      if(id===hub.id)continue;
      const n=byId.get(id);
      const spring=springs.get(n)||{vx:0,vy:0};
      Object.assign(spring,{node:n,restX:n.x,restY:n.y,targetX:n.x,targetY:n.y});
      drag.followers.push(spring);
    }
  }
  function moveNode(drag,dx,dy){
    if(!drag.followers)beginNodeDrag(drag);
    const hub=drag.node;
    hub.x+=dx;hub.y+=dy;
    const travelX=hub.x-drag.origin.x,travelY=hub.y-drag.origin.y;
    const follow=Math.min(.25,48/Math.max(1,Math.hypot(travelX,travelY)*scale));
    for(const s of drag.followers){
      s.targetX=s.restX+travelX*follow;s.targetY=s.restY+travelY*follow;
      springs.set(s.node,s);
    }
  }
  function releaseNeighbors(){
    if(!gesture?.followers)return;
    const hub=gesture.node;
    for(const s of gesture.followers){
      let dx=s.restX-hub.x,dy=s.restY-hub.y;
      const distance=Math.hypot(dx,dy),gap=hub.radius+s.node.radius+12;
      s.targetX=s.restX;s.targetY=s.restY;
      // Leave breathing room if the hub was dropped directly onto its neighbor.
      if(distance<gap){
        if(distance<.01){dx=s.restX-gesture.origin.x;dy=s.restY-gesture.origin.y;}
        if(!dx&&!dy)dx=1;
        const length=Math.hypot(dx,dy);
        s.targetX=hub.x+dx/length*gap;s.targetY=hub.y+dy/length*gap;
      }
      springs.set(s.node,s);
    }
    requestPaint();
  }
  function advanceSprings(now){
    if(!springs.size){springTime=0;return;}
    const dt=springTime?Math.min(.05,(now-springTime)/1000):1/60;
    springTime=now;
    // Critically damped motion stays consistent at different refresh rates.
    const rate=18,decay=Math.exp(-rate*dt);
    for(const [n,s] of springs){
      const dx=n.x-s.targetX,dy=n.y-s.targetY;
      const ax=s.vx+rate*dx,ay=s.vy+rate*dy;
      n.x=s.targetX+(dx+ax*dt)*decay;n.y=s.targetY+(dy+ay*dt)*decay;
      s.vx=(s.vx-rate*ax*dt)*decay;s.vy=(s.vy-rate*ay*dt)*decay;
      if(motion.matches||(Math.hypot(dx,dy)*scale<.15&&Math.hypot(s.vx,s.vy)*scale<2)){
        n.x=s.targetX;n.y=s.targetY;s.vx=s.vy=0;springs.delete(n);
      }
    }
    if(!springs.size)springTime=0;
  }
  function bounds(list){
    if(!list.length)return null;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const n of list){
      left=Math.min(left,n.x);right=Math.max(right,n.x);
      top=Math.min(top,n.y);bottom=Math.max(bottom,n.y);
    }
    return {x:(left+right)/2,y:(top+bottom)/2,w:right-left,h:bottom-top};
  }
  function fitScale(b){
    return Math.max(.012,Math.min(2,(width*.87)/(b.w+95),(height*.83)/(b.h+95)));
  }
  function camera(x,y,k){
    scale=k;ox=width/2-x*k;oy=height/2-y*k;
  }
  function fly(x,y,k,immediate=false){
    if(!framed||immediate||motion.matches){
      flight=null;camera(x,y,k);
    }else{
      flight={x,y,k,fromX:(width/2-ox)/scale,fromY:(height/2-oy)/scale,fromK:scale,start:performance.now()};
    }
    framed=true;requestPaint();
  }
  function moveCamera(now){
    if(!flight)return;
    const f=flight,t=Math.min(1,Math.max(0,(now-f.start)/700)),ease=t*t*(3-2*t);
    camera(f.fromX+(f.x-f.fromX)*ease,f.fromY+(f.y-f.fromY)*ease,f.fromK*(f.k/f.fromK)**ease);
    if(t===1||motion.matches){camera(f.x,f.y,f.k);flight=null;}
  }
  function install(nodes){
    all=nodes.map(n=>{
      const ink=atlasColor(n.kind),rgb=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16)/255);
      const pos={...n,ink,rgb,radius:4,degree:0};positions.set(n.id,pos);return pos;
    });
    homeBounds=bounds(all);
    if(homeBounds){
      const b=homeBounds;overviewScale=fitScale(b);
      sky.bounds(b.x,b.y,Math.max(b.w*.57,b.h*.72,120));
      fly(b.x,b.y,overviewScale,true);
    }
  }
  function fit(){
    const primary=scopeDoc?items.filter(n=>n.owner===scopeDoc):items;
    const b=bounds(primary.length?primary:items);
    if(b)fly(b.x,b.y,fitScale(b));
  }
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    ox+=(w-width)/2;oy+=(h-height)/2;width=w;height=h;
    ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    requestPaint();
  }
  function setData(nodes,edges,options){
    if(gesture?.node){releaseNeighbors();gesture.node=null;gesture.followers=null;gesture.moved=true;}
    for(const [n,s] of springs){n.x=s.targetX;n.y=s.targetY;}
    springs.clear();springTime=0;
    scopeDoc=options.doc||'';hover='';canvas.title='';
    items=nodes.map(n=>positions.get(n.id)).filter(Boolean);
    byId=new Map(items.map(n=>[n.id,n]));
    links=edges.map(e=>({a:byId.get(e.src),b:byId.get(e.dst),rel:e.rel})).filter(e=>e.a&&e.b);
    adjacent=new Map(items.map(n=>[n.id,new Set([n.id])]));
    for(const n of items)n.degree=0;
    for(const {a,b} of links){a.degree++;b.degree++;adjacent.get(a.id).add(b.id);adjacent.get(b.id).add(a.id);}
    const groups=new Map();
    for(const n of items){
      n.radius=3.2+Math.min(6,Math.sqrt(n.degree));
      if(!groups.has(n.owner))groups.set(n.owner,[]);
      groups.get(n.owner).push(n);
    }
    clusters=[...groups].sort((a,b)=>b[1].length-a[1].length);
    sky.context(all,byId);
    if(options.fit)fit();
    requestPaint();
  }
  function select(id,center=false){
    if(selected&&!id)rest();
    selected=id;
    const n=byId.get(id);
    if(center&&n)fly(n.x,n.y,Math.min(4,Math.max(.95,scale,overviewScale*3)));
    if(id&&!center)flight=null;
    requestPaint();
  }
  function paint(now){
    frame=0;if(!canvas.isConnected||document.hidden)return;
    moveCamera(now);advanceSprings(now);
    const idle=spinning&&items.length&&!selected&&!gesture&&!flight;
    if(idle&&now>=resumeAt){
      if(previous)yaw=(yaw+Math.min(now-previous,80)*.000035*spinSpeed)%(2*Math.PI);
      previous=now;
    }else previous=0;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    const focus=gesture?.node?.id||hover||selected,neighbors=adjacent.get(focus);
    const animate=Boolean(neighbors)&&!motion.matches&&!document.hidden;
    const detail=scale/overviewScale;
    const wide=!scopeDoc&&detail<1.6,near=detail>=2.3;
    sky.draw({width,height,ratio,ox,oy,scale,overviewScale,items,focus,neighbors,yaw,pitch:0});
    for(const n of items){
      const p=projected(n);n.viewX=(p.x-ox)/scale;n.viewY=(p.y-oy)/scale;
    }
    const captions=[];
    if(wide){
      for(const [doc,members] of clusters.slice(0,5)){
        const box=bounds(members);
        const p=projected({x:box.x,y:box.y-box.h*.46});
        captions.push({name:doc.replace(/\.[^.]+$/,'').replace(/[(（]\d{4}年印发[)）]/,''),...p});
      }
    }
    let flowing=false;
    ctx.translate(ox,oy);ctx.scale(scale,scale);
    for(const {a,b} of links){
      const lit=a.id===focus||b.id===focus;
      if(!lit&&wide)continue;
      if(!lit&&((Math.max(a.viewX,b.viewX)*scale+ox<0)||(Math.min(a.viewX,b.viewX)*scale+ox>width)||
                (Math.max(a.viewY,b.viewY)*scale+oy<0)||(Math.min(a.viewY,b.viewY)*scale+oy>height)))continue;
      ctx.strokeStyle=lit?'#a7c2db':focus?'#26303b':near?'#58728c99':'#41566b60';
      ctx.lineWidth=(lit?1.45:.85)/scale;
      const angle=Math.atan2(b.viewY-a.viewY,b.viewX-a.viewX),cos=Math.cos(angle),sin=Math.sin(angle);
      const x=b.viewX-cos*(b.radius+2),y=b.viewY-sin*(b.radius+2);
      ctx.beginPath();
      if(a===b){ctx.arc(a.viewX+a.radius,a.viewY-a.radius,a.radius,0,2*Math.PI);}
      else{
        ctx.moveTo(a.viewX,a.viewY);ctx.lineTo(x,y);
        if(lit||scale>1.2){ctx.moveTo(x-5*cos+3*sin,y-5*sin-3*cos);ctx.lineTo(x,y);ctx.lineTo(x-5*cos-3*sin,y-5*sin+3*cos);}
      }
      ctx.stroke();
      if(lit&&animate&&a!==b){
        flowing=true;
        const phase=(now/2600+(a.degree+b.degree*.37)*.13)%1;
        const start=Math.min(1,phase+.075),dx=x-a.viewX,dy=y-a.viewY;
        ctx.strokeStyle='#dcd3ff';ctx.lineWidth=2/scale;ctx.beginPath();
        ctx.moveTo(a.viewX+dx*phase,a.viewY+dy*phase);ctx.lineTo(a.viewX+dx*start,a.viewY+dy*start);ctx.stroke();
      }
    }
    for(const n of items){
      const lit=n.id===focus,ink=n.ink,r=n.radius;
      if(sky.gpu&&!lit&&n.id!==selected)continue;
      ctx.globalAlpha=(neighbors && !neighbors.has(n.id)) ? 0.2 : 1;
      const spread=r*(lit?4:2.8);
      ctx.drawImage(halo(ink),n.viewX-spread,n.viewY-spread,spread*2,spread*2);
      ctx.beginPath();ctx.arc(n.viewX,n.viewY,r,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
      if(lit||n.id===selected){
        ctx.lineWidth=1.25/scale;ctx.strokeStyle=ink;ctx.beginPath();ctx.arc(n.viewX,n.viewY,r+4/scale,0,2*Math.PI);ctx.stroke();
      }
    }
    ctx.globalAlpha=1;ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.textAlign='center';ctx.lineJoin='round';
    const priority=n=>n.id===focus?4:n.id===selected?3:neighbors?.has(n.id)?2:1;
    const ordered=[...items].sort((a,b)=>priority(b)-priority(a)||b.degree-a.degree);
    const labels=[];
    ctx.font='600 14px "Microsoft YaHei UI",sans-serif';
    for(const {name,x,y} of captions){
      const label=name.length>16?name.slice(0,15)+'…':name;
      const w=ctx.measureText(label).width/2+6;
      if(width<2*w||y>height)continue;
      const lx=Math.max(w,Math.min(width-w,x)),ly=Math.max(17,y);
      if(x+w<0||x-w>width||y<36)continue;
      if(labels.some(p=>Math.abs(p.y-ly)<19&&Math.abs(p.x-lx)<p.w+w))continue;
      ctx.lineWidth=5;ctx.strokeStyle='#1a1c24';ctx.strokeText(label,lx,ly);
      ctx.fillStyle='#b3c3d4';ctx.fillText(label,lx,ly);labels.push({x:lx,y:ly,w});
    }
    ctx.font='13px "Microsoft YaHei UI",sans-serif';
    const nodeBudget=near?100:Math.max(6,Math.min(75,width*height*scale/17000));
    let nodeLabels=0;
    for(const n of ordered){
      if(neighbors&&!neighbors.has(n.id))continue;
      if(wide&&!neighbors)continue;
      if(nodeLabels>=nodeBudget)break;
      const x=ox+n.viewX*scale,y=oy+(n.viewY+n.radius)*scale+16;
      const limit=near?36:16;
      const label=n.title.length>limit?n.title.slice(0,limit-1)+'…':n.title,w=ctx.measureText(label).width/2+5;
      if(x+w<0||x-w>width||y<0||y>height)continue;
      if(labels.some(p=>Math.abs(p.y-y)<18&&Math.abs(p.x-x)<p.w+w))continue;
      ctx.strokeStyle='#0c1622';ctx.lineWidth=4;ctx.strokeText(label,x,y);
      ctx.fillStyle=n.id===selected?'#fff2d8':'#d3e2ed';ctx.fillText(label,x,y);labels.push({x,y,w});nodeLabels++;
    }
    if(focus||near){
      ctx.font='12px "Microsoft YaHei UI",sans-serif';
      let count=0;
      for(const {a,b,rel} of links){
        if(count>=(near?18:8))break;
        if(focus&&a.id!==focus&&b.id!==focus)continue;
        const w=ctx.measureText(rel).width/2+4;
        if(Math.hypot(b.viewX-a.viewX,b.viewY-a.viewY)*scale<2*w+36)continue;
        const x=ox+(a.viewX+b.viewX)*scale/2,y=oy+(a.viewY+b.viewY)*scale/2;
        if(x+w<0||x-w>width||y<0||y>height)continue;
        if(labels.some(p=>Math.abs(p.y-y)<18&&Math.abs(p.x-x)<p.w+w))continue;
        ctx.strokeStyle='#0c1622';ctx.lineWidth=4;ctx.strokeText(rel,x,y);ctx.fillStyle='#9dd6d6';ctx.fillText(rel,x,y);
        labels.push({x,y,w});count++;
      }
    }
    const percent=Math.round(scale*100)+'%';if(readout.value!==percent)readout.value=percent;
    if(flight||flowing||springs.size||(idle&&now>=resumeAt))requestPaint();
    else if(idle&&!wake)wake=setTimeout(()=>{wake=0;requestPaint();},Math.max(1,resumeAt-now));
  }
  function zoom(factor,x=width/2,y=height/2){
    rest();
    const d=turn(x-width/2,y-height/2,-yaw);x=width/2+d.x;y=height/2+d.y;
    flight=null;const next=Math.max(Math.min(.06,overviewScale*.5),Math.min(6,scale*factor));
    ox=x-(x-ox)*next/scale;oy=y-(y-oy)*next/scale;scale=next;requestPaint();
  }
  function point(e){const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top};}
  function hit(p){
    let closest=null,best=Infinity;
    for(const n of items){
      const pos=projected(n),d=Math.hypot(pos.x-p.x,pos.y-p.y);
      if(d<=Math.max(9,n.radius*scale+4)&&d<best){closest=n;best=d;}
    }
    return closest;
  }
  const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    rest();
    flight=null;releaseNeighbors();
    const p=point(e);pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);
    canvas.focus({preventScroll:true});
    gesture={start:p,node:pointers.size===1?hit(p):null,moved:pointers.size>1};
    canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    const p=point(e),prev=pointers.get(e.pointerId);
    if(!prev){
      rest();
      const n=hit(p);if(hover!==(n?.id||'')){hover=n?.id||'';canvas.title=n?.title||'';requestPaint();}
      if(!gesture)canvas.style.cursor=n?'pointer':'grab';return;
    }
    pointers.set(e.pointerId,p);
    if(pointers.size>1){
      const other=[...pointers].find(([id])=>id!==e.pointerId)[1],a=midpoint(prev,other),b=midpoint(p,other);
      zoom(Math.hypot(p.x-other.x,p.y-other.y)/Math.max(1,Math.hypot(prev.x-other.x,prev.y-other.y)),a.x,a.y);
      const shift=turn(b.x-a.x,b.y-a.y,-yaw);ox+=shift.x;oy+=shift.y;requestPaint();return;
    }
    if(!gesture.moved&&Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)<3)return;
    const from=gesture.moved?prev:gesture.start,dx=p.x-from.x,dy=p.y-from.y;gesture.moved=true;
    const shift=turn(dx,dy,-yaw);
    if(gesture.node)moveNode(gesture,shift.x/scale,shift.y/scale);
    else{ox+=shift.x;oy+=shift.y;}requestPaint();
  };
  function finish(e){
    if(!pointers.delete(e.pointerId))return;
    rest();
    releaseNeighbors();
    if(gesture&&!gesture.moved&&e.type==='pointerup')pick(gesture.node?.id||'');
    gesture=pointers.size?{start:[...pointers.values()][0],node:null,moved:true}:null;
    canvas.style.cursor=gesture?'grabbing':'grab';
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
  canvas.onpointerleave=()=>{hover='';requestPaint();};
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();const p=point(e),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
    zoom(Math.exp(-Math.max(-400,Math.min(400,delta))*.0018),p.x,p.y);
  },{passive:false});
  canvas.onkeydown=e=>{
    const steps={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]};
    if(steps[e.key]){rest();flight=null;const shift=turn(...steps[e.key],-yaw);ox+=shift.x;oy+=shift.y;requestPaint();}
    else if(['+','='].includes(e.key))zoom(1.25);
    else if(e.key==='-')zoom(.8);
    else if(e.key==='Home')fit();
    else if(e.key==='Escape')pick('');
    else return;
    e.preventDefault();
  };
  resize();const observer=new ResizeObserver(resize);observer.observe(canvas);
  motion.addEventListener('change',requestPaint);document.addEventListener('visibilitychange',requestPaint);
  return {install,setData,select,fit,zoom,setRotation,setRotationSpeed,destroy(){
    clearTimeout(wake);
    sky.dispose();
    observer.disconnect();motion.removeEventListener('change',requestPaint);
    document.removeEventListener('visibilitychange',requestPaint);cancelAnimationFrame(frame);
  }};
}
function renderSourceLibrary(view,info,admin,focusDocument){
  const rows=info.documents,mayDelete=can('knowledge.delete'),mayIndex=can('settings.knowledge');
  view.innerHTML='<input class="source-find" type="search" aria-label="按文件名搜索资料" placeholder="搜索文件名">'+
    (rows.length?'<div class="kb-actions">'+(admin?'<button id="kb-export">导出图谱</button>':'')+(mayIndex?'<button id="kb-index">重建向量索引</button>':'')+'</div>':'')+
    '<ul class="source-files"></ul>';
  const search=view.querySelector('.source-find'),list=view.querySelector('.source-files');
  function draw(){
    const term=search.value.trim().toLocaleLowerCase();
    list.innerHTML=rows.map((d,i)=>{
      if(!d.name.toLocaleLowerCase().includes(term))return '';
      const name=d.active?'<button class="source-name" data-focus="'+i+'" title="在图谱中定位">'+esc(d.name)+'</button>':'<span>'+esc(d.name)+'</span>';
      const edits=admin?'<button data-edit="'+i+'">管理原文</button><button data-toggle="'+i+'">'+(d.active?'停用':'启用')+'</button>':'';
      const remove=mayDelete?'<button class="source-delete" data-delete="'+i+'">删除</button>':'';
      return '<li>'+name+((edits||remove)?'<div class="kb-actions">'+edits+remove+'</div>':'')+'</li>';
    }).join('')||'<li class="hint">'+(rows.length?'没有匹配的文件':'暂无已导入的资料')+'</li>';
  }
  list.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-focus')){focusDocument(rows[Number(b.dataset.focus)]);return;}
    if(b.hasAttribute('data-delete')?!mayDelete:!admin)return;
    if(b.hasAttribute('data-edit')){kbSource(rows[Number(b.dataset.edit)]);return;}
    const removing=b.hasAttribute('data-delete'),d=rows[Number(removing?b.dataset.delete:b.dataset.toggle)];
    const verb=removing?'删除':d.active?'停用':'启用';
    const hint=removing?'删除后，该文件会从资料库移除，其内容也会退出图谱和知识查询。':d.active?'停用后文件仍在资料库，可随时启用。':'启用后，该资料将重新参与图谱和知识查询。';
    modal('<h2>'+verb+'资料</h2><p>'+esc(d.name)+'</p><p class="hint">'+hint+'</p><div class="actions"><button id="kb-cancel" class="secondary">取消</button><button id="kb-confirm" class="'+(removing?'source-delete':'primary')+'">确认'+verb+'</button></div>');
    el('kb-cancel').onclick=()=>dlg.close();
    el('kb-confirm').onclick=async e=>{
      const btn=e.currentTarget;btn.disabled=true;
      try{
        const body={name:d.name,expected:d.version};if(!removing)body.active=!d.active;
        const r=await api('knowledge/'+(removing?'delete':'toggle'),body);
        if(btn.isConnected)dlg.close();
        notice(r.message);
        if(view.isConnected)await page('knowledge');
      }catch(error){notice(error.message);btn.disabled=false;}
    };
  };
  search.oninput=draw;draw();
  if(admin&&rows.length)el('kb-export').onclick=async()=>{try{const g=await api('knowledge/export');const url=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='应急知识图谱-v'+g.revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}catch(x){notice(x.message);}};
  if(mayIndex&&rows.length)el('kb-index').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='正在重建…';try{const r=await api('knowledge/reindex',{});notice('已更新 '+r.updated+' 个片段的向量');page('knowledge');}catch(x){notice(x.message);b.disabled=false;b.textContent='重建向量索引';}};
}
function proofButtons(container){container.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>openKbProof(b.dataset.proof,b.dataset.run));}
async function openKbProof(id,run){try{const x=await api((run?'assessment/proof?run='+encodeURIComponent(run)+'&id=':'knowledge/proof?id=')+encodeURIComponent(id));const m=x.meta;
 modal('<h2>来源证据</h2><p>'+esc(x.doc)+' · v'+x.version+(x.availability?' · '+esc(x.availability):'')+'</p><small>'+esc(x.locator)+'</small><blockquote>'+esc(x.text)+'</blockquote>'+(x.context?.length?'<details><summary>查看同一条目或章节的上下文</summary>'+x.context.map(p=>'<p><small>'+esc(p.locator)+'</small></p><blockquote>'+esc(p.text)+'</blockquote>').join('')+'</details>':'')+x.assertions.map(r=>'<p class="hint">'+esc(r.source+' → '+r.relation+' → '+r.target)+'</p>').join('')+[m.event_id&&('事件 · '+m.event_id),m.brief_as_of&&('简报时点 · '+m.brief_as_of),m.extractor&&('抽取方式 · '+m.extractor),m.role_corrected&&'已按原句语序核对调派对象',m.quantities?.length&&('原文数量 · '+m.quantities.join('、')),m.document_id&&('资料编号 · '+m.document_id),m.supersedes&&('替代版次 · '+m.supersedes),m.source_title,m.section_path,m.publisher,m.edition,m.content_kind,m.applicability,m.jurisdiction,m.hazard,m.valid_from,m.valid_until,m.published_at].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+(/^https?:\/\//i.test(m.source_url||'')?'<a class="kb-link" href="'+esc(m.source_url)+'" target="_blank" rel="noopener noreferrer">打开引用来源 ↗</a>':'')+'<p class="hint">文件 SHA-256　<code>'+esc(x.sha)+'</code></p>');}catch(x){notice(x.message);}}
function encodeKB(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);}
async function kbSource(doc){try{const r=await api('knowledge/source?name='+encodeURIComponent(doc.name));if(/\.(pdf|docx|xlsx)$/i.test(doc.name)){kbImport(doc.name,'',r.version,{...doc,profile:r.profile});return;}const txt=new TextDecoder().decode(Uint8Array.from(atob(r.file),c=>c.charCodeAt(0)));kbImport(doc.name,txt,r.version,{...doc,profile:r.profile});}catch(x){notice(x.message);}}
function openKnowledgeEditor(template){
 modal(el(template).innerHTML);
 box.querySelector('[data-dismiss]').onclick=()=>dlg.close();
}
function kbImport(original='',source='',openedVersion=null,doc={}){
 openKnowledgeEditor('kb-import-editor');
 const file=el('kb-file'),txt=el('kb-text'),name=el('kb-name'),status=el('kb-check'),form=el('kb-form');
 const preview=el('kb-preview'),confirm=el('kb-import-confirm'),profileBox=el('kb-profile');
 const target=file.closest('.kb-file-target'),title=el('kb-file-title'),info=el('kb-file-info'),browse=el('kb-file-action');
 const formats=info.textContent;
 const binaryFormat=/\.(pdf|docx|xlsx)$/i;
 el('kb-editor-title').textContent=openedVersion!==null?'管理来源资料':original?'预览关系记录':'导入知识资料';
 name.value=original;name.readOnly=Boolean(original);txt.value=source;
 if(openedVersion!==null&&binaryFormat.test(original)){
   txt.disabled=true;txt.placeholder='选择同格式文件以替换此资料';
 }
 let binary=null,seq=0,fileRevision=0,reading=false;
 const current=()=>form.isConnected&&dlg.open;
 const fields={document_id:'统一资料编号（留空可自动生成）',supersedes:'替代的前一版次',source_title:'来源标题',source_url:'原始发布链接',publisher:'发布机构',edition:'版本',applicability:'适用说明',jurisdiction:'适用辖区',hazard:'灾种',valid_from:'生效日（含）',valid_until:'截止日（不含）'};
 for(const [k,label] of Object.entries(fields)){const l=document.createElement('label'),i=document.createElement('input');l.textContent=label;i.dataset.profile=k;i.type=k.startsWith('valid_')?'date':'text';i.maxLength=300;i.value=doc.profile?.[k]||'';i.oninput=dirty;l.append(i);el('kb-profile-fields').append(l);}
 const mode=el('kb-mode'),eventField=el('kb-event-id'),asof=el('kb-asof');
 mode.disabled=openedVersion!==null;mode.value=doc.event?'brief':'general';
 eventField.value=doc.event||'';eventField.readOnly=Boolean(doc.event);
 if(doc.as_of)asof.value=new Date(Date.parse(doc.as_of)+8*3600000).toISOString().slice(0,19);
 function scopeChanged(){const brief=mode.value==='brief';el('kb-scope').hidden=!brief;profileBox.hidden=brief;eventField.required=asof.required=brief;
   el('kb-preview').textContent=brief?'抽取并预览关系':'解析预览';dirty();}
 mode.onchange=scopeChanged;eventField.oninput=dirty;asof.oninput=dirty;scopeChanged();
 function dirty(){seq++;status.replaceChildren();preview.hidden=false;confirm.hidden=true;confirm.onclick=null;}
 function setFileLabel(f){
   title.textContent=f?f.name:'将文件拖到这里';
   info.textContent=f?(f.size<1024?f.size+' B':f.size<1048576?(f.size/1024).toFixed(1)+' KiB':(f.size/1048576).toFixed(2)+' MiB'):formats;
   browse.textContent=f?'更换文件':'选择文件';target.classList.toggle('has-file',Boolean(f));
 }
 async function chooseFile(f){
   if(!f||file.disabled)return;
   const revision=++fileRevision;dirty();reading=true;preview.disabled=true;
   try{
     if(f.size>3*1024*1024)throw Error('文件超过 3 MiB');
     if(!/\.(txt|md|pdf|docx|json|csv|xlsx)$/i.test(f.name))throw Error('请选择支持的文件格式');
     if(original&&f.name.split('.').pop().toLowerCase()!==original.split('.').pop().toLowerCase())throw Error('替换文件须保持相同格式');
     const bytes=new Uint8Array(await f.arrayBuffer());
     if(!current()||revision!==fileRevision)return;
     const isBinary=binaryFormat.test(f.name);
     const text=isBinary?'':new TextDecoder('utf-8',{fatal:true}).decode(bytes);
     if(!original)name.value=f.name;
     binary=bytes;txt.disabled=isBinary;txt.value=text;
     txt.placeholder=isBinary?'文件正文将在解析后显示':'也可以直接输入或粘贴正文';
     setFileLabel(f);
   }catch(error){
     if(current()&&revision===fileRevision){status.textContent=error.message;status.scrollIntoView({block:'nearest'});}
   }finally{
     if(current()&&revision===fileRevision){reading=false;preview.disabled=false;file.value='';}
   }
 }
 file.onchange=()=>chooseFile(file.files[0]);
 target.ondragover=e=>{e.preventDefault();if(!file.disabled)target.classList.add('drag-over');};
 target.ondragleave=e=>{if(!target.contains(e.relatedTarget))target.classList.remove('drag-over');};
 target.ondrop=e=>{e.preventDefault();target.classList.remove('drag-over');chooseFile(e.dataTransfer.files[0]);};
 txt.oninput=()=>{fileRevision++;reading=false;preview.disabled=false;binary=null;setFileLabel(null);dirty();};name.oninput=dirty;
 form.onsubmit=async e=>{e.preventDefault();if(reading)return;dirty();const id=seq;status.textContent='正在解析…';
  try{const raw=binary||new TextEncoder().encode(txt.value);if(!raw.length)throw Error('请选择文件或输入正文');const body={name:name.value.trim(),file:encodeKB(raw)};
   if(mode.value==='brief'){Object.assign(body,{event:eventField.value.trim(),as_of:asof.value+'+08:00'});status.textContent='本地模型正在抽取简报关系…';}
   if(mode.value!=='brief')body.profile=Object.fromEntries([...profileBox.querySelectorAll('input')].filter(i=>i.value.trim()).map(i=>[i.dataset.profile,i.value.trim()]));
   const v=await api('knowledge/preview',body);if(id!==seq||!current())return;
   if(openedVersion!==null&&openedVersion!==v.expected&&v.name===original)throw Error('资料已被其他操作修改，请关闭并重新打开');
   status.innerHTML='<section class="kb-preview-sheet"><h3>解析结果</h3><p>'+esc(v.name)+' · '+(v.expected?'替换资料 v'+v.expected:'新资料')+'</p><dl>'+
     [['节点',v.nodes],['关系声明',v.edges],['原文片段',v.chunks]].map(([label,total])=>'<div><dt>'+label+'</dt><dd>'+esc(total)+'</dd></div>').join('')+'</dl>'+
     (v.code?'<small>'+esc([v.code,v.edition,v.supersedes&&('替代 '+v.supersedes)].filter(Boolean).join(' · '))+'</small>':'')+'<blockquote>'+esc(v.sample)+'</blockquote></section>';
   const hasConflict=Boolean(v.conflicts?.length);
   preview.hidden=true;confirm.hidden=false;
   confirm.textContent=hasConflict?'核对冲突并确认':'确认导入并建立索引';
   if(v.instructions?.length){const summary=document.createElement('details');summary.innerHTML='<summary>查看条款关系（'+v.instructions.length+' 条原句）</summary>'+v.instructions.map(r=>'<p><small>'+esc(r.locator)+'</small></p><blockquote>'+esc(r.quote)+'</blockquote><p>'+esc([r.role&&('岗位：'+r.role),r.condition&&('条件：'+r.condition),r.report_to&&('回报：'+r.report_to)].filter(Boolean).join('　')||'原文未明确岗位、条件或回报对象')+'</p>').join('');status.append(summary);}
   if(v.facts){const list=document.createElement('div');list.className='kb-candidates';
     list.innerHTML='<h3>选择要入图的关系</h3><p class="hint">通过原句校验 '+v.facts.length+' 条，未通过 '+v.rejected+' 条。勾选后确认入库。</p>'+
       v.facts.map((f,i)=>'<label><input type="checkbox" checked data-fact="'+i+'"><span>'+esc(f.subject+' → '+f.relation+' → '+f.target)+'<small>'+esc(f.locator+' · '+f.model)+'</small><blockquote>'+esc(f.quote)+'</blockquote></span></label>').join('');
     status.append(list);}
   status.scrollIntoView({block:'start'});
   confirm.onclick=async()=>{
     let resolutions=[];
     if(hasConflict){
       resolutions=await reviewImportConflicts(v);
       if(!resolutions||!current()||id!==seq)return;
     }
     const selection=[...status.querySelectorAll('[data-fact]:checked')].map(b=>Number(b.dataset.fact));
     const enabled=[...form.elements].filter(n=>!n.disabled);
     enabled.forEach(n=>n.disabled=true);status.textContent='正在建立索引…';
     try{
       const r=await api('knowledge/commit',{...body,expected:v.expected,sha:v.sha,token:v.token,selected:v.token?selection:undefined,
         resolutions,review_day:v.review_day,chunk_policy:v.chunk_policy});
       if(current())dlg.close();
       notice(r.message);
       if(ui.page==='knowledge'){if(kbTab!=='library'){kbTab='graph';kbDoc=v.name;}page('knowledge');}
     }catch(x){
       if(current()){enabled.forEach(n=>n.disabled=false);dirty();status.textContent=x.message;status.scrollIntoView({block:'nearest'});}
     }
   };
   if(hasConflict)confirm.click();
  }catch(x){if(id===seq&&current()){status.textContent=x.message;status.scrollIntoView({block:'nearest'});}}};

}

function reviewImportConflicts(preview){
 const dialog=document.createElement('dialog');dialog.className='import-conflicts';
 dialog.setAttribute('aria-labelledby','import-conflict-title');
 const sections=preview.conflicts.map((g,i)=>{
   const sources=[...g.sources].sort((a,b)=>Number(b.name===preview.name)-Number(a.name===preview.name));
   return '<fieldset><legend>'+esc(g.action)+'</legend><p>'+esc([g.jurisdiction,g.hazard,g.condition,g.subject].filter(Boolean).join(' · '))+'</p>'+
     '<div class="import-choices">'+sources.map(s=>'<label><span>'+esc(s.name===preview.name?'本次资料':'已有资料')+' · '+esc(s.stance)+'</span>'+
       '<strong>'+esc(s.name)+'</strong><small>'+esc(s.locator)+'</small><blockquote>'+esc(s.quote)+'</blockquote>'+
       '<span><input required type="radio" name="side-'+i+'" value="'+esc(s.choice)+'"> 采用这条原文</span></label>').join('')+'</div>'+
     '<label>采用理由<input name="reason-'+i+'" required maxlength="1000" placeholder="说明选择这条原文的原因"></label></fieldset>';
 }).join('');
 dialog.innerHTML='<form class="kb-editor"><header><h2 id="import-conflict-title">导入前核对冲突</h2><p>'+esc(preview.name)+
   ' · '+preview.conflicts.length+' 处待确认 · 核查日 '+esc(preview.review_day)+'</p></header><div class="kb-editor-body">'+sections+
   '</div><footer><button type="button" data-back>返回修改</button><button class="kb-submit" type="submit">确认选择并完成导入</button></footer></form>';
 document.body.append(dialog);
 return new Promise(resolve=>{
   let choices=null;
   const close=()=>dialog.close();
   dlg.addEventListener('close',close,{once:true});
   dialog.onclose=()=>{dlg.removeEventListener('close',close);dialog.remove();resolve(choices);};
   dialog.querySelector('[data-back]').onclick=close;
   dialog.querySelector('form').onsubmit=e=>{
     e.preventDefault();
     const data=new FormData(e.target);
     choices=preview.conflicts.map((g,i)=>({key:g.key,choice:data.get('side-'+i),reason:data.get('reason-'+i).trim()}));
     if(choices.some(c=>!c.reason)){choices=null;notice('请填写采用理由');return;}
     close();
   };
   dialog.showModal();
 });
}

function kbNewRelation(){
 openKnowledgeEditor('kb-relation-editor');
 el('relform').onsubmit=e=>{e.preventDefault();const v=formData(e.target);const record={entity_name:v.src,content:v.quote,source_title:v.source,content_kind:'人工维护关系',relationships:[{type:v.rel,target:v.dst}]};
 kbImport('关系记录-'+Date.now()+'.json',JSON.stringify([record],null,2));};
}

function conflictCards(groups,run=''){
 return (groups||[]).map(g=>'<section class="kb-conflict"><h3>'+ (g.decision?'冲突已核定':'条款冲突，待人工核定')+'</h3><p>'+esc([g.jurisdiction,g.hazard,g.subject,g.condition].join(' · '))+'</p><div class="kb-opposed">'+g.sources.map(s=>'<article><strong>'+esc(s.stance)+'</strong><p>'+esc(s.name)+'</p><small>'+esc(s.document_id+' · '+s.edition+' · '+s.locator)+'</small><blockquote>'+esc(s.quote)+'</blockquote><button class="kb-link" data-proof="'+esc(s.id)+'" data-run="'+esc(run)+'">查看原文</button></article>').join('')+'</div>'+
   (g.decision?decisionDetails(g.decision):'')+'</section>').join('');
}
function decisionDetails(r){return '<p class="note">已采用 '+esc(r.selected.document_id+' · '+r.selected.edition+' · '+r.selected.stance)+'</p><p>'+esc(r.reason)+'</p><small>'+esc(r.actor+' · '+r.at+' · 适用核查日 '+r.day)+'</small>';}
async function renderChangeHistory(view,active,count){
 const records=await api('knowledge/changes');if(!active())return;
 count.textContent=records.length+' 条';
 const formatter=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Shanghai'});
 const entries=records.map(r=>{
   const heading='<span class="change-meta"><time datetime="'+esc(r.at)+'">'+esc(formatter.format(new Date(r.at)))+'</time>　'+esc(r.actor)+'</span>'+
     '<span class="change-title">'+esc(r.action)+' · '+esc(r.name)+'</span>';
   if(!r.decisions.length)return '<li>'+heading+'</li>';
   const result=r.decisions.length===1?'采用《'+r.decisions[0].selected.name+'》':'已确认 '+r.decisions.length+' 处冲突';
   const details=r.decisions.map(d=>'<section><strong>'+esc(d.group.action)+'</strong><p>'+esc([d.group.condition,d.group.subject].filter(Boolean).join(' · '))+'</p>'+
     d.group.sources.map(side=>'<div class="change-quote"><small>'+esc((side.choice===d.selected.choice?'已采用':'对照原文')+' · '+side.name+' · '+side.locator)+'</small><blockquote>'+esc(side.quote)+'</blockquote></div>').join('')+
     '<p>采用理由　'+esc(d.reason)+'</p></section>').join('');
   return '<li><details><summary>'+heading+'<span class="change-result">'+esc(result)+'</span></summary>'+details+'</details></li>';
 });
 view.innerHTML=entries.length?'<ol class="source-change-list">'+entries.join('')+'</ol>':'<p class="kb-meta">暂无资料变更记录。</p>';
}
