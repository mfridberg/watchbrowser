import * as T from 'three'
import {assemble,place} from './assembly.js'
import {group,studio,TAU} from './workshop.js'
import {fitPerspective,positionCamera,projectedSpan} from './optics.js'
import {contact} from './contact.js'
import {attachLens} from './magnifier.js'
import {calibres} from './calibres.js'

const clamp=T.MathUtils.clamp
export function createScene(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.02
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const aim=studio(scene,renderer)
  let lightAngle=0,lightTarget=0
  const bank=group(scene),raycaster=new T.Raycaster()
  const watches={}
  let root=group(bank),parts={},gs=false,quartz=false,levels
  const {prepare,shade}=contact(renderer,scene,camera)
  let coil,springBase,springFlex,springAngle
  // Build each movement on first use and keep it available for comparisons.
  function buildWatch(id){
    const watch=assemble(bank,id)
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
  function switchWatch(id){
    const next=watches[id]??=buildWatch(id)
    next.root.quaternion.copy(root.quaternion)
    root.visible=false
    root=next.root;parts=next.parts
    gs=id==='seiko';quartz=id==='astron';levels=calibres[id].levels
    root.visible=true
    previousFrame=null
  }
  const state={dark:false,movement:false,explode:.76,run:true,speed:1,zoom:1,panX:0,panY:0,selected:null,solo:false,hover:null,drawer:false}
  let profile=false,lensPower=0,activePreset
  let width,height,scale=0,angle,tilt,twist,zoom=1,slide=0,spread=state.explode
  const desired=new T.Quaternion(),temp=new T.Quaternion(),axis=new T.Vector3()
  function home(view='default'){
    activePreset=view;profile=view==='profile'||view==='opposite'
    state.panX=state.panY=0;state.zoom=1
    const portrait=height>width*1.12
    angle=portrait?(width<690?1.12:.77):.226
    tilt=-.865;twist=portrait?-1.07:-.51
    if(view==='movement'){
      angle=.13;tilt=-.245;twist=-.18
      if(state.explode>0){
        angle+=state.explode*(portrait?1.12:.17)
        tilt-=state.explode*.87;twist-=state.explode*(portrait?1.07:.38)
      }
    }
    if(view==='front'){angle=twist=tilt=0}
    if(view==='back'){angle=twist=0;tilt=-Math.PI}
    if(view==='profile'){angle=-Math.PI/2;tilt=-Math.PI/2;twist=0}
    // A low view of the opposite flank reveals the return under the lugs.
    if(view==='opposite'){angle=Math.PI/2;tilt=Math.PI/2+.115;twist=0}
    if(view==='detail'){angle=0;tilt=-.39;twist=0}
    desired.setFromAxisAngle(axis.set(0,0,1),angle)
    desired.multiply(temp.setFromAxisAngle(axis.set(0,1,0),tilt))
    desired.multiply(temp.setFromAxisAngle(axis.set(0,0,1),twist))
  }
  const resize=()=>{
    width=canvas.clientWidth;height=canvas.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
  }
  resize();home();root.quaternion.copy(desired)
  window.addEventListener('resize',()=>{const was=height>width*1.12;resize();if(was!==(height>width*1.12)&&['default','movement'].includes(activePreset))home(activePreset)})
  function rotate(dx,dy){
    activePreset=null;profile=false
    desired.premultiply(temp.setFromAxisAngle(axis.set(0,1,0),dx*.008))
    desired.premultiply(temp.setFromAxisAngle(axis.set(1,0,0),dy*.008))
  }
  function spreadMovement(){
    if(activePreset==='movement')home('movement')
  }
  function saveCamera(){
    const {zoom,panX,panY}=state
    return {orientation:desired.clone(),preset:activePreset,profile,zoom,panX,panY}
  }
  function restoreCamera(saved){
    const {orientation,preset,profile:side,...placement}=saved
    activePreset=preset;profile=side
    desired.copy(orientation)
    Object.assign(state,placement)
  }
  function magnify(ratio,x=width/2,y=height/2){
    const next=clamp(state.zoom*ratio,.35,7)
    const a=next/state.zoom
    state.panX=(state.panX-x+width/2)*(a-1)+state.panX
    state.panY=(state.panY-y+height/2)*(a-1)+state.panY
    state.zoom=next
  }
  let time=0,previousFrame,previousInfo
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
  function frame(dt,dragging){
    const ease=1-Math.exp(-dt*12)
    lightAngle+=(lightTarget-lightAngle)*ease
    const light=aim(lightAngle,state.dark)
    root.quaternion.slerp(desired,dragging?.85:ease)
    if(state.run)time+=dt*state.speed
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
    const workingDistance=profile?(activePreset==='opposite'?300:1050):focal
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
    if(renderKey===previousFrame)return previousInfo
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
    previousInfo={spread,slide,px,lightX:light.x,lightY:light.y}
    return previousInfo
  }
  function screen(id,xyz){
    const g=parts[id]
    if(xyz)target.fromArray(xyz)
    else target.copy(g.userData.centre)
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
  function rotateLight(){lightTarget+=TAU/6}
  return {state,switchWatch,rotateLight,rotate,home,magnify,frame,screen,pick,spreadMovement,saveCamera,restoreCamera,inTrain:id=>id in levels}
}
