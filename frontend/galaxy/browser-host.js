// Obsidian UI primitives used by Galaxy View, scoped to its own iframe.
function element(parent,tag,options={},svg=false){
  if(typeof options==='string')options={cls:options};
  const el=svg?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag);
  if(options.cls)el.setAttribute('class',[].concat(options.cls).join(' '));
  if(options.text!=null)el.textContent=options.text;
  for(const key of ['type','value','title','placeholder'])if(options[key]!=null)el[key]=options[key];
  for(const [key,value] of Object.entries(options.attr||{}))el.setAttribute(key,value);
  parent.append(el);return el;
}
Object.assign(Element.prototype,{
  createEl(tag,options){return element(this,tag,options);},
  createDiv(options){return element(this,'div',options);},
  createSpan(options){return element(this,'span',options);},
  createSvg(tag,options){return element(this,tag,options,true);},
  empty(){this.replaceChildren();},setText(text){this.textContent=text;},
  addClass(...names){this.classList.add(...names);},removeClass(...names){this.classList.remove(...names);},
  hasClass(name){return this.classList.contains(name);},toggleClass(name,on){this.classList.toggle(name,on);},
  setAttr(key,value){this.setAttribute(key,value);},
  setCssProps(props){for(const [k,v] of Object.entries(props))this.style.setProperty(k,v);},
  show(){this.hidden=false;},hide(){this.hidden=true;}
});
window.activeDocument=document;
export const getLanguage=()=>'zh',moment={locale:getLanguage},getAllTags=c=>c.tags;
export const normalizePath=p=>p.replaceAll('\\','/');
export const Platform={get isMobile(){return matchMedia('(pointer:coarse) and (max-width:760px)').matches;}};
export class TFile{constructor(data){Object.assign(this,data);}}
export class TFolder{}
export class Component{
  cleanups=[];
  register(fn){this.cleanups.push(fn);}
  registerEvent(ref){this.register(()=>ref?.off?.());}
  unload(){this.cleanups.splice(0).forEach(fn=>fn());}
}
export function debounce(fn,delay,reset){
  let timer,args;
  function wrapped(...latest){
    args=latest;if(timer&&!reset)return;
    clearTimeout(timer);timer=setTimeout(()=>{timer=0;fn(...args);},delay);
  }
  wrapped.cancel=()=>{clearTimeout(timer);timer=0;};return wrapped;
}
export class Notice{
  constructor(text){const el=document.body.createDiv({cls:'host-toast',text});setTimeout(()=>el.remove(),3200);}
}
export class Menu{
  constructor(){this.menu=document.createElement('div');this.menu.className='host-menu';}
  addItem(build){
    const btn=this.menu.createEl('button');
    const item={
      setTitle(s){btn.textContent=s;return item;},setIcon(s){btn.dataset.icon=s;return item;},
      setDisabled(on){btn.disabled=on;return item;},setChecked(on){btn.setAttribute('aria-pressed',on);return item;},
      onClick(fn){btn.onclick=()=>{thisMenu.close();fn();};return item;}
    };
    const thisMenu=this;build(item);return this;
  }
  addSeparator(){this.menu.createEl('hr');return this;}
  close(){this.menu.remove();document.removeEventListener('pointerdown',this.outside,true);}
  showAtMouseEvent(e){
    document.body.append(this.menu);
    this.menu.style.left=Math.max(0,Math.min(innerWidth-this.menu.offsetWidth,e.clientX))+'px';
    this.menu.style.top=Math.max(0,Math.min(innerHeight-this.menu.offsetHeight,e.clientY))+'px';
    this.outside=ev=>{if(!this.menu.contains(ev.target))this.close();};
    document.addEventListener('pointerdown',this.outside,true);
  }
}
export const prepareFuzzySearch=q=>value=>{
  const query=q.toLocaleLowerCase(),s=value.toLocaleLowerCase(),exact=s.indexOf(query);
  if(exact>=0)return {score:1000-exact};
  let at=-1;for(const char of query){at=s.indexOf(char,at+1);if(at<0)return null;}
  return {score:-at};
};
export class SuggestModal{
  setPlaceholder(s){this.placeholder=s;}
  open(){
    const dialog=document.body.createEl('dialog',{cls:'host-search'});
    const input=dialog.createEl('input',{type:'search',placeholder:this.placeholder});
    const results=dialog.createDiv({cls:'host-results'});let active=0,matches=[];
    const choose=i=>{if(matches[i]){dialog.close();this.onChooseSuggestion(matches[i]);}};
    const highlight=()=>{Array.from(results.children).forEach((b,i)=>b.classList.toggle('active',i===active));results.children[active]?.scrollIntoView({block:'nearest'});};
    const draw=()=>{
      active=0;matches=this.getSuggestions(input.value);results.empty();
      matches.forEach((hit,i)=>{const b=results.createEl('button');this.renderSuggestion(hit,b);b.onclick=()=>choose(i);});
      if(!matches.length)results.createDiv({text:'没有匹配节点'});highlight();
    };
    input.oninput=draw;input.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();choose(active);}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=Math.max(0,Math.min(matches.length-1,active+(e.key==='ArrowDown'?1:-1)));highlight();}
    };
    dialog.onclose=()=>dialog.remove();dialog.showModal();draw();input.focus();
  }
}
