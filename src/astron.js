import * as T from 'three'
import {PI,polished,TAU,polar,group,mesh,canvasMap,standard,grain,wear,rand,brushing,perlage,steel,silver,lathed,satin,dark,black,gold,pale,bronze,tube,torus,ring,box,winding,turned,rim,path,hole,cut,teeth,wheel,screw,jewel} from './workshop.js'
import {dimensions} from './dimensions.js'
import {drill,lineBore} from './clearance.js'
import {glass} from './exterior.js'

// Save the unmodified finish before the renderer adds contact shading.
const latheFinish=lathed.onBeforeCompile
const polish=polished(0xffce73,.93,.153,.215)
const edge=polished(0xffe6ae,.82,.22)
const shade=standard(0x56301b,.82,.22)
const ink=standard(0x241d19,.5,.3)
const cell=[6.23,-6.51]

function hammered(c){
  c.fillStyle='#c9c4b8';c.fillRect(-500,-500,1000,1000)
  c.lineCap='round'
  for(let i=0;i<44000;i++){
    const x=rand()*1000-500,y=rand()*1000-500
    const l=1+rand()**2*10,d=(rand()-.5)*7
    c.lineWidth=.28+rand()*2.1
    for(const s of [-1,1]){
      c.strokeStyle=s<0?'#423e3630':'#ffffff79'
      c.beginPath();c.moveTo(x+s,y)
      c.quadraticCurveTo(x+d*.5+s*2,y-l*.5,x+d+s,y-l);c.stroke()
    }
  }
  wear(c,180,.27);grain(c,19)
}
function logo(c,x,y,size,color){
  c.save();c.translate(x,y);c.scale(1.34,1)
  c.font='bold '+size+'px Georgia, serif';c.fillStyle=color
  c.fillText('SEIKO',0,0);c.restore()
}
function dialPrint(c){
  const grad=c.createLinearGradient(-500,-200,500,310)
  grad.addColorStop(0,'#e1c384');grad.addColorStop(.38,'#fff5d5')
  grad.addColorStop(.83,'#eed5a3');grad.addColorStop(1,'#d4b377')
  c.fillStyle=grad;c.fillRect(-500,-500,1000,1000)
  for(let i=0;i<1140;i++){
    c.strokeStyle=i%2?'#ffffff46':'#7a50151d'
    c.lineWidth=rand()*1.35
    const x=rand()*1000-500
    c.beginPath();c.moveTo(x,-500);c.lineTo(x+.16,500);c.stroke()
  }
  for(let i=0;i<60;i++){
    if(i%5===0)continue
    c.save();c.rotate(i*TAU/60);c.fillStyle='#493021'
    c.fillRect(-4.2,-453,8.4,10.6);c.restore()
  }
  logo(c,0,-203,49,'#583519')
  logo(c,-2,-206,49,'#ae8545')
  c.fillStyle='#372920';c.font='italic 40px "Snell Roundhand", "Apple Chancery", Georgia, serif'
  c.strokeStyle='#4b3225';c.lineWidth=1.1;c.strokeText('Quartz-Astron',0,-143,352)
  c.fillText('Quartz-Astron',0,-143,352)
  c.save();c.translate(0,200);c.rotate(-.64)
  c.strokeStyle='#8c5a28';c.lineWidth=5
  for(const x of [-5,5]){
    c.beginPath();c.ellipse(x,0,9,16,0,0,TAU);c.stroke()
  }
  c.restore();grain(c,12)
}
function casing(part){
  const grainMap=canvasMap(1024,hammered)
  const texture=standard(0xffd895,.87,.49,{map:grainMap,roughnessMap:grainMap,bumpMap:grainMap,bumpScale:.176})
  const g=part('case',0,4)
  // Trace the cushion outline around the two short, recessed strap seats.
  const gap=dimensions.astron.lugs/2,seat=gap+.19
  const contour=new T.Shape()
  contour.moveTo(seat,15.99)
  contour.lineTo(seat,18.79)
  contour.bezierCurveTo(10.03,18.67,12.37,17.72,12.96,16.79)
  contour.bezierCurveTo(15.89,12.76,17.74,5.97,17.82,2.24)
  contour.lineTo(16.37,1.82);contour.lineTo(16.37,-1.82);contour.lineTo(17.82,-2.24)
  contour.bezierCurveTo(17.74,-5.97,15.89,-12.76,12.96,-16.79)
  contour.bezierCurveTo(12.37,-17.72,10.03,-18.67,seat,-18.79)
  contour.lineTo(seat,-15.99);contour.quadraticCurveTo(0,-16.62,-seat,-15.99)
  contour.lineTo(-seat,-18.79);contour.bezierCurveTo(-10.03,-18.67,-12.37,-17.72,-12.96,-16.79)
  contour.bezierCurveTo(-15.9,-12.76,-17.82,-6.02,-17.82,0)
  contour.bezierCurveTo(-17.82,6.02,-15.9,12.76,-12.96,16.79)
  contour.bezierCurveTo(-12.37,17.72,-10.03,18.67,-seat,18.79)
  contour.lineTo(-seat,15.99);contour.quadraticCurveTo(0,16.62,seat,15.99)
  hole(contour,0,0,15.53)
  const band=cut(g,contour,4.87,.05,polish,.19)
  const top=cut(g,contour,.49,2.48,texture,.099)
  // The face of each hooded lug slopes down towards the strap.
  for(const piece of [band,top]){
    const {position:pos,normal}=piece.geometry.attributes
    const n=new T.Vector3()
    const sides=new Map()
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)+piece.position.z
      // Only taper the exterior. The movement fits a cylindrical bore.
      if(Math.hypot(x,y)<15.82)continue
      const t=Math.max(0,(Math.abs(y)-15.56)/3.48)
      pos.setZ(i,pos.getZ(i)-t*(1.54+z*.24))
      const f=1-.0017*(2.5-z)**2
      // Taper the outer sides but keep both walls of the strap slot parallel.
      const taper=T.MathUtils.smoothstep(Math.abs(x),seat,13)
      pos.setX(i,x*(1+(f-1)*taper))
      // Carry the undeformed face normals through the taper. Recomputing
      // normals per triangle would introduce facets across the curved lugs.
      n.fromBufferAttribute(normal,i)
      n.x/=f
      n.z=(n.z-n.x*.0034*x*(2.5-z))/(1-.24*t)
      const slope=T.MathUtils.smoothstep(Math.abs(y),14.7,17.4)
      n.y+=n.z*Math.sign(y)*slope*(1.54+.24*z)/3.48
      n.normalize();normal.setXYZ(i,n.x,n.y,n.z)
      if(Math.abs(n.z)<.25){
        const key=x.toFixed(4)+','+y.toFixed(4)+','+z.toFixed(4)
        if(!sides.has(key))sides.set(key,[])
        sides.get(key).push(i)
      }
    }
    // Smooth only neighbouring faces along the curved sides, retaining
    // the sharp changes of direction at the crown and strap recesses.
    for(const indices of sides.values()){
      const normals=indices.map(i=>new T.Vector3().fromBufferAttribute(normal,i))
      if(normals.some(v=>v.dot(normals[0])<.98))continue
      n.set(0,0,0)
      for(const v of normals)n.add(v)
      n.normalize()
      for(const i of indices)normal.setXYZ(i,n.x,n.y,n.z)
    }
  }
  rim(g,14.4,15.61,.48,2.27,polish,.07)
  rim(g,13.55,14.45,.322,2.31,gold,.045)
  torus(g,15.45,.077,-2.27,edge)
  const end=gap+1.12
  for(const y of [-17.53,17.53]){
    drill([band],.46,true,-1.23-band.position.z,y,20,end)
    for(const sx of [-1,1]){
      lineBore(g,.46,sx>0?gap:-end,sx>0?end:-gap,true,-1.23,y)
      const socket=group(g,sx*end,y,-1.23);socket.rotation.y=PI/2
      tube(socket,.46,.017,0,shade,0,0,20)
    }
  }
  const neck=group(g,16.31,0,-.28);neck.rotation.y=PI/2
  rim(neck,.55,1.32,.82,0,polish)
  const crown=group(part('crown',-.28,3.72),17.31,0);crown.rotation.y=PI/2
  rim(crown,.407,1.41,1.11,0,polish)
  teeth(crown,1.438,32,.19,.151,.981,.023,gold)
  torus(crown,1.29,.116,.506,polish);tube(crown,1.22,.114,.554,gold)
  const crownFinish=standard(0xffdb94,.72,.28,{map:canvasMap(256,c=>brushing(c))})
  crownFinish.onBeforeCompile=latheFinish
  ring(crown,0,1.218,.616,crownFinish)
  const stem=group(part('stem',-.28,3.72));stem.rotation.y=PI/2
  tube(stem,.37,11.02,11.63,steel);tube(stem,.53,2.48,13.82,silver)
  for(let i=0;i<11;i++)torus(stem,.416,.062,15.2+i*.139,silver)
  const spacer=part('spacer',-.18,-5.42)
  rim(spacer,15.045,15.245,3.37,0,lathed,.045)
  const seal=part('seal',-2.52,-53.8)
  torus(seal,15.12,.29,0,black).scale.z=.42
}
function backCover(part){
  const back=part('back',-3.68,-62.14)
  const rimShape=new T.Shape()
  rimShape.absarc(0,0,15.89,0,TAU)
  hole(rimShape,...cell,5.65)
  const engraving=canvasMap(1024,c=>{
    brushing(c,false);logo(c,0,-56,46,'#593817')
    c.fillStyle='#61421e';c.font='bold 22px monospace';c.letterSpacing='3px'
    for(const [i,s] of ['35-9000','JAPAN','18K'].entries())c.fillText(s,114,i*41+8)
    wear(c,90,.16)
  })
  const rearGold=standard(0xffcf74,.8,.29,{map:engraving})
  const shell=cut(back,rimShape,1.61,.16,polish,.14)
  const pos=shell.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const backness=1-(pos.getZ(i)+shell.position.z+.645)/1.61
    if(Math.hypot(pos.getX(i),pos.getY(i))>15){
      const f=1-.068*backness
      pos.setX(i,pos.getX(i)*f);pos.setY(i,pos.getY(i)*f)
    }
  }
  shell.geometry.computeVertexNormals()
  const engravingFace=new T.Shape();engravingFace.absarc(0,0,14.78,0,TAU)
  hole(engravingFace,-cell[0],cell[1],5.63)
  const geo=new T.ShapeGeometry(engravingFace,128),uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/29.56,.5+uv.getY(i)/29.56)
  mesh(back,geo,rearGold,0,0,-.672).rotation.y=PI
  const innerDisc=new T.ShapeGeometry(rimShape,98)
  const innerUV=innerDisc.attributes.uv
  for(let i=0;i<innerUV.count;i++)innerUV.setXY(i,.5+innerUV.getX(i)/31.78,.5+innerUV.getY(i)/31.78)
  const lining=standard(0xffcc79,.73,.302,{map:canvasMap(1024,c=>brushing(c))})
  lining.onBeforeCompile=latheFinish
  mesh(back,innerDisc,lining,0,0,.996)
  torus(back,5.88,.096,1.04,pale,...cell)
  torus(back,14.8,.087,-.607,polish)
  rim(back,14.48,14.748,.47,1.114,gold)
  torus(back,5.77,.16,-.641,edge,...cell)
  const gasket=part('cellSeal',-4.356,-66.1,...cell)
  torus(gasket,5.484,.075,0,black)
  const lid=part('lid',-4.82,-71.14,...cell)
  turned(lid,[[.001,.31],[4.58,.31],[4.58,.88],[5.31,.88],[5.31,.36],[5.87,.36],[5.87,.19],[5.35,-.52],[.001,-.52]],polish)
  const m=standard(0xffce73,.74,.28,{map:canvasMap(512,c=>brushing(c,false))})
  m.onBeforeCompile=latheFinish
  const cap=ring(lid,0,5.27,-.534,m);cap.rotation.y=PI
  for(let i=0;i<3;i++)torus(lid,5.32,.075,.49+.154*i,gold)
  for(const k of [-1,1]){
    tube(lid,.394,.033,-.527,shade,k*2.88,-k*2.66)
    torus(lid,.41,.057,-.544,edge,k*2.88,-k*2.66)
  }
}
export function astronExterior(part){
  const bezel=part('bezel',3.46,62.46)
  turned(bezel,[[13.77,-.72],[15.65,-.72],[15.91,-.44],[15.91,.039],[15.54,.56],[14.61,.90],[14.13,.90],[13.93,.772],[13.93,.32],[13.77,.27]],polish)
  torus(bezel,15.57,.087,.52,edge)
  torus(bezel,14.16,.077,.889,pale)
  rim(bezel,13.795,14.063,.59,-.193,gold,.045)
  const crystal=part('crystal',4.26,55.23)
  // A shallow inner crown clears the central pin and the whole swept
  // path of the seconds hand without raising the outside of the crystal.
  const dome=[]
  for(let i=0;i<=16;i++)dome.push([Math.max(.001,13.39*i/16),-.29-.232*(i/16)**2])
  dome.push([13.42,-.97],[13.753,-.97],[13.753,.36],[13.67,.67])
  for(let i=40;i>=0;i--)dome.push([Math.max(.001,13.41*i/40),1.322-.491*(i/40)**2])
  turned(crystal,dome,glass(.062));torus(crystal,13.67,.11,.58,glass(.53))
  const flange=part('flange',2.92,16.09)
  rim(flange,13.13,13.74,.81,0,gold,.09)
  torus(flange,13.33,.067,.381,polish)
  const seconds=part('seconds',3.61,35.04)
  cut(seconds,[[-.107,-3.08],[.107,-3.08],[.057,0],[.032,12.32],[-.032,12.32],[-.057,0]],.097,0,shade,.01)
  tube(seconds,.49,.224,.069,polish);tube(seconds,.224,.27,.078,ink)
  for(const [id,z,open,length,width] of [['minute',3.25,34.02,11.91,.36],['hour',2.94,33.48,8.29,.49]]){
    const hand=part(id,z,open)
    cut(hand,[[-width*.58,-.54],[width*.58,-.54],[width*.44,length],[-width*.44,length]],.164,0,polish,.032)
    box(hand,width*.46,length-.91,.031,0,(length+.51)/2,.086,shade)
    box(hand,width*.15,length-.72,.025,-width*.345,(length+.36)/2,.095,edge)
    tube(hand,.723,.164,0,gold);torus(hand,.61,.082,.084,polish)
  }
  const dial=part('dial',2.33,32.66)
  rim(dial,.665,13.52,.343,0,gold)
  const map=canvasMap(1536,dialPrint)
  ring(dial,.67,13.47,.208,standard(0xfff9ef,.28,.46,{map,bumpMap:map,bumpScale:.024,emissive:0xffe8c1,emissiveMap:map,emissiveIntensity:.17}))
  const plots=part('plots',2.625,32.96)
  for(let i=0;i<12;i++){
    const s=group(plots);s.rotation.z=-i*PI/6
    for(const dx of i?[0]:[-.352,.352]){
      const x=i%3?.172:.213
      cut(s,[[dx-x,8.66],[dx+x,8.66],[dx+x,12.16],[dx-x,12.16]],.23,0,polish,.039)
      box(s,.101,3.43,.037,dx-.11,10.41,.128,edge)
      box(s,.165,3.45,.027,dx+.058,10.41,.121,shade)
    }
  }
  casing(part);backCover(part)
}

// The battery position is shared by the mainplate opening, spring contact,
// cell and external hatch. All coordinates look in from the dial side.
function electronics(part){
  const battery=part('battery',-.72,-44.12,...cell)
  battery.scale.set(.936,.936,1)
  tube(battery,5.17,2.38,0,steel)
  tube(battery,4.98,2.46,0,lathed)
  torus(battery,4.85,.211,1.144,silver)
  torus(battery,4.41,.148,1.23,black)
  tube(battery,4.26,.196,1.277,satin)
  const face=ring(battery,0,4.927,-1.248,standard(0xffffff,.68,.32,{map:canvasMap(512,c=>{
    brushing(c)
    c.fillStyle='#575b5e';c.font='bold 176px Arial';c.fillText('+',0,-155)
    c.font='bold 50px Arial';c.letterSpacing='8px';c.fillText('SILVER OXIDE',0,33)
    c.font='41px Arial';c.fillText('JAPAN',0,124)
  })}))
  face.rotation.y=PI
  const bottom=standard(0xfaf7ef,.39,.33,{map:canvasMap(512,c=>brushing(c))})
  bottom.onBeforeCompile=latheFinish
  ring(battery,0,4.23,1.419,bottom)
  torus(battery,4.085,.067,1.439,silver)
  const insulator=part('insulator',-.69,-45.63,...cell)
  rim(insulator,4.914,5.048,2.13,0,black,.062)
  const contact=part('contact',.79,-13.6,...cell)
  cut(contact,[[.79,-4.37],[1.23,-4.34],[1.09,-1.43],[3.57,.39],[2.86,1.91],[-1.42,.51],[-2.81,-2.52],[-1.77,-2.94],[.068,-.83]],.144,0,pale)
  tube(contact,1.23,.177,.04,gold)
  torus(contact,.84,.065,.132,pale)
  const stator=part('stator',-.96,-32.44)
  const yoke=new T.Shape()
  yoke.moveTo(-10.56,6.35);yoke.lineTo(-8.14,7.36);yoke.lineTo(-7.23,3.54)
  yoke.bezierCurveTo(-3.55,5.2,.64,3.07,.72,-.74)
  yoke.lineTo(-1.09,-3.69);yoke.lineTo(-4.81,-4.2)
  yoke.bezierCurveTo(-8.44,-4.52,-10.26,-1.34,-9.66,1.61);yoke.closePath()
  hole(yoke,-4.55,0,2.87)
  cut(stator,yoke,.63,0,satin,.087)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const [x,y]=polar(3.14,a)
    box(stator,1.02,1.08,.67,x-4.55,y,0,steel,-a)
  }
  for(const [x,y] of [[-8.8,4.93],[-.89,-1.4],[-8.75,-.72]])screw(stator,x,y,.33,.41)
  const rotor=part('motor',-.96,-29.47,-4.55,0)
  tube(rotor,2.49,.62,0,dark)
  torus(rotor,2.38,.11,.286,steel)
  torus(rotor,2.38,.11,-.286,steel)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    const magnet=group(rotor,...polar(1.63,a))
    magnet.rotation.z=-a
    cut(magnet,[[-.374,-.75],[.374,-.75],[.82,.398],[-.82,.398]],.7,0,i%2?silver:gold,.049)
  }
  // An eight-leaf pinion drives the illustrative 80-tooth seconds wheel.
  tube(rotor,.369,1.447,0,steel)
  teeth(rotor,.437,8,.198,.144,.364,.638,pale)
  jewel(rotor,0,0,.733,.225)
  for(const side of [-1,1]){
    tube(rotor,.153,.045,side*.37,black,0,1.42,24)
    torus(rotor,.154,.021,side*.394,pale,0,1.42)
  }
  const coil=part('coil',-.63,-29.81,-1.12,7.15)
  const core=group(coil);core.rotation.y=PI/2;core.scale.set(.79,.79,1)
  tube(core,1.28,13.3,0,dark)
  tube(core,1.466,11.38,0,bronze)
  const copper=standard(0xc76639,.83,.218)
  winding(core,1.533,10.96,81,.066,copper,2.56)
  for(const k of [-1,1]){
    tube(core,1.76,.36,k*5.79,black)
    tube(core,1.41,.22,k*6.06,gold)
    torus(core,.872,.104,k*6.69,silver)
  }
  const windingLead=new T.CatmullRomCurve3([
    new T.Vector3(-5.48,.665,1.012),new T.Vector3(-6.19,1.02,1.18),
    new T.Vector3(-6.52,2.1,1.13),new T.Vector3(-5.7,2.54,1.18)
  ])
  mesh(coil,new T.TubeGeometry(windingLead,18,.052,6,false),copper)
  const ic=part('circuit',-.689,-34.9,-1.38,10.313)
  const ceramic=standard(0xf3ead1,.12,.476)
  cut(ic,[[-8.78,-1.678],[8.025,-1.678],[7.42,1.446],[4.42,2.95],[-4.67,2.74],[-7.45,1.32]],.53,0,ceramic,.083)
  box(ic,10.14,2.87,.74,0,0,.012,black)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.906
    for(const z of [-1,1]){
      tube(ic,.24,.122,z*.414,pale,x,.86,20)
      tube(ic,.241,.124,z*.414,gold,x,-.86,20)
      box(ic,.142,1.84,.06,x,0,z*.394,gold)
      box(ic,.567,.88,.17,x,0,z*.46,i%3?steel:dark)
      box(ic,.31,.53,.065,x,0,z*.56,i%3?dark:gold)
      for(const k of [-1,1]){
        const wire=new T.QuadraticBezierCurve3(
          new T.Vector3(x,k*.135,z*.6),new T.Vector3(x+.14,k*.68,z*.932),new T.Vector3(x,k*.88,z*.47))
        mesh(ic,new T.TubeGeometry(wire,12,.026,5,false),pale)
        tube(ic,.074,.055,z*.477,silver,x,k*.88,16)
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.21
    box(ic,.986,.382,.086,x,1.985,.302,gold)
    box(ic,.564,.415,.134,x,1.985,.359,i%2?dark:bronze)
    box(ic,.091,.64,.053,x,1.64,.282,gold)
  }
  for(const k of [-1,1]){
    screw(ic,k*6.31,.1,.286,.65)
    box(ic,.19,2.63,.085,k*5.37,-.43,.284,gold)
  }
  const quartz=part('quartz',-.446,-32.69,-6.08,-6.84)
  quartz.rotation.z=-.736
  const resonator=group(quartz);resonator.rotation.y=PI/2;resonator.scale.set(.84,.84,1)
  tube(resonator,1.23,9.3,0,steel)
  for(const k of [-1,1])torus(resonator,1.154,.095,k*4.64,silver)
  tube(resonator,1.04,.185,-4.724,black)
  for(const k of [-1,1])tube(resonator,.107,1.62,-5.56,gold,k*.423,0)
  const cover=part('quartzCover',-1.82,-39.62)
  const lid=new T.Shape()
  lid.moveTo(-14.35,1.52);lid.bezierCurveTo(-15.27,-7.95,-7.23,-15.86,2.56,-14.16)
  lid.lineTo(3.067,-12.02);lid.lineTo(-12.4,2.66);lid.closePath()
  cut(cover,lid,.61,0,satin,.064)
  for(const sign of [-1,1]){
    const face=group(cover);if(sign<0)face.rotation.y=PI
    screw(face,sign*-12.49,.43,.33,.547);screw(face,sign*.75,-13.21,.33,.54)
  }
}

function train(part){
  const plate=part('plate',1.22,-7.42)
  const s=new T.Shape();s.absarc(0,0,14.93,0,TAU)
  const holes=[[...cell,5.55],[-4.55,0,3.07],[0,0,.86],[-5.65,-7.54,2.66],
    [6.79,6.44,2.27],[-9.73,6.27,1.62],[-1.58,7.38,2.96],[-11.55,-3.92,.687],[10.61,1.26,.64]]
  for(const [x,y,r] of holes){
    hole(s,x,y,r);torus(plate,r+.109,.064,.412,steel,x,y)
  }
  cut(plate,s,.834,0,perlage,.062)
  torus(plate,14.61,.124,.37,silver)
  const fixings=part('screws',1.681,-6.84)
  for(const a of [-.54,-1.34,-2.31,.07,.95,1.62,2.65])screw(fixings,...polar(13.266,a),0,.587)
  const jewels=part('jewels',1.65,-6.7)
  for(const [x,y] of [[-1.13,-2.22],[-4.1,3.84],[-7.47,-3.51],[3.42,4.7],[.32,2.37],[7.57,1.76],[5.23,10.64],[1.65,-11.39]])jewel(jewels,x,y,0,.386)
  const keyless=part('setting',.25,-14)
  cut(keyless,[[6.81,.93],[6.68,-.34],[8.64,-.25],[9.52,2.23],[7.33,3.47],[6.73,2.67]],.34,0,silver,.087)
  screw(keyless,7.39,1.196,.189);screw(keyless,8.21,1.79,.188)
  const sliding=group(keyless,9.84,0,-.53);sliding.rotation.y=PI/2
  rim(sliding,.39,.88,2.63,0,steel);teeth(sliding,.9,14,.218,.2,1.62,-.387,gold)
  const hours=part('hours',1.86,-3.81)
  const hourGear=group(hours)
  hourGear.scale.z=.63
  wheel(hourGear,3.99,48,5,gold)
  rim(hours,.48,.619,.9,.51,steel)
  const pinion=part('pinion',2.08,-5.21)
  rim(pinion,.209,.396,2.26,0,steel)
  teeth(pinion,.453,12,.286,.143,.44,-.91,gold)
  const centre=part('centre',.528,-15.43)
  wheel(centre,3.677,60,6,pale)
  const third=part('third',.044,-17.73,3.54,2.417)
  wheel(third,3.17,60,5,gold)
  const fourth=part('fourth',-.272,-23.71)
  wheel(fourth,4.04,80,5,gold)
  tube(fourth,.163,4.8,1.463,steel)
  const bridge=part('bridge',-1.99,-39.62)
  const arch=new T.Shape()
  arch.moveTo(-6.83,4.61);arch.lineTo(6.7,4.56)
  arch.quadraticCurveTo(10.43,4.52,10.84,6.9)
  arch.lineTo(12.81,6.02);arch.lineTo(14.03,1.65)
  arch.lineTo(13.21,-.694);arch.lineTo(10.53,-1.784)
  arch.bezierCurveTo(6.57,1.15,-.49,-.18,.182,-6.91)
  arch.lineTo(-1.66,-7.21);arch.lineTo(-8.27,-.23);arch.closePath()
  hole(arch,-4.55,0,1.76)
  cut(bridge,arch,.575,0,satin,.062)
  for(const z of [1,-1]){
    const side=group(bridge);if(z<0)side.rotation.y=PI
    for(const [x,y] of [[-5.73,3.19],[11.68,3.86],[-1.23,-4.87]])screw(side,x*z,y,.31,.643)
    for(const [x,y] of [[0,0],[3.54,2.417],[-2.13,-1.25]])jewel(side,x*z,y,.31,.486)
    const print=canvasMap(512,c=>{
      c.scale(1,1.97);logo(c,0,-71,143,'#131517')
      c.font='bold 76px Arial';c.fillStyle='#15161a';c.fillText('35 A',0,65)
    })
    mesh(side,new T.PlaneGeometry(4.675,2.42),standard(0xffffff,.36,.395,{map:print,alphaTest:.32}),z*8.766,2.56,.295)
  }
}
export function astronMovement(part){
  train(part)
  electronics(part)
}
