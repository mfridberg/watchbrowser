import {dimensions} from './dimensions.js'
import {middleCase} from './case.js'
import * as T from 'three'
import {PI,TAU,polar,group,mesh,canvasMap,standard,grain,wear,rand,brushing,steel,silver,lathed,satin,dark,black,gold,tube,torus,ring,box,turned,rim,path,hole,cut,teeth} from './workshop.js'

const navy=standard(0x172b43,.28,.59)
function tritium(c){
  c.fillStyle='#ebcc96';c.fillRect(-500,-500,1000,1000)
  // Blotches from ageing binder and much finer grains of phosphor.
  for(let i=0;i<95;i++){
    const x=rand()*1000-500,y=rand()*1000-500,r=20+rand()*152
    const stain=c.createRadialGradient(x,y,0,x,y,r)
    stain.addColorStop(0,rand()>.5?'#8f42132b':'#fffad046')
    stain.addColorStop(1,'#da9a3c00')
    c.fillStyle=stain;c.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<3100;i++){
    c.fillStyle=rand()>.42?'#72360a28':'#ffffe438'
    c.beginPath();c.arc(rand()*1000-500,rand()*1000-500,.5+rand()**4*13,0,TAU);c.fill()
  }
  const shade=c.createRadialGradient(0,0,260,0,0,625)
  shade.addColorStop(0,'#fff6c221');shade.addColorStop(1,'#9b480c6b')
  c.fillStyle=shade;c.fillRect(-500,-500,1000,1000);grain(c,50)
}
const phosphor=canvasMap(384,tritium)
const paint=standard(0xfff8e8,.02,.78,{map:phosphor,bumpMap:phosphor,bumpScale:.043})
const print=(map,metal=.08,rough=.52)=>standard(0xffffff,metal,rough,{map})
function dialArt(c){
  c.fillStyle='#11233c';c.fillRect(-500,-500,1000,1000)
  const grad=c.createLinearGradient(-360,-350,240,480)
  grad.addColorStop(0,'#5d85a51e');grad.addColorStop(1,'#00051652')
  c.fillStyle=grad;c.fillRect(-500,-500,1000,1000)
  c.fillStyle='#f6f1dc'
  for(let i=0;i<60;i++){
    if(i===30)continue
    c.save();c.rotate(i*TAU/60)
    c.fillRect(i%5?-1.4:-3.8,-477,i%5?2.8:7.6,i%5?45:28)
    c.restore()
  }
  c.save();c.translate(0,-230);c.scale(.87,.87)
  c.beginPath()
  c.moveTo(-28,-28);c.quadraticCurveTo(-14,-16,0,-28)
  c.quadraticCurveTo(14,-16,28,-28);c.lineTo(28,-3)
  c.quadraticCurveTo(28,16,0,38);c.quadraticCurveTo(-28,16,-28,-3);c.closePath()
  c.moveTo(0,-28);c.lineTo(0,-3);c.moveTo(-28,-3);c.lineTo(28,-3)
  c.lineWidth=5;c.strokeStyle='#f8f2e6';c.stroke();c.restore()
  c.font='bold 41px Georgia, serif'
  c.save();c.scale(1.13,1);c.fillText('TUDOR',0,-167);c.restore()
  c.font='500 21px Arial';c.letterSpacing='1px'
  c.fillText('PRINCE OYSTERDATE',0,-136)
  c.font='29px Arial';c.fillText('200',-74,162);c.fillText('=',-7,162);c.fillText('660',45,162)
  c.font='italic 27px Georgia';c.fillText('m',-35,162);c.fillText('ft',86,162)
  c.font='27px Arial';c.fillText('SUBMARINER',0,200)
  c.font='bold 16px Arial';c.fillText('T  SWISS  T',0,454)
  for(let i=0;i<2300;i++){
    c.fillStyle=rand()<.5?'#5c441c35':'#ffefd552'
    c.beginPath();c.arc(rand()*1000-500,rand()*1000-500,rand()**4*1.83,0,TAU);c.fill()
  }
  grain(c,24)
}
function bezelArt(c){
  const grad=c.createLinearGradient(-330,-360,360,360)
  grad.addColorStop(0,'#425475');grad.addColorStop(.5,'#233556');grad.addColorStop(1,'#19263d')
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
  wear(c,1400,.36);grain(c,24)
}
export function glass(opacity){
  const m=standard(0xc3ddf2,.18,.072,{transparent:true,opacity,depthWrite:false,envMapIntensity:1.75})
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      float edge=1.0-abs(dot(normal,eye));
      // A softbox streak follows the reflection vector across the dome.
      vec3 reflected=reflect(-eye,normal);
      float band=dot(reflected,normalize(vec3(.64,.74,.19)));
      float sheen=exp(-66.*pow(abs(band+.3),2.));
      float rim=exp(-2300.*pow(abs(band+.43),2.));
      float fresnel=pow(clamp(edge,0.,1.),5.);
      outgoingLight+=vec3(.78,.89,1.)*(.52*sheen+.33*rim+.74*fresnel);
      diffuseColor.a=min(.87,opacity+.81*fresnel+.103*sheen+.036*rim);
      #include <opaque_fragment>`)
  }
  return m
}
// The thick acrylic skirt reflects the dark bezel below it and the
// softboxes above. Keep the centre clear for the dial and date loupe.
function acrylic(){
  const m=glass(.037),base=m.onBeforeCompile
  m.onBeforeCompile=shader=>{
    base(shader)
    shader.vertexShader='varying vec3 vCrystal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvCrystal=position;')
    shader.fragmentShader='varying vec3 vCrystal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float wall=smoothstep(14.03,14.61,length(vCrystal.xy));
      float shoulder=smoothstep(1.48,2.52,vCrystal.z);
      float internal=wall*(1.-.62*shoulder);
      vec3 tint=vec3(.015,.021,.036)+.21*outgoingLight;
      outgoingLight=mix(outgoingLight,tint,internal);
      diffuseColor.a=max(diffuseColor.a,wall*(.73-.17*shoulder));
      #include <opaque_fragment>`)
  }
  return m
}
export function exterior(part){
  let g=part('insert',5.06,54.1)
  // Conical insert seated on the steel bezel. The artwork and pearl
  // follow the same slope so they stay flush throughout the explosion.
  const slope=.21
  const height=r=>.275-slope*(r-15.36)
  turned(g,[[15.36,.055],[18.95,height(18.95)-.22],[18.95,height(18.95)],[15.36,.275]],navy)
  const art=ring(g,15.37,18.94,.008,print(canvasMap(2048,bezelArt),.43,.44)).geometry
  const vertices=art.attributes.position
  for(let i=0;i<vertices.count;i++)vertices.setZ(i,height(Math.hypot(vertices.getX(i),vertices.getY(i))))
  art.computeVertexNormals()
  g=part('pearl',5.06+height(17.35)+.095,54.45)
  const mount=group(g,0,17.35)
  mount.rotation.x=-Math.atan(slope)
  torus(mount,.82,.1,0,steel)
  const pip=mesh(mount,new T.SphereGeometry(.76,32,18),paint)
  pip.scale.z=.55
  const dome=pip.geometry.attributes.position
  for(let i=0;i<dome.count;i++)dome.setZ(i,Math.max(-.176,dome.getZ(i)))
  g=part('bezel',4.24,53)
  // Broad, shallow scallops across the top lip. Fade the cutter into
  // the sloping shoulder, leaving the lower steel band uninterrupted.
  const flutes=60,radius=dimensions.tudor.width/2
  const bezel=turned(g,[[15.05,-1.02],[18.66,-1.02],[18.98,-.96],[radius-.18,-.42],
    [radius-.06,-.31],[radius-.015,-.19],[radius,.015],[radius-.05,.108],[radius-.18,.184],
    [19.26,.352],[19.16,.378],[18.96,.378],[18.96,.106],[15.35,.866],
    [15.35,1.08],[15.05,1.08]],steel,0,0,0,flutes*16)
  const edge=bezel.geometry.attributes.position
  for(let i=0;i<edge.count;i++){
    const x=edge.getX(i),y=edge.getY(i),z=edge.getZ(i),r=Math.hypot(x,y)
    if(r<19.2||z<=-.31)continue
    const cut=.5-.5*Math.cos(flutes*Math.atan2(y,x))
    const depth=cut*T.MathUtils.smoothstep(r,19.2,radius-.16)*T.MathUtils.smoothstep(z,-.31,.015)
    const scale=1-.19*depth/r
    edge.setXYZ(i,x*scale,y*scale,z-.225*depth)
  }
  bezel.geometry.computeVertexNormals()
  torus(g,15.21,.087,1.05,silver);torus(g,19.06,.049,.366,silver)
  g=part('crystal',5.02,44)
  turned(g,[[.001,1.52],[13.74,1.52],[14.25,1.12],[14.25,-2.14],[14.91,-2.14],
    [14.91,1.23],[14.89,1.51],[14.78,1.84],[14.44,2.38],[14.32,2.48],
    [14.11,2.52],[12.32,2.56],[.001,2.59]],acrylic())
  torus(g,14.89,.045,1.41,glass(.38))
  torus(g,14.35,.043,2.43,glass(.29))
  torus(g,14.66,.14,-2,glass(.5))
  g=part('cyclops',7.61,45.55)
  const lens=new T.SphereGeometry(1,56,36)
  const lp=lens.attributes.position
  const squash=t=>Math.sign(t)*Math.pow(Math.abs(t),.67)
  for(let i=0;i<lp.count;i++){
    lp.setXYZ(i,squash(lp.getX(i))*2.94,squash(lp.getY(i))*2.25,Math.max(-.04,lp.getZ(i))*1.34)
  }
  lens.computeVertexNormals()
  mesh(g,lens,glass(.32),10.96,0,0)
  g=part('seconds',4.67,32.2)
  box(g,.19,17.5,.1,0,4.52,0,silver)
  const diamond=(d,y)=>[[0,y+d],[d,y],[0,y-d],[-d,y]]
  cut(g,diamond(1.31,8.43),.12,.025,silver)
  cut(g,diamond(.91,8.43),.05,.109,paint)
  tube(g,.53,.27,.12,steel);tube(g,.25,.29,.17,gold)
  rim(g,.12,.246,.035,.317,silver,.012)
  tube(g,.12,.01,.32,dark,0,0,32)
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
  const ink=standard(0xebe4cc,.06,.64)
  const plots=[0xfff9ea,0xffefd7,0xfaf5e9,0xfdeacb].map(color=>{
    const lume=paint.clone();lume.color.set(color);return lume
  })
  for(let i=0;i<12;i++){
    if(i===3)continue
    const holder=group(g);holder.rotation.z=-i*PI/6
    const y=i%3?11.48:10.54,d=i%3?.95:1.75
    const outline=inset=>!i?
      [[-1.95+inset*1.6,12.62-inset],[1.95-inset*1.6,12.62-inset],[0,8.68+inset*2.2]]:
      [[-.93+inset,y-d+inset],[.93-inset,y-d+inset],[.93-inset,y+d-inset],[-.93+inset,y+d-inset]]
    cut(holder,outline(0),.032,-.088,ink,.01)
    cut(holder,outline(.117),.151,.0035,plots[(i*7)%4],.062)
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
  const crown=group(g,21.82,0);crown.rotation.y=PI/2;crown.scale.z=1.255
  const grip=turned(crown,[[.64,-1.46],[3.22,-1.46],[3.49,-1.25],[3.49,1.12],
    [3.15,1.34],[2.92,1.46],[2.7,1.53],[.64,1.53]],steel,0,0,0,36*6)
  const ridges=grip.geometry.attributes.position
  for(let i=0;i<ridges.count;i++){
    const x=ridges.getX(i),y=ridges.getY(i)
    if(Math.hypot(x,y)<3.3)continue
    const scale=1-.082*(.5+.5*Math.cos(36*Math.atan2(y,x)))**.68
    ridges.setXY(i,x*scale,y*scale)
  }
  grip.geometry.computeVertexNormals()
  tube(crown,2.71,.16,1.45,satin)
  const emblem=group(crown,0,0,1.595)
  emblem.rotation.z=PI/2
  for(let i=-2;i<=2;i++){
    const x=i*.72,y=1.48-i*i*.21
    cut(emblem,[[x*.45-.15,-1],[x*.45+.15,-1],[x+.05,y],[x-.05,y]],.13,0,steel)
    mesh(emblem,new T.SphereGeometry(.164,16,10),silver,x,y).scale.z=.72
  }
  torus(emblem,.74,.092,.008,silver,0,-1.05).scale.y=.29
  for(let i=-1;i<2;i++)mesh(emblem,new T.SphereGeometry(.145,16,10),silver,i*.64,-1.77+i*i*.15).scale.z=.72
  g=part('spacer',-.28,-5.7)
  rim(g,13.07,15.17,3.48,0,lathed,.12)
  torus(g,14.96,.12,1.71,steel)
  torus(g,13.28,.09,1.73,silver)
  g=part('seal',-2.698,-47.6)
  torus(g,15.93,.36,0,black).scale.z=.179
  g=part('back',-4.15,-56)
  turned(g,[[.01,-.89],[13.1,-.89],[13.42,-.8],[13.84,-.53],[14.04,-.17],[16.49,.34],[16.92,.56],[17.04,.74],[17.04,1.17],[16.84,1.39],[15.35,1.39],[15.02,1.89],[14.28,1.89],[14.28,.61],[12.36,-.24],[.01,-.24]],steel)
  teeth(g,13.66,132,.52,.33,.41,-.49,silver)
  for(let i=0;i<4;i++)torus(g,15.04,.115,1.23+i*.24,lathed)
  const inside=canvasMap(1024,c=>{
    brushing(c)
    c.fillStyle='#74716e';c.font='30px Arial'
    c.fillText('MONTRES TUDOR S.A.',0,-134)
    c.font='22px Arial';c.fillText('GENEVA SWITZERLAND',0,-88)
    c.fillText('PATENTED',0,-55);c.fillText('STAINLESS STEEL',0,32)
    c.font='27px Arial';c.fillText('9411',0,118)
  })
  ring(g,0,12.36,-.23,print(inside,.78,.36))
  torus(g,12.36,.1,-.23,silver)
  const back=ring(g,0,13.14,-.9,print(canvasMap(1024,c=>{
    brushing(c);c.fillStyle='#555451';c.font='47px Georgia'
    const text='ORIGINAL OYSTER CASE BY ROLEX GENEVA    '
    for(let i=0;i<text.length;i++){
      c.save();c.rotate((i-12)*TAU/text.length)
      c.fillText(text[i],0,-388);c.restore()
    }
  }),.8,.33))
  back.rotation.y=PI
}
