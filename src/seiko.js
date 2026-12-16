import * as T from 'three'
import {PI,polished,TAU,polar,group,mesh,canvasMap,standard,grain,rand,brushing,steel,silver,lathed,satin,dark,black,gold,tube,torus,ring,box,turned,rim,path,hole,cut} from './workshop.js'
import {middleCase} from './case.js'
import {glass} from './exterior.js'

const mirror=polished(0xf1f3f5,.98,.097,.07)
const bright=standard(0xf9fcff,.48,.25)
const blued=standard(0x094298,.64,.19)
const shadow=standard(0x333943,.83,.3)
const snowRadius=15.48
const reserveX=-3.13,reserveY=-5.78,fanStart=1.48,fanEnd=3.33

// Staggered shallow ridges laid over a pale, granular base. The same
// surface relief drives the bump map so highlights move under rotation.
function snow(c){
  c.fillStyle='#eeeef0';c.fillRect(-500,-500,1000,1000)
  c.lineCap='round'
  for(let i=0;i<47000;i++){
    const x=rand()*1040-520,y=rand()*1060-530
    const l=1+rand()**3*27,w=.28+rand()**3*3.7
    const skew=.2+.27*Math.sin(.047*x+.084*y)+.24*(rand()-.5)
    c.lineWidth=w
    for(const side of [-1,1]){
      const u=x+w*.58*side
      c.strokeStyle=side<0?'rgba(69,83,105,.21)':'rgba(255,255,255,.75)'
      c.beginPath();c.moveTo(u,y);c.quadraticCurveTo(u+skew*l*.19-1,y-l*.47,u+skew*l,y-l);c.stroke()
    }
  }
  grain(c,13)
}
// Use the same outlines for printed signatures and the applied dial mark.
const monogram=[
  [[-3,-33],[-3,-13],[-11,-7],[-11,-23],[-24,-13],[-24,13],[-14,22],[-14,0],[-3,-7],[-3,23],[-16,33],[-39,17],[-39,-8]],
  [[4,-14],[22,-33],[40,-23],[32,-13],[16,-23],[12,-18],[40,9],[40,16],[20,33],[2,20],[10,11],[27,23],[31,17],[4,-9]]
]
export function signature(c,x,y,scale,colour='#101728'){
  c.save();c.translate(x,y);c.scale(scale,scale)
  c.fillStyle=colour
  for(const points of monogram)c.fill(new Path2D('M'+points.join('L')+'Z'))
  c.restore()
}
export function lettering(c,x,y,size,colour){
  c.save();c.fillStyle=colour;c.strokeStyle=colour
  c.font=size+'px Fraktur, Georgia, serif';c.lineWidth=size*.031
  c.strokeText('Grand Seiko',x,y);c.fillText('Grand Seiko',x,y);c.restore()
}
function printing(c){
  c.fillStyle='#191f28'
  for(let i=0;i<60;i++){
    c.save();c.rotate(i*TAU/60)
    c.fillRect(i%5?-3.3:-5,-471,i%5?6.6:10,i%5?11:19);c.restore()
  }
  lettering(c,0,-184,48,'#131723')
  c.font='600 25px Arial';c.fillStyle='#142d54'
  c.fillText('SPRING DRIVE',0,255)
  c.font='bold 10px Arial';c.letterSpacing='1px'
  c.fillText('JAPAN',-49,476);c.fillText('9R65',47,476)
}
function faceGeometry(g,shape,r,z,material){
  const geo=new T.ShapeGeometry(shape,128),uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/(2*r),.5+uv.getY(i)/(2*r))
  return mesh(g,geo,material,0,0,z)
}
function facet(g,points,m){
  const geo=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)))
  geo.setIndex(points.length===3?[0,1,2]:[0,1,2,0,2,3])
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(points.length*2),2))
  geo.computeVertexNormals()
  mesh(g,geo,m)
}
function dauphine(g,l,w,back){
  const a=[-w,0,.06],b=[0,-back,.06],c=[w,0,.06],d=[0,l,.06],p=[0,0,.33]
  cut(g,[a,b,c,d].map(([x,y])=>[x,y]),.115,0,mirror,.012)
  facet(g,[a,b,p],mirror);facet(g,[b,c,p],bright)
  facet(g,[c,d,p],shadow);facet(g,[d,a,p],bright)
  tube(g,.71,.24,.055,silver)
}
function index(g,y,w){
  const a=[-w*.56,y,.01],b=[w*.56,y,.01],c=[w,14.19,.01],d=[-w,14.19,.01]
  const e=[-w*.27,y+.21,.35],f=[w*.27,y+.21,.35],h=[w*.60,13.93,.35],k=[-w*.60,13.93,.35]
  cut(g,[a,b,c,d].map(([x,y])=>[x,y]),.107,-.048,dark,.026)
  facet(g,[a,b,f,e],dark);facet(g,[b,c,h,f],mirror);facet(g,[c,d,k,h],silver)
  facet(g,[d,a,e,k],bright);facet(g,[e,f,h,k],steel)
}
function sector(r,start,end){
  const shape=new T.Shape()
  shape.moveTo(0,0)
  // absarc starts a fresh path if there are no curves yet. Explicitly
  // include the radial edge so the fan reaches all the way to its pivot.
  shape.lineTo(r*Math.cos(start),r*Math.sin(start))
  shape.absarc(0,0,r,start,end,false);shape.closePath()
  return shape
}
function reserve(part){
  const fan=part('gauge',2.685,31.12,reserveX,reserveY)
  const start=fanStart,end=fanEnd
  cut(fan,sector(4.93,start,end),.074,0,dark,.012)
  cut(fan,sector(4.84,start,end),.077,.038,satin,.008)
  cut(fan,sector(3.43,start,end),.074,.095,standard(0xd8d9d9,.25,.5),.01)
  for(let i=0;i<=24;i++){
    const a=PI/2-start-i*(end-start)/24
    box(fan,.064,1.33,.034,...polar(4.16,a),.088,i===0||i===24?dark:bright,-a)
  }
  box(fan,.27,1.07,.046,0,3.98,.11,shadow)
  const hand=part('reserve',2.92,31.62,reserveX,reserveY)
  tube(hand,.214,.389,-.244,steel)
  cut(hand,[[-.227,-.06],[.227,-.06],[.055,4.78],[-.055,4.78]],.13,0,steel,.018)
  box(hand,.11,4.29,.025,-.064,2.14,.079,dark)
  tube(hand,.63,.24,0,dark);tube(hand,.56,.25,.04,lathed)
  torus(hand,.493,.05,.164,mirror)
}
export function seikoExterior(part){
  let g=part('bezel',4.24,62)
  turned(g,[[16.03,-1.34],[18.88,-1.34],[19.1,-1.05],[19.1,-.67],[18.96,-.54],[17.31,.86],[17.03,.96],[16.05,.96],[15.86,.8],[15.86,.16],[16.03,.09]],mirror)
  torus(g,19.02,.089,-.78,silver);torus(g,16.09,.064,.95,steel)
  rim(g,16.17,18.75,.115,-1.37,dark)
  g=part('crystal',5.39,58.25)
  const dome=[[.001,-.48],[15.48,-.83],[15.51,-1.05],[15.83,-1.05],[15.83,.17],[15.73,.34]]
  for(let i=24;i>=0;i--)dome.push([Math.max(.001,15.54*i/24),.797-.357*(i/24)**2])
  turned(g,dome,glass(.055))
  torus(g,15.69,.105,.328,glass(.58))
  g=part('crystalSeal',3.95,56.8)
  rim(g,15.846,16.018,.78,0,standard(0x898c8e,.25,.42))
  g=part('seconds',4.1,34)
  cut(g,[[-.26,-5.12],[.26,-5.12],[.17,0],[.025,14.57],[-.025,14.57],[-.17,0]],.112,0,blued,.018)
  tube(g,.54,.27,.11,blued);tube(g,.355,.32,.107,steel);torus(g,.34,.031,.277,bright)
  g=part('minute',3.68,32.85);dauphine(g,14.37,.91,2.98)
  g=part('hour',3.24,32.26);dauphine(g,9.87,1.38,3.15)
  g=part('plots',3.01,31.21)
  for(let i=0;i<12;i++){
    if(i===3)continue
    const mount=group(g);mount.rotation.z=-i*PI/6
    index(mount,i%3?10.04:9.89,i%3?.55:1.04)
  }
  g=part('frame',2.98,31.11,11.74,0)
  const outline=path([[-2.09,-1.58],[2.09,-1.58],[2.09,1.58],[-2.09,1.58]])
  outline.holes.push(path([[-1.69,-1.14],[1.69,-1.14],[1.69,1.14],[-1.69,1.14]]))
  cut(g,outline,.35,0,steel,.07)
  box(g,3.97,.2,.076,0,1.34,.143,bright)
  box(g,3.97,.16,.076,0,-1.34,.143,shadow)
  g=part('dial',2.6,30.65)
  const face=new T.Shape()
  face.absarc(0,0,snowRadius,0,TAU);hole(face,0,0,.714)
  // Mill the actual fan-shaped opening and round it around the pivot.
  const recess=new T.Path()
  recess.absarc(reserveX,reserveY,5,fanStart-.014,fanEnd+.014,false)
  recess.absarc(reserveX,reserveY,.32,fanEnd+.014,fanStart+TAU-.014,false)
  recess.closePath();face.holes.push(recess)
  face.holes.push(path([[10.02,-1.16],[13.46,-1.16],[13.46,1.16],[10.02,1.16]]))
  cut(g,face,.44,0,silver,.018)
  const relief=canvasMap(1536,snow),map=canvasMap(2048,c=>{
    c.drawImage(relief.image,-500,-500,1000,1000);printing(c)
  })
  const mat=standard(0xffffff,.06,.65,{map,bumpMap:relief,bumpScale:.187,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.27})
  faceGeometry(g,face,snowRadius,.225,mat)
  for(const points of monogram){
    const scale=snowRadius/500
    cut(g,points.map(([x,y])=>[x*scale,(246-y)*scale]),.166,.308,mirror,.027)
  }
  reserve(part)
  g=part('flange',3.36,14.36)
  turned(g,[[14.93,-.48],[15.66,-.48],[15.69,.46],[15.38,.46]],satin)
  torus(g,15.4,.039,.461,mirror)
  g=part('case',0,5.1);middleCase(g,true)
  g=part('crown',-.2,5.1)
  const crown=group(g,21.77,0);crown.rotation.y=PI/2
  const knurl=turned(crown,[[.64,-1.44],[2.65,-1.44],[3.02,-1.19],[3.02,1.1],
    [2.77,1.32],[2.55,1.42],[.64,1.42]],mirror,0,0,0,24*8)
  const rimPoints=knurl.geometry.attributes.position
  for(let i=0;i<rimPoints.count;i++){
    const x=rimPoints.getX(i),y=rimPoints.getY(i)
    if(Math.hypot(x,y)<2.9)continue
    const f=1-.104*(.5+.5*Math.cos(24*Math.atan2(x,y)))**.6
    rimPoints.setXY(i,x*f,y*f)
  }
  knurl.geometry.computeVertexNormals()
  torus(crown,2.55,.129,1.32,mirror)
  tube(crown,2.42,.25,1.354,satin)
  const mark=ring(crown,0,2.39,1.49,standard(0xeeeeee,.64,.33,{map:canvasMap(512,c=>{
    brushing(c);signature(c,0,0,8,'#282a2d');signature(c,4,-7,7.88,'#f8f8f8')
  })}))
  mark.rotation.z=PI/2
  g=part('stem',-.2,5.1)
  const stem=group(g);stem.rotation.y=PI/2
  tube(stem,.462,13,14.7,silver)
  tube(stem,.81,4.14,17,steel)
  for(let i=0;i<10;i++)torus(stem,.52,.082,19.36+i*.173,steel)
  g=part('spacer',-.28,-2.62);rim(g,15.13,15.68,3.15,0,satin)
  g=part('seal',-2.85,-54.23);torus(g,16.55,.364,0,black).scale.z=.22
  g=part('back',-4.19,-62.5)
  turned(g,[[13.2,-2.06],[15.89,-2.06],[17.79,-.56],[17.96,-.31],[17.96,.97],[17.61,1.26],[15.6,1.26],[15.56,1.86],[14.81,1.86],[14.81,-.49],[13.2,-.68]],mirror)
  for(let i=0;i<5;i++)torus(g,15.6,.083,1.26+i*.14,silver)
  const back=ring(g,13.2,15.89,-2.071,standard(0xffffff,.7,.36,{map:canvasMap(1024,c=>{
    brushing(c);c.fillStyle='#3e454c';c.font='bold 24px Arial'
    const letters='GRAND SEIKO    •    WATER RESISTANT 10 BAR    •    TITANIUM    •    9R65    •    JAPAN    •    '
    for(let i=0;i<letters.length;i++){
      c.save();c.rotate((i-6)*TAU/letters.length);c.fillText(letters[i],0,-454);c.restore()
    }
  })}))
  back.rotation.y=PI
  torus(g,13.21,.087,-2.04,silver)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    const slot=group(g,...polar(16.68,a),-1.42);slot.rotation.z=-a
    const notch=box(slot,2.74,1.23,.175,0,0,0,dark);notch.rotation.x=.675
  }
  g=part('window',-5.38,-66.2)
  tube(g,13.165,1.27,0,glass(.097),0,0,164)
  torus(g,13.074,.11,-.57,glass(.64))
}
