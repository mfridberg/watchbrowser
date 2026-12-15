// In the open movement view, remove the obstructing layers and distribute
// the visible components along a shorter axis, preserving assembled positions.
// Label targets are local to a part. Stick to the pivot for moving wheels.
export const calibres={
  tudor:{
    name:'ETA 2784',line:'Automatic <b>·</b> 8 beats per second',
    levels:{spring:16,barrel:11,centre:7,third:4,fourth:1,escape:3,fork:2,balance:0,hair:5,bridge:-6,ratchet:-11,reversers:-13},
    labels:[
      ['reversers','Reversing wheels',[0,0,.4],-9,-6],
      ['spring','Mainspring',[1.9,1.8,.22],9,-6],
      ['third','Third wheel',[0,0,.4],-11,1],
      ['barrel','Barrel',[4.4,-1.7,.67],8,1],
      ['escape','Escape wheel',[0,0,.4],-10,6],
      ['balance','Balance wheel',[0,0,.7],10,5]
    ]
  },
  seiko:{
    name:'9R65',line:'Spring Drive <b>·</b> Glide wheel at 8 rev/s',
    levels:{spring:16,barrel:12,centre:9,third:6,fourth:3,fifth:0,sixth:-3,glide:-6,stator:-8,circuit:1,quartz:5,magic:-10,ratchet:-13,bridge:-16},
    labels:[
      ['quartz','Quartz oscillator',[0,0,.61],-10,-5],
      ['glide','Glide wheel',[0,0,.8],11,-5],
      ['circuit','Integrated circuit',[-1,.3,.7],-11,2],
      ['stator','Stator coils',[11,3.8,.72],8,1],
      ['ratchet','Ratchet wheel',[0,0,.43],-9,6],
      ['spring','Mainspring',[2,-1,.22],10,5]
    ]
  },
  astron:{
    name:'35A',line:'Quartz <b>·</b> 1 motor pulse per second',
    levels:{centre:16,third:11,fourth:6,motor:1,coil:1,stator:-3,circuit:-5,quartz:-3,bridge:-10,battery:-8,insulator:-11,contact:-3},
    labels:[
      ['coil','Copper coil',[-4,0,1.26],-11,-5],
      ['circuit','Hybrid circuit',[3.8,.2,.6],10,-3],
      ['motor','Six-pole rotor',[0,0,.8],-11,1],
      ['fourth','Seconds wheel',[0,0,.7],15,0],
      ['quartz','Quartz resonator',[0,0,1.025],-9,6],
      ['battery','Silver-oxide cell',[2,-1.6,1.44],9,5]
    ]
  }
}
