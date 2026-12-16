import {Quaternion,Vector3} from 'three'

// The UI owns camera targets. Drag, zoom and keyboard input can continue
// while another thread builds the requested watch or finishes a slow frame.
export function createControls(canvas){
  const state={dark:false,movement:false,explode:.76,run:true,speed:1,zoom:1,panX:0,panY:0,
    selected:null,solo:false,hover:null,drawer:false,lightTarget:0,preset:null}
  const desired=new Quaternion(),temp=new Quaternion(),axis=new Vector3()
  let width,height
  function home(view='default'){
    state.preset=view
    state.panX=state.panY=0;state.zoom=1
    const portrait=height>width*1.12
    let angle=portrait?(width<690?1.12:.77):.226
    let tilt=-.865,twist=portrait?-1.07:-.51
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
    if(view==='opposite'){angle=Math.PI/2;tilt=Math.PI/2+.115;twist=0}
    if(view==='detail'){angle=0;tilt=-.39;twist=0}
    desired.setFromAxisAngle(axis.set(0,0,1),angle)
    desired.multiply(temp.setFromAxisAngle(axis.set(0,1,0),tilt))
    desired.multiply(temp.setFromAxisAngle(axis.set(0,0,1),twist))
  }
  function viewport(){
    const wasPortrait=height>width*1.12
    width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight)
    if(wasPortrait!==(height>width*1.12)&&['default','movement'].includes(state.preset))home(state.preset)
    return {width,height,ratio:Math.min(window.devicePixelRatio||1,2)}
  }
  viewport();home()
  function rotate(dx,dy){
    state.preset=null
    desired.premultiply(temp.setFromAxisAngle(axis.set(0,1,0),dx*.008))
    desired.premultiply(temp.setFromAxisAngle(axis.set(1,0,0),dy*.008)).normalize()
  }
  function saveCamera(){
    const {zoom,panX,panY,preset}=state
    return {orientation:desired.toArray(),preset,zoom,panX,panY}
  }
  function restoreCamera({orientation,...placement}){
    desired.fromArray(orientation)
    Object.assign(state,placement)
  }
  function magnify(ratio,x=width/2,y=height/2){
    const next=Math.min(7,Math.max(.35,state.zoom*ratio))
    const a=next/state.zoom
    state.panX=(state.panX-x+width/2)*(a-1)+state.panX
    state.panY=(state.panY-y+height/2)*(a-1)+state.panY
    state.zoom=next
  }
  function rotateLight(){state.lightTarget+=Math.PI/3}
  function spreadMovement(){if(state.preset==='movement')home('movement')}
  return {state,viewport,home,rotate,magnify,rotateLight,spreadMovement,saveCamera,restoreCamera}
}
