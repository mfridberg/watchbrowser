import * as T from 'three'
import {TAU,mesh,steel} from './workshop.js'

// Bore a polygonal cylinder through non-indexed triangles. Vertices
// created along a cut interpolate the old UVs and shading normals.
export function drill(meshes,r,alongX,z,y=0,count=20){
  const planes=[]
  for(let i=0;i<count;i++){
    const a=TAU*(i+.5)/count,c=Math.cos(a),s=Math.sin(a)
    const limit=r*Math.cos(Math.PI/count)
    planes.push(alongX?p=>(p[1]-y)*c+(p[2]-z)*s-limit:p=>p[0]*c+p[1]*s-limit)
  }
  if(alongX)planes.unshift(p=>-p[0])
  for(const o of meshes){
    const src=o.geometry.attributes
    const position=[],normal=[],uv=[]
    function vertex(i){
      return [src.position.getX(i),src.position.getY(i),src.position.getZ(i),
        src.normal.getX(i),src.normal.getY(i),src.normal.getZ(i),src.uv.getX(i),src.uv.getY(i)]
    }
    function emit(poly){
      for(let j=2;j<poly.length;j++)for(const p of [poly[0],poly[j-1],poly[j]]){
        position.push(p[0],p[1],p[2]);normal.push(p[3],p[4],p[5]);uv.push(p[6],p[7])
      }
    }
    for(let i=0;i<src.position.count;i+=3){
      let poly=[vertex(i),vertex(i+1),vertex(i+2)]
      if(poly.every(p=>p[1]>y+r)||poly.every(p=>p[1]<y-r)||
         (alongX?poly.every(p=>p[0]<=0)||poly.every(p=>p[2]>z+r)||poly.every(p=>p[2]<z-r):
           poly.every(p=>p[0]>r)||poly.every(p=>p[0]<-r))){
        emit(poly);continue
      }
      for(const distance of planes){
        const inside=[],outside=[]
        let a=poly.at(-1),da=distance(a)
        for(const b of poly){
          const db=distance(b)
          if((da>0)!==(db>0)){
            const t=da/(da-db)
            const p=a.map((v,k)=>v+(b[k]-v)*t)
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
  // Inner lining with normals facing the axis.
  const lining=new T.CylinderGeometry(r,r,to-from,count,1,true)
  lining.rotateX(Math.PI/2).scale(-1,1,1)
  const n=lining.attributes.normal
  for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
  const mid=(from+to)/2
  if(alongX)lining.rotateY(Math.PI/2)
  mesh(part,lining,steel,alongX?mid:0,0,alongX?z:mid)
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
