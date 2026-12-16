// Run the same renderer in a worker and, when local-file policy or browser
// support rules that out, on the page with a paint between assembly stages.
const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))

function renderer(surface,report,superseded){
  let scene
  return async request=>{
    if(!scene){
      await report('studio')
      const {createScene}=await import('./scene.js')
      scene=createScene(surface,request.size)
    }
    if(scene.currentWatch!==request.id){
      await scene.switchWatch(request.id,report)
      await report('render')
      // Retain completed geometry but skip uploading and drawing it when
      // the user has already moved on to another watch.
      if(superseded(request))return {}
    }
    const info=scene.frame(request)
    const hit=request.pointer?scene.pick(...request.pointer):null
    return {info,hit}
  }
}

export function runWorker(){
  let render,surface,latest=0
  function report(phase,count){
    self.postMessage({phase,count})
    // Process pending watch changes before starting the first GPU frame.
    if(phase==='render')return new Promise(resolve=>setTimeout(resolve,0))
  }
  self.onmessage=async({data})=>{
    if(data.select){
      latest=data.select
      return
    }
    try{
      if(!render){
        surface=new OffscreenCanvas(1,1)
        if(data.font&&self.fonts){
          const face=new FontFace('Fraktur',data.font)
          self.fonts.add(face)
          await face.load()
        }
        render=renderer(surface,report,request=>request.generation<latest)
      }
      const result=await render(data)
      if(result.info){
        result.image=surface.transferToImageBitmap()
        self.postMessage(result,[result.image])
      }else self.postMessage(result)
    }catch(error){
      self.postMessage({error:error.message})
    }
  }
}

function startWorker(source){
  if(!source||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||
    !OffscreenCanvas.prototype.transferToImageBitmap)return
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  try{return new Worker(url,{name:'Watch studio'})}
  catch{return}
  finally{URL.revokeObjectURL(url)}
}

// The UI accepts a single completed bitmap at a time. Never queue pointer
// moves or timer ticks behind an expensive render.
export function createDisplay(canvas,source){
  let worker=startWorker(source),local,context,pending,progress,latest=0
  const rules=document.getElementById('watchStyles').sheet.cssRules
  let font=Array.from(rules).find(rule=>rule.style?.fontFamily==='Fraktur')?.style.getPropertyValue('src')
  function abandonWorker(){
    worker?.terminate()
    worker=null
  }
  if(worker){
    worker.onmessage=({data})=>{
      if(data.phase)progress(data.phase,data.count)
      else if(data.error)pending.reject(new Error(data.error))
      else pending.resolve(data)
    }
    worker.onerror=e=>{
      e.preventDefault()
      pending?.reject(new Error(e.message||'Unable to start the watch studio'))
      abandonWorker()
    }
  }
  function select(generation){
    latest=generation
    if(pending)worker?.postMessage({select:generation})
  }
  async function render(request,onProgress){
    progress=onProgress
    if(worker){
      try{
        return await new Promise((resolve,reject)=>{
          pending={resolve,reject}
          worker.postMessage({...request,font})
          font=null
        })
      }catch{
        abandonWorker()
        if(request.generation<latest)return {}
      }finally{pending=null}
    }
    if(!local){
      await document.fonts.load('48px Fraktur').catch(()=>{})
      // A canvas that has presented a worker bitmap cannot also own WebGL.
      const surface=context?document.createElement('canvas'):canvas
      const draw=renderer(surface,(phase,count)=>{
        progress(phase,count)
        return afterPaint()
      },request=>request.generation<latest)
      local=async request=>{
        const result=await draw(request)
        if(context&&result.info)result.image=await createImageBitmap(surface)
        return result
      }
    }
    try{return await local(request)}
    catch(error){local=null;throw error}
  }
  function present(image){
    if(!image)return
    context??=canvas.getContext('bitmaprenderer')||canvas.getContext('2d')
    if(canvas.width!==image.width)canvas.width=image.width
    if(canvas.height!==image.height)canvas.height=image.height
    if(context.transferFromImageBitmap)context.transferFromImageBitmap(image)
    else{
      context.clearRect(0,0,image.width,image.height)
      context.drawImage(image,0,0)
      image.close()
    }
  }
  return {render,present,select}
}
