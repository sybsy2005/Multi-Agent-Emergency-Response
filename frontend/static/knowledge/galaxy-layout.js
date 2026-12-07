'use strict';

// Coordinates are computed once per topology, independent of the current file or zoom.
self.onmessage=({data})=>{
  const {nodes,edges}=data;
  const byId=new Map(nodes.map(n=>[n.id,n])),groups=new Map();
  for(const n of nodes)n.votes=new Map();
  for(const e of edges){
    for(const id of [e.src,e.dst]){
      const votes=byId.get(id).votes;
      for(const doc of e.docs)votes.set(doc,(votes.get(doc)||0)+1);
    }
  }
  for(const n of nodes){
    const doc=n.docs.reduce((best,d)=>(n.votes.get(d)||0)>(n.votes.get(best)||0)?d:best);
    if(!groups.has(doc))groups.set(doc,{doc,members:[],links:[]});
    n.group=groups.get(doc);n.degree=0;n.group.members.push(n);
  }
  for(const e of edges){
    const a=byId.get(e.src),b=byId.get(e.dst);
    a.degree++;b.degree++;
    if(a!==b&&a.group===b.group)a.group.links.push([a,b]);
  }
  const ordered=[...groups.values()].sort((a,b)=>b.members.length-a.members.length||a.doc.localeCompare(b.doc));
  const totalRadius=25*Math.sqrt(nodes.length);
  ordered.forEach((g,i)=>{
    g.radius=25*Math.sqrt(g.members.length)+38;
    const t=Math.sqrt(i/Math.max(1,ordered.length-1)),angle=(i%3)*2*Math.PI/3+t*3.1;
    g.cx=Math.cos(angle)*totalRadius*t*1.45;g.cy=Math.sin(angle)*totalRadius*t;
    g.members.sort((a,b)=>b.degree-a.degree||a.id.localeCompare(b.id));
    g.members.forEach((n,j)=>{
      const r=23*Math.sqrt(j),a=j*2.399963;
      n.x=r*Math.cos(a);n.y=r*Math.sin(a);
    });
    // Local springs bring connected sections together; a spatial grid prevents overlaps.
    for(let pass=0;pass<70;pass++){
      for(const [a,b] of g.links){
        const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
        const f=.023*(d-48)/d;
        a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f;
      }
      const grid=new Map();
      for(const n of g.members){
        const ix=Math.floor(n.x/35),iy=Math.floor(n.y/35);
        for(let x=ix-1;x<=ix+1;x++)for(let y=iy-1;y<=iy+1;y++){
          for(const p of grid.get(x+','+y)||[]){
            const dx=n.x-p.x,dy=n.y-p.y,d=Math.max(.01,Math.hypot(dx,dy));
            if(d>=35)continue;
            const f=.24*(35-d)/d;n.x+=dx*f;n.y+=dy*f;p.x-=dx*f;p.y-=dy*f;
          }
        }
        const key=ix+','+iy;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(n);
      }
    }
  });
  for(let pass=0;pass<72;pass++){
    for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length;j++){
      const a=ordered[i],b=ordered[j],dx=b.cx-a.cx,dy=b.cy-a.cy;
      const d=Math.max(1,Math.hypot(dx,dy)),gap=a.radius+b.radius+35-d;
      if(gap<=0)continue;
      const f=.45*gap/d;a.cx-=dx*f;a.cy-=dy*f;b.cx+=dx*f;b.cy+=dy*f;
    }
  }
  self.postMessage(nodes.map(n=>({id:n.id,x:n.group.cx+n.x,y:n.group.cy+n.y,owner:n.group.doc})));
};
