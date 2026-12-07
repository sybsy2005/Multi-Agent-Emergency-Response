const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('support layers show their source, prioritize the current task and toggle independently', () => {
  function element() {
    return {children:[],classList:{add(){}},setAttribute(){},
      append(...nodes){this.children.push(...nodes);},replaceChildren(){this.children=[];}};
  }
  const host=element(), markers=[];
  const context={
    fetch:async()=>({json:async()=>({})}),mapReady:{then(){}},byId:()=>host,
    document:{createElement:element},CityMap:{wgs:p=>p},
    view:{clear(key){const i=markers.findIndex(m=>m.key===key);if(i>=0)markers.splice(i,1);},fit(){},marker(key,coords,title,body,callback,kind,info){markers.push({key,kind,info});}}
  };
  const source=fs.readFileSync(path.join(__dirname,'../static/map/map-tools.js'),'utf8');
  const tools=vm.runInNewContext(source+'\nMapTools',context);
  const facilities=['ems_station','fire_station','team_staging'].map((kind,i)=>({
    kind,coordinates:'113.4,23.'+i,name:kind,source:kind==='team_staging'?'现场报文':undefined
  }));
  tools.drawAssessment({id:'test',facilities,map_focus:['fire_station','team_staging']});
  assert.equal(markers.length,3);
  assert.equal(markers.find(p=>p.kind==='ems_station').info.priority,false);
  assert.match(JSON.stringify(markers.find(p=>p.kind==='fire_station').info),/待调度确认/);
  assert.match(JSON.stringify(markers.find(p=>p.kind==='team_staging').info),/现场报文/);
  const firstPins=[...markers];
  tools.drawAssessment({id:'supplement',facilities,map_focus:['fire_station','team_staging']},false);
  assert.ok(firstPins.every((pin,i)=>pin===markers[i]));
  const filters=host.children[0].children;
  assert.match(filters[0].textContent,/消防救援站/);
  filters[0].onclick();
  assert.deepEqual(markers.map(p=>p.kind),['ems_station','team_staging']);
});

test('a road closure removes only the affected polyline',()=>{
  function element(){return {children:[],append(...nodes){this.children.push(...nodes);},replaceChildren(){this.children=[];}};}
  const host=element(),paths=new Map(),cleared=[];
  const context={fetch:async()=>({json:async()=>({})}),mapReady:{then(){}},byId:()=>host,
    document:{createElement:element},CityMap:{wgs:p=>p},view:{
      clear(key){paths.delete(key);cleared.push(key);},fit(){},marker(){},
      route(key,segments){paths.set(key,segments);}
    }};
  const source=fs.readFileSync(path.join(__dirname,'../static/map/map-tools.js'),'utf8');
  const tools=vm.runInNewContext(source+'\nMapTools',context);
  const route={status:'map_candidate',kind:'shelter',mode:'walking',facility:'候选点',
    origin:'113.4,23.1',destination:'113.41,23.1',distance_m:900,duration_s:500,steps:[{polyline:'113.4,23.1;113.41,23.1'}]};
  tools.drawAssessment({id:'first',routes:{a:route,b:route}},false);
  const retained=paths.get('assessment:route:b');
  assert.ok(retained);
  tools.drawAssessment({id:'second',routes:{a:{status:'withheld',reason:'道路待核'},b:route}},false);
  assert.equal(paths.get('assessment:route:b'),retained);
  assert.ok(!paths.has('assessment:route:a'));
  assert.ok(!cleared.includes('assessment:route:b'));
});
