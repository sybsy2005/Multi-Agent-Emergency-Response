'use strict';
// Application positions are WGS84 [lat,lon]. Only the renderer boundary converts them.
const CityMap = (() => {
  const pi=Math.PI;
  function gcj([lat,lon]) {
    if(lon<72.004||lon>137.8347||lat<0.8293||lat>55.8271)return [lon,lat];
    const x=lon-105,y=lat-35,s=Math.sin,c=Math.cos,root=Math.sqrt(Math.abs(x));
    const shared=20*s(6*x*pi)+20*s(2*x*pi);
    const dy=-100+2*x+3*y+.2*y*y+.1*x*y+.2*root+
      2/3*(shared+20*s(y*pi)+40*s(y*pi/3)+160*s(y*pi/12)+320*s(y*pi/30));
    const dx=300+x+2*y+.1*x*x+.1*x*y+.1*root+
      2/3*(shared+20*s(x*pi)+40*s(x*pi/3)+150*s(x*pi/12)+300*s(x*pi/30));
    const rad=lat*pi/180,e=.00669342162296594323,m=1-e*s(rad)**2,r=6378137;
    return [lon+dx*180/(r/Math.sqrt(m)*c(rad)*pi),lat+dy*180/(r*(1-e)/(m*Math.sqrt(m))*pi)];
  }
  function wgs([lon,lat]) {
    let p=[lat,lon];
    for(let i=0;i<4;i++){const a=gcj(p);p=[p[0]+lat-a[1],p[1]+lon-a[0]];}
    return p;
  }
  function notice(message) {
    const box=document.querySelector('#map-status');box.hidden=!message;
    box.querySelector('span').textContent=message;
  }
  function loadSDK(cfg) {
    window._AMapSecurityConfig={serviceHost:location.origin+'/_AMapService'};
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      const timer=setTimeout(()=>reject(Error('高德地图加载超时')),12000);
      tag.onload=()=>{clearTimeout(timer);window.AMap?resolve():reject(Error('JS Key 加载失败'));};
      tag.onerror=()=>{clearTimeout(timer);reject(Error('高德 JS API 加载失败'));};
      tag.src='https://webapi.amap.com/maps?v='+(cfg.terrain?'2.1Beta':'2.0')+'&key='+encodeURIComponent(cfg.key);
      document.head.append(tag);
    });
  }
  async function create(surface='surface') {
    let cfg={},native=null,osm=null,tiles=null,streetTint=null;
    try {
      const r=await fetch('/api/map-config');if(r.ok)cfg=await r.json();
      if(cfg.key){
        if(!window.AMap)await loadSDK(cfg);
        native=new AMap.Map(surface,{viewMode:surface==='surface'?'3D':'2D',pitch:0,zoom:12,center:[113.28,23.13],terrain:surface==='surface'&&cfg.terrain,
          ...(surface==='surface'?{mapStyle:'amap://styles/normal'}:{})});
        if(surface==='surface'){
          // Tint the street backdrop below route overlays. Reuse one tile at every zoom.
          const tile=document.createElement('canvas');
          tile.width=tile.height=256;
          const ctx=tile.getContext('2d');
          ctx.fillStyle='#305775';ctx.fillRect(0,0,256,256);
          streetTint=new AMap.TileLayer.Flexible({zIndex:6,opacity:.32,
            createTile:(_x,_y,_z,success)=>success(tile)});
          native.add(streetTint);
        }
        native.on('error',()=>notice('高德地图未能完成加载，请检查 JS Key、安全密钥与域名白名单'));
      }
    }catch{notice('高德底图暂不可用，已启用备用底图');}
    if(!native){
      if(!cfg.key && surface==='surface'){
        const info=document.getElementById('basemap-info');
        info.textContent='当前使用备用底图。配置高德 JS Key 后可启用 3D 楼块。';
        info.hidden=false;
      }
      osm=L.map(surface,{zoomControl:false,zoomAnimation:false,minZoom:3,maxZoom:19}).setView([23.13,113.28],12);
      osm.attributionControl.setPrefix(false);L.control.scale({imperial:false}).addTo(osm);
      tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,referrerPolicy:'origin',
        attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(osm);
      tiles.on('tileerror',()=>notice('部分备用底图未能加载，请检查网络或配置高德 JS Key'));
    }
    const layers=new Map();let picker=null,win=null,satellite=null,roads=null,traffic=null;
    const container=document.getElementById(surface);
    const card=document.createElement('aside');
    card.className='map-hover-card';
    card.setAttribute('role','tooltip');
    card.hidden=true;
    (container.closest('dialog')||document.body).append(card);
    let hovered=null, exitFrame=0, pointer=null;
    function positionCard(x,y){
      const box=container.getBoundingClientRect(), gap=16;
      card.style.left=Math.max(box.left+5,x+gap+card.offsetWidth>box.right ? x-gap-card.offsetWidth : x+gap)+'px';
      card.style.top=Math.max(box.top+5,Math.min(y+gap,box.bottom-card.offsetHeight-5))+'px';
    }
    function hideHover(){
      cancelAnimationFrame(exitFrame);
      if(hovered)hovered.highlight(false);
      hovered=null;card.hidden=true;
    }
    function enter(item){
      if(!pointer||picker)return;
      if(item.kind==='route' && pointer.target?.closest?.('.amap-desk-pin'))return;
      cancelAnimationFrame(exitFrame);
      if(hovered!==item){
        hideHover();hovered=item;item.highlight(true);
        const title=document.createElement('strong');title.textContent=item.info.title;
        card.replaceChildren(title);
        for(const [label,value] of item.info.rows){
          if(value==null||value==='')continue;
          const line=document.createElement('div'), name=document.createElement('span');
          name.textContent=label;line.append(name,document.createTextNode(String(value)));card.append(line);
        }
        card.style.setProperty('--hover-color',item.info.color);
        card.hidden=false;
        if(item.info.nearbyAddress){
          const row=document.createElement('div'),label=document.createElement('span'),value=document.createTextNode('查询中…');
          label.textContent='坐标附近';row.append(label,value);card.append(row);
          item.info.nearbyAddress().then(text=>{
            if(hovered!==item||!row.isConnected)return;
            value.textContent=text;
            if(pointer)positionCard(pointer.clientX,pointer.clientY);
          });
        }
      }
      positionCard(pointer.clientX,pointer.clientY);
    }
    function leave(item){
      if(hovered!==item)return;
      cancelAnimationFrame(exitFrame);
      exitFrame=requestAnimationFrame(()=>{if(hovered===item)hideHover();});
    }
    function trackPointer(event){
      if(event.pointerType==='touch'){pointer=null;hideHover();return;}
      pointer=event;
      if(hovered)positionCard(event.clientX,event.clientY);
    }
    container.addEventListener('pointerover',trackPointer,true);
    container.addEventListener('pointermove',trackPointer,true);
    container.addEventListener('pointerleave',()=>{pointer=null;hideHover();});
    container.addEventListener('pointerdown',hideHover,true);
    window.addEventListener('blur',hideHover);
    (native||osm).on('movestart',hideHover);
    (native||osm).on('zoomstart',hideHover);
    function keep(key,obj){if(!layers.has(key))layers.set(key,[]);layers.get(key).push(obj);return obj;}
    function clear(key){
      if(hovered?.key===key)hideHover();
      for(const obj of layers.get(key)||[]){if(native)native.remove(obj);else obj.remove();}
      layers.delete(key);
    }
    function closePopup(){if(native)win?.close();else osm.closePopup();}
    function focus(p,z){if(native)native.setZoomAndCenter(z,gcj(p));else osm.setView(p,z,{animate:false});}
    function line(key,points,color,width=5,dashed=false){
      if(points.length<2)return;
      const path=native?new AMap.Polyline({path:points.map(gcj),strokeColor:color,strokeWeight:width,strokeOpacity:.9,strokeStyle:dashed?'dashed':'solid'})
        :L.polyline(points,{color,weight:width,opacity:.9,dashArray:dashed?'8 6':undefined}).addTo(osm);
      if(native)native.add(path);
      keep(key,path);
      return path;
    }
    function route(key,segments,color,width,info,dashed=false){
      const parts=segments.map(points=>line(key,points,color,width,dashed)).filter(Boolean);
      if(!info)return;
      const opacity=parts.map(part=>native?part.getOptions().strokeOpacity:part.options.opacity);
      const item={key,info,kind:'route',highlight(on){
        parts.forEach((part,index)=>{
          const stroke=on?info.color:color, weight=on?width+4:width;
          if(native)part.setOptions({strokeColor:stroke,strokeWeight:weight,strokeOpacity:on?1:opacity[index]});
          else part.setStyle({color:stroke,weight,opacity:on?1:opacity[index]});
        });
      }};
      for(const part of parts){
        part.on('mouseover',()=>enter(item));
        part.on('mousemove',()=>enter(item));
        part.on('mouseout',()=>leave(item));
      }
    }
    function marker(key,p,title,body=null,callback=null,kind='',info=null){
      const dot=document.createElement('button');dot.type='button';dot.className='amap-desk-pin';
      if(kind)dot.classList.add('pin-'+kind);
      dot.textContent=({candidate:'?',site:'!',origin:'起',shelter:'避',hospital:'医',assembly:'集',fire_station:'消',ems_station:'急',team_staging:'队',hazard:'⚠',reported:'⚠',overlap:'汇'})[kind]||(body?'!':'●');
      if(info?.priority)dot.classList.add('pin-priority');
      if(!info)dot.title=title;
      dot.setAttribute('aria-label',title);
      const priority=kind==='site'?600:info?.priority?100:0;
      const obj=native?new AMap.Marker({position:gcj(p),content:dot,title:info?'':title,anchor:'bottom-center',zIndex:100+priority})
        :L.marker(p,{icon:L.divIcon({className:'desk-pin-wrap',html:dot,iconSize:[28,32],iconAnchor:[14,32]}),title:info?'':title,alt:title}).addTo(osm);
      if(priority&&!native)obj.setZIndexOffset(priority);
      if(native)native.add(obj);
      if(info){
        const item={key,info,highlight(on){dot.classList.toggle('pin-hovered',on);}};
        dot.addEventListener('pointerenter',()=>enter(item));
        dot.addEventListener('pointermove',()=>enter(item));
        dot.addEventListener('pointerleave',()=>leave(item));
      }
      function open(){
        closePopup();if(body){
          if(native){win=new AMap.InfoWindow({content:body,offset:new AMap.Pixel(0,-30)});win.open(native,gcj(p));}
          else obj.bindPopup(body).openPopup();
        }
        if(callback)callback();
      }
      if(body)obj.on('click',open);keep(key,obj);return open;
    }
    (native||osm).on('click',ev=>{if(picker)picker(native?wgs([ev.lnglat.getLng(),ev.lnglat.getLat()]):[ev.latlng.lat,ev.latlng.lng]);});
    function toggle(which,on){
      if(!native)return;
      if(which==='3d'){native.setRotation(0);native.setPitch(on?55:0);return;}
      if(which==='satellite'){
        satellite??=new AMap.TileLayer.Satellite();roads??=new AMap.TileLayer.RoadNet();
        if(on){streetTint?.hide();native.add([satellite,roads]);}
        else{native.remove([satellite,roads]);streetTint?.show();}
      }
      if(which==='traffic'){traffic??=new AMap.TileLayer.Traffic();if(on)native.add(traffic);else native.remove(traffic);}
    }
    return {isAmap:!!native,clear,line,route,marker,focus,closePopup,toggle,
      resize(){if(native)native.resize?.();else osm.invalidateSize();},
      pick(fn){hideHover();picker=fn;},unpick(fn){if(!fn||picker===fn)picker=null;},
      center(){const p=(native||osm).getCenter();return native?wgs([p.getLng(),p.getLat()]):[p.lat,p.lng];},
      zoom(){return (native||osm).getZoom();},zoomBy(n){const m=native||osm;m.setZoom(m.getZoom()+n);},
      fit(key){const objs=[key].flat().flatMap(k=>layers.get(k)||[]);if(!objs.length)return;
        const canvas=container.getBoundingClientRect();
        const space=surface==='surface'?document.querySelector('.map-well').getBoundingClientRect():canvas;
        const padX=Math.min(24,space.width/8),padY=Math.min(32,space.height/8);
        const left=Math.max(0,space.left-canvas.left)+padX,right=Math.max(0,canvas.right-space.right)+padX;
        const top=Math.max(0,space.top-canvas.top)+padY,bottom=Math.max(0,canvas.bottom-space.bottom)+padY;
        if(native)native.setFitView(objs,true,[top,bottom,left,right],17);
        else osm.fitBounds(L.featureGroup(objs).getBounds(),{paddingTopLeft:[left,top],paddingBottomRight:[right,bottom],maxZoom:17});},
      refresh(){if(cfg.key||!native)location.reload();}};
  }
  return {create,gcj,wgs};
})();
