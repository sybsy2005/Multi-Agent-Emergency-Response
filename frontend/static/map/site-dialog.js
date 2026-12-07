'use strict';

const SiteDialog = (() => {
  const dialog = byId('event-site-dialog'), list = byId('dialog-places');
  const status = byId('dialog-status'), query = byId('dialog-query'), confirm = byId('dialog-confirm');
  let mapPromise, mini, session = null, selectedPlace = null, sequence = 0;

  function close(result) {
    if (!session) return;
    const {finish} = session;
    session = null;
    sequence++;
    mini?.unpick();
    mini?.clear('locations');
    mini?.clear('selected');
    mini?.closePopup();
    dialog.close();
    finish(result);
  }

  function select(place) {
    if (!session) return;
    sequence++;
    mini?.unpick();
    selectedPlace = place;
    confirm.disabled = false;
    for (const row of list.children) row.setAttribute('aria-pressed', String(row.dataset.point === place.coordinates && row.dataset.label === place.label));
    const pos = CityMap.wgs(place.coordinates.split(',').map(Number));
    if (mini) {
      mini.clear('selected');
      mini.marker('selected', pos, place.label, null, null, 'site');
      mini.focus(pos, 16);
    }
    status.textContent = '已选：' + place.label + '（' + place.coordinates + '）';
  }

  function showPlaces(places) {
    session.places=places;
    selectedPlace = null;
    confirm.disabled = true;
    list.replaceChildren();
    mini?.unpick();
    mini?.clear('locations');
    mini?.clear('selected');
    for (const p of places.filter(p => p.location && p.name)) {
      const row = document.createElement('button');
      row.type = 'button';
      const address = [p.city,p.district,p.address].filter(s => typeof s==='string' && s).join(' ');
      const title = document.createElement('strong'), detail = document.createElement('small');
      title.textContent = p.name;
      detail.textContent = address || p.location;
      row.append(title,detail);
      const place = {label:[p.name,address].filter(Boolean).join(' · '),coordinates:p.location,entrance:p.entrance || '',poi_id:p.id || ''};
      row.dataset.point = place.coordinates;
      row.dataset.label = place.label;
      row.setAttribute('aria-pressed','false');
      row.onclick = () => select(place);
      list.append(row);
      if (mini) {
        const label = document.createElement('span');label.textContent = place.label;
        mini.marker('locations', CityMap.wgs(p.location.split(',').map(Number)), place.label,label,() => select(place),'candidate');
      }
    }
    if (list.children.length) mini?.fit('locations');
    status.textContent = list.children.length ? '请选择与报文相符的完整地点。' : '没有精确匹配。可重新搜索，或在地图上选点。';
  }

  byId('dialog-back').onclick = () => close(null);
  dialog.oncancel = event => {event.preventDefault();close(null);};
  confirm.onclick = () => {if(selectedPlace)close(selectedPlace);};

  async function search() {
    if (!session || !query.value.trim()) return;
    const ticket = ++sequence;
    mini?.unpick();
    selectedPlace = null; confirm.disabled = true;
    status.textContent = '正在搜索…';
    try {
      const rows = await session.lookup('text',{keyword:query.value.trim()});
      if (session && ticket===sequence) showPlaces(rows);
    } catch (e) {if(session && ticket===sequence)status.textContent=e.message;}
  }
  byId('dialog-search').onclick = search;
  query.onkeydown = event => {if(event.key==='Enter' && !event.isComposing){event.preventDefault();search();}};
  byId('dialog-pick').onclick = () => {
    if (!mini || !session) return;
    sequence++;
    selectedPlace = null; confirm.disabled = true;
    status.textContent = '请点击右侧地图上的事发位置。';
    mini.pick(async pos => {
      const ticket = ++sequence, coordinates = CityMap.gcj(pos).map(n=>n.toFixed(6)).join(',');
      mini.unpick();
      let label = '手动选点 '+coordinates;
      try {const r=await session.lookup('reverse',{location:coordinates});label=r.label || label;} catch { /* A clicked coordinate remains selectable. */ }
      if (session && ticket===sequence) select({label,coordinates});
    });
  };

  function ask(result, lookup) {
    if(session)close(null);
    ++sequence;
    const source = result.site || {};
    return new Promise(finish => {
      const current = session = {finish,lookup,places:[]};
      query.value = '';
      list.replaceChildren();selectedPlace=null;confirm.disabled=true;
      byId('site-original').textContent='报文：'+result.message;
      const candidates = [...(source.candidates || [])];
      if(source.status==='map_candidate')candidates.unshift({name:source.label,location:source.coordinates,entrance:source.entrance,id:source.poi_id});
      const districts=[...new Set(candidates.map(p=>p.district).filter(Boolean))];
      let reported=source.label||'';
      for(const part of result.city.split(/\s+/)){
        const short=part.replace(/[省市]$/,'');
        if(reported.startsWith(part))reported=reported.slice(part.length);
        else if(short && reported.startsWith(short))reported=reported.slice(short.length);
      }
      const district=reported.match(/^([^，。；\s]{1,8}?[区县旗])/u)?.[1];
      const mismatch=district && districts.length && !districts.includes(district);
      byId('site-explanation').textContent=[
        result.changing && result.previous_label ? '原事发点：'+result.previous_label+'。' : '',
        mismatch ? '报文填写的是“'+district+'”，请核对区县。' :
          source.status==='pending' ? (source.reason || '地点待核')+'。' : '请核对新地点。',
        districts.length ? '候选所在区县：'+districts.join('、')+'。' : ''
      ].join(' ');
      dialog.showModal();
      query.focus();
      byId('dialog-pick').disabled=true;
      showPlaces(candidates);
      // The main map has already loaded the SDK. Reuse one small map across dialogs.
      mapPromise ||= CityMap.create('dialog-map');
      mapPromise.then(view => {
        if(session!==current)return;
        const chosen=selectedPlace;
        mini=view;mini.resize();
        const previous=result.previous_coordinates;
        mini.focus(previous?CityMap.wgs(previous.split(',').map(Number)):[selected.lat,selected.lon],previous?16:12);
        byId('dialog-pick').disabled=false;
        showPlaces(current.places);
        if(chosen)select(chosen);
      }).catch(() => {
        if(session!==current)return;
        mapPromise=null;
      });
    });
  }
  return {ask, cancel:()=>close(null)};
})();
