import * as T from 'three'
import {assemble,place} from './assembly.js'
import {group,studio,TAU} from './workshop.js'
import {fitPerspective,positionCamera,projectedSpan} from './optics.js'
import {contact} from './contact.js'
import {attachLens} from './magnifier.js'
import {calibres} from './calibres.js'

const clamp=T.MathUtils.clamp
export function createScene(canvas,size){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.02
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const aim=studio(scene,renderer)
  let lightAngle=0
  const bank=group(scene),raycaster=new T.Raycaster()
  const watches={}
  let root=group(bank),parts={},gs=false,quartz=false,levels
  const {prepare,shade}=contact(renderer,scene,camera,size.width)
  let coil,springBase,springFlex,springAngle
  // Build each movement on first use and keep it available for comparisons.
  async function buildWatch(id,progress){
    const watch=await assemble(bank,id,progress)
    if(watch.parts.cyclops)attachLens(watch.parts.cyclops)
    if(watch.parts.hair){
      coil=watch.parts.hair.children[0]
      springBase=coil.geometry.attributes.position.array.slice()
      springFlex=new Float32Array(springBase.length/3)
      for(let i=0;i<springFlex.length;i++){
        const r=Math.hypot(springBase[i*3],springBase[i*3+1])
        springFlex[i]=clamp((3.65-r)/3.15,0,1)
      }
    }
    prepare(watch.root)
    return watch
  }
  let currentWatch,previousFrame,state
  const desired=new T.Quaternion(),origin=[0,0,0]
  let width,height,ratio,scale=0,zoom=1,slide=0,spread=.76,lensPower=0
  async function switchWatch(id,progress){
    const next=watches[id]??=await buildWatch(id,progress)
    next.root.quaternion.copy(root.quaternion)
    root.visible=false
    root=next.root;parts=next.parts
    gs=id==='seiko';quartz=id==='astron';levels=calibres[id].levels
    root.visible=true
    currentWatch=id
    previousFrame=null
  }
  function resize(size){
    if(size.width===width&&size.height===height&&size.ratio===ratio)return
    ;({width,height,ratio}=size)
    renderer.setDrawingBufferSize(width,height,ratio)
    camera.aspect=width/height
    previousFrame=null
  }
  function movementAt(t){
    // A short impulse moves the Astron motor by one sixth of a turn.
    // The remaining part of each second is a stationary dwell.
    const ticks=Math.max(0,Math.floor(t)-1+T.MathUtils.smoothstep(t%1,0,.052))
    const a=10*3600+9*60+38+(quartz?ticks:gs?t:Math.floor(t*8)/8)
    parts.seconds.rotation.z=-TAU*(a%60)/60
    parts.minute.rotation.z=-TAU*(a%3600)/3600
    parts.hour.rotation.z=-TAU*(a%43200)/43200
    parts.hours.rotation.z=parts.hour.rotation.z
    parts.centre.rotation.z=parts.pinion.rotation.z=parts.minute.rotation.z
    parts.third.rotation.z=TAU*(quartz?ticks: t)/480
    parts.fourth.rotation.z=parts.seconds.rotation.z
    if(quartz){
      parts.motor.rotation.z=TAU*(ticks%6)/6
      return
    }
    parts.date.rotation.z=-TAU*((16+Math.floor(a/86400))%31)/31
    parts.calendar.rotation.z=-TAU*t/86400
    const cycle=6*3600,phase=t%(2*cycle)
    const windingTime=gs?Math.floor(t/(2*cycle))*cycle+Math.min(phase,cycle):t
    parts.rotor.rotation.z=.32+Math.sin(.78*windingTime)*1.12+Math.sin(1.71*windingTime)*.26
    parts.ratchet.rotation.z=-.004*windingTime
    parts.barrel.rotation.z=t*TAU/(7.5*3600)
    if(gs){
      parts.fifth.rotation.z=t*TAU/7.5
      parts.sixth.rotation.z=-t*TAU
      parts.glide.rotation.z=TAU*8*t
      parts.magic.rotation.z=.124*Math.sin(2*parts.rotor.rotation.z)
      // Illustrate charging on a moving wrist and discharge at rest.
      const hours=60+(phase<cycle?phase:2*cycle-phase)/3600
      const reserve=1.74*hours/72
      parts.reserve.rotation.z=reserve
      parts.differential.rotation.z=reserve*4
      return
    }
    parts.escape.rotation.z=Math.floor(t*8)*TAU/30
    parts.fork.rotation.z=.18*Math.tanh(Math.cos(t*TAU*4)*6)
    parts.balance.rotation.z=4.62*Math.sin(t*TAU*4)
    if((!state.solo||state.selected==='hair')&&springAngle!==parts.balance.rotation.z){
      springAngle=parts.balance.rotation.z
      const pos=coil.geometry.attributes.position
      for(let i=0;i<springFlex.length;i+=1){
        const x=springBase[3*i],y=springBase[3*i+1]
        const a=springAngle*springFlex[i],c=Math.cos(a),s=Math.sin(a)
        pos.setXY(i,c*x-s*y,s*x+c*y)
      }
      pos.needsUpdate=true
    }
  }
  const v=new T.Vector3(),target=new T.Vector3()
  const tints=new Map()
  function tint(m){
    if(!tints.has(m)){
      const mat=m.clone();mat.emissive.set(0xa43918);mat.emissiveIntensity=.78
      mat.onBeforeCompile=m.onBeforeCompile;mat.customProgramCacheKey=m.customProgramCacheKey
      tints.set(m,mat)
    }
    return tints.get(m)
  }
  function frame(request){
    const {dt,time,dragging,orientation}=request
    state=request.state
    const {preset,lightTarget}=state
    const profile=preset==='profile'||preset==='opposite'
    resize(request.size)
    desired.fromArray(orientation)
    if(!scale){
      root.quaternion.copy(desired)
      spread=state.explode
    }
    const ease=1-Math.exp(-dt*12)
    lightAngle+=(lightTarget-lightAngle)*ease
    const light=aim(lightAngle,state.dark)
    root.quaternion.slerp(desired,dragging?.85:ease)
    movementAt(time)
    spread+=(state.explode-spread)*ease
    slide+=((state.drawer?1:0)-slide)*ease
    zoom+=(state.zoom-zoom)*(1-Math.exp(-dt*18))
    const f=spread/.76,solo=state.solo&&parts[state.selected]
    const landscape=height<=540&&width>height
    const w=width-(landscape?slide*292:width>800?slide*348:0)
    const h=height-(width<=800&&!landscape?slide*Math.min(258,height*.42):0)
    // Size the projection from the length of the central axis and the rim radius.
    const n=v.set(0,0,1).applyQuaternion(root.quaternion)
    const stackLength=9+(quartz?125:gs?120:117)*f
    const extent=a=>Math.max(quartz?42:gs?52:50,projectedSpan(a,stackLength,quartz?33:gs?40:38))
    let fit=Math.min(w*.928/extent(n.x),h*.69/extent(n.y))
    if(state.movement){
      const size=quartz||gs?31:26
      const length=a=>size+Math.abs(a)*(3+32*f)
      fit=Math.min(w*.85/length(n.x),h*.65/length(n.y))
    }
    // A long lens for close study and a wider angle as the layers spread.
    // Zoom changes focal length, so even at 7x the camera stays outside.
    // Ease toward a long lens for a true side elevation, keeping scale
    // continuous when the user starts orbiting again.
    const focal=state.movement?116+48*f:165+119*f
    const workingDistance=profile?(preset==='opposite'?300:1050):
      preset==='front'||preset==='back'?530:focal
    lensPower=lensPower?T.MathUtils.lerp(lensPower,1/workingDistance,ease):1/workingDistance
    const distance=solo?Math.max(7,solo.userData.size*2.9):1/lensPower
    const halfLength=solo?0:state.movement?16*f:(quartz?66:62)*f
    const nearRatio=n.z*halfLength/distance
    const perspective=1/(1-nearRatio*nearRatio)
    fit/=perspective
    if(profile&&!solo)fit=Math.min(fit*1.49,w*.84/50,h*.72/(16+125*f))
    const offset=halfLength*nearRatio*perspective
    if(!solo&&!state.movement&&!profile){
      fit=Math.min(fit,fitPerspective(parts,root.quaternion,f,distance,n.x*offset,n.y*offset,w,h))
    }
    if(solo)fit=Math.min(w*.92,h*.78)/Math.max(3,solo.userData.size)
    scale=scale===0||solo||scale>fit*2?fit:scale+(fit-scale)*ease
    const px=scale*zoom
    root.scale.setScalar(px)
    // Re-centre the projected stack using a lens shift. Moving the optical
    // centre this way also keeps panning and the inspector free of parallax.
    const shift=px*offset
    const x=(w-width)/2+state.panX-n.x*shift
    const y=(height-h)/2-state.panY+(width<690?-.023:.001)*h-n.y*shift
    const motionTime=quartz&&time%1>.052?Math.floor(time)+.052:time
    const renderKey=[width,height,px,x,y,distance,spread,...root.quaternion,motionTime,lightAngle].map(n=>n.toFixed(5)).join('/')+'-'+state.selected+'-'+state.hover+'-'+state.solo+'-'+state.movement+'-'+state.dark
    if(renderKey===previousFrame&&!request.force)return null
    previousFrame=renderKey
    positionCamera(camera,width,height,distance*px,x,y)
    for(const g of root.children){
      const p=g.userData
      g.visible=solo?g===solo:!state.movement||g.name in levels
      place(g,f,state.movement?levels:null)
      if(g===solo){
        g.position.copy(p.centre).multiply(g.scale).applyQuaternion(g.quaternion).negate()
      }
      const active=!solo&&g.name===(state.hover||state.selected)
      for(const o of g.children)o.material=active?tint(o.userData.mat):o.userData.mat
    }
    const radius=solo?Math.max(1.7,solo.userData.size*.55):state.movement?17+16*f:26+(quartz?65:57)*f
    shade(px,root.position,radius,light,state.dark)
    renderer.render(scene,camera)
    return {spread,px,lightX:light.x,lightY:light.y,
      anchors:request.anchors.map(([id,point])=>screen(id,point)),
      shadows:request.shadows.map(id=>screen(id,origin))}
  }
  function screen(id,xyz){
    const g=parts[id]
    target.fromArray(xyz)
    target.applyMatrix4(g.matrixWorld)
    const magnification=camera.position.z/(camera.position.z-target.z)
    target.project(camera)
    return [(1+target.x)*width/2,(1-target.y)*height/2,magnification]
  }
  function pick(x,y){
    raycaster.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
    const hits=raycaster.intersectObjects(root.children.filter(g=>g.visible))
    const hit=hits.find(h=>!['crystal','window'].includes(h.object.parent.name)||h.point.distanceTo(h.object.parent.getWorldPosition(v))>(h.object.parent.name==='window'?12.4:gs?14.9:13)*zoom*scale)
    return (hit||hits[0])?.object.parent.name
  }
  return {frame,pick,switchWatch,get currentWatch(){return currentWatch}}
}
