import * as T from 'three'

// Copy only the patch under the Tudor lens. This keeps the image tied to the
// live calendar and includes hands that pass between the crystal and dial.
export function attachLens(part){
  const lens=part.children[0]
  lens.renderOrder=2
  const centre=new T.Vector3(),normal=new T.Vector3()
  const origin=new T.Vector2(),size=new T.Vector2()
  const uniforms={
    loupeImage:{value:null},loupeCentre:{value:new T.Vector2()},
    loupeOrigin:{value:origin},loupeSize:{value:1},loupePower:{value:0}
  }
  const m=lens.material,glass=m.onBeforeCompile
  m.customProgramCacheKey=()=>'cyclops'
  m.onBeforeCompile=shader=>{
    glass(shader)
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader=`
      uniform sampler2D loupeImage;
      uniform vec2 loupeOrigin, loupeCentre;
      uniform float loupeSize, loupePower;
    `+shader.fragmentShader.replace('#include <colorspace_fragment>',`
      #include <colorspace_fragment>
      if(loupePower>0.0){
        // The convex centre magnifies the numerals more than the rim,
        // leaving the recessed edges of the calendar aperture in view.
        float magnification=.39-.18*(1.-clamp(normal.z,0.,1.));
        vec2 samplePoint=mix(gl_FragCoord.xy,loupeCentre,magnification);
        vec2 uv=(samplePoint-loupeOrigin)/loupeSize;
        vec4 under=texture2D(loupeImage,uv);
        float edge=smoothstep(.24,.62,normal.z);
        float blend=under.a*edge*loupePower;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,under.rgb,.97*blend);
        gl_FragColor.a=mix(gl_FragColor.a,1.,blend);
      }
    `)
  }
  lens.onBeforeRender=(renderer,scene,camera)=>{
    normal.set(0,0,1).transformDirection(lens.matrixWorld)
    const power=T.MathUtils.smoothstep(normal.z,.89,.999)*(1-T.MathUtils.smoothstep(part.position.z-part.userData.z,.06,3.46))
    uniforms.loupePower.value=0
    if(!power||part.position.z<part.userData.z-.5||lens.material!==m)return
    renderer.getDrawingBufferSize(size)
    centre.set(10.96,0,0).applyMatrix4(lens.matrixWorld)
    const magnification=camera.position.z/(camera.position.z-centre.z)
    centre.project(camera)
    const x=(centre.x+1)*size.x/2,y=(centre.y+1)*size.y/2
    const radius=3.1*magnification*lens.matrixWorld.getMaxScaleOnAxis()*renderer.getPixelRatio()
    if(x<0||y<0||x>size.x||y>size.y)return
    const side=Math.min(size.x,size.y,Math.max(64,T.MathUtils.ceilPowerOfTwo(radius*1.35)))
    if(uniforms.loupeSize.value!==side){
      uniforms.loupeImage.value?.dispose()
      const texture=new T.FramebufferTexture(side,side)
      texture.magFilter=texture.minFilter=T.LinearFilter
      uniforms.loupeImage.value=texture
      uniforms.loupeSize.value=side
    }
    origin.set(T.MathUtils.clamp(Math.floor(x-side/2),0,size.x-side),T.MathUtils.clamp(Math.floor(y-side/2),0,size.y-side))
    uniforms.loupeCentre.value.set(x,y)
    uniforms.loupePower.value=power
    renderer.copyFramebufferToTexture(uniforms.loupeImage.value,origin)
  }
}
