'use strict';
const MapTools=(()=>{
  let chosen=null, options={}, vertices=[], generation=0, timer, queryVersion=0, clickAction=null, edited=false, displayedRun=null;
  const session=fetch('/api/session').then(r=>r.json()).then(s=>s.user);
  const hiddenFacilities=new Set();
  const assessmentLayers=new Map();
  function clearAssessment(){
    for(const key of assessmentLayers.keys())view.clear(key);
    assessmentLayers.clear();
  }
  const say=s=>{byId('poi-status').textContent=s;};
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
  const city=()=>selected.city||selected.name;
  const asPoint=coord=>CityMap.wgs(coord.split(',').map(Number));
  const encode=p=>CityMap.gcj(p).map(v=>v.toFixed(6)).join(',');
  async function api(action,args={}){
    const user=await session;if(!user)throw Error('请先登录工作台');
    const epoch=generation;
    const r=await fetch('/api/map-tools',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF':user.csrf},body:JSON.stringify({action,city:city(),...args})});
    const data=await r.json();
    if(epoch!==generation)throw Error('地图范围已切换');
    if(!r.ok)throw Error(data.error||'地图查询失败');return data;
  }
  function act(fn){return async()=>{const epoch=generation;try{await fn();}catch(e){if(epoch===generation)say(e.message);}};}
  function stopPick(){if(clickAction)view.unpick(clickAction);clickAction=null;byId('area-done').hidden=true;}
  function showSelection(label,coords,entrance,poiId){
    if(!coords)return;
    chosen={label,coordinates:coords,...(poiId?{poi_id:poiId}:{})};view.clear('choice');
    byId('exit-label').value='';
    view.marker('choice',asPoint(coords),label);view.focus(asPoint(coords),16);
    byId('picked-label').hidden=false;byId('picked-label').textContent=label+' · '+coords;
    if(entrance && entrance!==coords)byId('picked-label').append(button('选择入口',()=>showSelection(label+'入口',entrance,null,poiId)));
    byId('confirm-pick').hidden=false;say('请选择这个地点的用途。');
  }
  function choices(){
    const host=byId('map-choices'), labels={site:'事发点',pickup:'接应点',assembly:'救援队集结点'};
    host.textContent=Object.keys(labels).filter(k=>options[k]).map(k=>labels[k]+' · '+options[k].label).join('　');
    for(const p of options.exits||[]) host.append(button('移除出口 · '+p.label,()=>{
      edited=true;options.exits=options.exits.filter(e=>e.coordinates!==p.coordinates);choices();
    }));
  }
  function list(rows){
    const box=byId('poi-list');box.replaceChildren();
    for(const row of rows){
      box.append(button([row.name,row.district,typeof row.address==='string'?row.address:''].filter(Boolean).join(' · '),act(async()=>{
        const p=await api('detail',{id:row.id});
        showSelection(p.name+' · '+(p.address||p.district),p.location,p.entrance,p.id);
      })));
    }
    say(rows.length?'找到 '+rows.length+' 个地点，选择后可核对位置。':'没有匹配的地点。');
  }
  function reset(){
    ++generation;++queryVersion;clearTimeout(timer);stopPick();options={};chosen=null;vertices=[];edited=false;displayedRun=null;
    for(const group of ['choice','area','comparison'])view.clear(group);
    byId('poi-list').replaceChildren();byId('alt-routes').replaceChildren();byId('poi-query').value='';
    byId('confirm-pick').hidden=byId('picked-label').hidden=true;byId('evac-mode').value='auto';choices();say('');
  }
  function routeInfo(purpose,mode,start,end,distance,seconds,color){
    const modes={walking:'步行',driving:'驾车',bicycling:'骑行',transit:'公交'};
    return {title:purpose+' · '+(modes[mode]||'候选路线'),color,rows:[
      ['起点',start],['终点',end],['距离',distance>0?distance+' 米':'待核'],
      ['预计用时',seconds>0?'约 '+Math.ceil(seconds/60)+' 分钟':'待核'],['状态','地图估算，现场通行待核']
    ]};
  }
  function placeInfo(type,name,address,coords,color){
    const info={title:type,color,rows:[['名称',name],['地址',address],['坐标',coords]]};
    if(!address && coords){
      let pending;
      info.nearbyAddress=()=>pending ||= api('reverse',{location:coords})
        .then(r=>r.label && r.label!==coords?r.label:'暂无地址').catch(()=>{pending=null;return '暂未取得';});
    }
    return info;
  }
  function siteInfo(site){
    const parts=(site.label||'').split(' · ');
    return placeInfo('事发地点',parts[0],site.address||parts.slice(1).join(' · '),site.coordinates,'#db392f');
  }
  function drawPath(group,path,color,info,dashed=false,focused=false){
    const segments=[];
    for(const step of path.steps||[]){
      const shape=typeof step.polyline==='string'?step.polyline.split(';').filter(s=>/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(s)).map(asPoint):[];
      if(shape.length>1)segments.push(shape);
    }
    if(focused)for(const segment of segments)view.line(group,segment,'#17394d',10);
    view.route(group,segments,color,focused?6:5,info,dashed);
    return segments.length>0;
  }
  function focusRoute(purpose,r){
    view.clear('route-focus');
    const color=({ingress:'#528fff',assembly:'#b166ed',hospital:'#ff917c'})[r.kind]||
      (purpose==='救援进场'?'#528fff':purpose==='伤员转运'?'#ff917c':'#61ecde');
    const info=routeInfo(purpose,r.mode||'driving',r.origin_label||r.origin,r.facility,r.distance_m,r.duration_s,color);
    if(drawPath('route-focus',r,color,info,false,true)){
      view.fit('route-focus');
    }else if(r.destination)view.focus(asPoint(r.destination),16);
  }
  function alternatives(paths,purpose,mode,start,end){
    const box=byId('alt-routes');box.replaceChildren();
    paths.forEach((p,i)=>{
      const traffic=[...new Set((p.steps||[]).flatMap(s=>(s.tmcs||[]).map(t=>t.tmc_status||t.status)).filter(Boolean))];
      box.append(button('方案 '+(i+1)+' · '+p.distance+' 米 · 约 '+Math.ceil(p.duration/60)+' 分钟'+(traffic.length?' · '+traffic.join('、'):''),
        ()=>{view.clear('comparison');drawPath('comparison',p,'#b856e8',
          routeInfo(purpose+' · 方案 '+(i+1),mode,start,end,p.distance,p.duration,'#a825ec'));view.fit('comparison');}));
    });
    if(paths.length)box.firstChild.click();
    say(paths.length?'地图估算；道路通行及接收条件待核。':'没有可用候选路线。');
  }
  function drawAssessment(record,fit=true){
    const visible=new Set();
    function retain(key,data,draw){
      key='assessment:'+key;
      visible.add(key);
      const signature=JSON.stringify(data);
      if(assessmentLayers.get(key)===signature)return;
      if(assessmentLayers.has(key))view.clear(key);
      draw(key);assessmentLayers.set(key,signature);
    }
    if(displayedRun!==record.id){view.clear('comparison');byId('alt-routes').replaceChildren();}
    displayedRun=record.id;
    const host=byId('assessment-routes');host.replaceChildren();
    if(record.revision_notice){
      const note=document.createElement('p');note.className='route-note';note.textContent=record.revision_notice;host.append(note);
    }
    const origins=new Set(), markers=new Set();
    const palette={hospital:['接收医院','#ce4a38','#ff3826'],shelter:['避难场所','#007f80','#00bdb5'],
      assembly:['临时集结候选','#7744a0','#b166ed'],ingress:['救援接应点','#385eb0','#528fff'],
      fire_station:['消防救援站','#b44622'],ems_station:['急救站','#176bb1'],team_staging:['救援队集结点','#3449a0']};
    const focus=new Set(record.map_focus||[]);
    const places=[...(record.hazards||[]),...(record.facilities||[])];
    if(places.length){
      const filters=document.createElement('div');filters.className='facility-filters';
      const categories=[['hazard','⚠ 风险点'],['hospital','医院'],['shelter','避难所'],['assembly','开阔场地'],
        ['fire_station','消防救援站'],['ems_station','急救站'],['team_staging','救援队集结点']];
      for(const [kind,label] of categories.sort(([a],[b])=>Number(focus.has(b))-Number(focus.has(a)))){
        const count=places.filter(p=>p.kind===kind).length;if(!count)continue;
        const toggle=button(label+' '+count,()=>{
          if(hiddenFacilities.has(kind))hiddenFacilities.delete(kind);else hiddenFacilities.add(kind);
          drawAssessment(record,false);
        });
        toggle.setAttribute('aria-pressed',String(!hiddenFacilities.has(kind)));
        if(focus.has(kind)){toggle.classList.add('focus-layer');toggle.title='本轮重点图层';}
        filters.append(toggle);
      }
      host.append(filters);
    }
    for(const p of places){
      if(!p.coordinates)continue;
      markers.add(p.kind+'|'+p.coordinates);
      if(hiddenFacilities.has(p.kind)||!(p.kind==='hazard'||palette[p.kind]))continue;
      const hazard=p.kind==='hazard',kind=hazard&&p.abnormal_reported?'reported':p.kind;
      const type=hazard?(p.category+(p.abnormal_reported?' · 异常上报待复核':' · 风险核查点')):(palette[kind]?.[0]||'设施');
      const info=placeInfo(type,p.name,p.address,p.coordinates,hazard?'#be8519':palette[kind][1]);
      info.priority=focus.has(kind);
      if(kind==='team_staging'){
        info.rows.push(['来源',p.source],['状态','本轮指定的集结位置，出动情况待调度回报']);
      }else info.rows.push(['高德分类',p.type],['目录距离',p.distance_m!=null?p.distance_m+' 米（距查询中心）':'未返回'],['查询中心',p.search_center],
        ['状态',hazard?(p.field_report?'相关上报：'+p.field_report:'地图收录，现场状态待核'):
          ['fire_station','ems_station'].includes(kind)?'高德候选支援站点，队伍、车辆和出动情况待调度确认':
          kind==='hospital'?(p.receiving_note||'接诊能力待医院确认'):kind==='assembly'?'开放、场内安全与容量待核':'开放及剩余名额待核']);
      retain('poi:'+p.kind+p.coordinates+p.name,info,key=>view.marker(key,asPoint(p.coordinates),type+' · '+p.name,null,null,kind,info));
    }
    for(const [purpose,r] of Object.entries(record.routes||{})){
      if(r.status!=='map_candidate'){
        const pending=document.createElement('p');pending.className='route-note';
        pending.textContent=purpose+'待核 · '+(r.reason||'尚无有效地图回执');host.append(pending);
        continue;
      }
      const kind=r.kind||(purpose==='伤员转运'?'hospital':purpose==='救援进场'?'ingress':'shelter');
      const [type,baseColor,bright]=palette[kind];
      const color=purpose.includes('备选')?({shelter:'#17829b',assembly:'#a54991'}[kind]||baseColor):baseColor;
      const start=r.origin_label||[record.options?.pickup,record.site].find(p=>p?.coordinates===r.origin)?.label||r.origin;
      const mode=r.mode||(r.source?.includes('步行')?'walking':'driving');
      const info=routeInfo(purpose,mode,start,r.facility,r.distance_m,r.duration_s,bright);
      if(kind==='assembly')info.rows.push(['到达点','高德入口；场内可用区域和容量待核']);
      const flags={origin:'起点共用或相邻',gate:'进出可能共用门岗',overlap:'路段共线或贴近',crossing:'图上交叉',nearby:'沿线附近有风险核查点'};
      const checks=[...new Set((record.route_conflicts||[]).filter(n=>n.routes.includes(purpose)).map(n=>flags[n.kind]).filter(Boolean))];
      if(checks.length)info.rows.push(['需核查',checks.join('、')]);
      retain('route:'+purpose,[r,info],key=>drawPath(key,r,color,info,kind==='assembly'||purpose.includes('备选')));
      if(!markers.has(kind+'|'+r.destination)&&!hiddenFacilities.has(kind)){
        retain('end:'+kind+r.destination,[r.facility,r.facility_address],key=>view.marker(key,asPoint(r.destination),purpose+' · '+r.facility,null,null,kind==='ingress'?'origin':kind,
          placeInfo(kind==='assembly'?'临时集结候选入口':type,r.facility,r.facility_address,r.destination,bright)));
        markers.add(kind+'|'+r.destination);
      }
      if(r.origin&&!origins.has(r.origin)){
        origins.add(r.origin);
        if(r.origin!==record.site?.coordinates && !(kind==='ingress'&&markers.has('team_staging|'+r.origin)))retain('start:'+r.origin,start,key=>view.marker(key,asPoint(r.origin),'路线起点 · '+start,null,null,'origin',
          placeInfo('路线起点',start,'',r.origin,bright)));
      }
      const open=button(purpose+' · '+r.facility+' · '+(r.mode==='walking'?'步行':'驾车')+' '+r.distance_m+' 米',()=>{
        view.fit([...assessmentLayers.keys()]);
        byId('map-toolbox').open=true;
        const details=byId('compare-mode').closest('details');details.open=true;
        alternatives([{distance:r.distance_m,duration:r.duration_s,steps:r.steps},...(r.alternatives||[])],purpose,mode,start,r.facility);
      });
      host.append(open);
    }
    const grouped=new Map();
    for(const n of record.route_conflicts||[]){
      const key=n.kind+'|'+n.coordinates;
      if(!grouped.has(key))grouped.set(key,[]);
      grouped.get(key).push(n);
    }
    if(grouped.size){
      const details=document.createElement('details'),summary=document.createElement('summary');
      summary.textContent='通道与周边风险核查（'+grouped.size+'处）';details.append(summary);host.append(details);
      for(const notes of grouped.values()){
        const n=notes[0],rows=notes.map(x=>[x.routes.join(' / '),x.text]);
        const p=document.createElement('p');p.className='route-note';p.textContent=rows.map(x=>x.join('：')).join('　');details.append(p);
        if(n.kind==='overlap'||n.kind==='crossing')retain(n.kind+':'+n.coordinates,rows,key=>view.marker(key,asPoint(n.coordinates),'通道交会待核',null,null,'overlap',
          {title:'通道交会待核',color:'#a16a16',rows}));
      }
    }
    for(const key of assessmentLayers.keys())if(!visible.has(key)){view.clear(key);assessmentLayers.delete(key);}
    if(fit&&(origins.size||markers.size))view.fit([...assessmentLayers.keys(),'current-site']);
  }
  mapReady.then(()=>{
    for(const [id,kind] of [['toggle-3d','3d'],['toggle-satellite','satellite'],['toggle-traffic','traffic']]){
      const b=byId(id);b.disabled=!view.isAmap;b.setAttribute('aria-pressed','false');
      b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';view.toggle(kind,on);b.setAttribute('aria-pressed',String(on));};
    }
    const search=byId('poi-query');
    search.oninput=()=>{clearTimeout(timer);const n=++queryVersion;const word=search.value.trim();if(word.length<2){byId('poi-list').replaceChildren();return;}
      timer=setTimeout(act(async()=>{const rows=await api('tips',{keyword:word});if(n===queryVersion)list(rows);}),450);};
    byId('poi-search').onclick=act(async()=>{clearTimeout(timer);const n=++queryVersion;const rows=await api('text',{keyword:search.value.trim()});if(n===queryVersion)list(rows);});
    byId('point-pick').onclick=()=>{stopPick();say('请在地图上点击事发位置或实际接应点。');
      clickAction=async p=>{stopPick();const coords=encode(p);try{const r=await api('reverse',{location:coords});showSelection(r.label,coords);}catch(e){say(e.message);}};
      view.pick(clickAction);};
    for(const [id,kind] of [['use-site','site'],['use-pickup','pickup'],['use-assembly','assembly']]){
      byId(id).onclick=()=>{if(chosen){edited=true;options[kind]={...chosen};choices();say('选点将随下一次研判提交。');}};
    }
    byId('use-exit').onclick=()=>{
      if(!chosen)return;
      const exits=options.exits||[];
      if(exits.some(e=>e.coordinates===chosen.coordinates))return;
      if(exits.length>=12){say('最多选择十二个疏散出口。');return;}
      edited=true;options.exits=[...exits,{...chosen,label:byId('exit-label').value.trim()||chosen.label}];choices();say('出口将随下一次研判提交。');
    };
    byId('area-pick').onclick=()=>{stopPick();vertices=[];view.clear('area');byId('area-done').hidden=false;
      say('依次点击范围顶点，再点“查询范围”；搜索框可填写设施名称。');
      clickAction=p=>{if(vertices.length>=20)return;vertices.push(p);view.clear('area');view.line('area',[...vertices,vertices[0]],'#df803d',3,true);view.marker('area',p,'顶点 '+vertices.length);};
      view.pick(clickAction);};
    byId('area-done').onclick=act(async()=>{if(vertices.length<3)throw Error('至少需要三个顶点');stopPick();
      const area={points:vertices.map(encode),keyword:search.value.trim()||'医院'};
      const rows=await api('polygon',area);edited=true;options.area=area;
      list(rows);for(const p of rows)view.marker('area',asPoint(p.location),p.name);
    });
    byId('compare-route').onclick=act(async()=>{const start=options.pickup||options.site;
      if(!start||!chosen||start.coordinates===chosen.coordinates)throw Error('先确认接应点，再选择一个不同的目的地。');
      const mode=byId('compare-mode').value;
      alternatives(await api('route',{origin:start.coordinates,destination:chosen.coordinates,mode}),'路线对比',mode,start.label,chosen.label);});
    byId('snapshot-map').onclick=act(async()=>{
      const params=new URLSearchParams({location:chosen?.coordinates||encode(view.center()),zoom:String(Math.round(view.zoom()))});
      if(displayedRun)params.set('run',displayedRun);
      const response=await fetch('/api/map-static?'+params);
      if(!response.ok)throw Error('导出失败，请核对高德静态图权限及网络');
      const url=URL.createObjectURL(await response.blob()),a=document.createElement('a');
      a.href=url;a.download='高德位置与候选路线.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
    });
    byId('ip-city').onclick=act(async()=>{const area=await api('ip');const match=cities.find(c=>c.city===area.city&&(c.city===c.name||c.city===c.name+'市'));
      if(!match)throw Error('当前网络出口没有可用城市定位');chooseCity(match);say('已按网络出口定位至'+area.city);});
    byId('evac-mode').onchange=()=>{edited=true;};
    document.addEventListener('map-city-change',reset);byId('clear-picks').onclick=()=>{const run=displayedRun;reset();edited=true;displayedRun=run;};
  });
  function restore(saved){
    if(edited)return;
    options={...saved};byId('evac-mode').value=saved.evacuation_mode||'auto';choices();
  }
  return {options:()=>({...options,evacuation_mode:byId('evac-mode').value}),drawAssessment,clearAssessment,focusRoute,routeInfo,placeInfo,siteInfo,reset,restore,acceptSubmission(){edited=false;}};
})();
