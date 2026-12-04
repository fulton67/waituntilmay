# Sculptra insets: QA

Reviewed 2026-11-19. Method from `brand/edits/flora-anatomy/QA.md`, run by `qa/qa_clip.py`:
- contact sheet every 12 f;
- frame-difference scan (whole frame, static region = camera-move check, progress);
- f0 / mid / last next to the nearest @_cephra frame (the M10 loupe, `research/ostad/style/media/cephra_frames/motion/_canon/M10_24_loupe/f0813.jpg`).

Still edits are checked with `qa/pair.py` (A | B | |A−B|×4). There are no faces in these insets, so the blink check does not apply. Prompts, costs and rounds: `research/ostad/style/sculptra/FLORA.md`.

| Shot | File | Verdict | Use range | Notes |
|---|---|---|---|---|
| S-PLLA A, cephra | `stills/SPLLA_A_cephra_s6101_r1.png` | PASS | n/a | Particles in the deep dermis, no text. Tissue ΔE 3.0 / 5.6 vs the @_cephra loupe. The section is a squat lens; mask it to a circle. |
| S-PLLA B, cephra | `stills/SPLLA_B_cephra_s6111_r1.png` | PASS | n/a | The diff is only on the deep band (`qa/pair_SPLLA_B_cephra.jpg`). The fibres are a stylised braid. |
| S-PLLA A / B, brand (STYLE3D) | `stills/SPLLA_A_style3d_s6401_r1.png`, `stills/SPLLA_B_style3d_s6411_r1.png` | PASS (stills only) | n/a | Clean diff (`qa/pair_SPLLA_B_style3d.jpg`). Compared with the cephra look in `qa/stills_vs_cephra.jpg`. |
| **S-PLLA clip** | `clips/SPLLA_cephra_draft480_5s_t1.mp4` (640², 121 f, **480p draft**) | **PASS (draft)** | particles f0–24 · collagen weaves in f24–96 · hold f96–120 | Progress 10/50/90 % at f37/55/82, backtrack 0.002 (monotonic). Static drift 1.06, static d1 max 0.28: no camera move. No text. f0 / last vs the stills differ by 9–11 levels (Seedance reframed slightly and draft softness). |
| S-HA, blue (cephra / D2) | `stills/SHA_cephra_s7101_r1.png` | PASS (⚠ C3) | n/a | All particles removed, one bolus in the same plane. Blue conflicts with STYLE3D. |
| S-HA, colourless | `stills/SHA_clear_s7111_r2.png` → `stills/SHA_clear_swell_s7121_r1.png` | PASS | n/a | Colour-only edit, then a subtle swell (`qa/pairs_ha.jpg`). This is the A → B for the S2 clip. |
| **S-HA settle clip** | `clips/SHA_cephra_settle_draft480_4s_t1.mp4` (640², 97 f, 480p draft) | **FAIL** | f0–24 only | First = last did not hold (end ≠ start by 4.5 levels). The gel **flattens ~20 %** f24–96, which reads as deflating, the opposite of "binds water". No camera move, no text. Re-run with SHA_clear → SHA_clear_swell. |

Not made, because the Flora budget ran out: final-quality clips, the brand-variant S-PLLA clip, the S-HA swell clip, and INSETS S3–S5. See FLORA.md.

## Round 4: Krea (2026-12-04)

Method:
- Stills are checked on `qa/krea_stills_sheet.jpg` (sources and edits side by side).
- Clips are checked with `qa/qa_clip.py`: `<NAME>.json`, `_sheet.jpg`, `_diff.png`, plus `qa/krea_clips_sheet.jpg` (every 16th frame).
- Generation used google/nano-banana-2.1 for the stills and bytedance/seedance-2-5 (480p, 4 s, first + last frame) for the clips. Costs and prompts are in `research/ostad/style/sculptra/FLORA.md` "Round 4".

| Shot | File | Verdict | Use range | Numbers / notes |
|---|---|---|---|---|
| Woven collagen | `stills/COL_woven_krea.png` (2048²) | PASS | n/a | The particles are gone and the band is a loose criss-cross weave. The other layers are unchanged. |
| Scar-type collagen | `stills/COL_scar_krea.png` | PASS | n/a | Dense, horizontal, parallel bundles in the same band. |
| Nodule | `stills/NOD_nodule_krea.png` | PASS | n/a | A clumped-particle core inside a concentric ivory capsule, with a faint rose halo. The rest of the band is unchanged. |
| Sessions, thick | `stills/SES_thick_krea.png` | PASS (weaker) | n/a | Dense parallel fibrous layer with a small nodule on the right. Only about 1.3x thicker, not the 3x asked for. |
| **Woven → parallel** | `clips/COL_scar_krea.mp4` (640², 97 f) | **PASS** | f0–96 | First / last vs stills 2.71 / 3.19. Static drift 0.86. d1 max 1.84. Progress 10/50/90 % at f25/60/64. |
| **Particles → nodule** | `clips/NOD_nodule_krea.mp4` | **PASS, partial range** | **f0–71** | First / last vs stills 2.93 / 2.31. A pink pulse ring flashes over about f72–92 (d1 max 2.47 at f84, backtrack 0.224), which reads as a graphic, not tissue, so the reel uses f0–71; the capsule is formed by f64. |
| **Band thickens** | `clips/SES_thick_krea.mp4` | **PASS** | f0–96 | First / last 2.97 / 3.49. Static drift 1.40. d1 max 1.32. Progress f29/56/74, backtrack 0.054. |
| **HA gel swells** | `clips/HA_swell_krea.mp4` | **PASS (subtle)** | f0–96 | First / last 2.79 / 3.12. Static drift 1.23. Progress f9/52/91, backtrack 0.001. The swell is small but monotonic, the "binds water" story; unlike the round-1 Flora settle clip, it does not flatten. |

For comparison, the round-1 Flora draft matched its stills at 9.38 / 10.95.

The passing clips are copied to `brand/remotion/public/fast/assets/sculptra/` (gitignored) as `collagen_scar_krea.mp4`, `nodule_krea.mp4`, `sessions_krea.mp4` and `ha_swell_krea.mp4`. ⚠ Dr. Ostad still has to sign off on the drawings: collagen type, nodule and session thickening.
