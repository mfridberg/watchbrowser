import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Raycaster,Vector3} from 'three'
import {positionCamera,projectedSpan} from '../src/optics.js'

test('perspective magnifies the foreground and keeps the focus plane to scale',()=>{
  const camera=new PerspectiveCamera()
  positionCamera(camera,1180,800,2200,0,0)
  const projectedX=z=>new Vector3(100,0,z).project(camera).x*590
  assert.ok(Math.abs(projectedX(0)-100)<1e-6)
  assert.ok(projectedX(350)>100)
  assert.ok(projectedX(-350)<100)
})

test('camera shift and picking agree in portrait and landscape, even at high zoom',()=>{
  const camera=new PerspectiveCamera(),picker=new Raycaster()
  for(const [w,h,x,y] of [[390,844,24,128],[1280,790,-174,-30]]){
    for(const focal of [420,2400,15200]){
      positionCamera(camera,w,h,focal,x,y)
      const origin=new Vector3().project(camera)
      assert.ok(Math.abs(origin.x*w*.5-x)<1e-6)
      assert.ok(Math.abs(origin.y*h*.5-y)<1e-6)
      for(const depth of [-.3,0,.3]){
        const point=new Vector3(-55,83,depth*focal)
        const ndc=point.clone().project(camera)
        picker.setFromCamera(ndc,camera)
        assert.ok(picker.ray.distanceToPoint(point)<1e-6)
        assert.ok(Math.abs(ndc.z)<1)
      }
    }
  }
})

test('edge-on rotations keep the watch in frame despite rounding',()=>{
  for(const sign of [-1,1]){
    assert.equal(projectedSpan(sign*(1+Number.EPSILON),9,38),9)
    assert.equal(projectedSpan(sign,126,38),126)
    assert.equal(projectedSpan(0,9,38),38)
    assert.ok(Math.abs(projectedSpan(sign*.6,9,38)-35.8)<1e-8)
  }
})
