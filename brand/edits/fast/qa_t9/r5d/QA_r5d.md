# Sculptra FAST LANE round 5d: QA

**Render:** `brand/edits/fast/Ostad - Sculptra FAST LANE round 5d - NOT DELIVERED.mp4`
**Raw:** `sculptra-product-talk-t9d_raw.mp4`. It uses the same t9 cut, 1416 frames (59.0 s).
**Not copied to the Desktop.**

## Naim's 5c notes, and what changed

1. **"ILLUSTRATION" tag.**
   - All five `<Tag>` uses are removed from tech5: Split5, Takeover5, Hero5, the Strip5 over card and Dive5.
   - The tech4 views aren't used in this reel.
2. **"I'm confused about what the arrows are pointing to."**
   - Labels now sit beside their target (`dx`/`dy` from the target).
   - Each arrow starts at the label's nearest edge and stops on the target. None runs across the panel.
   - Where a region is the target, it gets a blue-on-white ring.
   - Every target was measured on the actual clip frames and then checked on renders:
     - **Mechanism.** On `splla.mp4`, the particle band is v 0.49–0.60 and the woven collagen v 0.47–0.60.
       - "PLLA particles" rings the particles at f171.
       - "Tissue response" rings the band where fibres start. The clip now morphs from f194 to f246, so fibres are visible on this word.
       - "New collagen" rings the woven band from below, by f247.
       - Before this round, the labels sat at the top of the panel and the arrows crossed the whole dermis.
     - **Hero.** The arrow tip of "Skin pulled down" is on the dimple floor (u 0.514, v 0.35). The "Scar tissue" ring is on the bundle centre (u 0.50, v 0.535).
     - **HA.** The tip of "A smooth gel" is on the top of the gel (v 0.47; the gel spans v 0.42–0.62).
     - **Sessions dock.**
       - "Scar tissue" points at the knotted bundles.
       - "Nodule" has a ring around the whole nodule (r 76).
       - "Inflammation" points at the red halo.
     - **Faces.**
       - "Rounds out": the starting face outline is dashed (measured on clip frame 0), and five short outward arrows sit at its edge. The rounded face visibly sits past the line.
       - "Sculpts": placement rings at the cheekbone (u 0.36/0.66, v 0.44), jaw angle (0.38/0.62, v 0.58) and chin (0.5, v 0.64).
       - They are numbered 1, 2, 3 on one side, with a legend chip below the face: "1 Cheekbone · 2 Jaw angle · 3 Chin".
3. **"Within repeated treatments I don't see anything changing."**
   - Before, the dive stayed on the skin surface until f975, so the cross-section wasn't even on screen at the session words.
   - Now the dive goes through at f872, and each session word snaps to its own Krea still (R13–R16, chained i2i from `splla_b`):
     - **Session 1 (f894):** a thin fibrous stripe.
     - **Session 2 (f936):** about 3× thicker.
     - **Session 3 (f961):** knotted scar pulling a dimple.
     - **Later (f1090):** a nodule with an inflamed halo (marked at f1090 and f1121).
   - The bracket at u 0.28 steps on the snap spring: v 0.49 → 0.455 → 0.342 → 0.33.
   - An injection pulse lands on the cross-section's skin surface at each word.
   - "Fibrous layer" is labelled from session 1.
   - Sessions sheet at phone size (390 px wide): `round5d_sessions_sheet.jpg` shows before, s1, s2, s3, then nodule and inflammation.

## Krea
- **Spent:** 133.33 CU (4 × 33.33), with a preflight and one attempt each. The cap was 150.
- **Balance:** 5,936.80 → 5,803.47 CU.
- **Details:** job ids and QA are in `research/ostad/style/sculptra/FLORA.md` under "Round 5d".

## Checks
Results on the final render:
- `motion_lint`: PASS (0).
- `banned_lint` and `lint_compositions`: PASS (0).
- `tsc`: 0 errors in src/fast.
- `sfx_check`: PASS.
- `dead_frames`: PASS (0 runs).
  - The first 5d render flagged f1284–1301 in the faces split.
  - Fix, in three parts: the sculpt clip now holds until f1252 and then morphs on screen; the "rounds out" arrows breathe outward; the dashed outline flows slowly.
- `face_check`: PASS. 0 frames with face pixels under a graphic; padded max 0.088.
- Loudness: −14.3 LUFS, −1.5 dBTP.

Sheets:
- `round5d_stills_sheet.jpg` (12 stills)
- `round5d_sessions_sheet.jpg` (phone size)
- `verify.jpg` (pointers after the fixes)
- `clips_grid.jpg` and `faces_grid.jpg` (measurement grids)
