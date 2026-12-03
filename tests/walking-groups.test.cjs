const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Load the same pure grouping function used by the map; defer UI initialization.
const script = fs.readFileSync(path.join(__dirname,'../webconsole/static/map-assessment.js'),'utf8');
const groups = vm.runInNewContext(script+'\nwalkingGroups', {cityReady:{then(){}}});
const origin = '113.322000,23.103000', destination = '113.31,23.105';
const steps = [{polyline:origin+';'+destination}];
const route = {status:'map_candidate',kind:'shelter',mode:'walking',origin,destination,
  facility:'候选安置点',duration_s:600,distance_m:750,steps};

test('compare distinct returned paths, including provider alternatives to the same facility',()=>{
  const detour = [{polyline:origin+';113.317,23.107;'+destination}];
  const [group] = groups({a:{...route,alternatives:[
    {duration:600,steps},{duration:780,distance:990,steps:detour}
  ]}});
  assert.equal(group.paths.length,2);
  assert.equal(group.paths[1].duration_s,780);
  assert.equal(group.paths[1].distance_m,990);
  assert.match(group.paths[1].steps[0].polyline,/113\.317000,23\.107000/);
});

test('unrelated populations and unconfirmed departure choices do not share a chart',()=>{
  const result = groups({a:route,b:{...route,origin:'113.33,23.12'},
    c:{...route,cohort_id:1},d:{...route,cohort_id:2}});
  assert.equal(result.length,4);
  assert.ok(result.every(g=>g.paths.length===1));
});

test('withheld, driving, medical, geometry-free and untimed routes are ineligible',()=>{
  assert.equal(groups({a:{...route,status:'withheld'},b:{...route,mode:'driving'},
    c:{...route,kind:'hospital'},d:{...route,steps:[]},e:{...route,duration_s:null}}).length,0);
});
