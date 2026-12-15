import {Vector3} from 'three'

const sample=new Vector3()
const ring=Array.from({length:32},(_,i)=>{
  const t=i*Math.PI/16
  return [Math.cos(t),Math.sin(t)]
})

// A rotation can put a component of the unit axis a fraction above 1.
// Keep the projected span finite when the watch is exactly edge-on.
export function projectedSpan(component,length,diameter){
  const axial=Math.min(1,Math.abs(component))
  return length*axial+diameter*Math.sqrt(1-axial*axial)
}

// Estimate the projected limits in millimetres at the centre of focus.
// Include the crown on its transverse axis as well as both ends of the stack.
export function fitPerspective(parts,rotation,f,distance,shiftX,shiftY,width,height){
  let xMax=0,yMax=0
  function include(x,y,z){
    sample.set(x,y,z).applyQuaternion(rotation)
    const k=distance/(distance-sample.z)
    xMax=Math.max(xMax,Math.abs(sample.x*k-shiftX))
    yMax=Math.max(yMax,Math.abs(sample.y*k-shiftY))
  }
  for(const id of ['bezel','back','crystal','window','insert','lid','case','crown']){
    const g=parts[id]
    if(!g)continue
    const {x,y,z,travel,outline}=g.userData
    const centre=z+travel*f
    const {min,max}=outline
    for(const depth of [centre+min.z,centre+max.z]){
      if(id==='case'||id==='crown'){
        // Limit the case by its lug tips and waist instead of a box.
        const side=id==='crown'?15.7*f:0
        for(const a of [min.x,max.x]){
          include(a+side,0,depth)
          for(const b of [min.y,max.y])include(a*(id==='case'?.73:1)+side,b,depth)
        }
      }else{
        for(const [u,v] of ring)include(x+u*max.x,y+v*max.y,depth)
      }
    }
  }
  return Math.min(width*.463/xMax,height*.363/yMax)
}

export function positionCamera(camera,width,height,focal,x,y){
  camera.position.z=focal
  camera.near=focal*.45;camera.far=focal*1.55
  camera.fov=360/Math.PI*Math.atan(height/(2*focal))
  camera.setViewOffset(width,height,-x,y,width,height)
  camera.updateMatrixWorld()
}
