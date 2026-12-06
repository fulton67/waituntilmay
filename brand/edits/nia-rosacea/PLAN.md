# Nia-C+ x rosacea reel (plan, 2026-12-06)

## Source
- **Talk:** IMG_1743.MOV, 2025-01-08 11:01, 40.6 s (catalog row 655, asset `ATNYDGFdqjnyX/dz576YWwYD4dyo`).
  - Staff nurse P0018 recommends the clinic's medical-grade niacinamide cream with ceramides for rosacea-prone skin.
  - Cut the opening "my name is [name]" phrase (U2).
  - Her name is embroidered on the scrubs: flag it for Naim.
- **Product:** a silver-cap frosted jar. Its shape matches the clinic's "Nia-C+ Intensive Recovery Complex 1.75 oz / 50 g" (catalog 1225, 4617; 5 % niacinamide, ceramides + fatty acids, B5).
  - The label isn't readable in the 432 px preview. Confirm on the original before naming it (HANDOFF rule 5).
- **Rosacea face:** the parked Flora R1 clip, `brand/edits/flora-anatomy/rosacea/clips/R1_cephra_1080_10s_t1.mp4` (red → clear, PASS). It's a generic AI face, not a patient.
- **Real cream texture:** the clinic's own Nia-C ad (catalog 331, 1381, 1945). Only previews exist until iCloud is back.

## Blockers
- **iCloud:** the photo index is RUNNING with progress 0, so `pull.py` fails and the 10-bit original can't be fetched.
  - Get IMG_1743 from the phone by AirDrop or USB into `clinic-library/tmp/niacinamide/`.
- **Jar:** solved. Shop photos (1365×2048, 2560×1350) and the 1080p product video are in `shop/`. The video includes a real turntable spin and a pump press.

## Beats: every line of her transcript (source times)
Material key:
- **SITE** = the clinic's own product video `shop/niac_video_1080.mp4` (drarielostadskincare.com, 28.7 s). Shots: jar hero 0–3, finger presses the pump 3–4, jar with water beads 4–8, cream rubbed on hands 9–11, texture macro 12–16, jar spinning on a turntable 17–24.
- **PHOTO** = the shop stills (`niac_front.jpg`, `niac_wide.jpg`, lifestyle `niac_lifestyle.webp`).
- **R1/A2/B** = the Flora face clips (generic AI face, an example, never her skin).

| # | time | she says | visual | material |
|---|---|---|---|---|
| 0 | 0:00–0:01 | (hook, before she speaks) | Title in the face-free band: "Rosacea-prone skin? / one cream a nurse uses". The R1 red face sits in a glass window and pulses red once. | R1 f0–60 |
| — | 0:01–0:03 | "Hi, my name is [name]" | **Cut** (U2: remove the name phrase). | — |
| 1 | 0:03–0:06 | "one of the nurses here at Dr. Ariel Ostad's office" | Caption only; she's on camera. | footage |
| 2 | 0:06–0:08 | "a product called niacinamide" | Niacinamide (vitamin B3) structure drawn on in ink inside a glass card, on her free side. Tag: "Vitamin B3". | drawn (Remotion) |
| 3 | 0:08–0:12 | "a medical grade niacinamide cream here" | **Hand-off pop:** the jar lifts out of her hand (jar-only matte, `heavy` spring) and becomes the real **turntable spin**, background removed, floating big beside her. Label in its glass: "Nia-C+ · 5 % niacinamide · 1.75 oz". | SITE 17–24 + her footage |
| 4 | 0:12–0:17 | "really important for rosacea prone skin" | The spinning jar shrinks to a corner chip and the R1 red face opens full-frame: what "rosacea-prone" looks like (flush on cheeks and nose). Tag: "Example". | R1 red hold |
| 5 | 0:17–0:21 | "if you have the redness in your skin, you might like this product" | **Pump press** (SITE 3–4), then cream rubbed on fingertips (SITE 9–11), match-cut on the fingertips into **A2: two fingers rub cream onto the red cheeks** (left and right together). | SITE + A2 (Flora) |
| 6 | 0:21–0:26 | "bring down inflammation and irritation" | **B:** the cream sinks in and the redness fades. A small live "redness" bar on her side falls with the measured red area of the clip (measured, not invented). | B (Flora) |
| 7 | 0:26–0:29 | "ceramides ... strengthen your skin barrier" | **Barrier loupe**, brick and mortar: skin cells as bricks, ceramide lipids as mortar. Gaps refill, then irritant dots bounce off and water stays in. Kit colours, drawn on. | drawn (Remotion); optional Flora tissue still $0.08 |
| 8 | 0:29–0:32 | "helps reduce oil production" | Pore loupe: an oil droplet at a pore shrinks on a spring. Tag: "Less oil". | drawn |
| 9 | 0:32–0:36 | "a great product if you're experiencing rosacea" | Side by side, same scale: R1 red and B clear (example), with the jar between them. Then back to her. | R1 / B / PHOTO |
| 10 | 0:36–0:40 | "any questions, you can always call our office" | End card: jar (PHOTO) + office phone + shop URL; ends on her complete sentence. | PHOTO |

⚠ **Physician check** (clinical lines):
- Niacinamide anti-inflammatory, and it raises ceramide synthesis: Tanno et al., Br J Dermatol 2000 (verify the citation).
- Sebum reduction: Draelos et al., J Cosmet Laser Ther 2006, 2 % niacinamide (verify).
- Product claims: only what the label and the shop page say (5 % niacinamide, ceramides + fatty acids, B5).

How the pop-ups differ from earlier reels:
- Objects come out of the footage (her hand, the jar) instead of sliding in as cards.
- One continuous chain: jar → pump → cream on fingers → cream on the face → clear.
- Real product footage (SITE) is used for every product moment; AI is only for the example face.

## Flora spend (target ≤ $5)
| item | usd |
|---|---|
| face_cream still (NB 2.1 2K) | 0.077 |
| clip A draft 480p 5 s | 1.157 |
| clip B draft 480p 5 s | 1.157 |
| finalize approved takes at 1080p | TBD (Flora UI "Finalize in 1080p") |

## Draft QA (2026-12-06; media local in `flora/`, not committed)
Measured with `flora-anatomy/rosacea/qa/qa_clip.py`; strips are in `flora/qa/*_strip.jpg`.

| clip | verdict | notes |
|---|---|---|
| A red → cream (480p, 119 f) | **PARTIAL** | No camera move (static drift 1.23), no blink (0 eye spikes), one direction (backtrack 0.03). **But f24–f54 shows the cream as a flat opaque white blob (dollop on the nose, then a sticker-like mask): cartoonish.** Usable f60–119 (thin film settling). Fix options: use f60–119 only and dissolve in from the red hold, or one re-draft with "translucent, never opaque" ($1.07). |
| B cream → clear (480p, 119 f) | **PASS** | Smooth even fade, cream sinks in and redness clears (progress 10/50/90 % at f49/70/94, backtrack 0.008), eyes still (max 0.49), no camera move. Matches R1's clear face. Finalize at 1080p once approved. |
| A2 two-finger rub (480p 7 s, 167 f) | **PASS** | As Naim asked: two fingers per side, dots on the cheeks and nose (f48–72), outward rubbing (f72–150), hands drop out (f150–166). No camera move (static drift 1.43). The 4 eye-box spikes are fingertips entering the box: an 18-frame eye crop shows eyes open, no blink. Replaces A. Cost $1.506. |

**Source:** IMG_1743.MOV original pulled 2026-12-06 with `clinic-library/scripts/pull_direct.py` (the iCloud index is FAILED; direct record lookup works). HEVC 10-bit HLG bt2020, 1920×1080 rotated, 59.94 fps. The jar in her hand matches the shop's Nia-C+ (clear airless cap, silver band, "DR. AR…" label).
