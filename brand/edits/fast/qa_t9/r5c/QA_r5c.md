# Sculptra round 5c (t9) QA, 2026-12-04

- **File:** `brand/edits/fast/Ostad - Sculptra FAST LANE round 5c - NOT DELIVERED.mp4`. It is new; 5 and 5b are untouched, and nothing went to the Desktop.
- **Raw render:** `sculptra-product-talk-t9c_raw.mp4`.
- **Length:** 59.0 s, the same cut.

## Fixes (the repeats listed in 5b)

1. **Nodules tile (no CU).** The clip now runs f58 → f71 over the tile's life. The capsule is formed from its first frame (`strip_zoom.jpg`, f492/500). The baked ripple flash from f72 stays out.
2. **Scarring tile.** R10 `scar_close_krea.png` is a close, side-on, full-bleed look at the scar bundle tethering the puckered surface. It is no longer the B3 hero's end frame. It still pulls in on the dimple (u 0.50, v 0.18).
3. **HA gel.** The B7 takeover keeps `ha_swell_krea.mp4`.
   - B1 materials (right) is now R11 `ha_macro_krea.png`, a macro of the gel itself.
   - The B5 "Not with hyaluronic acid" tile is now R12 `ha_spread_krea.png`: the gel spread evenly along one plane, with calm tissue.

## Krea

- **Model:** `google/nano-banana-2.1` i2i at 1K.
- **Preflight:** 33.33 each, 100.00 CU total, under the 120 cap.
- **Spent:** 100.00 CU, one attempt each, all PASS.
- **Balance:** 6,036.80 → 5,936.80 CU.
- **QA:** `brand/edits/flora-anatomy/sculptra/qa/r5c_new.jpg` and `pair_HA_spread.jpg`.

## Repeat audit (every media source in the timeline)

Each source is now used exactly once.
- **Near-repeat left (not in the brief):** B1's PLLA still `splla_a` is close to the first frame of the B2 mechanism clip `splla.mp4`, which plays into new collagen.

## Checks

| Check | Result |
|---|---|
| motion_lint, banned_lint, lint_compositions, tsc | PASS / no errors. No code change since 5b; only `build.py`. |
| sfx_check | PASS. |
| dead_frames | PASS. 0 dead runs. |
| Loudness | −14.3 LUFS, −1.5 dBTP. |
| face_check.py | PASS. 379 f checked, 0 with face pixels under a graphic; max padded 0.088; chin y 1055–1150. |

## Stills

`round5c_stills_sheet.jpg` shows frames 40, 140, 230, 335, 455, 495, 530, 615, 760, 905, 1100 and 1340.
