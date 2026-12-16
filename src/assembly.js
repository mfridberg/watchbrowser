import * as T from 'three'
import {batch,group,setFinishSeed} from './workshop.js'
import {exterior} from './exterior.js'
import {fitShafts} from './clearance.js'
import {seikoExterior} from './seiko.js'
import {springDrive} from './springdrive.js'
import {astronExterior,astronMovement} from './astron.js'
import {movement} from './movement.js'

const builders={
  tudor:[exterior,movement,9411],
  seiko:[seikoExterior,springDrive,9211],
  astron:[astronExterior,astronMovement,3500]
}

// Keep the assembled stack heights within mounted groups. A single offset
// translates each group, so a gasket or marker never drifts into its seat.
const stations={
  tudor:{bezel:56.76,crystal:45.98,dial:27.16,hour:27.6,minute:28,seconds:28.6,washer:7.81,case:4.4,spacer:-1.82,date:-10.35,
    calendar:-12.13,hours:-12.13,pinion:-13.58,keyless:-14.39,plate:-15.94,
    spring:-21.5,barrel:-23.83,centre:-25.82,third:-26.58,fourth:-28.27,escape:-28.05,
    fork:-27.54,balance:-27.78,bridge:-34.7,ratchet:-36.9,reversers:-36.9,
    rotor:-42.64,seal:-52.26,back:-59.85},
  seiko:{bezel:57.76,crystal:52.86,dial:28.05,case:5.1,plate:-17.17,rotor:-43.34},
  astron:{bezel:59,crystal:50.97,dial:30.33,case:4,plate:-8.64,battery:-43.4}
}
const mounted={pearl:'bezel',insert:'bezel',cyclops:'crystal',crystalSeal:'bezel',
  plots:'dial',frame:'dial',gauge:'dial',reserve:'dial',stem:'case',crown:'case',
  screws:'plate',jewels:'plate',hair:'balance',bearing:'rotor',insulator:'battery'}

export async function assemble(bank,id,progress=()=>{}){
  const watch={root:group(bank),parts:{}}
  function part(id,z,open,x=0,y=0){
    const g=group(watch.root,x,y,z)
    g.name=id;g.userData={x,y,z,open}
    watch.parts[id]=g;return g
  }
  const [outside,inside,seed]=builders[id]
  // Finishes stay identical regardless of the order the watches are opened.
  setFinishSeed(seed)
  await progress('exterior')
  outside(part)
  await progress('movement')
  inside(part)
  await progress('fit',watch.root.children.length)
  for(const g of watch.root.children){
    const p=g.userData
    p.travel=stations[id][mounted[g.name]||g.name]??(p.open-p.z)
    batch(g)
  }
  await progress('shafts')
  fitShafts(watch.parts,id)
  for(const g of watch.root.children){
    const bounds=new T.Box3().setFromObject(g)
    g.userData.outline=bounds.clone().translate(g.position.clone().negate())
    g.userData.centre=g.worldToLocal(bounds.getCenter(new T.Vector3()))
    g.userData.size=bounds.getSize(new T.Vector3()).length()
    g.children.forEach(o=>{o.userData.mat=o.material})
  }
  return watch
}

export function place(g,f,levels){
  const p=g.userData
  const travel=levels?(levels[g.name]??0)-p.z:p.travel
  g.position.set(p.x,p.y,p.z+travel*f)
  if(g.name==='crown')g.position.x+=f*15.7
  if(g.name==='stem')g.position.x+=f*12.7
}
