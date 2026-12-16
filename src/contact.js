import * as T from 'three'

// Perspective screen-space contact shading. Work in dial millimetres so that
// the same radius works on an isolated jewel and on the whole assembly.
export function contact(renderer,scene,camera,width){
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth})
  const depthOnly=new T.MeshBasicMaterial({colorWrite:false})
  const viewport=new T.Vector2(),unit={value:1}
  // A second orthographic pass sees the model from the key softbox.
  // Normalise the frustum to the watch so zooming does not move its shadows.
  const keyCamera=new T.OrthographicCamera()
  keyCamera.layers.set(1)
  const shadowSize=width<650?1024:1536
  const keyDepth=new T.DepthTexture(shadowSize,shadowSize,T.UnsignedIntType)
  const keyTarget=new T.WebGLRenderTarget(shadowSize,shadowSize,{depthTexture:keyDepth})
  const lightMatrix={value:new T.Matrix4()},shadowExtent={value:1}
  const lightDirection={value:new T.Vector3()},pixelScale={value:1}
  const clip={value:new T.Vector2()},focus={value:1},night={value:0}
  const attach=m=>{
    const previous=m.onBeforeCompile
    const key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+'contact'
    m.onBeforeCompile=(shader,renderer)=>{
      previous.call(m,shader,renderer)
      Object.assign(shader.uniforms,{depthView:{value:depth},viewport:{value:viewport},unit,pixelScale,clip,focus,night,
        keyDepth:{value:keyDepth},lightMatrix,shadowExtent,lightDirection})
      shader.fragmentShader=`
        uniform sampler2D depthView,keyDepth;
        uniform vec2 viewport,clip;
        uniform float focus,night;
        float eyeDepth(float depth){
          return clip.x*clip.y/mix(clip.y,clip.x,depth);
        }
        uniform float unit,pixelScale,shadowExtent;
        uniform mat4 lightMatrix;
        uniform vec3 lightDirection;
      `+shader.fragmentShader
      // Directional lights have no apparent area. Limit their narrow
      // specular peaks to approximate a diffused studio source, retaining
      // the hue of gold and blued steel and the contrast of the room map.
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 flash=reflectedLight.directSpecular;
        float peak=max(flash.r,max(flash.g,flash.b));
        float excess=max(0.,peak-.44);
        reflectedLight.directSpecular*=1.-(excess*excess)/((1.18+excess)*max(.001,peak));
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float shadow=0.0;
        float relativeDepth=vViewPosition.z/focus;
        float density=unit/relativeDepth;
        vec2 sampleDir=vec2(0.94,0.342);
        for(int i=0;i<12;++i){
          sampleDir=mat2(-.73737,.67549,-.67549,-.73737)*sampleDir;
          float d=(float(i)+1.0)/12.0;
          vec2 off=sampleDir*(1.15+min(density*2.7,66.0)*d*d);
          float surface=texture2D(depthView,(gl_FragCoord.xy+off)/viewport).x;
          float dz=(vViewPosition.z-eyeDepth(surface))*pixelScale;
          vec3 delta=vec3(off*relativeDepth+vViewPosition.xy*dz/vViewPosition.z,dz);
          float dist=length(delta);
          float hemi=max(0.0,dot(normal,delta)/dist-.12);
          shadow+=hemi*(1.0-smoothstep(unit*.5,unit*6.0,dist));
        }
        outgoingLight*=1.0-min(.62,shadow*.143);

        // Shadow falloff is in millimetres. Distant exploded layers don't
        // black out the movement, and nearby hands cast a narrow penumbra.
        float incidence=dot(normal,lightDirection);
        if(incidence>.04){
          float texel=shadowExtent/${shadowSize}.0;
          vec3 point=-vViewPosition+normal*(texel*unit/pixelScale*.84);
          vec3 q=(lightMatrix*vec4(point,1.)).xyz*.5+.5;
          float blocked=0.;
          float bias=texel*(.5+1.15*(1.-incidence));
          for(int i=0;i<12;i++){
            sampleDir=mat2(-.73737,.67549,-.67549,-.73737)*sampleDir;
            float radius=.53+float(i)*.331;
            vec2 uv=q.xy+sampleDir*radius/${shadowSize}.0;
            float gap=(q.z-texture2D(keyDepth,uv).r)*shadowExtent*2.;
            blocked+=smoothstep(bias*radius,bias*(radius+.85),gap)
                    *(1.-smoothstep(2.,11.,gap));
          }
          outgoingLight*=1.-.0295*blocked*smoothstep(.04,.62,incidence);
        }
        // Short studio falloff along the optical axis. Keep the rear
        // mechanical layers legible while the forward facets catch light.
        float distanceFromFocus=clamp(relativeDepth-1.,-.28,.28);
        outgoingLight*=exp(-distanceFromFocus*(.94+.49*night));
        // Cool reflected light on grazing metal. Restrict it to the edge
        // facing the rear strip so the opposite silhouette stays defined.
        vec3 eyeDir=normalize(vViewPosition);
        float grazing=pow(1.-clamp(dot(eyeDir,normal),0.,1.),3.);
        float bounce=max(0.,dot(normal.xy,normalize(-lightDirection.xy)));
        outgoingLight+=vec3(.5,.71,1.)*grazing*bounce*metalnessFactor*(.18+.59*night);
        #include <opaque_fragment>`)
    }
  }
  const materials=new WeakSet()
  function prepare(root){
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return
      o.layers.enable(1)
      if(!materials.has(o.material)){
        attach(o.material)
        materials.add(o.material)
      }
    })
  }
  function shade(scale,centre,radius,direction,dark){
    clip.value.set(camera.near,camera.far)
    focus.value=camera.position.z
    night.value=dark?1:0
    pixelScale.value=renderer.getPixelRatio()
    const size=radius*scale
    lightDirection.value.copy(direction)
    shadowExtent.value=2*radius
    keyCamera.position.copy(centre).addScaledVector(direction,2*size)
    keyCamera.lookAt(centre)
    Object.assign(keyCamera,{left:-size,right:size,bottom:-size,top:size,near:0,far:4*size})
    keyCamera.updateProjectionMatrix()
    keyCamera.updateMatrixWorld()
    lightMatrix.value.multiplyMatrices(keyCamera.projectionMatrix,keyCamera.matrixWorldInverse).multiply(camera.matrixWorld)
    scene.overrideMaterial=depthOnly
    renderer.setRenderTarget(keyTarget)
    renderer.render(scene,keyCamera)
    renderer.getDrawingBufferSize(viewport)
    unit.value=scale*renderer.getPixelRatio()
    target.setSize(Math.ceil(viewport.x*.8),Math.ceil(viewport.y*.8))
    camera.layers.set(1)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    scene.overrideMaterial=null
    renderer.setRenderTarget(null)
    camera.layers.set(0)
  }
  return {prepare,shade}
}
