import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const PI=Math.PI, TAU=2*PI
export const polar=(r,a)=>[r*Math.sin(a),r*Math.cos(a)]
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);parent.add(g);return g
}
export function mesh(parent,geo,mat,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o
}
export function canvasMap(size,paint){
  const canvas=typeof document==='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas')
  canvas.width=canvas.height=size
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.translate(size/2,size/2);c.scale(size/1000,size/1000)
  c.textAlign='center';c.textBaseline='middle'
  paint(c)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}
export function standard(color,metalness=0,roughness=.5,opts={}){
  return new T.MeshStandardMaterial({color,metalness,roughness,...opts})
}
// The studio is a floating-point panorama. Narrow softboxes make the
// polished chamfers legible, with a large white bounce below the watch.
export function studio(scene,renderer){
  const w=1024,h=512,data=new Float32Array(w*h*4)
  const cards=[
    [-.54,.82,.63,.52,.33,3.75], [.39,.8,-.52,.62,.18,3.25],
    [.95,.05,.22,.11,.73,3.8],[-.81,.1,-.6,.15,.86,3.55],
    [.48,.04,-1,.38,.72,1.66],[-.17,-.74,.65,.59,.117,2.4],
    [-.9,-.15,.42,.26,.38,2.3],[.11,.265,1,.5,.29,1.08],
    [.62,-.52,-.65,.064,.45,3.4],[-.06,.51,-1,.05,.45,4.35],
    [-.79,.22,.71,.042,.55,2.38],[.73,-.36,.74,.46,.046,2.68]
  ].map(([x,y,z,a,b,p])=>{
    const d=new T.Vector3(x,y,z).normalize()
    const u=new T.Vector3(d.z,0,-d.x).normalize()
    return {d,u,v:d.clone().cross(u),a,b,p}
  })
  const n=new T.Vector3()
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const az=(x/w-.5)*TAU,el=(y/h-.5)*PI
    n.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el))
    // Gradient scrims keep brushed metal visible between the strip lights.
    let l=.019+.084*Math.max(0,n.y)+.203*Math.max(0,-n.y)**2
    l+=.133*Math.max(0,.68*n.z-.68*n.x+.28*n.y)**4
    for(const {d,u,v,a,b,p} of cards){
      if(n.dot(d)<.48)continue
      const t=n.dot(u)/a,s=n.dot(v)/b
      const glow=.13/(1+(t*1.14)**4+(s*1.14)**4)
      l+=p*(.63+.32*s)*(.87/(1+(t*1.35)**12+(s*1.3)**12)+glow)
    }
    // Two black flags next to the long strip lights. A rotating bevel
    // crosses a dark reflection before it catches the white strip.
    const side=n.z+.37*n.x-.085*n.y, front=n.x+.34*n.z+.17*n.y
    l*=1-.88/(1+(side/.128)**8)
    if(n.z>0)l*=1-.79/(1+(front/.115)**6)
    const i=4*(x+y*w)
    data[i]=l*(.996-.069*n.x);data[i+1]=l;data[i+2]=l*(1.021+.102*n.x);data[i+3]=1
  }
  const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
  const pm=new T.PMREMGenerator(renderer)
  scene.environment=pm.fromEquirectangular(env).texture
  env.dispose();pm.dispose()
  const key=new T.DirectionalLight(0xffefd9,1.89)
  const fill=new T.DirectionalLight(0xd0e1ff,.705)
  const kicker=new T.DirectionalLight(0xe4eeff,1.68)
  scene.add(key,fill,kicker)
  const axis=new T.Vector3(0,0,1)
  function aim(angle,dark){
    // Cool edge lights separate the glass and polished case from charcoal.
    // Avoid flooding the front-facing brushed surfaces with ambient light.
    scene.environmentIntensity=dark?.84:1
    key.intensity=dark?1.98:1.75
    fill.intensity=dark?.51:.68
    kicker.intensity=dark?3.4:2.06
    scene.environmentRotation.z=angle
    key.position.set(-.48,.62,1.05).normalize().applyAxisAngle(axis,angle)
    fill.position.set(.56,-.52,.36).applyAxisAngle(axis,angle)
    kicker.position.set(.73,.42,-.57).applyAxisAngle(axis,angle)
    return key.position
  }
  return aim
}
let seed=9411
export function setFinishSeed(value){seed=value}
export function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
export function grain(c,amount=10){
  const s=c.canvas.width,img=c.getImageData(0,0,s,s)
  for(let i=0;i<img.data.length;i+=4){
    const tint=(rand()-.5)*amount
    for(let k=0;k<3;k++)img.data[i+k]+=tint
  }
  c.putImageData(img,0,0)
}
export function wear(c,count,strength){
  c.save()
  for(let i=0;i<count;i++){
    const x=rand()*1000-500,y=rand()*1000-500
    const a=rand()*TAU,d=2+rand()**4*93
    c.lineWidth=.25+rand()**4*2.9
    c.strokeStyle=rand()<.25?'#120f0a':'#fffbef'
    c.globalAlpha=strength*(.1+rand()*.65)
    c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(x+.5*d*Math.cos(a+.12),y+.5*d*Math.sin(a+.12),x+d*Math.cos(a),y+d*Math.sin(a));c.stroke()
  }
  c.restore()
}
export function brushing(c,circular=true){
  c.fillStyle='#cac9c7';c.fillRect(-500,-500,1000,1000)
  for(let i=0;i<7800;i++){
    c.lineWidth=.32+rand()*.45
    c.strokeStyle=rand()<.6?'#ffffff3c':'#3e404429'
    c.beginPath()
    if(circular){
      const start=rand()*TAU
      c.arc(0,0,rand()*710,start,start+rand()*2.2)
    }else{
      const y=rand()*1000-500,x=rand()*1500-1000
      c.moveTo(x,y);c.lineTo(x+45+rand()**2*630,y+.14)
    }
    c.stroke()
  }
  wear(c,130,.32)
  grain(c,16)
}
const brushed=canvasMap(1024,c=>brushing(c)), straight=canvasMap(1024,c=>brushing(c,false))
// A linear relief map controls both the scattering and the normal at a
// scratch. Colour stays constant as the highlight travels over the metal.
function relief(map){
  const texture=map.clone()
  texture.colorSpace=T.NoColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  return texture
}
const circularGrain=relief(brushed),linearGrain=relief(straight)
const savedSeed=seed
const hairlines=relief(canvasMap(1024,c=>{
  c.fillStyle='#959595';c.fillRect(-500,-500,1000,1000)
  for(let i=0;i<360;i++){
    const x=rand()*1000-500,y=rand()*1000-500,r=9+rand()*105
    const haze=c.createRadialGradient(x,y,0,x,y,r)
    haze.addColorStop(0,i%2?'#ffffff1d':'#0000001a')
    haze.addColorStop(1,'#95959500')
    c.fillStyle=haze;c.fillRect(x-r,y-r,2*r,2*r)
  }
  wear(c,2700,.64)
  grain(c,19)
}))
seed=savedSeed
export function polished(color,metalness,roughness,depth=.17){
  return standard(color,metalness,roughness*1.71,{roughnessMap:hairlines,bumpMap:hairlines,bumpScale:depth})
}
export const steel=polished(0xe4e3df,.97,.16), silver=polished(0xfaf8f3,.91,.225),
  lathed=standard(0xffffff,.9,.37,{map:brushed,roughnessMap:circularGrain,bumpMap:circularGrain,bumpScale:.32}),
  satin=new T.MeshPhysicalMaterial({color:0xffffff,metalness:.92,roughness:.355,anisotropy:.56,
    map:straight,roughnessMap:linearGrain,bumpMap:linearGrain,bumpScale:.33}),
  dark=standard(0x41444a,.87,.23), black=standard(0x171b20,.14,.56),
  gold=polished(0xeeb65b,.9,.226), pale=polished(0xffda8b,.9,.202),
  bronze=standard(0x974f21,.82,.32), ruby=standard(0xaa093c,.35,.13), blue=standard(0x143964,.86,.16)
// Circular brushing catches a pair of diffuse streaks across turned faces.
lathed.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=position;')
  shader.fragmentShader='varying vec3 vLocal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float sweep=atan(vLocal.y,vLocal.x)+normal.x*1.6+normal.y;
    float sheen=pow(abs(cos(sweep)),12.0)*.28+pow(abs(sin(sweep+.27)),6.0)*.13;
    outgoingLight+=diffuseColor.rgb*sheen;
    #include <opaque_fragment>`)
}
// Staggered overlapping circles of fine abrasive marks on the plates.
function engineTurn(c){
  c.fillStyle='#bcc1c3';c.fillRect(-500,-500,1000,1000)
  for(let row=-12;row<=12;row++)for(let col=-12;col<=12;col++){
    c.save()
    c.translate(49*col+24*(row%2),46*row)
    c.rotate(.05*Math.sin(row*13+col))
    const grad=c.createConicGradient(.44,0,0)
    for(let i=0;i<=8;i++)grad.addColorStop(i/8,['#b1b5b8','#dfe1e2','#b1b5b8','#8e9397'][i%4])
    c.fillStyle=grad;c.beginPath();c.arc(0,0,39,0,TAU);c.fill()
    c.lineWidth=.48
    for(let i=1;i<=38;i++){
      c.strokeStyle=(i+col+row)%3?'#74767648':'#fffffe64'
      c.beginPath();c.arc(0,0,i,0,TAU);c.stroke()
    }
    c.restore()
  }
  grain(c,12)
}
export const perlage=standard(0xffffff,.69,.32,{map:canvasMap(1024,engineTurn)})

// Narrow highlights follow the azimuth of the cutting marks. Use wheel
// coordinates so eccentric wheels retain their own centre after batching.
const wheelFinishes=new Map()
function milled(base){
  if(wheelFinishes.has(base))return wheelFinishes.get(base)
  const finish=standard(base.color,.74,.28)
  finish.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 wheelUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwheelUV=uv-.5;')
    shader.fragmentShader='varying vec2 wheelUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float az=atan(wheelUV.y,wheelUV.x)+normal.x*1.35+normal.y;
      float radial=length(wheelUV);
      float lines=sin(radial*990.)*(1.-smoothstep(.001,.004,fwidth(radial)));
      float gleam=.38*pow(abs(cos(az+.54)),12.)+.18*pow(abs(sin(az+.18)),6.);
      outgoingLight+=diffuseColor.rgb*(.105+gleam+.024*lines);
      #include <opaque_fragment>`)
  }
  wheelFinishes.set(base,finish)
  return finish
}
export function tube(g,r,h,z,m,x=0,y=0,n=96){
  const geo=new T.CylinderGeometry(r,r,h,n).rotateX(PI/2)
  return mesh(g,geo,m,x,y,z)
}
export function torus(g,r,rad,z,m,x=0,y=0){
  const segments=r>9?180:r>3?88:r>1?48:32
  return mesh(g,new T.TorusGeometry(r,rad,rad<.09?8:10,segments),m,x,y,z)
}
// A single strand around the core. The helix has constant arc speed,
// so the tube can sample uniformly without a length lookup table.
export function winding(parent,radius,length,turns,wire,material,phase=0){
  const spiral=new T.Curve()
  spiral.getPointAt=spiral.getPoint=(t,out=new T.Vector3())=>{
    const a=phase+t*turns*TAU
    return out.set(radius*Math.cos(a),radius*Math.sin(a),length*(t-.5))
  }
  spiral.getTangentAt=(t,out=new T.Vector3())=>{
    const a=phase+t*turns*TAU
    return out.set(-Math.sin(a),Math.cos(a),length/(radius*turns*TAU)).normalize()
  }
  return mesh(parent,new T.TubeGeometry(spiral,turns*32,wire,8,false),material)
}
export function ring(g,inner,outer,z,m,x=0,y=0){
  return mesh(g,new T.RingGeometry(inner,outer,outer>7?192:80),m,x,y,z)
}
export function box(g,w,h,d,x,y,z,m,a=0){
  const o=mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);o.rotation.z=a;return o
}
export function turned(g,profile,m,x=0,y=0,z=0,n=192){
  // duplicate the first point to close the cross section
  let points=[...profile,profile[0]].map(([r,t])=>new T.Vector2(r,t))
  let area=profile.reduce((s,[x,y],i)=>s+x*points[i+1].y-y*points[i+1].x,0)
  if(area<0)points.reverse()
  // LatheGeometry blends normals across the full width of each strip.
  // At sharp changes of slope, confine that blend to the polished edge.
  // Interpolation along the existing section preserves the dimensions.
  if(profile.some(([r])=>r>7)){
    const tangents=points.slice(1).map((p,i)=>p.clone().sub(points[i]).normalize())
    const contour=[points[0]]
    for(let i=0;i<tangents.length;i++){
      const a=points[i],b=points[i+1],length=a.distanceTo(b)
      if(length>.32){
        const t=.032/length
        if(i>0&&tangents[i].dot(tangents[i-1])<.925)contour.push(a.clone().lerp(b,t))
        if(i+1<tangents.length&&tangents[i].dot(tangents[i+1])<.925)contour.push(b.clone().lerp(a,t))
      }
      contour.push(b)
    }
    points=contour
  }
  const geo=new T.LatheGeometry(points,n).rotateX(PI/2)
  return mesh(g,geo,m,x,y,z)
}
export function rim(g,ri,ro,h,z,m,b=.045,x=0,y=0){
  b=Math.min(b,h*.48,(ro-ri)*.46)
  const l=z-h/2,u=z+h/2
  return turned(g,[[ri,l+b],[ri+b,l],[ro-b,l],[ro,l+b],[ro,u-b],[ro-b,u],[ri+b,u],[ri,u-b]],m,x,y,0,ro>8?180:64)
}
export function path(points){
  const s=new T.Shape()
  points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y))
  s.closePath();return s
}
export function hole(s,x,y,r){
  const p=new T.Path();p.absarc(x,y,r,0,TAU,true);s.holes.push(p)
}
export function cut(g,s,h,z,m,b=.03,x=0,y=0){
  if(Array.isArray(s))s=path(s)
  b=Math.min(b,h*.45)
  const geo=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:36})
  if(m.map||m.bumpMap){
    const pos=geo.attributes.position,uv=geo.attributes.uv
    geo.computeBoundingBox()
    const size=geo.boundingBox.getSize(new T.Vector3())
    for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-geo.boundingBox.min.x)/size.x,(pos.getY(i)-geo.boundingBox.min.y)/size.y)
  }
  return mesh(g,geo,m,x,y,z-h/2+b)
}
// Two machined cheeks leave a real recess across the top of the head.
// The cut still reads as a slot when the screw is viewed edge-on.
const screwCap=new T.Shape()
screwCap.absarc(0,0,.94,.13,PI-.13)
screwCap.closePath()
const cheek=new T.ExtrudeGeometry(screwCap,{depth:.077,bevelThickness:.018,bevelSize:.034,bevelSegments:1,curveSegments:13})
export function screw(g,x,y,z,r=.48){
  const head=group(g,x,y,z)
  head.rotation.z=Math.sin(x+y)*2+.38
  tube(head,r*1.17,.032,.006,dark,0,0,36)
  tube(head,r,.07,.043,steel,0,0,40)
  box(head,r*1.96,r*.226,.012,0,0,.079,black)
  for(const a of [0,PI]){
    const cap=mesh(head,cheek,satin,0,0,.082)
    cap.scale.set(r,r,.76)
    cap.rotation.z=a
  }
}
const garnet=standard(0x5d0625,.53,.2),corundum=standard(0xec1d54,.41,.13)
export function jewel(g,x,y,z,r=.44){
  const seat=group(g,x,y,z)
  seat.scale.set(r,r,Math.min(.6,r))
  turned(seat,[[.9,-.08],[1.43,-.08],[1.43,.04],[1.32,.1],[1.14,.11],[1,.025]],gold,0,0,0,40)
  torus(seat,1.31,.048,.095,pale)
  tube(seat,1,.16,.03,garnet,0,0,36)
  turned(seat,[[.23,.035],[.97,.035],[1,.16],[.88,.27],[.58,.27],[.4,.15],[.23,.14]],ruby,0,0,0,40)
  torus(seat,.81,.032,.264,corundum)
  torus(seat,.285,.044,.154,garnet)
  tube(seat,.197,.31,.045,steel,0,0,24)
}
export function teeth(g,r,count,depth,width,h,z,m){
  const step=TAU/count
  for(let i=0;i<count;i++){
    const a=step*i
    box(g,width,depth,h,...polar(r,a),z,m,-a)
  }
}
// Build the addendum and both flanks as a continuous strip. Each bevel
// follows the individual tooth profile, including the angled escape tips.
function toothedRim(g,r,n,depth,m,escape){
  const profile=escape?
    [[-.5,0],[-.11,.1],[.24,1],[.49,.95],[.42,.78],[.31,.76],[.07,0]]:
    [[-.5,0],[-.31,0],[-.246,.44],[-.151,.91],[-.07,1],[.07,1],[.151,.91],[.246,.44],[.31,0]]
  const positions=[],indices=[],uv=[]
  const bevel=Math.min(.025,depth*.09)
  for(let i=0;i<n;i++)for(const [offset,height] of profile){
    const a=TAU*(i+offset)/n,rad=r-depth*(1-height)
    for(const [radius,z] of [[r*(escape?.71:.8),-.104],[rad-bevel,-.104],[rad,-.077],[rad,.077],[rad-bevel,.104],[r*(escape?.71:.8),.104]]){
      const [x,y]=polar(radius,a)
      positions.push(x,y,z);uv.push(x/r*.5+.5,y/r*.5+.5)
    }
  }
  const length=positions.length/3
  for(let i=0;i<length;i+=6)for(let k=0;k<6;k++){
    const a=i+k,b=i+(k+1)%6,c=(a+6)%length,d=(b+6)%length
    indices.push(a,b,c,b,d,c)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  const flat=geo.toNonIndexed()
  flat.computeVertexNormals()
  mesh(g,flat,m)
}
export function wheel(g,r,n,spokes=5,m=gold,escape=false){
  const depth=escape?r*.234:Math.min(r*.13,.43*TAU*r/n)
  const inner=escape?r*.643:r*.767
  toothedRim(g,r,n,depth,milled(m),escape)
  const fillet=rim(g,inner,r*(escape?.714:.804),.224,0,milled(m),.014)
  const {position,uv}=fillet.geometry.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/(2*r),.5+position.getY(i)/(2*r))
  for(let i=0;i<spokes;i++){
    const a=TAU*i/spokes
    const spoke=cut(g,[[-.097,.157],[-.044,.283],[-.036,.66],[-.08,.785],[.08,.785],[.036,.66],[.044,.283],[.097,.157]],.14,0,m,.007)
    const {position,uv}=spoke.geometry.attributes
    for(let j=0;j<position.count;j++){
      const x=position.getX(j)*.5,y=position.getY(j)*.5
      uv.setXY(j,.5+x*Math.cos(a)-y*Math.sin(a),.5+x*Math.sin(a)+y*Math.cos(a))
    }
    spoke.material=milled(m)
    spoke.scale.set(r,escape?r*.84:r,1)
    spoke.rotation.z=a
  }
  tube(g,r*.218,.24,0,milled(m),0,0,36)
  tube(g,r*.12,.72,0,steel,0,0,32)
  for(const side of [-1,1]){
    torus(g,r*.18,Math.min(.035,r*.014),side*.117,m)
    tube(g,r*.135,.065,side*.16,steel,0,0,32)
  }
  teeth(g,r*.157,10,r*.1,r*.057,.28,.28,silver)
  tube(g,Math.min(.11,r*.065),1.14,0,gold,0,0,20)
}
// All sub-meshes of a part share its local motion and picking target.
export function batch(g){
  const byMaterial=new Map()
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert()
  g.traverse(o=>{
    if(!o.isMesh)return
    if(!byMaterial.has(o.material))byMaterial.set(o.material,[])
    const geo=o.geometry.clone()
    const transform=inv.clone().multiply(o.matrixWorld)
    geo.applyMatrix4(transform)
    // Keep the shared vertices of the lathed, swept and curved surfaces.
    // Extrusions without an index need a sequential one for the merge.
    if(!geo.index){
      const size=geo.attributes.position.count
      const indices=size>65535?new Uint32Array(size):new Uint16Array(size)
      for(let i=0;i<size;i++)indices[i]=i
      geo.setIndex(new T.BufferAttribute(indices,1))
    }
    if(transform.determinant()<0){
      const indices=geo.index.array
      for(let i=0;i<indices.length;i+=3){
        const tmp=indices[i]
        indices[i]=indices[i+1];indices[i+1]=tmp
      }
    }
    byMaterial.get(o.material).push(geo)
  })
  g.clear()
  for(const [m,geos] of byMaterial)mesh(g,mergeGeometries(geos),m)
}
