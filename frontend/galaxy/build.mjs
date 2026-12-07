// Build against Longwind1984/galaxy-view at this revision after npm ci in that checkout.
// node frontend/galaxy/build.mjs <upstream checkout>
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const upstream=path.resolve(process.argv[2]);
const revision='b49b60cb04687783153f24ff7f9b0a0af59334af';
if(execFileSync('git',['rev-parse','HEAD'],{cwd:upstream,encoding:'utf8'}).trim()!==revision)throw Error('Unexpected Galaxy View revision');
const esbuild=createRequire(path.join(upstream,'package.json'))('esbuild');
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(here,'../static/vendor/galaxy-view');
await fs.mkdir(out,{recursive:true});
const sources=path.join(upstream,'src');
// Keep upstream's preset cards, folder filter and quality selector, with a smaller panel shell.
function compactPanel(source){
  function replaceBlock(from,to,body=''){
    const start=source.indexOf(from),end=source.indexOf(to,start+from.length);
    if(start<0||end<0)throw Error('Unexpected Galaxy View panel structure: '+from);
    source=source.slice(0,start)+body+source.slice(end);
  }
  replaceBlock('this.statsEl = header.createDiv','const collapseBtn =');
  replaceBlock('if (Platform.isMobile) {','// —— 外观区',`
    body.id = 'knowledge-panel-body';
    collapseBtn.setAttribute('aria-controls', body.id);
    const toggle = (open: boolean) => {
      body.toggleClass('is-hidden', !open);
      collapseBtn.textContent = open ? '收起' : '展开';
      collapseBtn.setAttribute('aria-expanded', String(open));
    };
    toggle(!Platform.isMobile);
    collapseBtn.onclick = () => toggle(body.hasClass('is-hidden'));
    const s = this.settings;
    this.buildFilterSection(body, cb);
    `);
  replaceBlock('const section = (id: string','const advSec =',`
    const footer = body.createDiv({ cls: 'gx-footer' });
    `);
  replaceBlock('// —— 次：文本查询','/** 标签数据总闸','}\n\n\t');
  replaceBlock('const custom = this.settings.customPresets','private makePresetCard','}\n\n\t');
  return source;
}
const plugins=[{name:'knowledge-browser',setup(b){
  b.onResolve({filter:/^galaxy:/},args=>{
    const name=args.path.slice(7);
    return {path:path.join(sources,name==='i18n'?'i18n/index.ts':name+'.ts')};
  });
  b.onResolve({filter:/^obsidian$/},()=>({path:path.join(here,'browser-host.js')}));
  b.onLoad({filter:/ControlPanel\.ts$/},async args=>({
    contents:compactPanel(await fs.readFile(args.path,'utf8')),loader:'ts',resolveDir:path.dirname(args.path)
  }));
  b.onLoad({filter:/CameraDirector\.ts$/},async args=>({
    contents:(await fs.readFile(args.path,'utf8'))
      .replace('if (!flying && (this.cruiseEnabled','if (!this.pointerHeld && !this.reading && !flying && (this.cruiseEnabled')
      // Integrate the dial setting per frame so changing speed never jumps to a new angle.
      .replace('private cruiseT = 0;', 'private cruiseT = 0; private orbitAngle = 0;')
      .replace('this.cruiseT = 0;', 'this.cruiseT = 0; this.orbitAngle = 0;')
      .replace('this.cruiseT += frameS * ramp;', 'this.cruiseT += frameS * ramp; this.orbitAngle += CRUISE.angularSpeed * this.cruiseSpeed * frameS * ramp;')
      .replace('this.cruiseDir * CRUISE.angularSpeed * this.cruiseSpeed * t', 'this.cruiseDir * this.orbitAngle'),
    loader:'ts',resolveDir:path.dirname(args.path)
  }));
  b.onLoad({filter:/OverlayManager\.ts$/},async args=>({
    contents:(await fs.readFile(args.path,'utf8')).replace('const mdate = tfile','const mdate = tfile && Number.isFinite(tfile.stat.mtime)'),
    loader:'ts',resolveDir:path.dirname(args.path)
  }));
  // Serve the original layout worker from the same origin, without blob execution.
  b.onLoad({filter:/WorkerForceLayout\.ts$/},async args=>({
    contents:(await fs.readFile(args.path,'utf8')).replace(/^import workerSource[^;]+;/m,'')
      .replace(/this\.url = URL\.createObjectURL\([^\n]+/, '')
      .replace('new Worker(this.url)',"new Worker('/vendor/galaxy-view/force.js')"),
    loader:'ts',resolveDir:path.dirname(args.path)
  }));
}}];
const options={absWorkingDir:upstream,bundle:true,minify:true,target:'es2021',legalComments:'inline',metafile:true};
const worker=await esbuild.build({...options,entryPoints:[path.join(sources,'layout/forceWorker.ts')],outfile:path.join(out,'force.js')});
const main=await esbuild.build({...options,entryPoints:[path.join(here,'entry.js')],outfile:path.join(out,'view.js'),
  define:{__GALAXY_DEV__:'false'},plugins,format:'iife'});
await fs.copyFile(path.join(upstream,'styles.css'),path.join(out,'styles.css'));
let notices='Galaxy View · https://github.com/Longwind1984/galaxy-view · '+revision+'\n\n'+await fs.readFile(path.join(upstream,'LICENSE'),'utf8');
const packages=new Set([...Object.keys(main.metafile.inputs),...Object.keys(worker.metafile.inputs)]
  .map(p=>p.match(/^node_modules\/([^/]+)\//)?.[1]).filter(Boolean));
for(const pkg of [...packages].sort()){
  const dir=path.join(upstream,'node_modules',pkg);
  const license=(await fs.readdir(dir)).find(name=>/^license(?:\..*)?$/i.test(name));
  if(license)notices+='\n\n'+pkg+'\n'+await fs.readFile(path.join(dir,license),'utf8');
}
await fs.writeFile(path.join(out,'LICENSE.txt'),notices);
