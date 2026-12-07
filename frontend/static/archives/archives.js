'use strict';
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

function openArchiveBook(title,version,suffix,fromUrl){
 const root=el('content'),wrap=root.closest('.exercise-page'),cover=root.querySelector('.archive-spread');
 const opener=document.activeElement,coverScroll=window.scrollY,archiveHash=location.hash;
 const reader=el('exercise-book-template').content.firstElementChild.cloneNode(true);
 cover.hidden=true;wrap.classList.add('book-open');root.append(reader);
 const scroll=reader.querySelector('.exercise-paper-scroll'),article=scroll.querySelector('article');
 el('exercise-reader-title').textContent=title;
 el('exercise-reader-version').textContent=version;
 const bookHash=archiveHash+'&'+suffix;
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
 window.scrollTo(0,0);el('exercise-reader-back').focus({preventScroll:true});
 return {reader,article,scroll};
}
function readArchivePlan(title,round,isFinal,fromUrl=false){
 const version=[ui.page==='replays'?'本轮独立预案':isFinal?'最终预案':'当轮预案','第 '+round.seq+' 轮',ui.page==='replays'?(round.clock||round.comparison?.clock):''].filter(Boolean).join(' · ');
 const {reader,article,scroll}=openArchiveBook(title,version,'read='+round.seq,fromUrl);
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
 mark(0);
}
function openArchiveRoute(hash){
 const [base,query]=hash.split('?'),match=base.match(/^#(events|replays)(?:\/([a-f0-9]{32}))?$/);
 if(!match)return false;
 const params=new URLSearchParams(query),roleSeq=Number(params.get('roles'));
 const rolesView=roleSeq?{seq:roleSeq,role:params.get('role'),compare:Number(params.get('compare'))}:null;
 return page(match[1],match[2],Number(params.get('round'))||null,Number(params.get('read'))||null,rolesView).then(()=>true);
}
window.addEventListener('popstate',()=>{
 if(!ui.user)return;
 if(activeArchiveBook?.archiveHash===location.hash){activeArchiveBook.restore();return;}
 openArchiveRoute(location.hash);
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
function exerciseDossier(root,activity,rounds,last,preferred,readSeq,rolesView){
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
   if(trace)trace.onclick=()=>readArchiveRoles(activity,r,rounds);
 }
 select(rounds.find(r=>r.seq===preferred)||last||rounds.at(-1));
 const traceRound=rolesView&&rounds.find(r=>r.seq===rolesView.seq);
 if(traceRound){readArchiveRoles(activity,traceRound,rounds,true,rolesView);return;}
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
function replayDossier(root,activity,rounds,preferred,readSeq,rolesView){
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
   if(trace)trace.onclick=()=>readArchiveRoles(activity,round,rounds);
 }
 select(rounds.find(r=>r.seq===preferred)||rounds.at(-1));
 const traceRound=rolesView&&rounds.find(r=>r.seq===rolesView.seq);
 if(traceRound){readArchiveRoles(activity,traceRound,rounds,true,rolesView);return;}
 const reading=rounds.find(r=>r.seq===readSeq&&r.draft);
 if(reading)readArchivePlan(activity.title,reading,false,true);
}
async function openArchive(key,preferred,readSeq,rolesView){
 const epoch=++ui.epoch,root=el('content');
 try{
   const {activity:a,rounds}=await api('activities/archive?id='+encodeURIComponent(key));
   if(epoch!==ui.epoch)return;
   const replay=a.kind==='replay',pageKey=replay?'replays':'events',last=rounds.filter(r=>r.draft).at(-1);
   if(pageKey!==ui.page){await page(pageKey,key,preferred,readSeq,rolesView);return;}
   app.querySelector('.bar-title h1').textContent=a.title;
   el('scope').innerHTML='<button class="secondary" id="back-archives">返回'+labels[pageKey]+'</button>';
   el('back-archives').onclick=()=>page(pageKey);
   root.innerHTML='<div class="dossier-meta">'+esc(a.city)+' · '+(replay?'历史案例推演':'假想灾情演练')+' · '+rounds.length+' 轮 · '+esc(new Date(a.ended).toLocaleString('zh-CN'))+' 归档</div>';
   history.replaceState(null,'','#'+pageKey+'/'+key);
   if(!replay){exerciseDossier(root,a,rounds,last,preferred,readSeq,rolesView);return;}
   replayDossier(root,a,rounds,preferred,readSeq,rolesView);
 }catch(e){if(epoch===ui.epoch){root.innerHTML='<section class="card empty">'+esc(e.message)+' <button class="secondary" id="archive-return">返回事件列表</button></section>';el('archive-return').onclick=()=>page(ui.page);}}
}
