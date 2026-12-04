# Sculptra round 5b (t9) QA, 2026-12-04

- **File:** `brand/edits/fast/Ostad - Sculptra FAST LANE round 5b - NOT DELIVERED.mp4`. It is new; round 5 is untouched, and nothing went to the Desktop.
- **Raw render:** `sculptra-product-talk-t9b_raw.mp4`.
- **Length:** 59.0 s, the same cut.

## The fix (Naim: "inflammation and nodules are the same images")

- **Inflammation tile:** a new Krea still, R9 `inf_inflammation_krea.png`.
  - Made with nano-banana-2.1 i2i at 1K from `splla_b`, the nodule's own base.
  - It shows a diffuse warm-red reaction along the particle band, with clustered immune cells and a few giant cells. There is no capsule and no lump.
  - Cost: preflight 33.33 CU, spent 33.33 CU, one attempt, no clip.
  - Balance: 6,070.13 → 6,036.80 CU.
  - QA PASS: `brand/edits/flora-anatomy/sculptra/qa/pair_INF_inflammation.jpg` and `risks_three.jpg`.
- **Each tile now has its own motion (`Strip5` Tile `push` / `warm`):**
  - **Inflammation:** a slow push-in (heavy spring, +14 %) on the reaction (u 0.51, v 0.58), plus a warm glow that breathes over it. The glow is brand accent-1 #bf8662 in multiply, so it deepens the render's own flush.
  - **Nodules:** the nodule clip with its two pulse rings, and no push.
  - **Scarring:** a pull-in (+12 %) anchored on the dimple (u 0.49, v 0.30).

## Repeat audit (every media source in the timeline)

All risk tiles now use different images. Repeats that remain elsewhere, not fixed because each needs a new render:
- **Scarring tile:** R1 `scar_pull_krea.png` is the last frame of the B3 scar hero clip (`scar_pull_krea.mp4`), about 8 s earlier.
- **HA gel:** one render family (`sha`, `sha_swell`, and `ha_swell_krea.mp4` made from them) appears three times: B1 materials (right), the B5 "Not with hyaluronic acid" tile, and the B7 HA takeover.
- **Nodules tile:** for about 1 s after it pops in (f487–500) the clip starts on the shared particle base, then forms the capsule. The Inflammation tile beside it is already red by then.

## Checks

| Check | Result |
|---|---|
| motion_lint, banned_lint, lint_compositions (tech5.tsx) | PASS. |
| tsc (src/fast) | No errors. |
| sfx_check | PASS. |
| dead_frames | PASS. 0 dead runs over 12 f. |
| Loudness | −14.3 LUFS, −1.5 dBTP (same master as round 5). |
| face_check.py | PASS. 379 f checked, 0 with face pixels under a graphic; max padded 0.088; chin y 1056–1150. |

## Stills

`round5b_stills_sheet.jpg` shows frames 40, 230, 335, 455, 495, 530, 600, 760, 905, 1100, 1340 and 1400. Frames 455, 495, 530 and 600 cover the risks strip.
