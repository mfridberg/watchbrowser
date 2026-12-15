import {middleCase} from './case.js'
import * as T from 'three'
import {PI,TAU,polar,group,mesh,canvasMap,standard,grain,wear,rand,brushing,steel,silver,lathed,satin,dark,black,gold,tube,torus,ring,box,turned,rim,path,hole,cut,teeth} from './workshop.js'

const navy=standard(0x172b43,.28,.59)
function tritium(c){
  c.fillStyle='#edc98e';c.fillRect(-500,-500,1000,1000)
  for(let i=0;i<3100;i++){
    c.fillStyle=rand()>.42?'#72360a28':'#ffffe438'
    c.beginPath();c.arc(rand()*1000-500,rand()*1000-500,.5+rand()**4*13,0,TAU);c.fill()
  }
  const shade=c.createRadialGradient(0,0,260,0,0,625)
  shade.addColorStop(0,'#fff6c221');shade.addColorStop(1,'#9b480c6b')
  c.fillStyle=shade;c.fillRect(-500,-500,1000,1000);grain(c,50)
}
const paint=standard(0xfff4da,.05,.69,{map:canvasMap(256,tritium)})
const print=(map,metal=.08,rough=.52)=>standard(0xffffff,metal,rough,{map})
function dialArt(c){
  c.fillStyle='#192e49';c.fillRect(-500,-500,1000,1000)
  const grad=c.createLinearGradient(-360,-350,240,480)
  grad.addColorStop(0,'#5d85a534');grad.addColorStop(1,'#00051650')
  c.fillStyle=grad;c.fillRect(-500,-500,1000,1000)
  c.fillStyle='#f6f1dc'
  for(let i=0;i<60;i++){
    if(i===30)continue
    c.save();c.rotate(i*TAU/60)
    c.fillRect(i%5?-1.4:-3.8,-477,i%5?2.8:7.6,i%5?45:28)
    c.restore()
  }
  c.save();c.translate(0,-222)
  c.beginPath()
  c.moveTo(-28,-28);c.quadraticCurveTo(-14,-16,0,-28)
  c.quadraticCurveTo(14,-16,28,-28);c.lineTo(28,-3)
  c.quadraticCurveTo(28,16,0,38);c.quadraticCurveTo(-28,16,-28,-3);c.closePath()
  c.moveTo(0,-28);c.lineTo(0,-3);c.moveTo(-28,-3);c.lineTo(28,-3)
  c.lineWidth=5;c.strokeStyle='#f8f2e6';c.stroke();c.restore()
  c.font='bold 43px Georgia, serif'
  c.save();c.scale(1.28,1);c.fillText('TUDOR',0,-150);c.restore()
  c.font='500 24px Arial';c.letterSpacing='2px'
  c.fillText('PRINCE OYSTERDATE',0,-116)
  c.font='32px Arial';c.fillText('200',-89,158);c.fillText('= 660',25,158)
  c.font='italic 29px Georgia';c.fillText('m',-42,158);c.fillText('ft',87,158)
  c.font='29px Arial';c.fillText('SUBMARINER',0,200)
  c.font='bold 16px Arial';c.fillText('T  SWISS  T',0,454)
  for(let i=0;i<2300;i++){
    c.fillStyle=rand()<.5?'#5c441c35':'#ffefd552'
    c.beginPath();c.arc(rand()*1000-500,rand()*1000-500,rand()**4*1.83,0,TAU);c.fill()
  }
  grain(c,24)
}
function bezelArt(c){
  const grad=c.createLinearGradient(-330,-360,360,360)
  grad.addColorStop(0,'#516f8c');grad.addColorStop(.5,'#294768');grad.addColorStop(1,'#1e334e')
  c.fillStyle=grad;c.fillRect(-500,-500,1000,1000)
  c.fillStyle='#fff9eb'
  for(let i=0;i<60;i++){
    c.save();c.rotate(i*TAU/60)
    if(i===0){
      c.beginPath();c.moveTo(-51,-481);c.lineTo(51,-481);c.lineTo(0,-397);c.fill()
    }else if(i%10===0){
      c.font='600 82px Arial';c.scale(.65,1);c.fillText(String(i),0,-443)
    }else if(i%5===0)c.fillRect(-10,-477,20,68)
    else if(i<15)c.fillRect(-4.4,-476,8.8,43)
    c.restore()
  }
  c.strokeStyle='#c9c7bc80'
  for(let i=0;i<1100;i++){
    const a=rand()*TAU
    c.beginPath();c.lineWidth=.3+rand()**4*2
    c.arc(0,0,(rand()<.59?499:404)+(rand()-.5)*8,a,a+rand()*.033);c.stroke()
  }
  wear(c,1600,.44);grain(c,22)
}
export function glass(opacity){
  const m=standard(0xdbedfd,.35,.095,{transparent:true,opacity,depthWrite:false,envMapIntensity:2})
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      float edge=1.0-abs(dot(normal,eye));
      // A softbox streak follows the reflection vector across the dome.
      vec3 reflected=reflect(-eye,normal);
      float band=dot(reflected,normalize(vec3(.64,.74,.19)));
      float sheen=exp(-46.*pow(abs(band+.3),2.));
      float fresnel=pow(edge,3.65);
      outgoingLight+=vec3(.69,.85,1.)*(.46*sheen+1.29*fresnel);
      diffuseColor.a=min(.78,opacity+.63*fresnel+.073*sheen);
      #include <opaque_fragment>`)
  }
  return m
}
export function exterior(part){
  let g=part('insert',5.06,54.1)
  rim(g,15.36,18.95,.34,0,navy)
  ring(g,15.37,18.94,.174,print(canvasMap(2048,bezelArt),.19,.4))
  g=part('pearl',5.34,54.45)
  torus(g,.82,.1,0,steel,0,17.35)
  const pip=mesh(g,new T.SphereGeometry(.76,32,18),paint,0,17.35,0)
  pip.scale.z=.55
  const dome=pip.geometry.attributes.position
  for(let i=0;i<dome.count;i++)dome.setZ(i,Math.max(-.176,dome.getZ(i)))
  g=part('bezel',4.24,53)
  turned(g,[[15.05,-1.02],[18.6,-1.02],[19.58,-.54],[19.58,.48],[19.18,1.08],[18.96,1.08],[18.96,.6],[15.35,.6],[15.35,1.05],[15.05,1.05]],steel)
  ring(g,15.36,18.94,.61,lathed)
  torus(g,15.22,.11,1.04,silver);torus(g,19.1,.09,1.03,silver)
  // Scallops, with a bright sloping facet on the front and back.
  for(let i=0;i<90;i++){
    const a=TAU*i/90,p=group(g,...polar(19.52,a))
    p.rotation.z=-a
    const tooth=cut(p,[[-.6,-.36],[.6,-.36],[.38,.29],[.23,.41],[-.23,.41],[-.38,.29]],1.03,0,silver,.06)
    const pos=tooth.geometry.attributes.position
    for(let k=0;k<pos.count;k++){
      const v=pos.getY(k)
      pos.setZ(k,pos.getZ(k)*(1-v*.85))
    }
    tooth.geometry.computeVertexNormals()
  }
  g=part('crystal',5.02,44)
  turned(g,[[.001,.74],[13.74,.74],[14.25,.49],[14.25,-2.14],[14.91,-2.14],[14.91,.73],[14.8,1.1],[14.41,1.4],[13.9,1.49],[.001,1.49]],glass(.066))
  torus(g,14.74,.12,1.11,glass(.51))
  torus(g,14.66,.14,-2,glass(.5))
  g=part('cyclops',6.54,45.55)
  const lens=new T.SphereGeometry(1,56,36)
  const lp=lens.attributes.position
  const squash=t=>Math.sign(t)*Math.pow(Math.abs(t),.67)
  for(let i=0;i<lp.count;i++){
    lp.setXYZ(i,squash(lp.getX(i))*2.94,squash(lp.getY(i))*2.25,Math.max(-.04,lp.getZ(i))*1.28)
  }
  lens.computeVertexNormals()
  mesh(g,lens,glass(.23),10.96,0,0)
  g=part('seconds',4.67,32.2)
  box(g,.19,17.5,.1,0,4.52,0,silver)
  const diamond=(d,y)=>[[0,y+d],[d,y],[0,y-d],[-d,y]]
  cut(g,diamond(1.31,8.43),.12,.025,silver)
  cut(g,diamond(.91,8.43),.05,.109,paint)
  tube(g,.53,.27,.12,steel);tube(g,.25,.29,.17,gold)
  g=part('minute',4.22,30.4)
  cut(g,[[-.65,-.95],[.65,-.95],[.65,12.41],[0,13.16],[-.65,12.41]],.18,0,silver)
  cut(g,[[-.4,1.18],[.4,1.18],[.4,12.23],[0,12.62],[-.4,12.23]],.035,.10,paint)
  tube(g,.98,.18,0,steel)
  g=part('hour',3.78,29.3)
  const snow=[[-.88,-1],[.88,-1],[.88,5.25],[2.5,6.85],[.88,8.45],[.88,9.3],[-.88,9.3],[-.88,8.45],[-2.5,6.85],[-.88,5.25]]
  cut(g,snow,.24,0,silver,.045)
  cut(g,[[-.6,1.36],[.6,1.36],[.6,5.42],[2.06,6.85],[.59,8.32],[.59,9.03],[-.59,9.03],[-.59,8.32],[-2.06,6.85],[-.6,5.42]],.042,.127,paint)
  tube(g,1.13,.22,0,silver)
  g=part('plots',3.26,27.18)
  const lume=print(canvasMap(256,tritium))
  for(let i=0;i<12;i++){
    if(i===3)continue
    const holder=group(g);holder.rotation.z=-i*PI/6
    if(!i)cut(holder,[[-1.95,12.62],[1.95,12.62],[0,8.68]],.12,0,lume)
    else{
      const y=i%3?11.48:10.54,d=i%3?.95:1.75
      cut(holder,[[-.93,y-d],[.93,y-d],[.93,y+d],[-.93,y+d]],.12,0,lume)
    }
  }
  g=part('dial',2.93,26.8)
  const face=new T.Shape()
  face.absarc(0,0,14.18,0,TAU,false);hole(face,0,0,.68)
  face.holes.push(path([[9.39,-1.23],[12.52,-1.23],[12.52,1.23],[9.39,1.23]]))
  cut(g,face,.44,0,navy,.015)
  const geo=new T.ShapeGeometry(face,96)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/28.36+.5,uv.getY(i)/28.36+.5)
  mesh(g,geo,print(canvasMap(2048,dialArt)),0,0,.225)
  torus(g,14.12,.074,.04,gold)
  for(const a of [.62,3.72])tube(g,.24,1.1,-.72,gold,...polar(13.45,a))
  g=part('washer',3.105,16.3)
  rim(g,15.35,18.45,.194,0,lathed)
  torus(g,18.35,.07,0,steel)
  g=part('case',0,6.1)
  middleCase(g)
  g=part('stem',-.2,-.2)
  const stem=group(g);stem.rotation.y=PI/2
  tube(stem,.47,13.6,14.48,silver)
  tube(stem,.77,3.66,17.28,steel)
  for(let i=0;i<11;i++)torus(stem,.51,.078,19.54+i*.17,steel)
  g=part('crown',-.2,-.2)
  const crown=group(g,21.32,0);crown.rotation.y=PI/2
  rim(crown,.64,3.17,2.92,0,steel)
  teeth(crown,3.21,36,.48,.33,2.68,0,silver)
  torus(crown,3.05,.16,1.27,steel)
  tube(crown,2.92,.34,1.39,satin)
  const emblem=group(crown,0,0,1.64)
  for(let i=-2;i<=2;i++){
    const x=i*.79,y=1.48-i*i*.23
    cut(emblem,[[x*.45-.19,-.8],[x*.45+.19,-.8],[x,y]],.13,0,steel)
    tube(emblem,.165,.13,0,silver,x,y)
  }
  box(emblem,1.7,.24,.14,0,-1.07,0,steel)
  for(let i=-1;i<2;i++)tube(emblem,.14,.12,0,steel,i*.55,-1.75)
  g=part('spacer',-.28,-5.7)
  rim(g,13.07,15.17,3.48,0,lathed,.12)
  torus(g,14.96,.12,1.71,steel)
  torus(g,13.28,.09,1.73,silver)
  g=part('seal',-2.698,-47.6)
  torus(g,15.93,.36,0,black).scale.z=.179
  g=part('back',-4.15,-56)
  turned(g,[[.01,-2.18],[13.1,-2.18],[13.45,-1.99],[14.48,-.41],[16.44,.02],[17.04,.61],[17.04,1.17],[16.84,1.39],[15.35,1.39],[15.02,1.89],[14.28,1.89],[14.28,.29],[12.36,-1.47],[.01,-1.47]],steel)
  teeth(g,13.9,132,.74,.34,1.19,-1.14,silver)
  for(let i=0;i<4;i++)torus(g,15.04,.115,1.23+i*.24,lathed)
  const inside=canvasMap(1024,c=>{
    brushing(c)
    c.fillStyle='#74716e';c.font='30px Arial'
    c.fillText('MONTRES TUDOR S.A.',0,-134)
    c.font='22px Arial';c.fillText('GENEVA SWITZERLAND',0,-88)
    c.fillText('PATENTED',0,-55);c.fillText('STAINLESS STEEL',0,32)
    c.font='27px Arial';c.fillText('9411',0,118)
  })
  ring(g,0,12.36,-1.46,print(inside,.78,.36))
  torus(g,12.36,.1,-1.46,silver)
  const back=ring(g,0,13.14,-2.19,print(canvasMap(1024,c=>{
    brushing(c);c.fillStyle='#555451';c.font='47px Georgia'
    const text='ORIGINAL OYSTER CASE BY ROLEX GENEVA    '
    for(let i=0;i<text.length;i++){
      c.save();c.rotate((i-12)*TAU/text.length)
      c.fillText(text[i],0,-388);c.restore()
    }
  }),.8,.33))
  back.rotation.y=PI
}
