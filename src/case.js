import * as T from 'three'
import {drill} from './clearance.js'
import {PI,polished,group,mesh,tube,torus,rim,turned,steel,satin,silver,black,dark} from './workshop.js'

// Longitudinal stations run from the crown line all the way around the
// rounded lug nose. Separate strips retain a crisp break at polished facets.
export function middleCase(parent,gs=false){
  const half=gs?24.5:23.45, waist=gs?20.5:19.45
  const shoulder=gs?19.74:19.14, seat=gs?16.95:16.05
  const face=gs?2.48:2.56, rear=gs?-2.64:-2.48
  const tipRadius=gs?1.47:.62, start=half-tipRadius
  const outer=y=>{
    const f=y/half
    return waist-(gs?8.26:6.14)*f*f*(1+(gs?.44:.24)*(1-f))
  }
  const sag=y=>Math.max(0,(y-8)/(start-8))**2
  // Keep the brushed shoulders high over the spring-bar bores, then
  // roll the Tudor lug down into a rounded end.
  const drop=y=>Math.max(0,(y-11)/(half-11))
  const top=y=>face-(gs?3.9*sag(y):6.21*(1-Math.sqrt(Math.max(0,1-drop(y)**3.55))))
  // Thin the exposed flank without moving the thread or the gasket seat.
  const bottom=(y,x=outer(y))=>gs?rear-1.72*sag(y)*T.MathUtils.smoothstep(y,17.9,start):
    rear+(.68-2.35*(y/half)**2.12)*T.MathUtils.smoothstep(Math.hypot(x,y),17.05,19.4)
  const tipRise=top(half)-bottom(half)
  const polish=polished(gs?0xd4d8dc:0xe9e8e4,.96,gs?.108:.166,gs?.068:.335)
  const satinTop=satin.clone()
  satinTop.color.set(gs?0xdcdfe0:0xfaf9f4)
  const corner=gs?1.03:.53
  const chord=(r,v)=>Math.sqrt(Math.max(0,r*r-v*v))
  // Cross section from the inside of the case to the outside and back.
  function section(y,t=0){
    const x=outer(y),inner=Math.max(chord(seat,y),y>=chord(seat,10)?10:0)
    const blend=Math.max(0,Math.min(1,(y-6)/12))
    const fillet=1-Math.cos(t)
    // Continue the slope of each rail through the tip. Both meet at the
    // same tangent without a flat cut across the brushed surface.
    const tipCentre=(top(start)+bottom(start))*.5-.42
    const hi=gs?top(y)*(1-fillet)+tipCentre*fillet:top(y)
    const lo=gs?bottom(y)*(1-fillet)+tipCentre*fillet:bottom(y,x-.17)+tipRise*fillet
    const taper=gs?1-fillet:Math.min(1,Math.max(0,(hi-lo)/1.6))
    const edge=(gs?.52*blend:.24+.04*blend)*taper
    const bevel=(gs?.88:.27)*taper
    return [[inner,y,hi],[x-corner-.05,y,hi-edge],[x-corner,y,hi-edge-.025*taper],
      [x-.055,y,hi-edge-bevel],[x,y,hi-edge-bevel-.075*taper],
      [x,y,lo+.21*taper],[x-.17,y,lo],[inner,y,gs?lo:bottom(y,inner)+tipRise*fillet]]
  }
  // A slight convexity in the polished sides spreads strip-light reflections
  // across the height of the case. Keep hard normals at the bevels.
  function belly(height,f){return .115*height*f*(1-f)}
  function strip(g,rows,a,b,material,surface){
    const flank=surface==='flank',guard=surface==='guard',underside=surface==='underside'
    const pos=[],uv=[],faces=[]
    const steps=flank||underside?10:guard?b-a:1,stride=steps+1
    for(let i=0;i<rows.length;i++){
      const row=rows[i]
      for(let j=0;j<=steps;j++){
        const column=guard?(a+j)%row.length:j?b:a
        let [x,y,z]=row[column]
        if(flank){
          const f=j/steps
          z=T.MathUtils.lerp(row[a][2],row[b][2],f)
          x=row[a][0]+belly(row[a][2]-row[b][2],f)
        }else if(underside){
          x=T.MathUtils.lerp(row[a][0],row[b][0],j/steps)
          z=bottom(y,x)+row[b][2]-bottom(y,row[b][0])
        }
        pos.push(x,y,z)
        if(flank)uv.push(.03+g.scale.y*y/17,.5+z/17+.21*g.scale.x)
        else if(guard)uv.push((x+y)/14,.5+z/14)
        else if(!gs&&material===satinTop)uv.push((y+.34*x)/32+g.scale.x*.13,.34+(x-.34*y)/30+g.scale.y*.09)
        else uv.push(y/half,(x+z*.15)/22)
        const k=i*stride+j
        if(i&&j)faces.push(k-stride-1,k-stride,k-1,k-stride,k,k-1)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(faces);geo.computeVertexNormals()
    return mesh(g,geo,material)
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
      row.push([[x,y,top(y)],[x,y,bottom(y,x)]])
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
    const surfaces=[satinTop,silver,gs?polish:silver,steel,polish,silver,satinTop]
    const contours=gs?{}:{4:'flank',6:'underside'}
    const sides=surfaces.map((m,i)=>strip(g,sweep,i,i+1,m,contours[i]))
    strip(g,sweep.slice(0,65),7,0,steel)
    const innerWall=strip(g,inside,7,0,satinTop)
    strip(g,fill[0],0,1,steel);strip(g,fill.at(-1),1,0,satinTop)
    for(let j=1;j<fill.length;j++){
      const rows=fill[j].map(([a,b],i)=>[a,fill[j-1][i][0],fill[j-1][i][1],b])
      strip(g,rows,0,1,satinTop);strip(g,rows,2,3,satinTop)
    }
    if(!gs){
      // Bore both walls on the transverse spring-bar axis. Match the lip
      // of the countersink to the changing curvature of the polished side.
      const y=half-2.25,z=-2.06,r=.605,n=32
      const walls=[innerWall,sides[4]]
      for(const wall of walls)wall.geometry=wall.geometry.toNonIndexed()
      drill(walls,r,true,z,y,n)
      const rows=[]
      for(let i=0;i<=n;i++){
        const c=Math.cos(2*PI*i/n),s=Math.sin(2*PI*i/n)
        const v=y+r*c,h=z+r*s
        const cross=section(v),high=cross[4][2],depth=high-cross[5][2]
        const x=outer(v)+belly(depth,(high-h)/depth)
        rows.push([[10,v,h],[10.13,y+.48*c,z+.48*s],[x-.15,y+.48*c,z+.48*s],[x,v,h]])
      }
      strip(g,rows,0,1,steel);strip(g,rows,1,2,dark);strip(g,rows,2,3,steel)
      continue
    }
    const y=half-2.62,z=(top(y)+bottom(y))*.5-.55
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
      // Rounded guards blend down from the shoulders and wrap around
      // the crown. Close the end by shrinking each successive section.
      const rows=[]
      for(let j=0;j<=54;j++){
        const t=Math.min(1,j/36),a=Math.max(0,j-36)*PI/36
        const x=18+3.03*t+.53*Math.sin(a),round=Math.cos(a)
        const outside=9.14-4.92*t+1.62*t*t,inside=3.54+.05*t
        const mid=(outside+inside)*.5,width=(outside-inside)*.5*round
        const height=(2.11-.18*t*t)*round
        const row=[]
        const curve=v=>Math.sign(v)*Math.abs(v)**.65
        for(let i=0;i<32;i++){
          const theta=i*PI/16
          row.push([x,mid+width*curve(Math.cos(theta)),.19-.24*t+height*curve(Math.sin(theta))])
        }
        rows.push(row)
      }
      strip(guard,rows,5,11,satinTop,'guard')
      strip(guard,rows,11,37,polish,'guard')
    }
  }
  const neck=group(parent,waist-.14,0,-.2);neck.rotation.y=PI/2
  rim(neck,.84,1.96,gs?.99:1.04,0,steel)
  for(let i=0;i<4;i++)torus(neck,1.95,.063,i*.12,steel)
}
