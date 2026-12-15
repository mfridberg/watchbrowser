# Watch anatomy — Tudor 9411/0, Grand Seiko SBGA211 and Seiko Quartz Astron 35SQ

Open [index.html](index.html) directly in a modern browser with WebGL 2. All three watches, procedural textures, fonts and controls are self-contained. Only the reference links need a network connection.

## Use the viewer

- Choose **Tudor**, **Grand Seiko** or **Astron** at the top. The camera, assembly position, playback speed and pause state stay in place. Append `#35sq` or `#sbga211` to the file URL to open the Astron or Grand Seiko directly.
- Tap the half-filled circle or press **D** to switch between a light and a dark studio. The viewer remembers this choice locally when browser storage is available.
- Tap the sun or press **L** to rotate the studio lights by 60° without moving the watch. This also works while paused or inspecting a single part.
- Drag to rotate. Shift-drag, right-drag or move two fingers together to pan. Scroll or pinch to zoom.
- Press **M** or choose the gear button to open the movement. This hides the case, dial and other obstructing layers. Drag **Explosion** to separate the working parts. Press **M** again to restore your previous watch angle, zoom and spacing.
- Select a part or label, then choose **Isolate part** for an unobstructed view. **Parts index** searches 39 Tudor entries, 44 Grand Seiko entries or 35 Astron entries and opens an isolated part directly.
- Set **Explosion** to 0% to put the watch together. The cube menu offers front, back and case profile views. Choose **Opposite side** to see the curve under the lugs from the side without the crown.
- Pause with Space or the round button. The speed selector ranges from one-eighth speed to 60×. Use R to reset the view. Press Escape to close an inspector.

## Reconstruction

The perspective camera uses a longer working distance as the layers separate. **Case profile** looks straight at the crown with a long lens to minimize perspective distortion. Zoom changes the focal length, so you can inspect a small part without the camera passing through the watch. The on-screen labels and picking rays follow the same projection.

All three models depict the watch head without the bracelet. The cases, dials, movements, finishes and markings were built in code using reference photographs and calibre data. The hands, calendar and winding system use simulated elapsed time. The animation keeps running when the parts separate.

The blue 1976 Tudor Prince Oysterdate Submariner has a patinated insert, aged luminous plots, a curved steel mid-case, drilled lugs and rounded crown guards. The brushed lug tops meet polished steel sides at a narrow bevel. In assembled front view the cyclops samples the live image under the lens to enlarge the date. The effect fades when the crystal lifts away or is viewed obliquely. The ETA 2784 balance oscillates at 4 Hz, advancing the seconds hand eight times per second.

The Grand Seiko has a textured white dial, a titanium case and an exhibition back. Its blue seconds hand glides continuously. The 9R65 glide wheel makes eight revolutions per second. At ⅛× it turns once per second. The reserve indicator illustrates six hours on a moving wrist followed by six hours at rest.

The 1969 Seiko Quartz Astron 35SQ has a textured yellow gold cushion case, a champagne dial and a separate battery hatch. The original 35A divides the 8,192 Hz crystal signal into one pulse per second. Each pulse turns the six-pole motor by 60° and advances the seconds hand by 6°. The model illustrates the 10:1 ratio with an eight-leaf pinion and an 80-tooth wheel. Isolate **Six-pole rotor** in the parts index to follow the marked pole.

The open movement view is a selective cutaway. The machined finishes, wheel profiles, circuitry and spring shapes are illustrative. Complete factory drawings were unavailable. Case contours, movement geometry, gearing and clearances are approximate. Repeated fasteners and jewels are grouped. Use separate technical documentation for servicing.

## References

- [Sotheby’s 1976 example](https://www.sothebys.com/en/auctions/ecatalogue/2019/important-watches-hk0862/lot.2210.html) documents the navy dial, reference, 39 mm case and 25-jewel movement.
- [Hodinkee’s 1976 blue Snowflake](https://shop.hodinkee.com/products/1976-tudor-submariner-reference-9411-0-blue-snowflake) shows the crown-side silhouette, curved lugs, sloping insert and raised crystal.
- [Ben Wright Vintage Watches](https://www.benwrightvintagewatches.co.uk/watch.php?watch=350) shows close-ups of the dial, bezel, lugs, case back and rotor.
- [Ranfft movement database](https://ranfft.org/caliber/4168-ETA-2784) gives the movement dimensions and rate.
- [Boley](https://www.boley.de/en/caliber/watchmovements/eta/4489) lists components of the ETA 2784.
- [Tudor Sub collector’s guide](https://www.tudorsub.com/tudorsubmariner94010/94110) covers variations in the 94 series.
- [Grand Seiko SBGA211](https://www.grand-seiko.com/us-en/collections/sbga211g) shows the dial, case profile and 41 × 49 × 12.5 mm dimensions.
- [Calibre 9R65](https://www.grand-seiko.com/us-en/collections/movement/springdrive/9R65) describes the winding system, jewel count and power reserve.
- [Spring Drive](https://www.grand-seiko.com/in-en/collections/movement/springdrive) explains the glide wheel, coils and electronic regulator.
- [Seiko’s Astron history](https://www.seikowatches.com/in-en/products/astron/special/story_qa50th_1) shows the original dial and explains the motor, quartz frequency and 36 mm gold case.
- [Seiko Museum Ginza](https://museum.seiko.co.jp/en/seiko_history/milestone/milestone_03/) describes the 35SQ hybrid circuit and open step motor.
- [The Seiko Guy](https://www.theseikoguy.com/quartz-astron-35sq) compares the original 35A, its later versions and the offset battery hatch.

## Build

Run `npm ci` and `npm test` to check the part inventory, shaft openings, hand stack, shared pivots and spacing at several assembly positions. Use `npm run build` with a current Node.js installation. The build bundles the Three.js scene, interface, styles, fonts and third-party notices into index.html. Edit the source files in src and rebuild to change the viewer.
