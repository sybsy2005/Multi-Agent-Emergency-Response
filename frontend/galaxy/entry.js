import {GraphController} from 'galaxy:view/GraphController';
import {mergeSettings} from 'galaxy:settings';
import {setLang,resolveLang} from 'galaxy:i18n';
import {TFile} from './browser-host.js';

// Expose the existing knowledge topology as a read-only vault to the original renderer.
export async function mountGalaxy(host){
  const root=document.getElementById('galaxy');
  const byPath=new Map(),byId=new Map();
  let files=[],reading=false,returnView=null,forward=true,physicalClick=false,disposed=false;
  const settingsKey='rescue.galaxy-view.v1.'+host.account;
  let saved;
  try{saved=JSON.parse(localStorage.getItem(settingsKey));}catch{}
  const settings=mergeSettings(saved);
  // Filters without controls must not keep hiding nodes from an earlier session.
  Object.assign(settings,{filterQuery:'',showOrphans:true,showUnresolved:false,showTags:false,tagLens:null});
  if(!saved&&matchMedia('(prefers-reduced-motion:reduce)').matches)settings.cruise=false;
  let cruise=settings.cruise;
  let speed=Math.min(3,Math.max(.2,settings.cruiseSpeed));
  Object.defineProperty(settings,'cruiseSpeed',{enumerable:true,get:()=>speed,set(value){
    speed=value;host.rotationSpeedChanged(value);
  }});
  Object.defineProperty(settings,'cruise',{enumerable:true,get:()=>cruise,set(on){
    cruise=!!on;host.rotationChanged(cruise);
    if(graph.director){
      graph.director.cruiseEnabled=cruise;
      if(cruise&&!reading)graph.director.beginFocusOrbit(null);
    }
  }});
  setLang(resolveLang(settings.language));
  const events={on(){return {off(){}};}};
  const metadata={...events,resolvedLinks:{},unresolvedLinks:{},getFileCache:f=>({tags:['#'+f.node.kind]})};
  const folder=n=>(n.docs?.[0]||'').replace(/[\\/]/g,'／');
  const colors=()=>JSON.stringify({colorGroups:[...new Set(files.map(f=>folder(f.node)))].map((f,i)=>({
    query:'path:'+f,color:{rgb:[0xbac5d6,0xd2c4ab,0xafc2db,0xc9d3d8,0xc3b7ce][i%5]}
  }))});
  const vault={...events,getFiles:()=>files,getAbstractFileByPath:p=>byPath.get(p),configDir:'.obsidian',
    adapter:{exists:async path=>path==='.obsidian/graph.json',read:async()=>colors()},
    cachedRead:async file=>host.excerpt(file.node.id)};
  const app={vault,metadataCache:metadata,workspace:{openLinkText(path){
    const file=byPath.get(path);
    if(file&&graph.beginReading(path))host.openNote(file.node.id);
  }}};
  function feed(nodes,edges){
    byPath.clear();byId.clear();
    files=nodes.map(n=>{
      const path=folder(n)+'/'+encodeURIComponent(n.id)+'.md';
      const source=host.sources.find(d=>d.name===n.docs[0]);
      const f=new TFile({node:n,path,extension:'md',basename:n.title,
        stat:{size:n.kind==='文档'?(source?.bytes||0):0,mtime:Date.parse(source?.updated)}});
      byId.set(n.id,f);byPath.set(path,f);return f;
    });
    const links=Object.create(null);
    for(const e of edges){
      const a=byId.get(e.src),b=byId.get(e.dst);
      if(a&&b){
        const targets=links[a.path]??=Object.create(null);
        targets[b.path]=(targets[b.path]||0)+1;
      }
    }
    metadata.resolvedLinks=links;
  }
  class KnowledgeGalaxy extends GraphController{
    updateChart(){
      const {nodes,links}=this.store.data;
      // Galaxy draws one filament per pair; the library counts each distinct relation.
      let relations=0;
      for(const link of links){
        relations+=metadata.resolvedLinks[nodes[link.source].id]?.[nodes[link.target].id]||0;
      }
      host.updateStats(nodes.length,relations);
    }
    buildPanel(){
      super.buildPanel();
      this.panel.body.prepend(host.chart);this.updateChart();
    }
    beginReading(path){
      const index=this.store.data.nodes.findIndex(n=>n.id===path);
      if(index<0||!this.renderer||!this.director)return false;
      if(this.tour?.isRunning)this.tour.stop();
      const camera=this.renderer.camera,target=this.director.target;
      if(!reading)returnView={position:camera.position.clone(),target:target.clone(),up:camera.up.clone()};
      this.director.markInput();this.director.reading=reading=true;
      if(index!==this.selected)super.selectNode(index,false);
      this.overlay?.setSelection(-1,new Set());
      // Keep the viewing distance and orientation; move the node onto the narrower viewport's axis.
      const point=this.renderer.nodePosition(index,target.clone());
      camera.position.add(point.clone().sub(target));target.copy(point);camera.lookAt(point);
      return true;
    }
    endReading(restore=false){
      if(!reading)return;
      reading=false;this.director.reading=false;this.director.markInput();
      if(restore&&returnView){
        const camera=this.renderer.camera;
        this.director.target.copy(returnView.target);camera.position.copy(returnView.position);
        camera.up.copy(returnView.up);camera.lookAt(returnView.target);
        if(this.selected>=0)super.selectNode(this.selected,false);
      }
      returnView=null;
    }
    selectNode(i,fly){
      const node=this.store.data.nodes[i];if(!node)return;
      const file=byPath.get(node.id);
      this.endReading();
      if(physicalClick)this.director?.markInput();
      super.selectNode(i,fly&&!physicalClick);
      if(forward&&!this.tour?.isRunning)host.preview(file?.node.id||'');
    }
    clearSelection(){
      this.endReading();
      super.clearSelection();
      if(forward)host.preview('');
    }
    onDataChanged(){
      if(reading)this.clearSelection();
      super.onDataChanged();
      if(this.panel)this.updateChart();
    }
    toggleTour(){
      if(!this.tour?.isRunning)this.clearSelection();
      super.toggleTour();
    }
  }
  function persist(){try{localStorage.setItem(settingsKey,JSON.stringify(settings));}catch{}}
  feed(host.nodes,host.edges);
  const graph=new KnowledgeGalaxy(app,root,settings,persist);
  root.addEventListener('pointerdown',e=>{
    if(e.target.tagName!=='CANVAS'||!graph.director)return;
    if(graph.tour?.isRunning)graph.tour.stop();
    graph.director.pointerHeld=true;
    graph.director.markInput();
  },true);
  const release=()=>{
    if(graph.director?.pointerHeld){graph.director.pointerHeld=false;graph.director.markInput();}
  };
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true);
  window.addEventListener('blur',release);
  root.addEventListener('pointerup',e=>{
    if(e.target.tagName==='CANVAS'){
      physicalClick=true;setTimeout(()=>{physicalClick=false;},0);
    }
  },true);
  let observer;
  function dispose(){
    if(disposed)return;
    disposed=true;observer?.disconnect();forward=false;
    window.removeEventListener('pointerup',release,true);window.removeEventListener('pointercancel',release,true);
    window.removeEventListener('blur',release);graph.dispose();persist();
  }
  window.addEventListener('pagehide',dispose,{once:true});
  try{await graph.start();}catch(error){dispose();throw error;}
  if(disposed)throw Error('图谱已关闭');
  host.rotationChanged(cruise);
  host.rotationSpeedChanged(speed);
  if(cruise)graph.director?.beginFocusOrbit(null);
  observer=new ResizeObserver(()=>{if(!disposed)graph.resize();});observer.observe(root);
  // A genuine topology id stays stable across filtering, sorting and layout reheats.
  let scope=null;
  return {
    searchableNodes(){
      return graph.store.data.nodes.map(n=>byPath.get(n.id)?.node).filter(Boolean);
    },
    closeReader(){graph.endReading(true);},
    setRotation(on){settings.cruise=on;graph.panel?.refreshAll();persist();},
    setRotationSpeed(value){
      settings.cruiseSpeed=value;graph.director.cruiseSpeed=value;
      graph.panel?.refreshAll();graph.saveSoon();
    },
    setData(nodes,edges,options){
      const key=JSON.stringify([options.doc,nodes.map(n=>n.id)]);
      if(key===scope)return;
      const first=scope===null;scope=key;
      if(first&&nodes.length===host.nodes.length&&!options.doc)return;
      forward=false;
      try{graph.clearSelection();feed(nodes,edges);graph.store.rebuild(true);graph.recenter();}
      finally{forward=true;}
    },
    select(id,center){
      const index=id?graph.store.data.nodes.findIndex(n=>byPath.get(n.id)?.node.id===id):-1;
      forward=false;
      try{
        if(index>=0&&(center||index!==graph.selected))graph.selectNode(index,center);
        else if(!id&&(reading||graph.selected>=0))graph.clearSelection();
      }finally{forward=true;}
      return index>=0;
    },
    fit(){graph.clearSelection();graph.recenter();},
    zoom(factor){
      const camera=graph.renderer?.camera,target=graph.director?.target;
      if(camera&&target){graph.director.markInput();camera.position.sub(target).multiplyScalar(1/factor).add(target);}
    },
    destroy:dispose
  };
}
window.mountGalaxy=mountGalaxy;
