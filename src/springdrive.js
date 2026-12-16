import * as T from 'three'
import {PI,TAU,polar,group,mesh,canvasMap,standard,grain,perlage,steel,silver,lathed,satin,dark,black,gold,pale,bronze,ruby,blue,tube,torus,ring,box,winding,rim,path,hole,cut,teeth,wheel,screw,jewel} from './workshop.js'
import {mainspring} from './movement.js'
import {signature,lettering} from './seiko.js'

function striped(c,rotor){
  c.save()
  c.rotate(rotor?-.37:.63)
  for(let i=-720;i<780;i+=92){
    const grad=c.createLinearGradient(i,0,i+92,0)
    ;['#747c84','#a7b0b7','#f2f3f5','#c6cdd5','#989da3','#767d85'].forEach((col,j)=>grad.addColorStop([0,.09,.27,.54,.87,1][j],col))
    c.fillStyle=grad;c.fillRect(i,-720,93,1440)
  }
  c.restore();grain(c,17)
  if(rotor){
    signature(c,0,222,1.43,'#0e245b')
    lettering(c,0,317,67,'#11265c')
  }else{
    c.fillStyle='#9f6323';c.font='bold 34px Arial'
    const line='9R65A   JAPAN   •   30 JEWELS'
    Array.from(line).forEach((letter,i)=>{
      c.save();c.rotate((i-(line.length-1)/2)*.068);c.fillText(letter,0,-353);c.restore()
    })
  }
}
function stripes(g,s,z,rotor){
  const finish=canvasMap(1024,c=>striped(c,rotor))
  const material=standard(0xffffff,.71,.325,{map:finish,bumpMap:finish,bumpScale:.061})
  for(const sign of [-1,1]){
    const geo=new T.ShapeGeometry(s,80),uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+sign*uv.getX(i)/29.4,.5+uv.getY(i)/29.4)
    if(sign<0){
      const idx=geo.index.array
      for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]
      geo.computeVertexNormals()
    }
    mesh(g,geo,material,0,0,sign*z)
  }
}
export function springDrive(part){
  let g=part('date',2.19,-7.95)
  const calendar=canvasMap(1536,c=>{
    c.fillStyle='#fafafa';c.fillRect(-500,-500,1000,1000);c.fillStyle='#121519'
    c.font='500 73px Arial'
    for(let i=0;i<31;i++){
      c.save();c.rotate(-i*TAU/31);c.scale(1.13,1);c.fillText(String(i+1),371,2);c.restore()
    }
  })
  rim(g,9.58,14.01,.22,0,silver)
  ring(g,9.59,14.01,.119,standard(0xffffff,.04,.57,{map:calendar}))
  teeth(g,9.36,31,.56,.58,.21,0,silver)
  g=part('calendar',1.8,-10.52,5.02,4.27);wheel(g,2.77,34,4,silver)
  box(g,.4,3.54,.21,0,1.46,.21,gold)
  g=part('hours',1.91,-11.89);wheel(g,3.84,52)
  rim(g,.39,.66,1.235,.648,steel)
  g=part('pinion',2.29,-13)
  rim(g,.17,.41,2.81,-.095,steel)
  teeth(g,.46,12,.26,.12,.43,-.7,gold)
  g=part('differential',1.82,-11.05,-3.13,-5.78)
  wheel(g,2.54,44,5,silver);rim(g,.57,1.28,.17,.16,gold)
  for(const a of [0,PI]){
    const sat=group(g,...polar(1.57,a),.23)
    wheel(sat,.72,13,3,pale)
  }
  tube(g,.23,1.46,.72,steel)
  g=part('keyless',1.67,-12.1)
  cut(g,[[6.5,-.4],[7.74,-2.16],[10.54,-1.62],[11.07,1.32],[8.6,2.67],[6.79,1.01]],.23,0,lathed)
  screw(g,9.72,1.13,.14);screw(g,7.88,-.89,.14)
  const sliding=group(g,8.48,0,-1.87);sliding.rotation.y=PI/2
  rim(sliding,.48,.606,2.81,0,silver);teeth(sliding,.627,13,.143,.18,1.85,0,steel)
  g=part('plate',.97,-16.2)
  const plate=new T.Shape()
  plate.absarc(0,0,14.92,0,TAU)
  const cutouts=[[0,0,.91],[6.14,-6.14,4.35],[-5.7,6.32,3.97],[6.1,6.59,3.06],[-5,-4,2.48],[9.46,.19,1.09],[-.83,-9.41,1.3],[.54,11.02,1.41],[-11.26,1.24,1.14]]
  for(const [x,y,r] of cutouts){hole(plate,x,y,r);torus(g,r+.116,.083,.46,silver,x,y)}
  cut(g,plate,.91,0,perlage,.077)
  torus(g,14.68,.125,.434,steel)
  for(let i=0;i<22;i++){
    const [x,y]=polar(13.65,i*TAU/22)
    tube(g,.385,.15,.44,dark,x,y,28);tube(g,.246,.18,.44,pale,x,y,24)
  }
  g=part('screws',1.46,-15.71)
  for(const a of [.2,1.3,1.9,3.6,4.3,5.72])screw(g,...polar(12.32,a),0,.66)
  g=part('jewels',1.46,-15.65)
  for(const [x,y] of [[-4.06,-2.78],[-3.13,-5.78],[2.81,3.86],[-6.12,-.4],[6.36,1.52],[7.56,10.36],[1.97,-1.93]])jewel(g,x,y,0,.574)
  g=part('barrel',-.33,-22.2,6.14,-6.14)
  g.scale.set(.748,.748,1)
  tube(g,5.76,.46,-.407,gold)
  rim(g,5.39,5.73,.91,.39,pale)
  teeth(g,5.89,92,.42,.217,.43,-.51,gold)
  tube(g,.968,1.92,0,steel)
  g=part('spring',.11,-20.82,6.14,-6.14)
  g.scale.set(.748,.748,1)
  mainspring(g,13,1.067,5.31)
  g=part('centre',.03,-21.6);wheel(g,4.026,72,6,gold)
  g=part('third',-.38,-22.86,-4.06,-2.78);wheel(g,4.03,68,6,pale)
  g=part('fourth',-.88,-25.15);wheel(g,3.94,66,5,gold)
  tube(g,.155,5.86,2.033,steel)
  g=part('fifth',-.645,-26.44,2.81,3.86);wheel(g,3.64,58,5,silver)
  g=part('sixth',-1.209,-27.38,3.5,8.07);wheel(g,2.98,54,6,pale)
  g=part('glide',-.919,-29.12,6.76,6.76)
  wheel(g,2.47,44,5,gold)
  tube(g,1.32,.75,.22,dark);torus(g,1.35,.116,.62,gold)
  for(let i=0;i<4;i++)tube(g,.128,.03,.607,i?steel:pale,...polar(.95,i*PI/2),24)
  tube(g,.6,1.62,0,silver);jewel(g,0,0,.83,.3)
  g=part('stator',-.355,-30.53)
  const copper=standard(0xd0713c,.73,.265)
  cut(g,[[4.28,5.37],[5.78,4.16],[9.42,4.76],[10.25,.48],[13.07,1.14],[11.3,7.6],[8.63,9.87],[5.35,9.71],[4.32,8.53],[5.62,8.14],[8.14,8.21],[8.82,6.44],[7.49,5.32]],.292,0,satin,.07)
  for(const [x,y,a,l] of [[10.85,3.46,-.34,4.3],[7.27,10.36,1.87,4.96]]){
    const coil=group(g,x,y);coil.rotation.z=a
    const core=group(coil);core.rotation.x=PI/2;core.scale.set(.61,.61,1)
    tube(core,1.102,l,0,bronze)
    winding(core,1.15,l-.35,39,(l-.35)/81,copper)
    for(const side of [-1,1])tube(core,1.33,.23,side*l/2,steel)
  }
  g=part('circuit',-.51,-28.43,-6.27,6.29)
  const ceramic=standard(0x263531,.28,.46)
  cut(g,[[-5.61,-2.56],[-3.24,3.26],[1.09,3.39],[4.1,3.31],[3.77,-2.7]],.47,0,ceramic,.18)
  box(g,3.75,3.72,.52,-.72,.23,.39,black)
  for(let n=0;n<10;n++){
    const y=n*.341-1.23
    for(const k of [-1,1])box(g,1.27,.138,.14,-.72+k*2.35,y,.294,gold)
  }
  // Solder pads, fan-out and surface-mounted passives beside the IC.
  const traces=standard(0xb69b51,.62,.34)
  for(const k of [-1,1]){
    for(let i=0;i<5;i++){
      const x=-.72+k*2.9,y=i*.682-1.23
      const end=x+k*(k>0?.64:.27)
      const a=new T.Vector3(x,y,.256),b=new T.Vector3(end,y+.29,.256)
      const route=new T.LineCurve3(a,b)
      mesh(g,new T.TubeGeometry(route,2,.043,5,false),traces)
      tube(g,.125,.054,.26,traces,end,y+.29,20)
      tube(g,.066,.059,.269,dark,end,y+.29,20)
    }
  }
  for(const x of [-2.64,-1.3,.04,1.38,2.72]){
    box(g,.93,.414,.158,x,-2.015,.29,silver)
    box(g,.57,.45,.187,x,-2.015,.322,x===1.38?bronze:dark)
  }
  tube(g,.18,.025,.66,satin,-2.07,1.61,24)
  for(const p of [[-4.1,-1.58],[2.805,2.56]])screw(g,...p,.26,.46)
  g=part('quartz',-.703,-29.92,-5.03,10.64)
  const can=group(g);can.rotation.y=PI/2;can.scale.set(.634,.634,1)
  tube(can,.963,5.34,0,silver);tube(can,.912,.31,-2.79,black)
  for(const i of [-1,1])tube(can,.106,1.74,-3.65,gold,0,i*.36)
  g=part('magic',-1.275,-32.62,-2.2,-1.04)
  cut(g,[[.13,1.91],[-1.44,.45],[-6.05,-1.1],[-6.93,-3.53],[-5.76,-2.93],[-5.01,-1.66],[-.73,-.84],[-.33,-5.32],[-1.51,-6.84],[-.4,-6.63],[.64,-5.4],[1.35,.47]],.25,0,silver,.096)
  rim(g,.45,1.04,.45,0,gold);screw(g,0,0,.22,.48)
  g=part('ratchet',-1.51,-33.95,-6.1,-7.12)
  tube(g,3.88,.195,0,lathed);teeth(g,3.97,63,.39,.188,.188,0,steel)
  torus(g,3.45,.052,.11,silver);screw(g,0,0,.107,.825)
  g=part('bridge',-1.96,-37.72)
  const deck=new T.Shape()
  deck.moveTo(-12.2,-4.5);deck.lineTo(-10.64,3.92);deck.lineTo(-12.5,6.01)
  deck.bezierCurveTo(-8.23,14.4,1.47,16.84,9.76,10.61)
  deck.lineTo(9.63,9.75);deck.lineTo(4.09,9.15);deck.lineTo(3.43,5.65)
  deck.lineTo(7.72,3.86);deck.quadraticCurveTo(10.27,3.92,12.41,-.66)
  deck.lineTo(12.35,-5.46);deck.bezierCurveTo(9.48,-11.52,3.74,-14.51,-1.83,-13.21)
  deck.lineTo(-.36,-6.61);deck.lineTo(-2.01,-2.71);deck.closePath()
  hole(deck,0,0,2.35);hole(deck,-5.86,3.53,1.41);hole(deck,6.14,-4.15,2.17)
  cut(g,deck,.66,0,steel,.14);stripes(g,deck,.344,false)
  for(const sign of [1,-1]){
    const side=group(g,0,0,.34*sign)
    for(const [x,y] of [[-10,6.15],[-7.1,-1.8],[5.12,10.81],[10.75,-1.89],[2.92,-10.76]]){
      const s=group(side,x,y);if(sign<0)s.rotation.x=PI
      screw(s,0,0,0,.76)
    }
    for(const [x,y] of [[-4.06,-2.78],[2.81,3.86],[3.5,8.07],[-2.2,6.4],[8.7,1.67]]){
      const j=group(side,x,y);if(sign<0)j.rotation.x=PI
      jewel(j,0,0,0,.609)
    }
  }
  g=part('rotor',-3.23,-46.21)
  const rotor=new T.Shape()
  rotor.absarc(0,0,14.58,PI,TAU,false)
  rotor.lineTo(13.64,.52);rotor.lineTo(10.28,-1.53);rotor.lineTo(2.07,1.83)
  rotor.quadraticCurveTo(0,2.98,-2.07,1.83)
  rotor.lineTo(-10.28,-1.53);rotor.lineTo(-13.64,.52);rotor.closePath()
  hole(rotor,0,0,1.995)
  for(const k of [-1,1])rotor.holes.push(path([[1.68*k,-2.09],[3.22*k,-1.73],[9.68*k,-4.07],[7.11*k,-5.86],[3.11*k,-5.73],[1.68*k,-4.24]]))
  cut(g,rotor,.81,0,steel,.07)
  stripes(g,rotor,.414,true)
  for(const z of [-.42,.42])mesh(g,new T.TorusGeometry(14.03,.54,12,120,PI),lathed,0,0,z).rotation.z=PI
  g=part('bearing',-3.23,-47.48)
  tube(g,1.9,.97,0,steel);tube(g,1.72,1.01,0,lathed)
  for(const z of [-.52,.52])for(let i=0;i<3;i++)tube(g,.32,.07,z,dark,...polar(1.01,i*TAU/3))
}
