import * as T from 'three'
import {PI,group,mesh,tube,torus,rim,turned,steel,satin,silver,black,dark,standard} from './workshop.js'

// Longitudinal stations run from the crown line all the way around the
// rounded lug nose. Separate strips retain a crisp break at polished facets.
export function middleCase(parent,gs=false){
  const half=gs?24.5:23.45, waist=gs?20.5:19.45
  const shoulder=gs?19.74:19.14, seat=gs?16.95:16.05
  const face=gs?2.48:2.56, rear=gs?-2.64:-2.48
  const tipRadius=gs?1.47:1.635, start=half-tipRadius
  const outer=y=>{
    const f=y/half
    return waist-(gs?8.26:6.14)*f*f*(1+(gs?.44:.24)*(1-f))
  }
  const sag=y=>Math.max(0,(y-(gs?8:9))/(start-(gs?8:9)))**2
  const top=y=>face-(gs?3.9:3.64)*sag(y)
  // Back-cover clearance below the shoulders, blending into the lug drop.
  const bottom=y=>rear-(gs?1.72:1.87)*sag(y)*T.MathUtils.smoothstep(y,gs?17.9:17, start)
  const polish=standard(gs?0xd4d8dc:0xe9e8e4,.96,gs?.108:.146)
  const satinTop=satin.clone()
  satinTop.color.set(gs?0xdcdfe0:0xfaf9f4)
  const corner=gs?1.03:.31
  const chord=(r,v)=>Math.sqrt(Math.max(0,r*r-v*v))
  // Cross section from the inside of the case to the outside and back.
  function section(y,t=0){
    const x=outer(y),inner=Math.max(chord(seat,y),y>=chord(seat,10)?10:0)
    const blend=Math.max(0,Math.min(1,(y-6)/12))
    const fillet=1-Math.cos(t)
    // Continue the slope of each rail through the tip. Both meet at the
    // same tangent without a flat cut across the brushed surface.
    const tipCentre=(top(start)+bottom(start))*.5-.42
    const hi=top(y)*(1-fillet)+tipCentre*fillet
    const lo=bottom(y)*(1-fillet)+tipCentre*fillet
    const edge=(gs?.52:.16)*blend*(1-fillet)
    const bevel=(gs?.88:.26)*(1-fillet)
    return [[inner,y,hi],[x-corner-.05,y,hi-edge],[x-corner,y,hi-edge-.025*(1-fillet)],
      [x-.055,y,hi-edge-bevel],[x,y,hi-edge-bevel-.075*(1-fillet)],
      [x,y,lo+.21*(1-fillet)],[x-.17,y,lo],[inner,y,lo]]
  }
  function strip(g,rows,a,b,material){
    const pos=[],uv=[],faces=[]
    for(let i=0;i<rows.length;i++){
      for(const j of [a,b]){
        const [x,y,z]=rows[i][j]
        pos.push(x,y,z);uv.push(y/half,(x+z*.15)/22)
      }
      const k=i*2
      if(i)faces.push(k-2,k-1,k,k-1,k+1,k)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(faces);geo.computeVertexNormals()
    mesh(g,geo,material)
  }
  const split=chord(seat,10),end=chord(shoulder,10)
  const sweep=[]
  for(let i=0;i<=64;i++)sweep.push(section(split*i/64))
  for(let i=1;i<=88;i++)sweep.push(section(split+(start-split)*i/88))
  for(let i=1;i<=26;i++){
    const t=PI*.5*i/26
    sweep.push(section(start+tipRadius*Math.sin(t),t))
  }
  const fill=[]
  for(let j=0;j<=16;j++){
    const row=[]
    for(let i=0;i<=90;i++){
      const x=10*i/90
      const y=T.MathUtils.lerp(chord(seat,x),chord(shoulder,x),j/16)
      row.push([[x,y,top(y)],[x,y,bottom(y)]])
    }
    fill.push(row)
  }
  const inside=[]
  for(let i=0;i<=62;i++){
    const y=end+(start-end)*i/62
    inside.push(section(y))
  }
  inside.push(...sweep.slice(-26))
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const g=group(parent);g.scale.set(sx,sy,1)
    ;[satinTop,silver,gs?polish:silver,steel,polish,silver,satinTop].forEach((m,i)=>strip(g,sweep,i,i+1,m))
    strip(g,sweep.slice(0,65),7,0,steel)
    strip(g,inside,7,0,satinTop)
    strip(g,fill[0],0,1,steel);strip(g,fill.at(-1),1,0,satinTop)
    for(let j=1;j<fill.length;j++){
      const rows=fill[j].map(([a,b],i)=>[a,fill[j-1][i][0],fill[j-1][i][1],b])
      strip(g,rows,0,1,satinTop);strip(g,rows,2,3,satinTop)
    }
    const y=half-(gs?2.62:2.36),z=(top(y)+bottom(y))*.5-(gs?.55:.16)
    const bore=group(g,outer(y),y,z)
    bore.rotation.order='ZYX'
    bore.rotation.z=Math.atan((outer(y-.05)-outer(y+.05))*10)
    bore.rotation.y=PI/2
    tube(bore,.5,.043,.013,dark);tube(bore,.383,.052,.022,black)
    torus(bore,.481,.047,.03,silver)
    const innerHole=group(g,9.985,y,z);innerHole.rotation.y=-PI/2
    tube(innerHole,.58,.04,0,dark);torus(innerHole,.553,.04,.021,steel)
  }
  // An uninterrupted annular seat carries the crystal and back threads.
  const insideR=gs?15.8:15.28
  const shoulderProfile=gs?
    [[15.73,1.98],[15.73,3.55],[15.8,3.55],[15.8,2.74]]:
    [[14.26,1.98],[14.26,3.18],[13.21,3.18],[14.02,4.29],[14.17,4.29],[14.17,2.74]]
  turned(parent,[...shoulderProfile,[seat+.32,2.74],[seat+.45,2.54],[seat+.08,1.56],[seat+.08,-1.9],
    [seat+.31,rear+.03],[seat+.16,rear-.16],[insideR+.09,rear-.16],[insideR,rear+.07],[insideR,1.98]],steel)
  rim(parent,seat-.12,seat+.75,.18,2.66,satin)
  for(let i=0;i<5;i++)torus(parent,insideR,.078,rear+.16+i*.23,silver)
  if(!gs){
    rim(parent,14.93,15.04,.45,2.97,black)
    rim(parent,15.05,16.3,.28,2.85,steel,.052)
    for(const sy of [-1,1]){
      const guard=group(parent);guard.scale.y=sy
      const rows=[]
      for(let j=0;j<=36;j++){
        const t=j/36,x=18+3.46*t,fall=t**2
        const tip=Math.max(0,(t-.86)/.14)**2
        const outerY=8.96-5.73*t+1.97*fall-.29*tip
        const innerY=3.51+.055*t+.13*tip
        const high=2.5-.78*fall-.17*tip,low=-2.54+.71*fall+.17*tip
        rows.push([[x,outerY-.18,high-.35],[x,innerY+.16,high],[x,innerY,high-.2],[x,innerY,low+.2],[x,innerY+.16,low],[x,outerY-.18,low+.25],[x,outerY,low+.43],[x,outerY,high-.54]])
      }
      for(let i=0;i<8;i++)strip(guard,rows,i,(i+1)%8,i===0?satinTop:polish)
      const points=rows.at(-1)
      const centre=new T.Vector3(21.54,4.27,-.12)
      for(let i=0;i<8;i++){
        const geo=new T.BufferGeometry().setFromPoints([centre,new T.Vector3(...points[i]),new T.Vector3(...points[(i+1)%8])])
        geo.computeVertexNormals();geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,0,0,0],2));mesh(guard,geo,silver)
      }
    }
  }
  const neck=group(parent,waist-.14,0,-.2);neck.rotation.y=PI/2
  rim(neck,.84,1.96,gs?.99:1.04,0,steel)
  for(let i=0;i<4;i++)torus(neck,1.95,.063,i*.12,steel)
}
