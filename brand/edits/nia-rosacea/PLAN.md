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
- **Jar photo:** there's no full-resolution photo yet. The shop site rate-limited us.
  - Need a phone photo of the jar (front, plus back label if any), or the shop's product images.

## Beats (draft; times are on the source)
1. 0:06 "a product called niacinamide": **hand-off pop**.
   - The jar is keyed out of her hand (a matte of the jar region only), lifts on `heavy`, and grows into a big floating jar beside her, clear of her face.
   - The original hand stays.
2. 0:10 "medical grade niacinamide cream": **3D jar turn**.
   - Built in Remotion: a cylinder textured with the real label photo (no AI product, so the labels stay true), turning ±35° on `float`.
   - Glass label inside the panel: "NIA-C+ · 5 % niacinamide".
3. 0:12 "rosacea prone skin": the cap lifts and a ribbon of real cream (the clinic's own ad footage) rises out of the jar, then wipes into ...
4. 0:17 "if you have the redness": ... the R1 rosacea face in a glass window, red hold. This is an example, not her own skin.
5. 0:21 "bring down inflammation and irritation": **Flora clip A**, cream spreads over the red zones, then **clip B**, the cream absorbs and the redness fades.
6. 0:26 "ceramides ... skin barrier": a barrier loupe (brick-and-mortar stratum corneum, kit colours), with ceramides filling the gaps.
7. 0:29 "reduce oil production": a short loupe tag.
8. 0:32 to the end: back to her, then the end card.

How this differs from earlier pop-ups:
- objects come *out of* the footage (her hand, the jar) instead of sliding in as cards;
- one continuous object chain: jar → cream → face, with no card handovers.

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
