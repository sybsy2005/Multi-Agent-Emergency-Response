import * as THREE from './vendor/three/three.module.min.js';

function starDisc(){
  let seed=73021;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296;}
  function gaussian(){return Math.sqrt(-2*Math.log(random()))*Math.cos(random()*Math.PI*2);}
  const stars=[];
  for(let i=0;i<9200;i++){
    const core=i<2500;
    const r=core?Math.abs(gaussian())*.21:Math.sqrt(random());
    const angle=core?random()*Math.PI*2:(i%3)*Math.PI*2/3+3.4*r+gaussian()*(.12+.30*r);
    const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
    const hue=random(),brightness=.13+.78*random()**2;
    stars.push({
      x:x*.95-y*.22,y:x*.16+y*.73,z:gaussian()*(core ? .12 : .046),
      tint:hue<.15?[1,.83,.66]:hue<.6?[.67,.80,1]:[.93,.94,1],
      brightness,size:random()<.038?2.9: .65+random()*1.05
    });
  }
  return stars;
}

// One GPU draw for decorative dust, one for the pickable knowledge stars.
function cloud(count){
  const geometry=new THREE.BufferGeometry();
  for(const [name,components] of [['position',3],['tint',3],['diameter',1]]){
    geometry.setAttribute(name,new THREE.BufferAttribute(new Float32Array(count*components),components));
  }
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
    uniforms:{density:{value:1},gain:{value:1}},
    vertexShader:`attribute vec3 tint; attribute float diameter;
      uniform float density; varying vec3 color;
      void main(){color=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=max(1.,diameter*density);}`,
    fragmentShader:`varying vec3 color; uniform float gain;
      void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
        float light=exp(-4.*d*d)+.14*exp(-1.5*d*d);
        gl_FragColor=vec4(color,light*gain);}`
  });
  const points=new THREE.Points(geometry,material);points.frustumCulled=false;
  return points;
}

export function galaxyBackdrop(canvas){
  const stars=starDisc(),scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,200000);
  const orientation=new THREE.Euler(),target=new THREE.Vector3();
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});}
  catch{return flatBackdrop(canvas,stars);}
  const dust=cloud(stars.length);
  const attrs=dust.geometry.attributes;
  stars.forEach((s,i)=>{
    attrs.position.setXYZ(i,s.x,-s.y,s.z);
    attrs.tint.setXYZ(i,...s.tint.map(c=>c*s.brightness));
    attrs.diameter.setX(i,s.size);
  });
  scene.add(dust);
  let layer=null,contextStars=null,shown=null,lastWidth=0,lastHeight=0,lastRatio=0;
  function removeLayer(points){
    scene.remove(points);points.geometry.dispose();points.material.dispose();
  }
  return {
    bounds(cx,cy,r){dust.position.set(cx,-cy,0);dust.scale.setScalar(r);},
    context(all,visible){
      if(contextStars){removeLayer(contextStars);contextStars=null;}
      const rest=all.filter(n=>!visible.has(n.id));
      if(!rest.length)return;
      contextStars=cloud(rest.length);const a=contextStars.geometry.attributes;
      rest.forEach((n,i)=>{
        a.position.setXYZ(i,n.x,-n.y,0);
        a.tint.setXYZ(i,.22,.25,.30);a.diameter.setX(i,1.8);
      });
      scene.add(contextStars);
    },
    draw({width,height,ratio,ox,oy,scale,overviewScale,items,focus,neighbors,yaw=0,pitch=0}){
      if(lastWidth!==width||lastHeight!==height||lastRatio!==ratio){
        renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
        lastWidth=width;lastHeight=height;lastRatio=ratio;
      }
      camera.right=width/(2*scale);camera.left=-camera.right;
      camera.top=height/(2*scale);camera.bottom=-camera.top;camera.updateProjectionMatrix();
      camera.quaternion.setFromEuler(orientation.set(pitch,0,-yaw,'XYZ')).invert();
      target.set((width/2-ox)/scale,-(height/2-oy)/scale,0);
      camera.position.set(0,0,100000).applyQuaternion(camera.quaternion).add(target);
      dust.material.uniforms.density.value=ratio*Math.min(1.6,Math.max(.8,scale/overviewScale));
      dust.material.uniforms.gain.value=focus ? .25 : Math.max(.16,Math.min(1,.9*overviewScale/scale));
      if(contextStars)contextStars.material.uniforms.density.value=ratio;
      if(shown!==items){
        if(layer)removeLayer(layer);
        layer=cloud(items.length);scene.add(layer);shown=items;
      }
      const a=layer.geometry.attributes;
      items.forEach((n,i)=>{
        const dim=(neighbors&&!neighbors.has(n.id)) ? .24 : 1;
        a.position.setXYZ(i,n.x,-n.y,0);
        a.tint.setXYZ(i,n.rgb[0]*dim,n.rgb[1]*dim,n.rgb[2]*dim);
        a.diameter.setX(i,Math.max(2.7,n.radius*scale*2.7));
      });
      for(const attr of Object.values(a))attr.needsUpdate=true;
      layer.material.uniforms.density.value=ratio;
      renderer.render(scene,camera);
    },
    gpu:true,
    dispose(){if(layer)removeLayer(layer);if(contextStars)removeLayer(contextStars);removeLayer(dust);renderer.dispose();renderer.forceContextLoss();}
  };
}

function flatBackdrop(canvas,stars){
  // A failed WebGL context can leave the element bound to WebGL.
  const flat=canvas.cloneNode(false);canvas.replaceWith(flat);
  const ctx=flat.getContext('2d'),sheet=document.createElement('canvas');
  sheet.width=1600;sheet.height=1600;
  const c=sheet.getContext('2d');
  for(const s of stars){
    c.fillStyle='rgba('+s.tint.map(x=>Math.round(x*255)).join(',')+','+s.brightness+')';
    c.fillRect(800+s.x*675,800+s.y*675,s.size,s.size);
  }
  let cx=0,cy=0,r=1;
  return {gpu:false,context(){},bounds(x,y,radius){cx=x;cy=y;r=radius;},
    draw({width,height,ox,oy,scale,overviewScale,yaw=0,pitch=0}){
      if(flat.width!==width||flat.height!==height){flat.width=width;flat.height=height;}
      ctx.clearRect(0,0,width,height);ctx.globalAlpha=Math.min(.9,overviewScale/scale);
      const size=1600/675*r*scale;
      ctx.save();ctx.translate(width/2,height/2);ctx.scale(1,Math.cos(pitch));ctx.rotate(yaw);
      ctx.drawImage(sheet,ox-width/2+cx*scale-size/2,oy-height/2+cy*scale-size/2,size,size);
      ctx.restore();
    },dispose(){sheet.width=0;flat.width=0;}};
}
