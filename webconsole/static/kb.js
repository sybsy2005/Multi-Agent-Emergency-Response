'use strict';
let kbTab='graph', kbDoc='', kbQuery='', kbRequest=0, kbDay='', kbCode='';
async function knowledgePage(){
 const ticket=++kbRequest;const active=()=>ticket===kbRequest&&ui.page==='knowledge';
 const admin=ui.user.role==='admin',root=el('content');
 root.closest('.wrap').classList.add('knowledge-workbench');
 const info=await api('knowledge/overview');if(!active())return;
 const storeLabel=info.backend==='neo4j'?(info.vector_backend==='milvus'?'Neo4j 图谱 · Milvus 向量':'Neo4j'):'SQLite';
 const docs=info.documents.filter(d=>d.active), nameMap={graph:'关系图谱',search:'查条款',policies:'属地预案',editions:'版本与冲突'};
 el('scope').innerHTML=admin&&kbTab==='graph'?'<button id="kb-record" class="secondary">新建关系</button> <button id="kb-add" class="primary">导入资料</button>':'';
 if(el('kb-add'))el('kb-add').onclick=()=>kbImport();
 if(el('kb-record'))el('kb-record').onclick=kbNewRelation;
 root.innerHTML='<div class="kb-tabs" aria-label="知识视图">'+Object.keys(nameMap).map(k=>'<button class="tab '+(k===kbTab?'on':'')+'" data-view="'+k+'">'+nameMap[k]+'</button>').join('')+'</div><section id="kb-view" class="card"><p class="empty">正在读取…</p></section>';
 root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{kbTab=b.dataset.view;page('knowledge');});
 history.replaceState(null,'','#knowledge/'+kbTab+(kbTab==='graph'&&kbDoc?'?'+new URLSearchParams({doc:kbDoc}):''));
 const view=el('kb-view');
 if(kbTab==='editions'){await editionPage(view,active);return;}
 if(kbTab==='policies'){
  const rows=await api('knowledge/policies');if(!active())return;
  view.innerHTML='<div class="bar"><h2>已发布的属地条款</h2><input class="search" id="local-clauses" aria-label="搜索属地条款" placeholder="按地区、灾种或条款内容筛选"></div><div id="local-results"></div>';
  function drawPolicies(){
    const terms=el('local-clauses').value.trim().toLowerCase().split(/\s+/);
    const matching=rows.filter(r=>terms.every(t=>[r.title,r.clause,r.quote,r.jurisdiction,r.hazard,r.edition].join(' ').toLowerCase().includes(t)));
    el('local-results').innerHTML=matching.map(r=>'<article class="kb-hit result-clause"><h3>'+esc(r.title)+' · '+esc(r.clause)+'</h3><small>'+esc([r.exercise?'演练':'属地',r.jurisdiction,r.hazard,'版本 '+r.edition].join(' · '))+'</small><p>'+esc(r.quote)+'</p><footer>'+esc(r.valid_from+' 至 '+r.valid_to+'（不含） · '+r.source+' 第 '+r.line_no+' 行')+'</footer></article>').join('')||'<p class="empty">没有匹配的已发布条款。</p>';
  }
  el('local-clauses').oninput=drawPolicies;drawPolicies();
 }else if(kbTab==='search'){
  view.innerHTML='<div class="bar"><h2>检索预案与条款</h2></div><form class="kb-tools" id="kb-find"><select aria-label="检索范围" id="kb-event"><option value="">专业资料知识库</option>'+[...new Set(docs.map(d=>d.event).filter(Boolean))].map(id=>'<option>'+esc(id)+'</option>').join('')+'</select><select id="kb-rel" aria-label="简报关系" hidden><option value="">全部关系</option><option>在场作业</option><option>已调派</option><option>报告被困</option><option>报告房损</option></select><label id="kb-cutoff-label" hidden>截至（北京时间，可选）<input type="datetime-local" id="kb-cutoff" step="1"></label><input class="search" id="kb-question" aria-label="输入灾情或条款关键词" required maxlength="1000" placeholder="例如：园区地震疏散后如何清点人员？"><button class="primary">查找依据</button></form><div id="kb-results"></div>';
  el('kb-event').onchange=()=>{++kbRequest;el('kb-rel').hidden=!el('kb-event').value;el('kb-cutoff-label').hidden=!el('kb-event').value;el('kb-cutoff').value='';el('kb-rel').value='';el('kb-question').required=true;el('kb-results').replaceChildren();};
  el('kb-rel').onchange=()=>{++kbRequest;el('kb-question').required=!el('kb-rel').value;el('kb-results').replaceChildren();};
  el('kb-cutoff').onchange=()=>{++kbRequest;el('kb-results').replaceChildren();};
  el('kb-find').onsubmit=async e=>{e.preventDefault();const id=++kbRequest,box=el('kb-results');box.innerHTML='<p class="empty">检索中…</p>';
   try{const r=await api('knowledge/search?'+new URLSearchParams({q:el('kb-question').value.trim()||el('kb-rel').value,event:el('kb-event').value,relation:el('kb-rel').value,cutoff:el('kb-cutoff').value?el('kb-cutoff').value+'+08:00':''}));
    if(id!==kbRequest||ui.page!=='knowledge')return;
    box.innerHTML=(r.adoptions||[]).map(d=>decisionDetails(d)+'<blockquote>'+esc(d.selected.quote)+'</blockquote><button class="kb-link" data-proof="'+esc(d.selected.id)+'">核定采用原文</button>').join('')+conflictCards(r.conflicts)+'<p class="kb-meta">'+esc([r.warning||r.mode,r.event&&('事件 '+r.event),r.relation_filter].filter(Boolean).join(' · '))+' · '+r.documents.length+' 条结果</p>'+r.documents.map(d=>{
      const meta=d.metadata||{},doc=docs.find(v=>v.name===d.source)||{};
      const qualifier=[meta.jurisdiction,meta.hazard,meta.edition||doc.edition,doc.version!=null?'资料 v'+doc.version:'',meta.valid_from&&('生效 '+meta.valid_from)].filter(Boolean);
      return '<article class="kb-hit result-clause"><h3>'+esc(d.entity)+'</h3><p>'+esc(d.content)+'</p>'+
        '<small>'+esc(qualifier.join(' · '))+'</small><footer><span>'+esc([d.source,d.locator].filter(Boolean).join(' / '))+'</span>'+
        '<button class="secondary" data-proof="'+esc(d.id)+'">查看来源原文</button></footer>'+
        d.paths.slice(0,2).map(p=>'<button class="kb-route" data-proof="'+esc(p.proof)+'">'+esc(p.source+' → '+p.relation+' → '+p.target)+'</button>').join('')+'</article>';
    }).join('')+(!r.documents.length&&!r.conflicts?.length&&!r.adoptions?.length?'<p class="empty">本次检索无匹配证据。</p>':'');proofButtons(box);
   }catch(x){box.textContent=x.message;}};
 }else{
  await openKnowledgeAtlas(view,info,docs,admin,storeLabel,active);
 }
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
async function openKnowledgeAtlas(view,info,docs,admin,storeLabel,active){
  view.className='atlas';
  view.replaceChildren(el('knowledge-atlas-template').content.cloneNode(true));
  const side=el('kg-side'),message=el('kg-message'),source=el('kg-doc'),query=el('kg-q'),jump=el('kg-jump');
  if(!docs.some(d=>d.name===kbDoc))kbDoc='';
  for(const d of docs)source.add(new Option(d.name,d.name));
  source.value=kbDoc;query.value=kbQuery;
  graphSources(view,info,admin,storeLabel);
  let nodes=[],edges=[],selected='',kind='',neighborhood=null,selectionError='',loading=false;
  let revision=0,selectionRequest=0;
  const screen=createAtlasCanvas(el('kg-canvas'),selectNode);
  activeAtlas=screen;
  const alive=()=>active()&&view.isConnected;
  const scopeGraph=params=>api('knowledge/graph?'+new URLSearchParams({scope:'all',doc:kbDoc,...params}));
  const fmt=n=>Number(n).toLocaleString('zh-CN');
  const visible=()=>nodes.filter(n=>!kind||n.kind===kind);
  function showMessage(title='',action='',callback=null){
    message.hidden=!title;message.replaceChildren();
    if(!title)return;
    const heading=document.createElement('strong');heading.textContent=title;message.append(heading);
    if(action){const button=document.createElement('button');button.textContent=action;button.onclick=callback;message.append(button);}
  }
  function updateGraph(fit=false,anchor=''){
    const list=visible(),ids=new Set(list.map(n=>n.id));
    const links=edges.filter(e=>ids.has(e.src)&&ids.has(e.dst));
    screen.setData(list,links,{fit,anchor});screen.select(selected);
    el('kg-caption').textContent='当前画布　'+fmt(list.length)+' 个节点　/　'+fmt(links.length)+' 条关系';
    jump.replaceChildren(new Option('定位节点…',''));
    for(const n of list)jump.add(new Option(n.title,n.id));
    jump.value=selected;jump.disabled=!list.length;
    if(list.length)showMessage();
  }
  function section(title,contents){return '<section class="atlas-section"><h3>'+title+'</h3>'+contents+'</section>';}
  function overview(){
    const entries=Object.entries(nodes.reduce((counts,n)=>{counts[n.kind]=(counts[n.kind]||0)+1;return counts;},Object.create(null))).sort((a,b)=>b[1]-a[1]);
    const distribution=entries.map(([label,count])=>'<button class="atlas-kind" data-kind="'+esc(label)+'" aria-pressed="'+(label===kind)+'" style="--ink:'+atlasColor(label)+'"><i></i><span>'+esc(label)+'</span><b>'+fmt(count)+'</b><span class="atlas-meter"><i style="width:'+(count/entries[0][1]*100)+'%"></i></span></button>').join('');
    const metrics=[['启用来源',docs.length],['实体节点',info.nodes],['有向关系',info.edges],['原文片段',info.chunks]];
    side.innerHTML='<header class="atlas-inspector-head"><h2>图谱概览</h2><small>全部启用资料</small></header><dl class="atlas-metrics">'+metrics.map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+fmt(n)+'</dd></div>').join('')+'</dl>'+
      section('本视图节点类型',distribution?'<div class="atlas-kinds">'+distribution+'</div>'+(kind?'<button data-clear-kind>显示全部类型</button>':''):'<p>暂无可统计的节点</p>')+
      section('索引状态','<dl class="atlas-properties"><dt>存储</dt><dd>'+esc(storeLabel)+'</dd><dt>已索引片段</dt><dd>'+fmt(info.indexed)+' / '+fmt(info.chunks)+'</dd></dl>');
    function filter(value){kind=value;updateGraph(true);overview();}
    side.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>filter(kind===b.dataset.kind?'':b.dataset.kind));
    const clear=side.querySelector('[data-clear-kind]');if(clear)clear.onclick=()=>filter('');
  }
  function inspector(){
    const n=nodes.find(item=>item.id===selected);if(!n){overview();return;}
    const related=neighborhood||{nodes,edges,evidence:[]};
    const byId=new Map(related.nodes.map(node=>[node.id,node]));
    const links=related.edges.filter(e=>e.src===n.id||e.dst===n.id);
    const inView=new Set(nodes.map(node=>node.id));
    const extra=related.nodes.filter(node=>!inView.has(node.id)).length;
    const proofs=related.evidence.map(p=>'<button class="atlas-proof" data-proof="'+esc(p.id)+'"><b>'+esc(p.doc)+'</b><small>'+esc(p.locator)+'</small><span>'+esc(p.excerpt)+'</span></button>').join('');
    side.innerHTML='<header class="atlas-inspector-head"><h2>节点详情</h2><button data-back>返回概览</button></header><div class="atlas-entity" style="--ink:'+atlasColor(n.kind)+'"><small>'+esc(n.kind)+'</small><h3>'+esc(n.title)+'</h3>'+(n.aliases?.length?'<p>别名　'+esc(n.aliases.join('、'))+'</p>':'')+'</div>'+
      (loading?'<p class="atlas-status">正在读取相邻节点和依据…</p>':'')+
      (selectionError?'<p class="atlas-status">'+esc(selectionError)+' <button data-retry>重试</button></p>':'')+
      (extra?'<button class="atlas-expand" data-expand>展开相邻节点（'+extra+'）</button>':'')+
      (related.matching>related.nodes.length?'<p class="atlas-status">已载入 '+fmt(related.nodes.length-1)+' / '+fmt(related.matching-1)+' 个相邻节点，可按名称查找其他节点。</p>':'')+
      section('关联关系 · '+fmt(links.length),links.map((e,i)=>'<button data-edge="'+i+'" class="atlas-link"><small>'+esc(e.src===n.id?'出向 · '+e.rel:'入向 · '+e.rel)+'</small><span>'+esc(byId.get(e.src===n.id?e.dst:e.src)?.title||'')+'</span></button>').join('')||'<p>当前视图暂无关系</p>')+
      section('来源依据',proofs||'<p>'+(loading?'正在读取原文…':'暂无直接挂接的原文片段')+'</p>');
    side.querySelector('[data-back]').onclick=()=>selectNode('');
    const retry=side.querySelector('[data-retry]');if(retry)retry.onclick=()=>selectNode(n.id);
    const expand=side.querySelector('[data-expand]');if(expand)expand.onclick=()=>{
      nodes.push(...related.nodes.filter(node=>!inView.has(node.id)));
      const key=e=>JSON.stringify([e.src,e.rel,e.dst]);
      edges=Array.from(new Map([...edges,...related.edges].map(e=>[key(e),e])).values());
      kind='';updateGraph(false,n.id);inspector();
    };
    side.querySelectorAll('[data-edge]').forEach(b=>b.onclick=async()=>{
      const e=links[Number(b.dataset.edge)],token=selectionRequest;
      try{
        const rows=await api('knowledge/edge-evidence?'+new URLSearchParams({src:e.src,rel:e.rel,dst:e.dst}));
        if(!alive()||token!==selectionRequest)return;
        const scoped=rows.filter(p=>!kbDoc||p.doc===kbDoc);
        modal('<h2>'+esc(e.rel)+' · 关系来源</h2>'+scoped.map(p=>'<button class="kb-route" data-proof="'+esc(p.id)+'">'+esc(p.doc+' · '+p.locator)+'</button><blockquote>'+esc(p.text)+'</blockquote>').join('')+(!scoped.length?'<p>当前来源暂无原文。</p>':''));
        proofButtons(box);
      }catch(error){if(alive())notice(error.message);}
    });
    proofButtons(side);
  }
  async function selectNode(id,center=false){
    const token=++selectionRequest;
    selected=id;neighborhood=null;selectionError='';loading=Boolean(id);
    screen.select(id,center);jump.value=id;inspector();
    if(!id)return;
    try{const data=await scopeGraph({focus:id});if(!alive()||token!==selectionRequest)return;neighborhood=data;}
    catch(error){if(!alive()||token!==selectionRequest)return;selectionError=error.message;}
    loading=false;inspector();
  }
  async function load(){
    const token=++revision;++selectionRequest;selected=kind='';loading=false;neighborhood=null;
    nodes=[];edges=[];updateGraph(true);overview();
    history.replaceState(null,'','#knowledge/graph'+(kbDoc?'?'+new URLSearchParams({doc:kbDoc}):''));
    if(!docs.length){
      if(info.documents.length)showMessage('暂无启用的图谱资料','查看已归档来源',()=>{const list=view.querySelector('.graph-sources');list.open=true;list.scrollIntoView({block:'start'});});
      else showMessage('尚未导入图谱资料',admin?'导入第一份资料':'',()=>kbImport());
      return;
    }
    showMessage('正在读取图谱…');
    try{
      const data=await scopeGraph({q:kbQuery});
      if(!alive()||token!==revision)return;
      nodes=data.nodes;edges=data.edges;updateGraph(true);overview();
      if(!nodes.length){showMessage(kbQuery?'未找到匹配的实体':'此来源暂无图谱节点','查看全部来源',reset);return;}
      if(kbQuery)selectNode(nodes[0].id,true);
    }catch(error){if(alive()&&token===revision)showMessage(error.message,'重新读取',load);}
  }
  function reset(){kbDoc=kbQuery=source.value=query.value='';load();}
  el('kg-filter').onsubmit=e=>{e.preventDefault();kbDoc=source.value;kbQuery=query.value.trim();load();};
  source.onchange=()=>el('kg-filter').requestSubmit();el('kg-reset').onclick=reset;
  jump.onchange=()=>selectNode(jump.value,true);
  el('kg-minus').onclick=()=>screen.zoom(1/1.25);el('kg-plus').onclick=()=>screen.zoom(1.25);el('kg-fit').onclick=screen.fit;
  await load();
}
function createAtlasCanvas(canvas,pick){
  const ctx=canvas.getContext('2d'),readout=el('kg-zoom');
  const positions=new Map(),pointers=new Map();
  let items=[],links=[],byId=new Map(),neighbors=new Set();
  let selected='',hover='',width=1,height=1,ratio=1,scale=1,ox=0,oy=0,frame=0,gesture=null;
  function requestPaint(){if(!frame)frame=requestAnimationFrame(paint);}
  function fit(){
    if(!items.length){scale=1;ox=width/2;oy=height/2;}
    else{
      const xs=items.map(n=>n.x),ys=items.map(n=>n.y);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      scale=Math.max(.12,Math.min(1.6,(width-64)/(right-left+100),(height-80)/(bottom-top+72)));
      ox=width/2-(left+right)*scale/2;oy=height/2-(top+bottom)*scale/2;
    }
    requestPaint();
  }
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    ox+=(w-width)/2;oy+=(h-height)/2;width=w;height=h;
    ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    requestPaint();
  }
  function setData(nodes,edges,options){
    if(!nodes.length)positions.clear();
    const anchor=byId.get(options.anchor);
    byId=new Map();
    items=nodes.map((node,i)=>{
      let pos=positions.get(node.id);
      if(!pos){
        const angle=i*2.399963,dist=anchor?85+10*Math.sqrt(i):44*Math.sqrt(i);
        pos={id:node.id,x:(anchor?.x||0)+Math.cos(angle)*dist,y:(anchor?.y||0)+Math.sin(angle)*dist};
        positions.set(node.id,pos);
      }
      Object.assign(pos,{title:node.title,kind:node.kind,degree:0});byId.set(pos.id,pos);return pos;
    });
    links=edges.map(e=>({a:byId.get(e.src),b:byId.get(e.dst),rel:e.rel}));
    for(const {a,b} of links){a.degree++;b.degree++;}
    for(const n of items)n.radius=5+Math.min(12,2*Math.sqrt(n.degree));
    if(options.fit){
      // Settle the bounded server view once. Dragging retains the user's layout.
      if(items.length<=90){
        for(let pass=0;pass<65;pass++){
          for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
            const a=items[i],b=items[j],dx=a.x-b.x,dy=a.y-b.y;
            const repel=130/(dx*dx+dy*dy+25);
            a.x+=dx*repel;b.x-=dx*repel;a.y+=dy*repel;b.y-=dy*repel;
          }
          for(const {a,b} of links){
            const dx=b.x-a.x,dy=b.y-a.y,length=Math.max(1,Math.hypot(dx,dy));
            const pull=.033*(length-85)/length;
            a.x+=dx*pull;b.x-=dx*pull;a.y+=dy*pull;b.y-=dy*pull;
          }
          for(const n of items){n.x*=.993;n.y*=.993;}
        }
      }
      fit();
    }
    requestPaint();
  }
  function select(id,center=false){
    selected=id;neighbors=new Set([id]);
    for(const {a,b} of links){if(a.id===id)neighbors.add(b.id);if(b.id===id)neighbors.add(a.id);}
    const n=byId.get(id);if(center&&n){ox=width/2-n.x*scale;oy=height/2-n.y*scale;}
    requestPaint();
  }
  function paint(){
    frame=0;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    ctx.translate(ox,oy);ctx.scale(scale,scale);
    for(const {a,b} of links){
      const lit=selected&&(a.id===selected||b.id===selected);
      ctx.strokeStyle=lit?'#8ed5df':selected?'#253444':'#405a70';ctx.lineWidth=(lit?1.6:1)/scale;
      const angle=Math.atan2(b.y-a.y,b.x-a.x),cos=Math.cos(angle),sin=Math.sin(angle);
      const x=b.x-cos*(b.radius+2),y=b.y-sin*(b.radius+2);
      ctx.beginPath();
      if(a===b){ctx.arc(a.x+a.radius,a.y-a.radius,a.radius,0,2*Math.PI);}
      else{
        ctx.moveTo(a.x,a.y);ctx.lineTo(x,y);
        if(lit||scale>1.2){ctx.moveTo(x-5*cos+3*sin,y-5*sin-3*cos);ctx.lineTo(x,y);ctx.lineTo(x-5*cos-3*sin,y-5*sin+3*cos);}
      }
      ctx.stroke();
    }
    for(const n of items){
      const lit=n.id===selected||n.id===hover,ink=atlasColor(n.kind),r=n.radius;
      ctx.globalAlpha=(selected && !neighbors.has(n.id) && !lit) ? 0.28 : 1;
      ctx.strokeStyle=ink;ctx.fillStyle=ink+'33';ctx.lineWidth=(lit?2:1.4)/scale;
      if(lit||n.degree>=5){
        ctx.beginPath();ctx.arc(n.x,n.y,r+5,0,2*Math.PI);ctx.fill();
        if(lit)ctx.stroke();
      }
      ctx.beginPath();ctx.arc(n.x,n.y,r,0,2*Math.PI);ctx.fillStyle='#142536';ctx.fill();ctx.fillStyle=ink+'88';ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(n.x,n.y,Math.max(2,r*.32),0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
    }
    ctx.globalAlpha=1;ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.font='13px "Microsoft YaHei UI",sans-serif';ctx.textAlign='center';ctx.lineJoin='round';
    const priority=n=>n.id===selected?4:n.id===hover?3:selected&&neighbors.has(n.id)?2:1;
    const ordered=[...items].sort((a,b)=>priority(b)-priority(a)||b.degree-a.degree);
    const labels=[];
    for(const n of ordered){
      if(selected&&!neighbors.has(n.id)&&n.id!==hover)continue;
      if(labels.length>=Math.max(6,Math.min(75,width*height*scale/17000)))break;
      const x=ox+n.x*scale,y=oy+(n.y+n.radius)*scale+16;
      const label=n.title.length>16?n.title.slice(0,15)+'…':n.title,w=ctx.measureText(label).width/2+5;
      if(x+w<0||x-w>width||y<0||y>height)continue;
      if(labels.some(p=>Math.abs(p.y-y)<18&&Math.abs(p.x-x)<p.w+w))continue;
      ctx.strokeStyle='#0c1622';ctx.lineWidth=4;ctx.strokeText(label,x,y);
      ctx.fillStyle=n.id===selected?'#fff2d8':'#d3e2ed';ctx.fillText(label,x,y);labels.push({x,y,w});
    }
    if(selected){
      ctx.font='12px "Microsoft YaHei UI",sans-serif';
      let count=0;
      for(const {a,b,rel} of links){
        if(count>=8)break;
        if(a.id!==selected&&b.id!==selected)continue;
        const w=ctx.measureText(rel).width/2+4;
        if(Math.hypot(b.x-a.x,b.y-a.y)*scale<2*w+36)continue;
        const x=ox+(a.x+b.x)*scale/2,y=oy+(a.y+b.y)*scale/2;
        if(labels.some(p=>Math.abs(p.y-y)<18&&Math.abs(p.x-x)<p.w+w))continue;
        ctx.strokeStyle='#0c1622';ctx.lineWidth=4;ctx.strokeText(rel,x,y);ctx.fillStyle='#9dd6d6';ctx.fillText(rel,x,y);
        labels.push({x,y,w});count++;
      }
    }
    const percent=Math.round(scale*100)+'%';if(readout.value!==percent)readout.value=percent;
  }
  function zoom(factor,x=width/2,y=height/2){
    const next=Math.max(.12,Math.min(5,scale*factor));
    ox=x-(x-ox)*next/scale;oy=y-(y-oy)*next/scale;scale=next;requestPaint();
  }
  function point(e){const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top};}
  function hit(p){
    let closest=null,best=Infinity;
    for(const n of items){
      const d=Math.hypot(ox+n.x*scale-p.x,oy+n.y*scale-p.y);
      if(d<=Math.max(9,n.radius*scale+4)&&d<best){closest=n;best=d;}
    }
    return closest;
  }
  const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    const p=point(e);pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);
    canvas.focus({preventScroll:true});
    gesture={start:p,node:pointers.size===1?hit(p):null,moved:pointers.size>1};
    canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    const p=point(e),prev=pointers.get(e.pointerId);
    if(!prev){
      const n=hit(p);if(hover!==(n?.id||'')){hover=n?.id||'';canvas.title=n?.title||'';requestPaint();}
      if(!gesture)canvas.style.cursor=n?'pointer':'grab';return;
    }
    pointers.set(e.pointerId,p);
    if(pointers.size>1){
      const other=[...pointers].find(([id])=>id!==e.pointerId)[1],a=midpoint(prev,other),b=midpoint(p,other);
      zoom(Math.hypot(p.x-other.x,p.y-other.y)/Math.max(1,Math.hypot(prev.x-other.x,prev.y-other.y)),a.x,a.y);
      ox+=b.x-a.x;oy+=b.y-a.y;requestPaint();return;
    }
    if(!gesture.moved&&Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)<3)return;
    const from=gesture.moved?prev:gesture.start,dx=p.x-from.x,dy=p.y-from.y;gesture.moved=true;
    if(gesture.node){gesture.node.x+=dx/scale;gesture.node.y+=dy/scale;}
    else{ox+=dx;oy+=dy;}requestPaint();
  };
  function finish(e){
    if(!pointers.delete(e.pointerId))return;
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
    if(steps[e.key]){const [x,y]=steps[e.key];ox+=x;oy+=y;requestPaint();}
    else if(['+','='].includes(e.key))zoom(1.25);
    else if(e.key==='-')zoom(.8);
    else if(e.key==='Home')fit();
    else if(e.key==='Escape')pick('');
    else return;
    e.preventDefault();
  };
  resize();const observer=new ResizeObserver(resize);observer.observe(canvas);
  return {setData,select,fit,zoom,destroy(){observer.disconnect();cancelAnimationFrame(frame);}};
}
function graphSources(parent,info,admin,storeLabel){
  const details=document.createElement('details');
  details.className='graph-sources';
  const heading=document.createElement('summary');
  heading.textContent='已导入的来源文件（'+info.documents.length+'）';
  const view=document.createElement('div');
  details.append(heading,view);parent.append(details);
  view.innerHTML='<div class="bar"><h2>来源资料 <small>'+storeLabel+'</small></h2>'+(admin?'<div class="actions"><button class="plain" id="kb-export">导出图谱</button><button class="secondary" id="kb-index">重建向量索引</button></div>':'')+'</div><div class="table-wrap"><table><thead><tr><th>文件</th><th>版本</th><th>节点</th><th>片段</th><th>状态</th><th>操作</th></tr></thead><tbody>'+info.documents.map((d,i)=>'<tr><td>'+esc(d.name)+(d.code?'<small class="kb-event-tag">'+esc(d.code+(d.edition?' · '+d.edition:''))+'</small>':'')+(d.event?'<small class="kb-event-tag">事件简报 · '+esc(d.event)+'</small>':'')+'</td><td>v'+d.version+'</td><td>'+d.nodes+'</td><td>'+d.chunks+'</td><td>'+esc(d.state||(d.active?'启用':'已归档'))+'</td><td><div class="kb-actions">'+(d.active?'<button class="plain" data-graph="'+i+'">看图谱</button>':'')+(admin?'<button class="plain" data-edit="'+i+'">管理原文</button><button class="plain" data-toggle="'+i+'">'+(d.active?'归档':'恢复')+'</button>':'')+'</div></td></tr>').join('')+'</tbody></table></div>';
  view.querySelectorAll('[data-graph]').forEach(b=>b.onclick=()=>{kbDoc=info.documents[Number(b.dataset.graph)].name;kbQuery='';kbTab='graph';page('knowledge');});
  view.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>kbSource(info.documents[Number(b.dataset.edit)]));
  view.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>{const d=info.documents[Number(b.dataset.toggle)];modal('<h2>'+(d.active?'归档':'恢复')+'资料</h2><p>'+esc(d.name)+'</p><p class="hint">'+(d.active?'归档后，该来源不再参与检索和图谱展示，可在此恢复。':'恢复后，原资料重新参与图谱与检索。')+'</p><button class="primary" id="kb-confirm">确认</button>');
   el('kb-confirm').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;try{const r=await api('knowledge/toggle',{name:d.name,expected:d.version,active:!d.active});dlg.close();notice(r.message);page('knowledge');}catch(x){notice(x.message);}finally{btn.disabled=false;}};});
  if(admin)el('kb-export').onclick=async()=>{try{const g=await api('knowledge/export');const url=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='应急知识图谱-v'+g.revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}catch(x){notice(x.message);}};
  if(admin)el('kb-index').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='正在重建…';try{const r=await api('knowledge/reindex',{});notice('已更新 '+r.updated+' 个片段的向量');page('knowledge');}catch(x){notice(x.message);b.disabled=false;b.textContent='重建向量索引';}};
}
function proofButtons(container){container.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>openKbProof(b.dataset.proof,b.dataset.run));}
async function openKbProof(id,run){try{const x=await api((run?'assessment/proof?run='+encodeURIComponent(run)+'&id=':'knowledge/proof?id=')+encodeURIComponent(id));const m=x.meta;
 modal('<h2>来源证据</h2><p>'+esc(x.doc)+' · v'+x.version+(x.availability?' · '+esc(x.availability):'')+'</p><small>'+esc(x.locator)+'</small><blockquote>'+esc(x.text)+'</blockquote>'+(x.context?.length?'<details><summary>查看同一条目或章节的上下文</summary>'+x.context.map(p=>'<p><small>'+esc(p.locator)+'</small></p><blockquote>'+esc(p.text)+'</blockquote>').join('')+'</details>':'')+x.assertions.map(r=>'<p class="hint">'+esc(r.source+' → '+r.relation+' → '+r.target)+'</p>').join('')+[m.event_id&&('事件 · '+m.event_id),m.brief_as_of&&('简报时点 · '+m.brief_as_of),m.extractor&&('抽取方式 · '+m.extractor),m.role_corrected&&'已按原句语序核对调派对象',m.quantities?.length&&('原文数量 · '+m.quantities.join('、')),m.document_id&&('资料编号 · '+m.document_id),m.supersedes&&('替代版次 · '+m.supersedes),m.source_title,m.section_path,m.publisher,m.edition,m.content_kind,m.applicability,m.jurisdiction,m.hazard,m.valid_from,m.valid_until,m.published_at].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+(/^https?:\/\//i.test(m.source_url||'')?'<a class="kb-link" href="'+esc(m.source_url)+'" target="_blank" rel="noopener noreferrer">打开引用来源 ↗</a>':'')+'<p class="hint">文件 SHA-256　<code>'+esc(x.sha)+'</code></p>');}catch(x){notice(x.message);}}
function encodeKB(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);}
async function kbSource(doc){try{const r=await api('knowledge/source?name='+encodeURIComponent(doc.name));if(/\.(pdf|docx|xlsx)$/i.test(doc.name)){kbImport(doc.name,'',r.version,{...doc,profile:r.profile});return;}const txt=new TextDecoder().decode(Uint8Array.from(atob(r.file),c=>c.charCodeAt(0)));kbImport(doc.name,txt,r.version,{...doc,profile:r.profile});}catch(x){notice(x.message);}}
function kbImport(original='',source='',openedVersion=null,doc={}){
 modal('<h2>'+ (original?'管理来源资料':'导入知识资料')+'</h2><p class="hint">可上传 TXT、MD、文本 PDF、DOCX、JSON、CSV 和 XLSX（单文件最多 3 MiB）。表格用「名称、正文、关系类型、目标实体」列，后两列可留空；JSON 支持 relationships 数组。</p><form class="kb-form" id="kb-form"><label>资料用途<select id="kb-mode" '+(openedVersion!==null?'disabled':'')+'><option value="general">专业资料（预案、规范、手册）</option><option value="brief" '+(doc.event?'selected':'')+'>现场简报 · 抽取状态关系</option></select></label><div id="kb-scope" hidden><label>事件编号<input id="kb-event-id" maxlength="200" value="'+esc(doc.event||'')+'" '+(doc.event?'readonly':'')+'></label><label>简报时点（北京时间）<input type="datetime-local" id="kb-asof" step="1"></label></div><label>选择文件<input type="file" accept=".txt,.md,.pdf,.docx,.json,.csv,.xlsx" id="kb-file"></label><label>资料名称<input id="kb-name" value="'+esc(original)+'" placeholder="例如：社区避险指引.txt" '+(original?'readonly':'')+' required></label><label>文本内容<textarea id="kb-text" rows="6" placeholder="也可以直接输入资料正文">'+esc(source)+'</textarea></label><button type="submit" class="secondary" id="kb-preview">解析预览</button><div id="kb-check" role="status"></div></form>');
 const file=el('kb-file'),txt=el('kb-text'),name=el('kb-name'),status=el('kb-check'),form=el('kb-form');
 let binary=null,seq=0;
 const profileBox=document.createElement('details');profileBox.className='kb-profile';profileBox.innerHTML='<summary>专业资料的来源与适用范围</summary>';
 const fields={document_id:'统一资料编号（留空可自动生成）',supersedes:'替代的前一版次',source_title:'来源标题',source_url:'原始发布链接',publisher:'发布机构',edition:'版本',applicability:'适用说明',jurisdiction:'适用辖区',hazard:'灾种',valid_from:'生效日（含）',valid_until:'截止日（不含）'};
 for(const [k,label] of Object.entries(fields)){const l=document.createElement('label'),i=document.createElement('input');l.textContent=label;i.dataset.profile=k;i.type=k.startsWith('valid_')?'date':'text';i.maxLength=300;i.value=doc.profile?.[k]||'';i.oninput=dirty;l.append(i);profileBox.append(l);}
 el('kb-scope').before(profileBox);
 const mode=el('kb-mode'),eventField=el('kb-event-id'),asof=el('kb-asof');
 if(doc.as_of)asof.value=new Date(Date.parse(doc.as_of)+8*3600000).toISOString().slice(0,19);
 function scopeChanged(){const brief=mode.value==='brief';el('kb-scope').hidden=!brief;profileBox.hidden=brief;eventField.required=asof.required=brief;
   el('kb-preview').textContent=brief?'抽取并预览关系':'解析预览';dirty();}
 mode.onchange=scopeChanged;eventField.oninput=dirty;asof.oninput=dirty;scopeChanged();
 function dirty(){seq++;status.textContent='';}
 file.onchange=async()=>{dirty();const f=file.files[0];if(!f)return;const id=seq;
  try{if(f.size>3*1024*1024)throw Error('文件超过 3 MiB');if(original&&f.name.split('.').pop().toLowerCase()!==original.split('.').pop().toLowerCase())throw Error('替换文件须保持相同格式');const bytes=new Uint8Array(await f.arrayBuffer());if(seq!==id)return;
   if(!original)name.value=f.name;binary=bytes;txt.disabled=/\.(pdf|docx|xlsx)$/i.test(name.value);txt.value=txt.disabled?'':new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  }catch(x){file.value='';binary=null;status.textContent=x.message;}};
 txt.oninput=()=>{binary=null;dirty();};name.oninput=dirty;
 form.onsubmit=async e=>{e.preventDefault();const id=++seq;status.textContent='正在解析…';
  try{const raw=binary||new TextEncoder().encode(txt.value);if(!raw.length)throw Error('请选择文件或输入正文');const body={name:name.value.trim(),file:encodeKB(raw)};
   if(mode.value==='brief'){Object.assign(body,{event:eventField.value.trim(),as_of:asof.value+'+08:00'});status.textContent='本地模型正在抽取简报关系…';}
   if(mode.value!=='brief')body.profile=Object.fromEntries([...profileBox.querySelectorAll('input')].filter(i=>i.value.trim()).map(i=>[i.dataset.profile,i.value.trim()]));
   const v=await api('knowledge/preview',body);if(id!==seq)return;
   if(openedVersion!==null&&openedVersion!==v.expected&&v.name===original)throw Error('资料已被其他操作修改，请关闭并重新打开');
   status.innerHTML='<div class="note">'+(v.expected?'将替换已有资料 v'+v.expected:'将创建新资料 '+esc(v.name))+' · '+v.nodes+' 个节点 · '+v.edges+' 条关系声明 · '+v.chunks+' 个片段'+(v.code?'<br>'+esc([v.code,v.edition,v.supersedes&&('替代 '+v.supersedes)].filter(Boolean).join(' · ')):'')+'<br>'+esc(v.sample)+'</div><button class="primary" type="button" id="kb-import-confirm">确认导入并建立索引</button>';
   if(v.instructions?.length){const summary=document.createElement('details');summary.innerHTML='<summary>查看条款关系（'+v.instructions.length+' 条原句）</summary>'+v.instructions.map(r=>'<p><small>'+esc(r.locator)+'</small></p><blockquote>'+esc(r.quote)+'</blockquote><p>'+esc([r.role&&('岗位：'+r.role),r.condition&&('条件：'+r.condition),r.report_to&&('回报：'+r.report_to)].filter(Boolean).join('　')||'原文未明确岗位、条件或回报对象')+'</p>').join('');status.insertBefore(summary,el('kb-import-confirm'));}
   if(v.facts){const list=document.createElement('div');list.className='kb-candidates';
     list.innerHTML='<h3>选择要入图的关系</h3><p class="hint">通过原句校验 '+v.facts.length+' 条，未通过 '+v.rejected+' 条。勾选后确认入库。</p>'+
       v.facts.map((f,i)=>'<label><input type="checkbox" checked data-fact="'+i+'"><span>'+esc(f.subject+' → '+f.relation+' → '+f.target)+'<small>'+esc(f.locator+' · '+f.model)+'</small><blockquote>'+esc(f.quote)+'</blockquote></span></label>').join('');
     status.insertBefore(list,el('kb-import-confirm'));}
   el('kb-import-confirm').onclick=async()=>{const selection=[...status.querySelectorAll('[data-fact]:checked')].map(b=>Number(b.dataset.fact));form.querySelectorAll('button,input,textarea').forEach(n=>n.disabled=true);status.textContent='正在建立索引…';
    try{const r=await api('knowledge/commit',{...body,expected:v.expected,sha:v.sha,token:v.token,selected:v.token?selection:undefined});dlg.close();notice(r.message);kbTab='graph';kbDoc=v.name;kbQuery='';page('knowledge');}
    catch(x){status.textContent=x.message;form.querySelectorAll('button,input,textarea').forEach(n=>n.disabled=false);}};}
  catch(x){if(id===seq)status.textContent=x.message;}};
}

function kbNewRelation(){
 modal('<h2>新建关系</h2><form class="kb-form" id="relform"><label>起点实体<input name="src" required maxlength="120"></label><label>关系类型<input name="rel" placeholder="例如：属于专题" required maxlength="80"></label><label>终点实体<input name="dst" required maxlength="120"></label><label>依据原文<textarea name="quote" required rows="3"></textarea></label><label>来源标题<input name="source" required maxlength="180"></label><button class="primary">预览知识记录</button></form>');
 el('relform').onsubmit=e=>{e.preventDefault();const v=formData(e.target);const record={entity_name:v.src,content:v.quote,source_title:v.source,content_kind:'人工维护关系',relationships:[{type:v.rel,target:v.dst}]};
 kbImport('关系记录-'+Date.now()+'.json',JSON.stringify([record],null,2));};
}

function conflictCards(groups,run='',editable=false){
 return (groups||[]).map(g=>'<section class="kb-conflict"><h3>'+ (g.decision?'冲突已核定':'条款冲突，待人工核定')+'</h3><p>'+esc([g.jurisdiction,g.hazard,g.subject,g.condition].join(' · '))+'</p><div class="kb-opposed">'+g.sources.map(s=>'<article><strong>'+esc(s.stance)+'</strong><p>'+esc(s.name)+'</p><small>'+esc(s.document_id+' · '+s.edition+' · '+s.locator)+'</small><blockquote>'+esc(s.quote)+'</blockquote><button class="kb-link" data-proof="'+esc(s.id)+'" data-run="'+esc(run)+'">查看原文</button></article>').join('')+'</div>'+
   (g.decision?decisionDetails(g.decision):'')+
   (editable?'<form class="kb-form clause-choice" data-key="'+esc(g.key)+'"><fieldset><legend>'+(g.decision?'重新核定':'选择采用条款')+'</legend>'+g.sources.map(s=>'<label><input type="radio" name="choice" value="'+esc(s.choice)+'" required> '+esc(s.document_id+' · '+s.edition+' · '+s.stance)+'</label>').join('')+'</fieldset><label>采用理由<textarea name="reason" required maxlength="1000" rows="2"></textarea></label><p class="hint">适用于所选核查日及当前冲突的原文版本。提交记录使用当前登录账号。</p><button type="submit" class="secondary">保存核定</button> '+(isDrill(g)?'<button type="submit" data-replay="1" class="primary">保存核定并重跑 Agent</button>':'')+'</form>'+
   (g.decision&&isDrill(g)?'<button data-rerun="'+esc(g.decision.id)+'" class="secondary">按此核定重跑 Agent</button>':''):'')+'</section>').join('');
}
function isDrill(g){return (g.jurisdiction+g.applicability).includes('演练');}
function decisionDetails(r){return '<p class="note">已采用 '+esc(r.selected.document_id+' · '+r.selected.edition+' · '+r.selected.stance)+'</p><p>'+esc(r.reason)+'</p><small>'+esc(r.actor+' · '+r.at+' · 适用核查日 '+r.day)+'</small>';}
function historyCards(records,runs){return '<h3>核定历史</h3>'+records.map((r,i)=>'<details class="review-query" '+(i===0?'open':'')+'><summary>'+esc(r.actor+' · '+r.at+' · '+r.selected.document_id+' '+r.selected.edition)+'</summary>'+decisionDetails(r)+'<blockquote>'+esc(r.selected.quote)+'</blockquote><small>记录 '+esc(r.id)+'</small>'+
 (runs||[]).filter(a=>a.decision===r.id).map((a,j)=>'<details class="review-query" '+(i===0&&j===0?'open':'')+'><summary>'+esc(a.model+' · '+a.seconds+' 秒 · '+(a.matched?'已引用核定原文':a.status+' · 未通过引用核对'))+'</summary><small>'+esc(a.actor+' · '+a.at)+'</small><p class="review-output">'+esc(a.output)+'</p></details>').join('')+'</details>').join('');}
async function editionPage(view,active){
 const r=await api('knowledge/editions'+(kbDay?'?'+new URLSearchParams({day:kbDay}):''));if(!active())return;
 const codes=[...new Set(r.documents.map(d=>d.code))],docs=r.documents.filter(d=>!kbCode||d.code===kbCode);
 const auditRecords=(r.decisions||[]).filter(d=>!kbCode||d.group.sources.some(s=>s.document_id===kbCode));
 const groups=r.conflicts.filter(g=>!kbCode||g.sources.some(s=>s.document_id===kbCode));
 const params=new URLSearchParams({day:r.day});if(kbCode)params.set('document_id',kbCode);
 history.replaceState(null,'','#knowledge/editions?'+params);
 view.innerHTML='<div class="bar"><h2>专业资料版本核查</h2></div><div class="kb-tools"><label>核查日期（北京时间）<input type="date" id="kb-day" value="'+esc(r.day)+'"></label><label>统一资料编号<select id="kb-code"><option value="">全部编号</option>'+codes.map(c=>'<option '+(c===kbCode?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label></div>'+
 '<div class="table-wrap"><table><thead><tr><th>统一编号</th><th>资料</th><th>业务版次</th><th>生效日</th><th>替代前版</th><th>当日状态</th></tr></thead><tbody>'+docs.map(d=>'<tr><td>'+esc(d.code)+'</td><td>'+esc(d.profile.source_title||d.name)+'</td><td>'+esc(d.profile.edition||'未登记')+'</td><td>'+esc(d.profile.valid_from||'未标注')+'</td><td>'+esc(d.profile.supersedes||'—')+'</td><td>'+esc(d.state+(d.replaced_by?' · '+d.replaced_by:''))+'</td></tr>').join('')+'</tbody></table></div>'+
 (groups.length?conflictCards(groups,'',ui.user.role==='admin'):'<p class="kb-meta">当前范围未检出相反条款。</p>')+
 (auditRecords.length?historyCards(auditRecords,r.replays):'')+'<p id="decision-progress" role="status"></p>';
 async function rerun(id){
   el('decision-progress').textContent='疏散引导 Agent 正在检索核定依据并生成研判…';
   const result=await api('knowledge/adjudication-replay',{decision:id});
   notice(result.matched?'重跑完成，已核对采用原句':'已记录结果，请在核定历史查看详情');if(active())await page('knowledge');
 }
 view.querySelectorAll('[data-rerun]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await rerun(b.dataset.rerun);}catch(x){notice(x.message);if(active())el('decision-progress').textContent=x.message;}finally{b.disabled=false;}});
 view.querySelectorAll('.clause-choice').forEach(form=>form.onsubmit=async e=>{
   e.preventDefault();const g=groups.find(x=>x.key===form.dataset.key),v=formData(form),again=!!e.submitter?.dataset.replay;
   if(!v.reason.trim()){notice('请填写采用理由');return;}
   form.querySelectorAll('button,input,textarea').forEach(x=>x.disabled=true);
   try{const rec=await api('knowledge/adjudicate',{day:r.day,key:g.key,choice:v.choice,reason:v.reason,previous:g.decision?.id??null});
      if(!active())return;notice('核定已保存');if(again)await rerun(rec.id);else await page('knowledge');
   }catch(x){notice(x.message);if(active())el('decision-progress').textContent=x.message;}
   finally{form.querySelectorAll('button,input,textarea').forEach(x=>x.disabled=false);}
 });

 el('kb-day').onchange=e=>{kbDay=e.target.value;page('knowledge');};
 el('kb-code').onchange=e=>{kbCode=e.target.value;page('knowledge');};
 proofButtons(view);
}
