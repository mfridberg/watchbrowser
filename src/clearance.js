import * as T from 'three'
import {TAU,mesh,steel} from './workshop.js'

// Bore a polygonal cylinder through a mesh. Vertices
// created along a cut interpolate the old UVs and shading normals.
export function drill(meshes,r,alongX,z,y=0,count=20,limitX=null){
  const planes=[]
  for(let i=0;i<count;i++){
    const a=TAU*(i+.5)/count,c=Math.cos(a),s=Math.sin(a)
    const limit=r*Math.cos(Math.PI/count)
    planes.push(alongX?p=>(p[1]-y)*c+(p[2]-z)*s-limit:p=>p[0]*c+p[1]*s-limit)
  }
  // A finite cutter across the strap opening cuts two opposed blind
  // sockets without breaking through the outside faces of the lugs.
  if(limitX!==null)planes.unshift(p=>p[0]-limitX,p=>-p[0]-limitX)
  else if(alongX)planes.unshift(p=>-p[0])
  for(const o of meshes){
    const {index,attributes:src}=o.geometry
    const position=Array.from(src.position.array),normal=Array.from(src.normal.array),uv=Array.from(src.uv.array)
    const faces=[]
    function vertex(i){
      return [position[3*i],position[3*i+1],position[3*i+2],i]
    }
    function crossing(a,b,t){
      const k=position.length/3
      for(const values of [position,normal,uv]){
        const size=values===uv?2:3
        for(let j=0;j<size;j++){
          const start=values[a[3]*size+j]
          values.push(start+(values[b[3]*size+j]-start)*t)
        }
      }
      return vertex(k)
    }
    function emit(poly){
      for(let j=2;j<poly.length;j++)faces.push(poly[0][3],poly[j-1][3],poly[j][3])
    }
    for(let i=0;i<(index?.count??src.position.count);i+=3){
      const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2
      let poly=[vertex(a),vertex(b),vertex(c)]
      if(poly.every(p=>p[1]>y+r)||poly.every(p=>p[1]<y-r)||
         (alongX?(limitX===null&&poly.every(p=>p[0]<=0))||poly.every(p=>p[2]>z+r)||poly.every(p=>p[2]<z-r):
           poly.every(p=>p[0]>r)||poly.every(p=>p[0]<-r))){
        faces.push(a,b,c);continue
      }
      for(const distance of planes){
        const inside=[],outside=[]
        let a=poly.at(-1),da=distance(a)
        for(const b of poly){
          const db=distance(b)
          if((da>0)!==(db>0)){
            const p=crossing(a,b,da/(da-db))
            inside.push(p);outside.push(p)
          }
          ;(db>0?outside:inside).push(b)
          a=b;da=db
        }
        emit(outside)
        if(inside.length<3)break
        poly=inside
      }
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(faces)
    geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    o.geometry.dispose()
    o.geometry=geo
  }
}

function bore(part,r,from,to,alongX=false,z=0){
  const count=20
  drill(part.children,r,alongX,z,0,count)
  lineBore(part,r,from,to,alongX,z)
}
export function lineBore(part,r,from,to,alongX,z,y=0){
  // Inner lining with normals facing the axis.
  const lining=new T.CylinderGeometry(r,r,to-from,20,1,true)
  lining.rotateX(Math.PI/2).scale(-1,1,1)
  const n=lining.attributes.normal
  for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
  const mid=(from+to)/2
  if(alongX)lining.rotateY(Math.PI/2)
  mesh(part,lining,steel,alongX?mid:0,y,alongX?z:mid)
}

export function fitShafts(parts,id){
  const gs=id==='seiko',quartz=id==='astron'
  const axis=parts.stem.userData.z
  const gap=quartz?.56:.845
  const inner=gs?15.8:quartz?15.35:15.28
  const outer=gs?20.5:quartz?16.1:19.45
  bore(parts.case,gap,inner-.02,outer,true,axis)
  bore(parts.spacer,gap,gs?15.12:quartz?15.04:13.06,gs?15.68:quartz?15.25:15.17,true,axis-parts.spacer.userData.z)
  // Three concentric tubes carry the hour hand, minute hand and seconds.
  bore(parts.hours,.445,-.12,.12)
  bore(parts.hour,.443,-.06,.06)
  bore(parts.minute,.19,-.06,.06)
  bore(parts.centre,.18,-.34,.34)
}
