'use strict';

const byId = id => document.getElementById(id);
const narrowBoard=matchMedia('(max-width:800px)');
const panelButtons=[...document.querySelectorAll('.overlay-toggle')];
function setOverlay(button,open){
  byId(button.getAttribute('aria-controls')).hidden=!open;
  button.setAttribute('aria-expanded',String(open));
  button.title=(open?'收起':'展开')+button.textContent.trim();
}
for(const button of panelButtons){
  setOverlay(button,true);
  button.onclick=()=>setOverlay(button,button.getAttribute('aria-expanded')!=='true');
}
function selectBoardPane(which){
  if(which==='map' && narrowBoard.matches){
    setOverlay(byId('board-layout').querySelector('.left-toggle'),false);
    setOverlay(byId('board-layout').querySelector('.right-toggle'),false);
  }else if(which==='left'||which==='right'){
    setOverlay(byId('board-layout').querySelector('.'+which+'-toggle'),true);
  }
}
const defaultCity = {id: '101280101', name: '广州', province: '广东省', city: '广州市', lat: 23.1252, lon: 113.2806};
const cityZoom = 12;
const storageKey = 'response-desk.home.city';
let cities = [];
let selected = defaultCity;
let view;
const mapReady=CityMap.create().then(result=>{view=result;return result;});
byId('retry').onclick=()=>location.reload();
byId('zoom-in').onclick=()=>view?.zoomBy(1);
byId('zoom-out').onclick=()=>view?.zoomBy(-1);
function centerCity(){view?.focus([selected.lat,selected.lon],cityZoom);}
byId('recenter').onclick=centerCity;

const picker = byId('picker');
const toggle = byId('city-toggle');
const search = byId('city-search');
const matches = byId('matches');
function setPicker(open) {
  picker.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) {
    search.value = '';
    showMatches();
    search.focus();
  }
}
function chooseCity(city) {
  selected = city;
  byId('city-name').textContent = city.name;
  byId('surface').setAttribute('aria-label', city.name + '街道地图');
  centerCity();
  document.dispatchEvent(new Event('map-city-change'));
}
function cityLabel(city) {
  const region=[...new Set([city.province,city.city].filter(Boolean))];
  if(!region.includes(city.name) && !region.includes(city.name+'市'))region.push(city.name);
  return region.join(' ');
}
function reportPlaces(message) {
  const correction=message.split(/(?:事发地点|事发位置|实际地点)(?:改为|更正为|实际在|位于|是)/).at(-1);
  const focus=correction.split(/(?:转往|送往|调往|赶赴支援)/)[0];
  const hits=[];
  for(const city of cities){
    if(city.level==='province' && !city.name.endsWith('市'))continue;
    const short=city.name.replace(/(?:特别行政区|市)$/,'');
    const names=[city.name];
    if(city.level==='city'||city.name.endsWith('市')||city.name===city.city||city.city===city.name+'市')names.push(short);
    if(!city.level && !names.includes(city.name+'市'))names.push(city.name+'区',city.name+'县');
    for(const name of names){
      if(name.length<2)continue;
      const at=focus.indexOf(name);
      if(at<0 || /^[东西南北中]?(?:路|大道|大街|街|巷)/.test(focus.slice(at+name.length)))continue;
      if(name!==city.name && city.name.endsWith('市') && /^[区县旗]/.test(focus.slice(at+name.length)))continue;
      if(!city.level && name===city.name && city.city!==name+'市' && city.city!==name && !/[区县旗市]$/.test(name))continue;
      hits.push({city,at,end:at+name.length});break;
    }
  }
  if(!hits.length)return [];
  const explicit=hits.filter(h=>h.city.level==='city'||h.city.city===h.city.name||h.city.city===h.city.name+'市');
  const family=explicit.sort((a,b)=>a.at-b.at)[0]?.city.city;
  const relevant=family?hits.filter(h=>h.city.city===family):hits;
  const end=Math.max(...relevant.map(h=>h.end));
  const best=relevant.filter(h=>h.end===end);
  const local=best.filter(h=>h.city.city===selected.city);
  return [...new Map((local.length?local:best).map(h=>[cityLabel(h.city),h.city])).values()];
}
function showMatches() {
  const query = search.value.trim().toLowerCase();
  const result = cities.filter(c => c.name.includes(query) || c.pinyin.includes(query) ||
    (c.name + '市') === query || (c.province + c.city + c.name).includes(query));
  const rank = c => c.name === query || c.name + '市' === query || c.pinyin === query ? 0 :
    c.name.startsWith(query) || c.pinyin.startsWith(query) ? 1 : 2;
  if (query) result.sort((a,b) => rank(a) - rank(b));
  matches.replaceChildren();
  for (const city of result) {
    // The initial list contains city seats; searching also includes districts and counties.
    if (!query && (!city.city.startsWith(city.name) || city.level==='district')) continue;
    const row = document.createElement('li');
    const button = document.createElement('button');
    const region = document.createElement('small');
    button.textContent = city.name;
    region.textContent = city.city.startsWith(city.name) ? city.province :
      [...new Set([city.province, city.city])].join(' · ');
    button.append(region);
    button.onclick = () => {
      chooseCity(city);
      try { localStorage.setItem(storageKey, city.id); } catch {}
      setPicker(false);
      toggle.focus();
    };
    row.append(button);
    matches.append(row);
    if (query && matches.children.length >= 40) break;
  }
  if (!matches.children.length) {
    const row = document.createElement('li');
    row.textContent = cities.length ? '没有匹配的城市' : '城市列表暂时不可用，请刷新页面';
    matches.append(row);
  }
  matches.scrollTop = 0;
}
toggle.onclick = () => setPicker(picker.hidden);
search.oninput = showMatches;
search.onkeydown = event => {
  if (event.isComposing) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    matches.querySelector('button')?.focus();
  }
  if (event.key === 'Enter') matches.querySelector('button')?.click();
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !picker.hidden) { setPicker(false); toggle.focus(); }
});
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.location')) setPicker(false);
});

async function start() {
  try {
    const response = await fetch('/map-cities.json');
    if (!response.ok) throw Error('城市列表未载入');
    cities = await response.json();
    try {
      const r=await fetch('/api/map-districts');
      if(!r.ok)throw Error();
      const online=await r.json();
      const index=new Map(cities.map(c=>[c.province+c.city+c.name,c]));
      for(const c of online){
        const short=c.name.replace(/(?:特别行政区|自治县|区|县|市)$/,'');
        const old=index.get(c.province+c.city+c.name)||index.get(c.province+c.city+short);
        c.pinyin=old?.pinyin||'';
        if(old)c.id=old.id;
      }
      const ids=new Set(online.map(c=>c.id));
      cities=[...online,...cities.filter(c=>!ids.has(c.id))];
      byId('picker').querySelector('small').textContent='行政区数据来自高德地图';
    }catch{byId('picker').querySelector('small').textContent='高德行政区暂不可用，显示本地城市目录';}
    const savedId = localStorage.getItem(storageKey);
    selected = cities.find(c => c.id === savedId) || defaultCity;
  } catch { /* The default city can be displayed without the directory or browser storage. */ }
  await mapReady;
  chooseCity(selected);
  byId("map-toolbox").hidden=false;
  if (!picker.hidden) showMatches();
}
const cityReady=start();
