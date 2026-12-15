const tudorSections=[
  ['Bezel & crystal',{
    bezel:['Rotating bezel','The coin edge gives a gloved hand a grip on the steel ring. A diver lines up the triangle with the minute hand, then reads elapsed minutes on the blue scale. This vintage bezel turns in both directions.'],
    insert:['Bezel insert','The blue aluminium insert carries a 60-minute scale. Individual marks for the first 15 minutes make short intervals easier to read. Sunlight and wear can soften the original blue.'],
    pearl:['Luminous pearl','A small luminous dot marks zero on the bezel. It gives the wearer a reference point in low light, even when the printed scale is hard to see.'],
    crystal:['Acrylic crystal','A raised acrylic window protects the hands and dial. Its curved shoulder slips over the lip of the case and a retaining ring holds it in place.'],
    cyclops:['Date magnifier','This small convex lens sits over the aperture at three o’clock. It enlarges the date so the dial can keep a compact opening.']
  }],
  ['Dial & hands',{
    seconds:['Seconds hand','A small luminous diamond travels around the dial once per minute. At 28,800 beats an hour, the hand advances in eight tiny steps each second.'],
    minute:['Minute hand','The long pointed hand reaches the minute track. The cannon pinion carries it around the dial once every hour.'],
    hour:['Snowflake hour hand','The large angular head holds a generous patch of luminous paint. Its silhouette distinguishes the hour from the minute hand at a glance and gives the watch its nickname.'],
    plots:['Luminous markers','Square hour plots, two long batons and a triangle at twelve orient the eye in the dark. Tritium paint on surviving examples often ages to cream or honey.'],
    dial:['Blue dial','A matte surface reduces glare. The white outer track divides each hour into five minutes. A cutout at three o’clock reveals the date ring below.']
  }],
  ['Case & seals',{
    washer:['Friction washer','The thin spring washer presses against the bezel. That friction helps keep an elapsed-time setting in place while still allowing deliberate rotation.'],
    case:['Oyster case','The steel middle case supports the crystal, bezel and movement. Four tapered lugs take the bracelet spring bars. Two raised shoulders protect the winding crown from knocks.'],
    crown:['Winding crown','Unscrew the crown to wind the mainspring. The first pulled position sets the date and the next sets the hands. Screwing it down compresses the seal.'],
    stem:['Winding stem','This shaft carries rotation and the push or pull of the crown into the movement. Its position determines which gears engage.'],
    spacer:['Movement ring','The movement is smaller than the case opening. This ring centres it and keeps the winding stem aligned with the crown tube.'],
    seal:['Case-back gasket','A compressible ring sits between the case and the back. The threaded back squeezes it to seal the joint against dust and moisture.'],
    back:['Case back','The threaded steel cover encloses the automatic rotor. Its fluted edge takes an opening tool. Turn the model around to see the Oyster case inscription.']
  }],
  ['Setting & calendar',{
    date:['Date ring','The calendar advances this ring one position at midnight. Only one of the 31 numerals is visible through the dial. Shorter months need a manual correction.'],
    calendar:['Date driving wheel','A finger on the driving wheel advances the teeth on the inside of the date ring once every 24 hours.'],
    hours:['Hour wheel','A hollow pipe carries the snowflake hand. The motion works reduce the speed of the minute hand by a factor of twelve to drive this wheel.'],
    pinion:['Cannon pinion','A friction fit lets the minute hand follow the train while the watch runs. During setting, the pinion can slip so the crown can reposition the hands.'],
    keyless:['Setting mechanism','A lever and sliding pinion route the winding stem to the winding gears, date corrector or hands as the crown moves between positions.']
  }],
  ['ETA 2784 movement',{
    plate:['Mainplate','This plate locates the pivots of the movement. The calendar sits on the dial side and the wheel train sits between the plate and the bridges.'],
    screws:['Retaining screws','Slotted screws join plates and bridges. Their clamping force holds the parts against accurately machined seats so the wheels retain a little freedom to turn.'],
    jewels:['Jewel bearings','Hard synthetic rubies provide small, smooth bearing surfaces for steel pivots. A tiny recess holds a drop of lubricant. The 1976 example used here has 25 jewels.'],
    barrel:['Mainspring barrel','A toothed drum holds the coiled mainspring. As the spring unwinds, the drum turns slowly and drives the first wheel of the train.'],
    spring:['Mainspring','A long steel ribbon stores energy as the crown or automatic winding system winds it around the arbor. That stored energy keeps the movement running off the wrist.'],
    centre:['Centre wheel','The barrel drives the first stage of the going train. One revolution per hour provides the minute indication and drives the faster wheels that follow.'],
    third:['Third wheel','This intermediate gear transmits torque from the centre wheel to the fourth wheel. Its small pinion and larger toothed rim increase the speed of the train.'],
    fourth:['Fourth wheel','One rotation per minute gives the seconds indication. This wheel also drives the escape wheel at the end of the going train.'],
    escape:['Escape wheel','Its specially shaped teeth stop against the pallet stones. Each release lets the train advance and delivers a small impulse to keep the balance swinging.'],
    fork:['Pallet fork','Two ruby pallets alternately lock and release the escape wheel. The fork at the other end transfers each impulse to the balance roller.'],
    balance:['Balance wheel','The balance swings back and forth four times a second. Each half swing allows one beat, giving the ETA 2784 its rate of 28,800 beats per hour.'],
    hair:['Hairspring','This fine spiral returns the balance toward its resting position. Its stiffness and the inertia of the balance determine the frequency of oscillation.'],
    bridge:['Movement bridges','Machined bridges support the opposite ends of wheel pivots. Their jewel bearings must line up with the bearings in the mainplate for the train to run freely.'],
    ratchet:['Ratchet wheel','This wheel turns the barrel arbor as the mechanism winds. A spring-loaded click prevents the arbor from spinning back and releasing the stored energy.'],
    reversers:['Reversing wheels','A pair of clutches converts either direction of rotor travel into one winding direction for the mainspring.'],
    rotor:['Automatic rotor','The heavy outer arc swings around a central bearing as the wearer moves. The reversing wheels pass that motion to the winding train. The gentle swing here simulates wrist motion.'],
    bearing:['Rotor bearing','A circular race of small steel balls supports the winding weight and lets it swing freely around the centre of the movement.']
  }]
]
const common=Object.assign({},...tudorSections.map(s=>s[1]))
const seikoSections=[
  ['Bezel & crystal',{
    bezel:['Fixed bezel','The stepped titanium bezel holds the crystal above the dial. Light travels across the mirror-polished slope as the watch turns.'],
    crystal:['Sapphire crystal','The dual-curved sapphire window protects the dial. An anti-reflective coating on the inside reduces reflections over the white surface.'],
    crystalSeal:['Crystal gasket','A thin ring surrounds the sapphire at the edge of the opening. It cushions the crystal and seals the joint against moisture.']
  }],
  ['Dial & hands',{
    seconds:['Blued seconds hand','Heat gives the steel its deep blue tone. The Spring Drive regulator controls the gear train continuously, so the seconds hand glides smoothly around the dial.'],
    minute:['Dauphine minute hand','The longer hand reaches the minute track. A sharp central ridge creates two reflective planes so one side stays legible against the white dial.'],
    hour:['Dauphine hour hand','The shorter, broader hand shows the hour. Polished facets along both edges catch the light as you change the viewing angle.'],
    plots:['Applied hour markers','The long metal batons stand above the dial. Broader markers at twelve, six and nine help orient the eye. Each polished facet reflects light at a different angle.'],
    frame:['Date frame','A bevelled metal surround draws the eye to the numeral at three o’clock and finishes the edge of the dial opening.'],
    dial:['Snowflake dial','The irregular relief recalls windblown snow in the Hotaka mountains. The pattern catches the light in shallow ridges, giving the white dial its characteristic texture.'],
    gauge:['Power-reserve scale','This recessed fan below eight o’clock shows the remaining mainspring energy. The full span represents approximately 72 hours of running time.'],
    reserve:['Power-reserve hand','The short pointer follows the reserve mechanism as the spring winds and unwinds. The model illustrates the indication with a simulated winding cycle.'],
    flange:['Dial flange','The angled ring closes the gap between the dial edge and the crystal, framing the printed minute track.']
  }],
  ['Case & seals',{
    case:['Titanium case','The 41 mm high-intensity titanium case curves into the lugs. The broad, mirror-polished Zaratsu facets meet brushed upper surfaces along a sharp edge. The distance between opposite lug tips is 49 mm.'],
    crown:['GS crown','The signed, screw-down crown winds the mainspring manually. Pulling it to the setting positions lets the wearer correct the date or set the hands.'],
    stem:common.stem,spacer:common.spacer,seal:common.seal,
    back:['Exhibition back','A threaded titanium frame secures the rear window against its seal. The opening exposes the striped bridges and swinging weight of the 9R65.'],
    window:['Rear window','The clear centre of the case back lets you watch the rotor move. Choose the assembled back view to see the winding mechanism through it.']
  }],
  ['Setting & calendar',{
    date:common.date,calendar:common.calendar,hours:['Hour wheel','This hollow wheel turns once every twelve hours and carries the short hand. Its centre surrounds the faster minute and seconds shafts.'],
    pinion:common.pinion,keyless:common.keyless,
    differential:['Reserve differential','The mechanism tracks how much the spring has been wound and how much has been released. The difference positions the power-reserve hand.']
  }],
  ['9R65 Spring Drive',{
    plate:common.plate,screws:common.screws,
    jewels:['Jewel bearings','The 9R65 has 30 jewels. These hard, smooth bearing surfaces support fine pivots and help the gear train transfer power with minimal friction.'],
    barrel:common.barrel,spring:['Mainspring','The coiled ribbon supplies all the energy for timekeeping and for the electronic regulator. A full wind gives approximately three days of running time.'],
    centre:common.centre,third:common.third,
    fourth:['Fourth wheel','One turn per minute drives the continuous motion of the seconds hand. The following wheels speed the rotation up further for the regulator.'],
    fifth:['Fifth wheel','The first stage after the seconds wheel increases the rotational speed on the way to the glide wheel.'],
    sixth:['Sixth wheel','This last intermediate wheel transmits power to the glide wheel. The braking force at the regulator travels back through the same gear train.'],
    glide:['Glide wheel','At normal speed this wheel turns eight full revolutions each second. Its magnet generates current in the stator. Electromagnetic braking regulates its speed without stopping the train. Try ⅛× to see one revolution per second.'],
    stator:['Stator & coils','The spinning magnet induces a tiny electric current in these coils. It powers the timing circuit. The coils also apply the magnetic brake that keeps the wheel on pace.'],
    circuit:['Integrated circuit','The circuit compares the glide wheel’s speed with a reference from the quartz oscillator. It adjusts the braking force to keep the hands moving at the correct rate.'],
    quartz:['Quartz oscillator','A quartz resonator provides the electronic time reference. The electricity that sustains it comes from the turning glide wheel, so the watch needs no battery.'],
    magic:['Magic Lever','A pair of pawls turns the back-and-forth motion of the automatic weight into a winding action. Both directions of rotor travel help tighten the spring.'],
    ratchet:common.ratchet,bridge:['Striped bridges','Rigid bridges keep the gear pivots aligned. Their wide, reflective stripes are visible through the case back as the rotor swings aside.'],
    rotor:['Winding rotor','The heavy outer arc swings with wrist motion. An eccentric drive converts this movement to the rocking action of the Magic Lever, winding the mainspring.'],
    bearing:common.bearing
  }]
]
const astronSections=[
  ['Bezel & dial',{
    bezel:['Gold bezel','The stepped ring seats the crystal and finishes the edge of the opening. Its smooth, polished slope contrasts with the textured gold case.'],
    crystal:['Crystal','A shallow dome covers the long seconds hand. The clear window keeps dust away from the hands and the delicate finish on the dial.'],
    flange:['Dial flange','A narrow gold ring frames the dial and spans the small space between the minute track and the crystal.'],
    seconds:['Stepping seconds hand','Each electrical pulse turns the motor through 60°. The gear train reduces this to 6° at the seconds hand, the distance between two minute marks.'],
    minute:['Minute hand','The longer gold baton advances a little with each tick. A dark stripe down the centre helps it stand out against the pale dial.'],
    hour:['Hour hand','The short baton rides on the hour wheel. A twelve-to-one reduction from the minute hand gives it one revolution every twelve hours.'],
    plots:['Baton markers','Slender applied markers catch the light along their polished edges. A doubled baton at twelve identifies the top of the dial.'],
    dial:['Champagne dial','A fine vertical grain runs behind the applied markers. The original 1969 dial bears the Quartz-Astron script and has no date window.']
  }],
  ['Case & battery hatch',{
    case:['Gold cushion case','The 36 mm case is made of 18-karat yellow gold. Its textured shoulders curve around the circular movement, with short recessed slots for the strap.'],
    crown:['Recessed crown','The small crown sits in a recess on the right flank. Pull it out to engage the hand-setting mechanism. The battery supplies the running power.'],
    stem:['Setting stem','The shaft connects the crown to the setting mechanism. Turning the crown with the stem pulled out changes the position of the hands.'],
    spacer:common.spacer,
    seal:['Case-back gasket','The compressible ring closes the joint between the case and rear cover, keeping dust and moisture away from the electronics.'],
    back:['Case back','The gold back covers the movement and carries the 35-9000 case reference. An offset circular opening gives access to the battery.'],
    cellSeal:['Hatch gasket','This smaller ring seals the separate battery hatch. It surrounds the opening directly above the cell.'],
    lid:['Battery hatch','The two recesses in this round cover let a tool turn it. The hatch gives access to the battery while the rest of the movement stays enclosed.']
  }],
  ['Power & timekeeping',{
    battery:['Silver-oxide cell','The cell supplies electricity to the quartz oscillator, divider circuit and step motor. The original movement was designed to run for at least a year on one battery.'],
    insulator:['Cell insulator','An insulating sleeve separates the battery terminal from the surrounding metal plate. It helps keep current on the intended path through the circuit.'],
    contact:['Battery contact','This sprung metal strip presses against the cell to keep an electrical connection as the watch moves on the wrist.'],
    quartz:['Quartz resonator','The sealed capsule contains a tiny tuning-fork-shaped quartz crystal. Its 8,192 vibrations per second give the original 35A its time reference.'],
    quartzCover:['Resonator cover','This curved metal shield protects the resonator assembly and its fragile connections near the rim of the movement.'],
    circuit:['Hybrid circuit','An oscillator sustains the crystal’s vibration. Thirteen successive divisions by two reduce the 8,192 Hz signal to one pulse per second for the motor.']
  }],
  ['Open step motor',{
    coil:['Copper coil','A brief current through the coil produces a magnetic field once per second. Seiko used about 20,000 turns of fine copper wire. The model shows a sample of the windings.'],
    stator:['Stator','The fixed metal yoke guides magnetic flux from the coil toward the rotor. Seiko distributed the motor parts across the movement to save space.'],
    motor:['Six-pole rotor','The permanent magnet turns 60° per impulse. Six pulses complete one revolution. Isolate the rotor and follow the dark dot on one pole as it steps.']
  }],
  ['Calibre 35A gear train',{
    fourth:['Seconds wheel','The motor turns once in six seconds. A ten-to-one reduction drives this wheel once a minute. The model illustrates that ratio with an eight-leaf pinion and 80 teeth.'],
    third:['Intermediate wheel','The intermediate wheel passes motion from the seconds wheel toward the centre wheel. Each reduction slows the next stage of the train.'],
    centre:['Centre wheel','The train reduces the rotation of the seconds wheel by a factor of sixty. The centre wheel makes one turn per hour and drives the minute hand.'],
    pinion:common.pinion,
    hours:['Hour wheel','The outer pipe carries the short hand. The motion works turn this pipe once per twelve revolutions of the minute hand.'],
    setting:['Hand-setting mechanism','Pulling the stem shifts the sliding pinion into engagement with the setting wheels so that the crown can move the hands.'],
    plate:['Mainplate','The movement measures 30 mm across. Recesses in the mainplate fit the battery, motor, quartz unit and wheel train into that small footprint.'],
    bridge:['Train bridge','This machined plate carries the opposite ends of the wheel pivots. It keeps the gears aligned while leaving space for the cell and coil.'],
    jewels:['Jewel bearings','Eight jewels support fine steel pivots. Low friction helps a short electrical pulse move the train reliably while using little power.'],
    screws:common.screws
  }]
]
const collections={tudor:tudorSections,seiko:seikoSections,astron:astronSections}
export function catalog(id){
  const sections=collections[id]
  const names=Object.assign({},...sections.map(s=>s[1]))
  const ids=Object.keys(names)
  return {sections,names,ids,number:id=>String(ids.indexOf(id)+1).padStart(2,'0')}
}
