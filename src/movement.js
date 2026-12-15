import * as T from 'three'
import {PI,TAU,polar,group,mesh,canvasMap,standard,grain,brushing,perlage,steel,silver,lathed,satin,dark,black,gold,pale,bronze,ruby,blue,tube,torus,ring,box,turned,rim,path,hole,cut,teeth,wheel,screw,jewel} from './workshop.js'

function arcText(c,text,r,spread,y=0){
  c.save();c.translate(0,y)
  Array.from(text).forEach((letter,i)=>{
    c.save();c.rotate(spread*(.5-i/(text.length-1)))
    c.fillText(letter,0,r);c.restore()
  });c.restore()
}
export function spiral(g,turns,start,end,width,z,m){
  const pts=[]
  for(let i=0;i<=turns*48;i++){
    const t=i/(turns*48)
    pts.push(new T.Vector3(...polar(start+t*(end-start),t*turns*TAU),z))
  }
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length, width,6,false),m)
}
// A mainspring is a flat strip, wound on edge inside the drum.
export function mainspring(g,turns,start,end){
  const strip=new T.Shape()
  const count=turns*84
  for(const side of [1,-1]){
    for(let i=0;i<=count;i++){
      const t=side===1?i/count:1-i/count
      const p=polar(start+t*(end-start)+side*.069,t*turns*TAU)
      if(!i&&side===1)strip.moveTo(...p)
      else strip.lineTo(...p)
    }
  }
  strip.closePath()
  const geo=new T.ExtrudeGeometry(strip,{depth:.42,bevelThickness:.016,bevelSize:.012,bevelSegments:1})
  mesh(g,geo,silver,0,0,-.21)
}
export function movement(part){
  let g=part('date',2.45,-10)
  const calendar=canvasMap(1024,c=>{
    c.fillStyle='#efe9d8';c.fillRect(-500,-500,1000,1000)
    c.fillStyle='#171715';c.font='bold 67px Arial'
    for(let i=0;i<31;i++){
      c.save();c.rotate(-i*TAU/31);c.fillText(String(i+1),430,2);c.restore()
    }
    grain(c,12)
  })
  rim(g,9.21,12.74,.19,0,silver)
  ring(g,9.21,12.74,.103,standard(0xffffff,.1,.51,{map:calendar}))
  teeth(g,9.02,31,.54,.39,.17,0,silver)
  g=part('calendar',1.93,-13,4.73,-3.93)
  wheel(g,2.94,36,5,silver)
  box(g,.45,3.8,.15,0,-1.7,.26,gold)
  g=part('hours',2.14,-13.8)
  wheel(g,3.36,48,5,gold)
  rim(g,.45,.66,1.386,.82,steel)
  g=part('pinion',2.48,-14.5)
  rim(g,.22,.426,3.24,.05,steel)
  teeth(g,.45,12,.28,.13,.55,-.77,gold)
  g=part('plate',1.14,-17.9)
  const plate=new T.Shape()
  plate.absarc(0,0,12.91,0,TAU,false)
  const bores=[[0,0,.98],[5.53,5.56,3.99],[-6.3,3.51,3.16],[4.4,-5.18,2.56],[-5.7,-5.3,2.23],[7.62,-1.34,.9],[-2.2,-2.14,1.13],[-1.42,8.48,1.22],[-10.8,-1.3,.57],[2.5,-10.07,.75]]
  bores.forEach(([x,y,r])=>hole(plate,x,y,r))
  cut(g,plate,1.09,0,perlage,.07)
  torus(g,12.74,.14,.53,silver)
  for(const [x,y,r] of bores)torus(g,r+.08,.055,.55,steel,x,y)
  for(let k=0;k<13;k++){
    const a=TAU*k/13
    const [x,y]=polar(11.62,a)
    tube(g,.43,.04,.55,dark,x,y,24)
    tube(g,.29,.07,.55,gold,x,y,24)
  }
  g=part('screws',1.76,-17.15)
  for(const [x,y] of [[-8.8,-7.2],[1,10.64],[8,-7.8],[-10,6.1],[10.23,1.3],[-1.29,-7.17]])screw(g,x,y,0,.6)
  g=part('jewels',1.78,-17.06)
  for(const [x,y] of [[-3.75,-1.97],[-1.01,-5.93],[.78,4.73],[-6.12,-1.05],[7.87,-3.96]])jewel(g,x,y,0,.55)
  g=part('keyless',1.986,-15.92)
  cut(g,[[6.9,.51],[9.8,1.73],[9.7,3.04],[7.29,3.67],[5.51,.64],[5.7,-1.23],[5.64,-1.19],[6.19,-1.328],[7.01,-1.09]],.25,0,satin)
  screw(g,8.19,2,.15);screw(g,5.99,.16,.15,.36)
  const winding=group(g,8.85,0,-2.186);winding.rotation.y=PI/2
  rim(winding,.49,.701,1.73,0,steel)
  teeth(winding,.718,14,.182,.14,1.3,-.17,silver)
  g=part('barrel',-.07,-23.9,5.53,5.56)
  g.scale.set(.818,.818,1)
  tube(g,4.83,.345,-.398,gold)
  tube(g,4.49,.072,-.193,bronze)
  rim(g,4.48,4.84,.985,.243,pale)
  teeth(g,4.89,85,.33,.18,.245,-.441,gold)
  torus(g,4.63,.085,.73,pale)
  tube(g,.86,1.78,0,steel)
  g=part('spring',.28,-22.87,5.53,5.56)
  g.scale.set(.818,.818,1)
  mainspring(g,11,.96,4.36)
  g=part('centre',.02,-23)
  wheel(g,3.65,70)
  tube(g,.21,4.4,1.42,steel)
  g=part('third',-.325,-25.15,-3.75,-1.97)
  wheel(g,3.2,54,5,pale)
  g=part('fourth',-.68,-26.8)
  wheel(g,3.62,60,5,gold)
  tube(g,.14,5.72,2.466,silver)
  g=part('escape',-.15,-26.37,-1.01,-5.93)
  wheel(g,2.2,15,4,silver,true)
  g=part('fork',-.56,-27.1,1.54,-5.62)
  cut(g,[[-.19,1.42],[.25,1.47],[.27,.32],[1.77,.16],[2.11,.58],[2.26,.42],[1.93,0],[2.29,-.61],[2,-.54],[1.71,-.25],[.13,-.27],[-.42,-1.67],[-.8,-1.46],[-.21,-.18]],.23,0,steel)
  box(g,.82,.39,.28,-.35,1.39,0,ruby)
  box(g,.73,.36,.28,-.84,-1.35,0,ruby,-.36)
  tube(g,.25,.58,0,gold)
  g=part('balance',-.4,-28.18,6.36,-5.47)
  rim(g,3.85,4.28,.6,0,gold,.07)
  torus(g,4.1,.11,.26,pale)
  for(let i=0;i<3;i++){
    const a=TAU*i/3
    box(g,.4,3.98,.24,...polar(2.04,a),0,pale,-a)
    tube(g,.23,.27,.25,steel,...polar(4.05,a+.4),20)
  }
  tube(g,.48,1.014,.143,gold)
  rim(g,.42,.89,.16,-.415,steel,.033)
  tube(g,.136,.27,-.452,ruby,0,-.685,20)
  jewel(g,0,0,.67,.26)
  g=part('hair',-.03,-27.61,6.36,-5.47)
  spiral(g,10,.5,3.65,.057,0,blue)
  g=part('bridge',-1.244,-31.36)
  const bridge=new T.Shape()
  bridge.moveTo(-11.74,2.3);bridge.bezierCurveTo(-10.49,11.38,.6,15.77,9.23,7.53)
  bridge.lineTo(7.84,2.29);bridge.lineTo(3.43,1.68);bridge.lineTo(1,-2.28)
  bridge.lineTo(-1.6,-7.02);bridge.quadraticCurveTo(-4.42,-9.33,-5.7,-4.76)
  bridge.lineTo(-5.4,-1.2);bridge.lineTo(-10.8,-.52);bridge.closePath()
  hole(bridge,-6.14,4.11,2.76);hole(bridge,1.06,5.58,2.33)
  cut(g,bridge,.64,0,perlage,.12)
  for(const z of [-.35,.35]){
    const face=group(g,0,0,z);if(z<0)face.scale.z=-1
    for(const [x,y] of [[-8.8,1.1],[6.36,3.51],[-2.52,9.6]])screw(face,x,y,0,.65)
    for(const [x,y] of [[0,0],[-3.75,-1.97],[-1.01,-5.93],[-7.6,8.11]])jewel(face,x,y,0,.59)
  }
  const cock=path([[4.97,-5.45],[6.09,-4.26],[9.31,-4.59],[11.68,-2.12],[12.35,-3.28],[10.68,-6.64],[7.71,-8.51],[6.16,-6.69]])
  cut(g,cock,.59,0,lathed,.11)
  const rev=group(g,6.36,-5.47,-.36);rev.rotation.x=PI
  jewel(rev,0,0,0,.96);torus(rev,1.37,.126,0,gold)
  // Retaining spring above the balance endstone and regulator pointer.
  for(const k of [-1,1]){
    const wire=new T.CatmullRomCurve3([[0,-1.27,.28],[.87*k,-.8,.29],[.66*k,.12,.32],[.91*k,.7,.27],[.51*k,1.24,.25]].map(v=>new T.Vector3(...v)))
    mesh(rev,new T.TubeGeometry(wire,24,.069,7,false),pale)
  }
  cut(rev,[[1.27,.03],[1.56,.31],[2.43,1.48],[1.31,.86],[1.05,.44]],.135,.19,steel)
  screw(rev,3.1,.24,0,.55)
  g=part('ratchet',-1.947,-33.16,5.53,5.56)
  g.scale.set(.84,.84,1)
  tube(g,4.64,.38,0,lathed)
  teeth(g,4.72,57,.49,.26,.34,0,silver)
  torus(g,4.19,.07,.19,silver)
  screw(g,0,0,.2,1.12)
  const reverse=group(g);reverse.rotation.x=PI;screw(reverse,0,0,.2,1.12)
  g=part('reversers',-2.125,-34.16,-6.64,4.23)
  wheel(g,3.04,39,6,gold)
  const second=group(g,4.55,3.97)
  wheel(second,2.95,39,6,gold)
  for(const p of [g,second]){
    tube(p,1.11,.66,0,silver);jewel(p,0,0,.34,.54)
  }
  g=part('rotor',-2.824,-40.02)
  const weight=new T.Shape()
  weight.absarc(0,0,12.69,PI,TAU,false)
  weight.lineTo(7.66,0);weight.absarc(0,0,7.66,0,PI,true);weight.closePath()
  cut(g,weight,.93,0,lathed,.1)
  const arms=new T.Shape()
  arms.moveTo(-6.43,-5.11);arms.lineTo(-3.2,1.03)
  arms.quadraticCurveTo(0,4.92,3.2,1.03);arms.lineTo(6.43,-5.11)
  arms.absarc(0,0,8.23,-.67,-PI+.67,true);arms.closePath()
  hole(arms,0,0,2.095)
  cut(g,arms,.46,0,satin,.055)
  const map=canvasMap(1024,c=>{
    brushing(c)
    c.fillStyle='#383735';c.font='bold 34px Georgia';c.fillText('T U D O R',0,185)
    c.font='25px Arial';arcText(c,'25 RUBIES   SWISS MADE',353,1.32)
    c.font='33px Arial';arcText(c,'AUTOMATIC  •  PRINCE',438,1.39)
  })
  const stamp=standard(0xffffff,.7,.39,{map})
  for(const sign of [-1,1]){
    const side=group(g);if(sign<0)side.rotation.y=PI
    mesh(side,new T.RingGeometry(7.78,12.66,128,1,PI,PI),stamp,0,0,.479)
    const panel=new T.ShapeGeometry(arms,48),uv=panel.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/25.36+.5,uv.getY(i)/25.36+.5)
    mesh(side,panel,stamp,0,0,.239)
    for(const x of [-5.64,5.64])screw(side,x,-6.05,.48,.56)
  }
  g=part('bearing',-2.824,-41.3)
  rim(g,1.7,2.03,.81,0,silver)
  tube(g,1.29,1.3,0,gold)
  for(let i=0;i<12;i++){
    mesh(g,new T.SphereGeometry(.24,16,12),steel,...polar(1.48,i*TAU/12),0)
  }
  screw(g,0,0,.65,.95)
  const underside=group(g);underside.rotation.x=PI;screw(underside,0,0,.65,.95)
}
