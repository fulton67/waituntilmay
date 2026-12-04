# Sculptra round 5 (t9): beat design

Method: the ostad-video skill's DESIGN_PER_BEAT (3 concepts per line, then one pick). Standards: `research/ostad/REFERENCE_STANDARDS.md` and `research/ostad/fast/STANDARD_v6b.md`.

The cut is t7/t8 exactly (59.0 s, 1416 f). Frames below are t9 = t8.

## The 3 weakest things about round 4, and the fix for each

1. **Every beat had the same shape.** It was a glass plate on his chest, a circle inside it and a numbered list.
   - Fix: 6 different layout families, never the same one twice in a row.
   - 3 full-frame takeovers in 59 s.
   - No numbered list anywhere.
2. **"I don't actually see scarring".** The scar-type collagen was flat, parallel lines.
   - Fix: a Krea render where the scar band contracts and **pulls the skin surface down into a dimple**.
   - It plays big, as a hero image.
   - An arrow draws onto the pucker.
3. **The faces were line drawings.**
   - Fix: a generic soft-3D anatomical bust (Krea) in three states: volume loss, evenly rounded, and sculpted at the cheekbone, jaw and chin.
   - The rounded and sculpted states play side by side.

## Beats

| # | Frames | His words | Noun | 3 concepts | Pick | Family |
|---|---|---|---|---|---|---|
| B0 | 5–79 | "Sculptra is poly-L-lactic acid" | title | type alone / type + product / type + tissue | type alone, no rule, no sound (Naim) | **title** |
| B1 | 82–168 | "powdered suture … unlike hyaluronic acid filler" | the two materials | two circles in a plate (r4) / two tall windows side by side / one window that wipes from PLLA to HA | **two tall windows, side by side**: particles on the left, the HA gel swelling on the right on "hyaluronic", a short label under each | **split** |
| B2 | 168–284 | "creating a tissue response … produce collagen" | the mechanism | full-frame cutaway + list (r4) / full-frame render with labels pinned on it / a timeline strip | **full-frame takeover**: the PLLA→collagen render big; 3 short labels **pinned on the image** with V6 arrows, each drawn on its word ("particles", "tissue response", "new collagen"); the month counter stays | **takeover** |
| B3 | 285–349 | "a type of collagen that leads to scarring" | scar | two panels (r4) / one big image with an arrow on the pucker / a before/after slider | **one big image over his chest, pushing in**: the Krea scar clip (normal → contracted band pulling the surface into a dimple); on "scarring" an arrow draws to the dimple, labelled "Skin pulled down"; a bracket marks the dense band | **hero** |
| B4 | 349–432 | "I personally take a very conservative approach" | his opinion | n/a | his face, clean | **face** |
| B5 | 432–625 | "inflammatory reactions, nodules, scarring … but not with hyaluronic acid" | the risks | loupe + list (r4) / 3 image tiles lit on the words / a carousel | **an image strip**: 3 tiles (inflammation = the rose halo, nodule = the nodule clip with a pulse ring, scarring = the scar pucker), each popping on its word with a one-word label; on "not with hyaluronic acid" the HA gel tile slides in over the strip | **strip** |
| B6 | 625–711 | "thinking long term down the line" | his opinion | n/a | his face, clean | **face** |
| B7 | 715–811 | "I don't have this issue with hyaluronic acid injectables" | HA, smooth | two circles (r4) / full-frame gel / an HA tile | **full-frame takeover**: the HA gel render big on the cream room, swelling; one pinned label "A smooth gel" | **takeover** |
| B8a | 831–1000 | "Sculptra … powdered suture material … underneath your skin repeatedly" | the skin, treated again and again | panel (r4) / macro skin surface with injection pulses, then a zoom through it / a calendar | **zoom**: full-frame macro skin surface; on each session word ("powdered", "underneath", "repeatedly") an injection pulse rings on the surface and a session chip lights; then a push **through the surface into the cross-section** | **zoom** |
| B8b | 1000–1176 | "it can really lead to scarring underneath … nodules and inflammatory reactions later" | what builds underneath | label column (r4) / annotations drawn on the render / a meter | **the cross-section docks into his chest band, annotated on the render**: a thickness bracket that grows with the sessions; an arrow to the scar band on "scarring"; a pulse ring on the nodule on "nodules"; the halo on "inflammatory"; "Later" on "later" | **annotated** |
| B9 | 1201–1351 | "rounds out your face … hyaluronic acid strategically … properly sculpt the face" | face shape | drawn outlines (r4) / the Krea bust, rounded vs sculpted, side by side / one bust morphing | **two tall Krea busts side by side**: the left one rounds out evenly (soft blue arrows all round); the right one is sculpted (3 arrows: cheekbone, jaw angle, chin) on "sculpt" | **split** |
| B10 | 1356–1416 | end | consult | n/a | end card | **end** |

**Families in order:** title · split · takeover · hero · face · strip · face · takeover · zoom · annotated · split · end.

- No family repeats back to back.
- The full-frame takeovers are B2, B7 and B8a. That is 3 in 59 s, which meets the 3 per minute minimum.

## Animations that exist only for this topic

1. **The scar pull.** The band contracts and tethers the skin into a dimple, then an arrow draws onto the dimple.
2. **Injection pulses on the macro skin,** one per session, then a zoom-through into the cross-section.
3. **The thickness bracket,** which grows session by session and then marks the scar band.
4. **The nodule pulse ring** on the strip tile and on the cross-section.

## Text rules for this round

- Short labels only: one to three words, pinned on the image they name.
- No numbered lists.
- Caps lines only where a takeover needs its subject.
- Captions turn ink on the cream takeovers.
- The "Illustration" tag stays on every render.

## Motion

- **Big moves on the hero visuals:**
  - the takeovers open with a circular wipe;
  - the hero image pushes in;
  - the zoom-through;
  - the docking into the chest band.
- **Small moves on the details:**
  - labels pop on the snap spring;
  - arrows draw on;
  - pulse rings expand;
  - tiles lift;
  - everything held drifts.
- All motion uses the named springs (motion_lint).

## Krea round 5, in (2026-12-04)

The shots R1–R8 ran: 1,135.02 CU, one attempt each, every one QA'd PASS (`research/ostad/style/sculptra/FLORA.md`, "Round 5 run"). Where each went:

- **B3 hero:** `scar_pull_krea.mp4`. The woven collagen contracts into a pale scar knot, and taut strands pull the surface into a dimple.
  - Marks were measured on the still: "Skin pulled down" points into the dimple (u 0.47, v 0.31); "Scar tissue" points at the knot (u 0.54, v 0.55).
  - Framing is cy 0.43 with the push-in towards v 0.40, so the dimple stays off the top edge.
- **B5 scar tile:** `scar_pull_krea.png`, the dimple and knot in one tile.
- **B8a dive:** it opens on `skin_surface_krea.png` (macro pores, full frame). The injection pulses land on it, then the view goes through to the cross-section.
- **B9 faces:** generic clay busts (`face_round_krea.mp4`, `face_sculpt_krea.mp4`), not a likeness.
  - The arrows were measured on the bust silhouettes. The panel shows u 0.28–0.72.
  - Round: outward arrows to the new cheek and jaw edge (u 0.31/0.69).
  - Sculpt: lift arrows to the cheekbone (v 0.44), the jaw angle (v 0.56) and the chin (v 0.645).

## Exits (fixed after the first full render)

The cream-room takeovers and the room split used to close their circle wipe around the box centre (y ≈ 957–972). That put a shrinking disc on his mouth and chin for about 12 frames (f296).
- The circle now collapses into the chest band (y 1371), where the next panel lands.
- The top edge drops to 1156 on the snap spring, so his face is clear within a few frames.
- This applies to `Takeover5` and to `Split5` with `room`.
