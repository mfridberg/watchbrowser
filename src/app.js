import {createControls} from './controls.js'
import {createDisplay,runWorker} from './display.js'
import {calibres} from './calibres.js'
import {catalog} from './catalog.js'
import {dimensions} from './dimensions.js'
function start(source){
let sections,names,ids,number

const $=id=>document.getElementById(id)
const paths={
  list:'M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4',
  help:'M7 8a5 5 0 1 1 7 4.5c-1.6.7-2 1.4-2 3M12 20h.01',
  pause:'M7 5h3v14H7zM14 5h3v14h-3z',play:'M7 4l12 8-12 8z',
  down:'M6 9l6 6 6-6',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  reset:'M4 10a8.3 8.3 0 1 1 1.7 7M4 4v6h6',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  gear:'M10 2h4l.6 2.4 1.6.7 2.2-1.3 2.8 2.8-1.3 2.2.7 1.6L23 11v3l-2.4.6-.7 1.6 1.3 2.2-2.8 2.8-2.2-1.3-1.6.7L14 23h-4l-.6-2.4-1.6-.7-2.2 1.3-2.8-2.8 1.3-2.2-.7-1.6L1 14v-3l2.4-.6.7-1.6-1.3-2.2 2.8-2.8 2.2 1.3 1.6-.7zM16 12.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  sun:'M16.4 12a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 0 1 8.8 0M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2m0-15.6-2.2 2.2M6.4 17.6l-2.2 2.2',
  cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  shrink:'M9 4v5H4M15 4v5h5M15 20v-5h5M9 20v-5H4',
  close:'M6 6l12 12M6 18L18 6',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  focus:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M15 12a3 3 0 1 1 -6 0 3 3 0 0 1 6 0'
}
const icon=id=>`<svg viewBox="0 0 24 24" fill="${['pause','play'].includes(id)?'currentColor':'none'}" stroke="currentColor" stroke-width="${id==='help'?2.4:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)))
const canvas=$('watch'),panel=$('panel'),labels=$('labels'),tip=$('tooltip')
const model=createControls(canvas)
const {state}=model
const display=createDisplay(canvas,source)
const loading=$('loading'),ready=new Set()
let generation=0,preparing=false,failed=false,clickPoint=null
let showLabels=true,view='default',savedView,previousFocus
const pointers=new Map()
let drag=false,hoverPoint=null,travel=0,pan=false
const caption=document.querySelector('.caption')
const menu=(id,toggle)=>{
  const el=$(id)
  const open=el.hidden
  closeMenus()
  if(open){el.hidden=false;$(toggle).setAttribute('aria-expanded','true')}
}
function closeMenus(){
  $('angles').hidden=$('rates').hidden=true
  for(const id of ['views','speed'])$(id).setAttribute('aria-expanded','false')
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.menu,.speeds,#views'))closeMenus()})
const themeKey='watch-studio-background'
function setBackground(dark){
  state.dark=dark
  document.body.classList.toggle('dark',dark)
  $('background').setAttribute('aria-pressed',String(dark))
  $('background').title=dark?'Light background (D)':'Dark background (D)'
}
try{setBackground(localStorage.getItem(themeKey)==='dark')}catch{}
$('background').onclick=()=>{
  setBackground(!state.dark)
  try{localStorage.setItem(themeKey,state.dark?'dark':'light')}catch{}
}
function rotateLight(){
  model.rotateLight()
  closeMenus()
  $('relight').firstElementChild.animate?.([{transform:'rotate(0)'},{transform:'rotate(-90deg)'}],{duration:420,easing:'ease-out'})
}
$('light').onclick=$('relight').onclick=rotateLight
$('views').onclick=()=>menu('angles','views')
$('speed').onclick=()=>menu('rates','speed')
$('help').onclick=()=>$('guide').showModal()
$('guide').onclick=e=>{if(e.target.closest('.dismiss')||e.target===$('guide')&&e.clientX<$('guide').getBoundingClientRect().left)$('guide').close()}
$('toggleLabels').onclick=()=>{
  showLabels=!showLabels
  $('toggleLabels').setAttribute('aria-pressed',String(showLabels))
}
function run(play){
  state.run=play
  $('play').innerHTML=icon(play?'pause':'play')
  $('play').title=play?'Pause movement':'Resume movement'
  $('play').setAttribute('aria-label',$('play').title)
}
$('play').onclick=()=>run(!state.run)
$('rates').onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  $('rates').querySelector('.active').classList.remove('active')
  button.classList.add('active')
  $('speed').firstElementChild.textContent=button.textContent
  state.speed=Number(button.dataset.rate);closeMenus();run(true)
}
$('plus').onclick=()=>model.magnify(1.25)
$('minus').onclick=()=>model.magnify(.8)
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{
  $('full').innerHTML=icon(document.fullscreenElement?'shrink':'expand')
  $('full').title=document.fullscreenElement?'Exit full screen':'Full screen'
  $('full').setAttribute('aria-label',$('full').title)
}
function explode(n){
  state.explode=n/100
  $('explode').value=n
  $('explode').style.setProperty('--value',n+'%')
  $('amount').value=n+'%'
}
$('explode').oninput=e=>{
  if(!state.movement&&view!=='default'&&+e.target.value>0){view='default';model.home()}
  explode(+e.target.value)
  if(state.movement)model.spreadMovement()
}
let previousWatchView
function changeView(which){
  closeMenus();closePanel();clearHover()
  if(which==='movement'&&!state.movement){
    previousWatchView={view,spread:state.explode,camera:model.saveCamera()}
  }
  view=which
  state.movement=view==='movement'
  explode(which==='default'?76:0)
  model.home(which)
  updateCaption()
}
$('movement').onclick=()=>{
  if(!state.movement)return changeView('movement')
  changeView(previousWatchView.view)
  explode(Math.round(previousWatchView.spread*100))
  model.restoreCamera(previousWatchView.camera)
}
$('angles').onclick=e=>{if(e.target.dataset.view)changeView(e.target.dataset.view)}
$('reset').onclick=()=>state.solo?model.home('detail'):changeView('default')
function clearHover(){
  state.hover=hoverPoint=clickPoint=null
  canvas.style.cursor=''
  tip.hidden=true
}
function exitSolo(){
  if(!state.solo)return
  state.solo=false;document.body.classList.remove('solo')
  model.home(savedView)
}
function closePanel(){
  if(!state.drawer)return
  exitSolo();clearHover()
  panel.hidden=true;state.selected=null;state.drawer=false
  document.body.classList.remove('open','catalog')
  previousFocus?.focus({preventScroll:true})
}
function openPanel(index){
  if(!state.drawer)previousFocus=document.activeElement
  clearHover();closeMenus()
  state.drawer=true;panel.hidden=false
  document.body.classList.add('open')
  document.body.classList.toggle('catalog',index)
}
const dismiss=`<button class="dismiss" aria-label="Close">${icon('close')}</button>`
function select(id,alone=state.solo){
  if(!alone&&state.movement&&!(id in calibres[currentWatch].levels)){
    state.movement=false;view=savedView='default'
    explode(76);model.home();updateCaption()
  }
  openPanel(false)
  if(alone&&!state.solo){savedView=view;state.solo=true;model.home('detail')}
  else if(alone&&state.selected!==id)model.home('detail')
  if(!alone)exitSolo()
  state.selected=id
  document.body.classList.toggle('solo',state.solo)
  const returnLabel=state.movement&&(id in calibres[currentWatch].levels)?'Show movement':'Show full watch'
  const category=sections.find(s=>id in s[1])[0]
  panel.innerHTML=`<div class="top"><button id="all">${icon('list')} Parts index</button>${dismiss}</div>
    <div class="description"><small>${number(id)} &nbsp; / &nbsp; ${category}</small>
    <h2>${names[id][0]}</h2><p>${names[id][1]}</p></div>
    <button class="inspect">${icon(state.solo?'layers':'focus')}${state.solo?returnLabel:'Isolate part'}</button>
    <div class="bottom"><button aria-label="Previous part" id="prev">${icon('prev')}</button>
    ${number(id)} / ${ids.length}<button aria-label="Next part" id="next">${icon('next')}</button></div>`
  $('all').onclick=showIndex
  panel.querySelector('.dismiss').onclick=closePanel
  panel.querySelector('.inspect').onclick=()=>select(id,!state.solo)
  $('prev').onclick=()=>select(ids[(ids.indexOf(id)+ids.length-1)%ids.length])
  $('next').onclick=()=>select(ids[(ids.indexOf(id)+1)%ids.length])
  panel.querySelector('.dismiss').focus({preventScroll:true})
}
function showIndex(){
  exitSolo();openPanel(true);state.selected=null
  panel.innerHTML=`<div class="top"><h2 style="margin:3px 0 16px">Parts index</h2>${dismiss}</div>
  <input id="search" type="search" aria-label="Find a part" placeholder="Search ${ids.length} parts" autocomplete="off">
  <div id="partList"></div>`
  const list=$('partList')
  function populate(){
    const filter=$('search').value.toLowerCase().trim()
    list.innerHTML=sections.map(([cat,entries])=>{
      const matches=Object.keys(entries).filter(id=>(number(id)+' '+names[id][0]+' '+cat).toLowerCase().includes(filter))
      return matches.length?`<small>${cat}</small>`+matches.map(id=>`<button data-id="${id}"><span>${number(id)}</span>${names[id][0]}${icon('next')}</button>`).join(''):''
    }).join('')||'<p>No matching parts.</p>'
    list.scrollTop=0
  }
  populate()
  list.onclick=e=>{const target=e.target.closest('button');if(target)select(target.dataset.id,true)}
  list.onpointerover=e=>{state.hover=e.target.closest('button')?.dataset.id||null}
  list.onpointerleave=clearHover
  list.onfocusin=e=>{state.hover=e.target.dataset.id}
  panel.querySelector('.dismiss').onclick=closePanel
  $('search').oninput=populate
  $('search').onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()}
  if(innerWidth>800)$('search').focus()
}
$('index').onclick=()=>document.body.classList.contains('catalog')?closePanel():showIndex()
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{
  e.preventDefault();clearHover()
  model.magnify(Math.exp(-e.deltaY*(e.deltaMode?.04:e.ctrlKey?.009:.0016)),...position(e))
}
function position(e){
  const bounds=canvas.getBoundingClientRect()
  return [e.clientX-bounds.left,e.clientY-bounds.top]
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  clearHover();pointers.set(e.pointerId,position(e))
  if(pointers.size===1){travel=0;pan=e.button!==0||e.shiftKey}
  else travel=10
}
const pinch=()=>{
  const [[x,y],[u,v]]=[...pointers.values()]
  return [(x+u)/2,(y+v)/2,Math.max(1,Math.hypot(u-x,v-y))]
}
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId)){
    if(e.pointerType==='mouse'&&!state.solo)hoverPoint=position(e)
    return
  }
  const [x,y]=pointers.get(e.pointerId)
  const [u,v]=position(e)
  const dx=u-x,dy=v-y
  travel+=Math.hypot(dx,dy)
  const prev=pointers.size===2?pinch():null
  pointers.set(e.pointerId,position(e))
  if(travel<4)return
  drag=true
  canvas.classList.add('dragging')
  if(prev){
    const [x,y,d]=pinch()
    model.magnify(d/prev[2],x,y)
    state.panX+=x-prev[0];state.panY+=y-prev[1]
  }else if(pan){state.panX+=dx;state.panY+=dy}
  else model.rotate(dx,dy)
}
canvas.onpointerup=canvas.onpointercancel=e=>{
  pointers.delete(e.pointerId)
  if(!pointers.size){
    drag=false;canvas.classList.remove('dragging')
    if(travel<4&&!pan&&e.type==='pointerup'){
      if(!preparing)clickPoint=position(e)
    }
  }
}
canvas.onpointerleave=clearHover
window.addEventListener('keydown',e=>{
  if($('guide').open)return
  if(e.key==='Escape'){
    if(!$('rates').hidden||!$('angles').hidden)closeMenus()
    else closePanel()
    return
  }
  if(e.target.matches('input[type=search]')||e.target.matches('input')&&e.key.startsWith('Arrow'))return
  const actions={d:()=>$('background').click(),l:rotateLight,m:()=>$('movement').click(),ArrowRight:()=>model.rotate(18,0),ArrowLeft:()=>model.rotate(-18,0),ArrowUp:()=>model.rotate(0,-18),ArrowDown:()=>model.rotate(0,18),'+':()=>model.magnify(1.2),'=':()=>model.magnify(1.2),'-':()=>model.magnify(1/1.2),'r':()=>$('reset').click(),' ':()=>run(!state.run)}
  if(e.key===' '&&e.target.matches('button'))return
  if(actions[e.key]&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();clearHover();actions[e.key]()}
})

// The leader endpoints are local coordinates on the actual meshes.
const tudorTags=[
  ['bezel','Bezel',[-7,17,1.1],-6,-7],
  ['dial','Dial',[0,12.7,.28],-5,-8.5],
  ['case','Oyster case',[-12.6,22,-.6],6,-6.8],
  ['plate','Mainplate',[3,11.8,.58],3.7,-9.6],
  ['back','Case back',[13.7,-8,1.14],6,7.8],
  ['balance','Balance wheel',[0,0,.7],6,8.2],
  ['crown','Crown',[22.9,0,0],6,7],
  ['crystal','Crystal',[10.25,-10.65,-1.73],7.9,4.9]
]
const seikoTags=[
  ['bezel','Fixed bezel',[-7,16.3,.28],-5.8,-7.2],
  ['dial','Snowflake dial',[0,13,.27],-4.1,-8.6],
  ['case','Titanium case',[-11,22,-1.2],5.4,-5.7],
  ['plate','Mainplate',[3,13.16,.52],4.7,-8.96],
  ['back','Exhibition back',[13.7,-8,1.14],6.1,8.43],
  ['stator','Stator coils',[10.55,2.55,.69],5.4,15],
  ['crown','Crown',[23.78,0,0],6.2,7.85],
  ['reserve','Power reserve',[0,0,.18],3.7,12.6]
]
const astronTags=[
  ['bezel','Gold bezel',[-6,13.8,.65],-5.8,-7.2],
  ['dial','Champagne dial',[0,12.35,.2],-3.7,-8.6],
  ['case','Cushion case',[-10.8,17.29,1.95],6,-7.8],
  ['plate','Mainplate',[4.3,13.24,.42],4,-8.4],
  ['coil','Copper coil',[2.3,.96,.8],2.65,-12.4],
  ['lid','Battery hatch',[3.7,-3.3,0],4.6,8.35],
  ['battery','Battery',[3.41,-2.62,1.32],5.2,8.1],
  ['crown','Crown',[18.4,0,0],5.8,8.31]
]
let tags
function buildTags(specs){
labels.replaceChildren()
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
labels.append(svg)
tags=specs.map(([id,text,point,dx,dy])=>{
  const btn=document.createElement('button')
  btn.innerHTML=`<span>${number(id)}</span>${text}`
  btn.onclick=()=>select(id);btn.onpointerenter=()=>state.hover=id;btn.onpointerleave=clearHover
  labels.append(btn)
  const path=document.createElementNS(svg.namespaceURI,'path')
  const dot=document.createElementNS(svg.namespaceURI,'circle')
  dot.setAttribute('r',4.1);svg.append(path,dot)
  return {id,btn,path,dot,point,dx,dy}
})
}
const captionLine=caption.querySelector('p'),ref=document.querySelector('.ref')
const watches={
  tudor:{hash:'9411-0',ref:'9411/0',brand:'Tudor',name:'Snowflake',
    line:captionLine.innerHTML,tags:tudorTags},
  seiko:{hash:'sbga211',ref:'SBGA211',brand:'Grand Seiko',name:'Snowflake',
    line:'Heritage Collection <b>·</b> Spring Drive 9R65',tags:seikoTags},
  astron:{hash:'35sq',ref:'35SQ',brand:'Seiko',name:'Quartz Astron',
    line:'Calibre 35A <b>·</b> 1969',tags:astronTags}
}
let currentWatch
function updateCaption(){
  const cfg=state.movement?calibres[currentWatch]:watches[currentWatch]
  caption.querySelector('h1').textContent=cfg.name
  captionLine.innerHTML=cfg.line
  $('movement').setAttribute('aria-pressed',String(state.movement))
  $('movement').setAttribute('aria-label',state.movement?'Return to watch':'Open movement')
  $('movement').title=state.movement?'Return to watch (M)':'Open movement (M)'
  buildTags(state.movement?cfg.labels:cfg.tags)
  previousLayout=''
}
function chooseWatch(id){
  if(currentWatch===id&&!failed)return
  closePanel();clearHover();closeMenus()
  if(failed)requestAnimationFrame(loop)
  currentWatch=id
  display.select(++generation)
  failed=false
  preparing=true
  canvas.setAttribute('aria-busy','true')
  document.body.classList.add('preparing')
  loading.classList.toggle('cached',ready.has(id))
  loading.classList.remove('failed')
  $('retry').hidden=true
  $('loadTitle').textContent='Loading '+(id==='astron'?'Seiko Astron':watches[id].brand)
  progress(ready.has(id)?'render':'start')
  loading.hidden=false
  const watch=watches[id]
  ;({sections,names,ids,number}=catalog(id))
  for(const key of Object.keys(watches)){
    document.body.classList.toggle(key,key===id)
    $(key).setAttribute('aria-pressed',String(key===id))
  }
  ref.textContent='REF. '+watch.ref
  updateCaption()
  $('guide').querySelector('small').textContent='REFERENCE '+watch.ref
  $('aboutTitle').textContent='Explore the '+watch.name
  const {width,length,height,lugs}=dimensions[id]
  const estimate=id==='astron'?'≈':''
  $('caseWidth').textContent=width+' mm'
  $('caseLength').textContent=estimate+length+' mm'
  $('caseHeight').textContent=height+' mm'
  $('lugWidth').textContent=estimate+lugs+' mm'
  document.title=watch.brand+' '+watch.name+' — '+watch.ref

}
function progress(stage,count){
  const messages={
    start:'Preparing the watch',studio:'Setting up the studio',
    exterior:'Building the case and dial',movement:'Assembling the '+calibres[currentWatch].name,
    fit:'Fitting '+count+' parts',shafts:'Aligning the hands and gears',render:'Rendering the watch'
  }
  $('loadStage').textContent=messages[stage]
}
function finishLoading(){
  ready.add(currentWatch)
  preparing=false
  loading.hidden=true
  document.body.classList.remove('preparing')
  canvas.setAttribute('aria-busy','false')
}
function loadError(error){
  console.error(error)
  failed=true
  preparing=false
  loading.classList.remove('cached')
  loading.classList.add('failed')
  loading.hidden=false
  $('loadTitle').textContent='Couldn’t load '+watches[currentWatch].brand
  $('loadStage').textContent=/webgl|context/i.test(error.message)?'This viewer needs WebGL 2.':'The 3D view could not start.'
  $('retry').hidden=false
  canvas.setAttribute('aria-busy','false')
}
function readWatch(){
  const hash=location.hash.slice(1).toLowerCase()
  chooseWatch(Object.keys(watches).find(id=>watches[id].hash===hash)||'tudor')
}
window.addEventListener('hashchange',readWatch)
for(const [id,watch] of Object.entries(watches)){
  $(id).onclick=()=>{
    chooseWatch(id)
    try{history.replaceState(null,'','#'+watch.hash)}catch{}
  }
}
const shadows=['bezel','dial','case','plate','bridge','back'].map(id=>{
  const el=document.createElement('i');$('shadows').append(el)
  return {id,el}
})
function layout({px,spread,lightX,lightY,anchors,shadows:positions}){
  const viewer=$('viewer')
  viewer.style.setProperty('--beam-x',(48+lightX*32)+'%')
  viewer.style.setProperty('--beam-y',(47-lightY*27)+'%')
  const W=canvas.clientWidth,H=canvas.clientHeight,mobile=H>W*1.12
  const hide=state.drawer||state.zoom>1.3||Math.abs(state.panX)>55||Math.abs(state.panY)>55
  caption.style.opacity=hide?'0':'1'
  labels.hidden=!showLabels||hide||(!state.movement&&spread<.23)
  if(!labels.hidden){
    const boxes=[caption.getBoundingClientRect(),document.querySelector('.dock').getBoundingClientRect(),document.querySelector('header').getBoundingClientRect(),document.querySelector('nav').getBoundingClientRect()]
    for(const [i,{id,btn,path,dot,dx,dy}] of tags.entries()){
      const [x,y]=anchors[i]
      let right=dx>0
      const w=btn.offsetWidth
      if(mobile&&!state.movement)right=!(["plate","back"].includes(id))&&(id==="crystal"||id==="reserve"||x>W/2)
      if(mobile&&id==="coil")right=false
      const distance=Math.min(px,12)
      let x1,y1
      if(state.movement){
        // Keep the text outside the train. Stack leaders above and below
        // the mechanism when the display is too narrow for side columns.
        const row=dy<=-3?-1:dy>=3?1:0
        if(mobile||W<660){
          x1=right?W-w-16:16
          const offset=Math.min(.3*H,(currentWatch==='tudor'?11:14)*px+25)
          y1=H/2+(row===-1?-offset-33:row===0?-offset+8:offset)
        }else{
          const edge=Math.min(W*.5-w-24,(currentWatch==='tudor'?13.5:16.5)*px+32)
          x1=W/2+(right?edge:-edge-w)
          y1=H/2+row*H*.212
          if(!right&&row<0)y1=Math.max(y1,boxes[0].bottom+28)
        }
      }else{
        x1=mobile?(right?W-w-16:16):Math.min(W-w-24,Math.max(24,x+dx*distance-(right?0:w)))
        y1=mobile?y+({back:2,plate:-12,lid:-20,coil:-12,stator:8,reserve:6,crystal:1,bezel:-12}[id]??dy*.83)*distance:y+dy*distance
      }
      const item={left:x1,top:y1-13,right:x1+w,bottom:y1+13}
      const visible=y1>40&&y1<H-42&&x>=0&&x<=W&&!boxes.some(b=>b.left<item.right+12&&b.right>item.left-12&&b.top<item.bottom+10&&b.bottom>item.top-10)
      btn.style.visibility=path.style.visibility=dot.style.visibility=visible?'visible':'hidden'
      if(!visible)continue
      boxes.push(item)
      btn.style.transform=`translate(${x1}px,${y1-12}px)`
      const end=right?x1-9:x1+w+9
      const inset=state.movement&&(mobile||W<660)&&dy<=-3?Math.max(14,W*.36-w-23):13
      path.setAttribute('d',`M${x},${y} L${end+(right?-1:1)*inset},${y1} H${end}`)
      dot.setAttribute('cx',x);dot.setAttribute('cy',y)
    }
  }
  // Project broad pools of shadow below the stack. How far an assembly
  // sits above the lowest rim controls both its softness and its opacity.
  const floor=$('shadows')
  floor.hidden=state.solo||state.movement||state.zoom>1.65
  if(!floor.hidden){
    const layers=shadows.map(({id,el},i)=>{
      const [x,y,depth]=positions[i]
      const r=px*depth*(id==='case'?21:id==='bezel'?19:id==='back'?17:14)
      return {x,y,r,el}
    })
    const bottom=Math.max(...layers.map(({y,r})=>y+r))
    for(const {x,y,r,el} of layers){
      const lift=Math.max(0,bottom-y-r)
      const width=r*2.7+lift*.62,height=r*.42+lift*.33
      const u=x-width/2-lightX*(r*.36+lift*.2)
      const v=bottom-lift*.33-height/2+r*.082
      const opacity=(.31+.69*spread)/(1+lift/r*.93)
      el.style.cssText=`width:${width}px;height:${height}px;transform:translate(${u}px,${v}px);opacity:${opacity}`
    }
  }
}
let previousLayout='',previousInfo,idleKey,last=performance.now(),time=0
readWatch()
function hitResult(id,point,clicked){
  if(clicked){
    if(point!==clickPoint)return
    clickPoint=null
    if(id&&!state.solo)select(id)
    else if(!id)closePanel()
  }else if(point===hoverPoint&&!clickPoint){
    hoverPoint=null
    state.hover=id
    canvas.style.cursor=id?'pointer':'grab'
    tip.hidden=!id
    if(id){
      const [x,y]=point
      tip.textContent=names[id][0]
      tip.style.left=Math.min(x+15,innerWidth-tip.offsetWidth-8)+'px'
      tip.style.top=Math.min(y+15,innerHeight-42)+'px'
    }
  }
}
async function loop(t){
  if(failed)return
  const dt=Math.max(0,(t-last)/1000);last=t
  if(state.run&&ready.size)time+=dt*state.speed
  const size=model.viewport(),mobile=size.height>size.width*1.12
  const pointer=clickPoint||hoverPoint,clicked=!!clickPoint
  const orientation=model.saveCamera().orientation
  const key=state.run?null:JSON.stringify([generation,state,orientation,size,drag,showLabels])
  if(key&&key===idleKey&&!pointer&&!preparing&&previousLayout){
    requestAnimationFrame(loop)
    return
  }
  const request={
    generation,id:currentWatch,state:{...state},orientation,
    size,time,dt,dragging:drag,force:preparing,pointer,
    anchors:tags.map(({id,point})=>[id,mobile&&id==='back'?[-12.6,9,1.2]:point]),
    shadows:shadows.map(({id})=>id)
  }
  const revision=generation
  try{
    const result=await display.render(request,(phase,count)=>{
      if(revision===generation)progress(phase,count)
    })
    if(revision!==generation||state.movement!==request.state.movement||state.solo!==request.state.solo){
      result.image?.close()
      return
    }
    idleKey=result.info?null:key
    display.present(result.image)
    if(preparing)finishLoading()
    const info=result.info??previousInfo
    const layoutKey=[...info.anchors.flat(),info.px,info.spread,info.lightX,info.lightY].map(n=>n.toFixed(2)).join(',')+showLabels+state.drawer+state.solo+innerWidth+innerHeight
    if(layoutKey!==previousLayout){layout(info);previousLayout=layoutKey}
    previousInfo=info
    if(pointer)hitResult(result.hit,pointer,clicked)
  }catch(error){
    if(revision===generation)loadError(error)
  }finally{
    if(!failed)requestAnimationFrame(loop)
  }
}
$('retry').onclick=()=>chooseWatch(currentWatch)
document.fonts.ready.then(()=>previousLayout='')
requestAnimationFrame(loop)
}
if(typeof document==='undefined')runWorker()
else start(document.currentScript?.textContent)
