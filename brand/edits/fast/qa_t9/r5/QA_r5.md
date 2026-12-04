# Sculptra round 5 (t9) QA, 2026-12-04

- **File:** `brand/edits/fast/Ostad - Sculptra FAST LANE round 5 - NOT DELIVERED.mp4`. It is not on the Desktop.
- **Raw render:** `sculptra-product-talk-t9_raw.mp4` (Remotion, `--concurrency=3`).
- **Length:** 59.0 s (1,416 f), the same cut as t7/t8.

## Krea round 5

R1–R8 ran on the local krea-ai server. The details are in `research/ostad/style/sculptra/FLORA.md`, under "Round 5 run".
- **Cost:** a fresh preflight quoted 1,135.02 CU, and 1,135.02 CU was spent, under the 1,400 cap.
- **Attempts:** one per shot, no retries; all 8 passed QA.
- **Balance:** 7,205.16 CU before, 6,070.13 CU after.
- **QA files:** in `brand/edits/flora-anatomy/sculptra/qa/`:
  - `pair_SCAR_pull.jpg` and `SCAR_pull_krea_*`;
  - `faces_BAC.jpg`, `FACE_round_krea_*` and `FACE_sculpt_krea_*`;
  - `faces_clips_sheet.jpg`.

## Positions checked against the renders

- **B3 hero:**
  - On the still, the dimple is at u 0.49, v 0.28–0.33 and the scar knot at u 0.50, v 0.47–0.62.
  - The marks point there.
  - Framing is cy 0.43, with the push-in towards v 0.40.
  - In the first full render the push-in drove the dimple to the top edge and the label arrow ran sideways. That is fixed (f335 on the sheet).
- **B9 faces:**
  - The panel shows u 0.28–0.72 of the bust.
  - The round arrows run outward to the new cheek and jaw edge (u 0.31/0.69).
  - The sculpt arrows run up to the cheekbone (v 0.44), the jaw angle (v 0.56) and the chin (v 0.645).
  - Checked on stills at f1240 and f1345.

## Fixes made during this round's checks

1. **Takeover exits.** The circle wipe closed around the box centre (y ≈ 957). For about 12 frames (f296) that left a shrinking disc of tissue on his mouth and chin.
   - The circle now collapses into the chest band (y 1371).
   - The top edge drops to 1156 on the snap spring.
   - This applies to `Takeover5` and to the room `Split5`.
2. **Room split exit.** A half-disc stayed behind the end card at f1360. The room split now also fades out on its exit.
3. **Dead frames on the skin surface.** The dive's macro skin surface held still from f865 to f877 (dead_frames, 13 f). A second float push-in now starts at s+30.

## Checks

| Check | Result |
|---|---|
| motion_lint, banned_lint, lint_compositions (tech5.tsx) | PASS. 0 violations. |
| tsc (src/fast) | No errors. |
| sfx_check | PASS. 1 sound, within 1 f of settle. |
| dead_frames | PASS. 32 graphics tracked, 0 dead runs over 12 f. |
| Loudness | −14.3 LUFS integrated, −1.5 dBTP. Mastering: +24.7 dB gain into a −1.6 dB limiter; the raw is −38.1 LUFS, like t8's raw. |
| Face check (`research/ostad/fast/reels/sculptra-product-talk-t9/face_check.py`) | PASS. 379 frames checked, 0 with face pixels under a graphic (max unpadded 0.000). The worst padded coverage is 0.088, the margin below the chin. The chin bottom is at y 1056–1150; the panel tops are at 1156. |

Exempt from the face check (all full-frame, where he is meant to be off screen):
- the mechanism takeover, f168–304;
- the HA takeover, f715–831;
- the dive, f831–1020, including the dock shrink;
- the faces room split, f1201–1367;
- the end card, which is unchanged from t7/t8.

Measured but exempt:
- **Dock shrink, f1008–1018:** the full-frame cross-section shrinks into the chest band. His face is uncovered from the top within 10 f: coverage 0.76 at f1008, 0.27 at f1012, 0.01 at f1018.
- **End card (blur):** covers the whole frame by design, as in t8.

## Stills

`round5_stills_sheet.jpg` shows frames 40, 120, 230, 296, 335, 520, 600, 760, 905, 1100, 1250 and 1340.
