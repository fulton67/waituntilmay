# Sculptra reel (Sept 17): Flora prompt library

Made 2026-11-19. Shot list: `research/ostad/style/sculptra/INSETS.md`. Here, S-PLLA = INSETS S1 and S-HA = INSETS S2. Medical source: `research/ostad/style/cephra/OSTAD_PROCEDURES.md` D8 (X-PLLA, its B state, HA vs PLLA). QA: `brand/edits/flora-anatomy/sculptra/QA.md`. The method and the model notes are the same as `research/ostad/style/rosacea/FLORA.md` (parked); read that file's "Models and settings" section for the Seedance facts.

**Hard rule kept:** no Dr. Ostad or patient media, frame, audio or name went to Flora. These are tissue renders only.

| What | Path |
|---|---|
| Stills (4K PNG) | `brand/edits/flora-anatomy/sculptra/stills/` |
| Clips | `brand/edits/flora-anatomy/sculptra/clips/` |
| QA output and scripts | `brand/edits/flora-anatomy/sculptra/qa/` (the same scripts as rosacea) |
| Flora canvas | RISD EDU Workspace → "Ostad Sculptra insets (cephra)" `prj_ns78va0n8zdmpd14whxt5vj2gn8jgeqc` |

Models:
- `t2i-elote-gateway` and `i2i-elote-gateway` (Nano Banana 2.1): 4K, thinking HIGH, fixed seed, $0.152 each.
- `r2v-seedance-2-5` (Seedance 2.5, first + last frame).

## ⚠ Budget: why the clips are drafts
- The RISD workspace member limit ($200 all-time) had **$3.09** left when Sculptra started. The personal workspace has $0.07, no video in its plan, and has hit its project cap.
- So the two Seedance runs were done as **480p drafts** (resolution `draft`). Flora can **"Finalize in 1080p" on the finished video within 7 days** (Tools menu on the canvas node): it gives the same clip at 1080p, so the draft motion is not wasted.
- After this session ~$0.07 is left. Nothing more can run until Naim raises the limit or tops up.

## S-PLLA (INSETS S1 / D8 X-PLLA): particles → collagen grows

**A, cephra look (pastel soft-3D loupe, matches the @_cephra loupe and rosacea R2), t2i 1:1, seed 6101 → `stills/SPLLA_A_cephra_s6101_r1.png`**
> Clean medical illustration of a cross-section of facial skin seen from the side, shown inside a circular area on a pure white background, soft and calm, in the style of a premium 3D skincare explainer. Top: a single thin pale pink epidermis band with a gently curved skin surface. Below it a thick dermis in soft peach-pink with a faint cellular texture of very pale outlined circles. In the deep dermis, just above the fat, a loose horizontal band of many tiny white, irregular, angular microparticles, like fine crushed crystals, scattered evenly across the whole width of the section, each particle separate and small. Below the dermis a band of pale cream lobulated fat, and a smooth white-grey lowest layer with a gently curved top edge. No blood vessels. Soft even studio light, gentle subsurface glow, smooth matte surfaces, pastel palette of peach, rose, cream and white, clean edges between layers. The circular section has a soft edge and no outline. Centred with a generous white margin, 1:1. No labels, no text, no letters, no numbers, no arrows, no lines, no circle outline, no watermark.

One round, kept: particles in the deep dermis, no text. The section is a squat lens, not a full circle (its top is cut by the skin surface); the circle mask in Remotion covers this. Dermis colour is ΔE 3.0 / 5.6 from the @_cephra loupe's soft tissue.

**B, cephra look, i2i of A, seed 6111 → `stills/SPLLA_B_cephra_s6111_r1.png`** (the diff is only the deep band)
> Edit only the band of tiny white microparticles in the deep dermis: around and between the particles there are now many new fine, pale ivory-white collagen fibres woven densely into a soft mesh, with small spindle-shaped fibroblast cells gathered among them; the particles are fewer and partly hidden inside the new fibre mesh, and that deep band looks slightly thicker and fuller. Keep every other pixel identical: the circle, the epidermis, the upper dermis, the fat, the white lowest layer, the lighting, the white background, the framing. No text, no letters, no labels.

Note: the fibres came out as a stylised woven braid. That is clear, but more graphic than histological. ⚠ physician-check D8 (depth: the site says deep dermis, commonly described as subdermal).

**Brand variant (STYLE3D look, INSETS shared tissue style), t2i 1:1, seed 6401 → `stills/SPLLA_A_style3d_s6401_r1.png`**
> Clean photoreal 3D medical cross-section of facial skin seen from the side, a square block cut on two faces, matte subsurface-scattered tissue, near-zero specular: a thin warm-ivory epidermis on top, a thick rose-beige dermis with fine wavy collagen texture, the top of the pale butter-coloured fat at the bottom. In the deep dermis, just above the fat, a loose horizontal band of many tiny ivory-white, irregular, angular microparticles, like fine crushed crystals, scattered evenly across the block, each particle separate and small. No blood vessels. Soft studio key light from the upper left, weak fill from the right, seamless warm light-grey background (#E6E3DE), soft contact shadow under the block, 100 mm lens slightly from above, block centred, 1:1. No labels, no text, no letters, no numbers, no arrows, no blue.

**Brand B, i2i, seed 6411 → `stills/SPLLA_B_style3d_s6411_r1.png`.** Clean diff; the same edit wording as the cephra B, with "block shape … shadow" instead of "circle". Fibres are ivory (INSETS C5: ivory chosen over sand). Not animated (budget).

**Seedance, [SPLLA_A_cephra_s6101, SPLLA_B_cephra_s6111], draft 480p, 5 s, 1:1 → `clips/SPLLA_cephra_draft480_5s_t1.mp4`, $1.088, PASS (draft)**
> First frame is the first image, last frame is the second image. Locked-off camera, a still medical cross-section of skin inside a circle on white. Very slowly and gradually, the collagen grows: fine pale collagen fibres grow outward from around each tiny white particle in the deep dermis and weave together into a soft mesh, small spindle-shaped cells gather among them, and the particles slowly become fewer and partly hidden; the deep band becomes a little denser and thicker. The epidermis, the upper dermis, the fat and the white lowest layer do not move. Locked-off camera, no zoom, no pan, no rotation. Same lighting, same background, same framing in every frame. No text, no logos, no hands, no flicker, no morphing of other features. Eyes stay open and still, no blinking, no facial expression change, only the named structure moves.

Retime (INSETS S1): 48 f easeInOutSine from source f24–96. Next: Finalize in 1080p, or re-run 4K 10 s ($15.556) once there is budget.

## S-HA (INSETS S2 / D2 X-DEEP): a cohesive gel in the same plane

**S-HA cephra-exact (clear-blue gel, as D2 / §2.2 L-GEL say), i2i of SPLLA_A_cephra, seed 7101 → `stills/SHA_cephra_s7101_r1.png`**
> Edit only the band of tiny white microparticles in the deep dermis: remove all the particles and instead place one single smooth, clear, glossy, cohesive hyaluronic-acid gel bolus in the same plane in the centre of the section, a soft translucent clear-blue oval lens of gel with smooth rounded edges, gently pushing the dermis above it upward a little. Keep every other pixel identical: [layers, lighting, background, framing]. No text, no letters, no labels.

Clean. Every particle was removed and the gel sits in the same plane. It is blue: INSETS conflict C3 (STYLE3D says HA is colourless, never blue).

**r2: colourless gel (INSETS C3 / STYLE3D), i2i of SHA_cephra_s7101, seed 7111 → `stills/SHA_clear_s7111_r2.png`** (what changed: the colour only)
> Edit only the gel deposit: make it clear, colourless and transparent like glass, not blue, a smooth cohesive glossy hyaluronic-acid gel with soft highlights, the peach tissue behind it faintly visible through it. Keep its exact shape, size and position. Keep every other pixel identical: [...]

**S2-B "bound water", i2i of SHA_clear_s7111, seed 7121 → `stills/SHA_clear_swell_s7121_r1.png`** (subtle, clean diff on the gel only)
> Edit only the clear gel deposit: it is slightly fuller and rounder, as if it has drawn water into itself, with a faint glistening, still clear and colourless; the dermis directly above it is lifted a touch more. Keep every other pixel identical: [...]

This pair, SHA_clear_s7111 → SHA_clear_swell_s7121, is the INSETS S2 A → B for Seedance when there is budget. The INSETS S2-0 "empty" plate is not made; SPLLA_A minus particles would be one more $0.152 edit.

**Seedance "settle", [SHA_cephra_s7101, SHA_cephra_s7101] (first = last, the same still), draft 480p, 4 s, 1:1 → `clips/SHA_cephra_settle_draft480_4s_t1.mp4`, $0.872, FAIL**
> First frame is the first image, last frame is the second image. Locked-off camera, a still medical cross-section of skin inside a circle on white. The clear gel bolus in the deep dermis gently settles: it softly rounds and relaxes into the tissue with a faint glistening shimmer, a very subtle slow movement, and the tissue above rests on it. The epidermis, the dermis, the particles, the fat and the white lowest layer do not move. [VNEG, ending with the brief's sentence]

Result:
- Seedance did not return to the first image: the last frame differs by 4.5 levels.
- The gel **flattens ~20 %** over f24–96, which reads as HA deflating, the opposite of the "binds water" story.
- Only f0–24 is usable as a "settle".
- Lesson: first = last is not a hold in Seedance 2.5. Give it a real B (SHA_clear_swell) instead.

## Cost ledger (USD, Flora charged_cost)

| Item | Cost |
|---|---|
| 7 Nano Banana 2.1 4K stills × $0.152 | $1.064 |
| S-PLLA Seedance draft 480p 5 s | $1.088 |
| S-HA Seedance draft 480p 4 s | $0.872 |
| **Sculptra total** | **$3.024** |
| Rosacea (parked), for reference | $73.538 |
| **Session total** | **$76.562** |

## Not done (needs budget)
- S-PLLA at final quality (Finalize the draft in 1080p, or 4K 10 s, 2–4 takes).
- The S-PLLA brand-variant clip.
- The S-HA clip (SHA_clear → SHA_clear_swell).
- INSETS S3 (nodule, ⚠ physician-check draft), S4 (face, only if the cut has a sessions line), S5 (surgical plane, only if the cut has the surgery line plus a citation).

## Round 4 (2026-12-04): made in KREA, not Flora

Flora had $0.07 in both workspaces, so Naim switched this round to Krea (Individual Pro, 8,600 CU at the start). The models are the same as the Flora rounds: `google/nano-banana-2.1` for the i2i stills and `bytedance/seedance-2-5` for the first + last frame clips.

**Start frames:** the 1600 px copies of the round-1 stills (`public/fast/assets/sculptra/splla_a.png`, `splla_b.png`, `sha.png`, `sha_swell.png`), uploaded with `get_upload_url`. They are tissue renders only; no Dr. Ostad or patient media went to Krea.

**Settings:**
- Stills: 2K, 1:1, thinking high. 2K was chosen over 1K (33.3 CU) because the mechanism loupe draws the image at about 1150 px.
- Clips: 480p, 4 s (the shortest allowed), 1:1, fixed seed.
- `seedance-2-5-flash` quoted 199.0 CU per clip against 304.3, but its quality on first + last frame tissue is unknown, so it was not used.
- One attempt per shot, no retries.

| # | Shot (beat) | Model | Input | Output file (`brand/edits/flora-anatomy/sculptra/`) | Preflight CU |
|---|---|---|---|---|---|
| K1 | Organised collagen, woven (fibers, left) | nano-banana-2.1 i2i | splla_a | `stills/COL_woven_krea.png` | 44.44 |
| K2 | Scar-type collagen, dense parallel (fibers, right) | nano-banana-2.1 i2i | K1 | `stills/COL_scar_krea.png` | 44.44 |
| K3 | Nodule: clumped particles in a fibrous capsule, rose halo (risks) | nano-banana-2.1 i2i | splla_b | `stills/NOD_nodule_krea.png` | 44.44 |
| K4 | Repeated sessions: thick dense parallel fibrous layer + nodule (sessions) | nano-banana-2.1 i2i | splla_b | `stills/SES_thick_krea.png` | 44.44 |
| V1 | Woven → parallel (fibers) | seedance-2-5, 480p 4 s | K1 → K2 | `clips/COL_scar_krea.mp4` | 304.27 |
| V2 | Particles clump → nodule (risks) | seedance-2-5, 480p 4 s | splla_b → K3 | `clips/NOD_nodule_krea.mp4` | 304.27 |
| V3 | Band thickens over sessions (sessions) | seedance-2-5, 480p 4 s | splla_b → K4 | `clips/SES_thick_krea.mp4` | 304.27 |
| V4 | HA gel binds water, swells (compare1 / compare2) | seedance-2-5, 480p 4 s | sha → sha_swell | `clips/HA_swell_krea.mp4` | 304.27 |
| | **Total** | | | | **1,394.84 CU** (cap 1,500) |

Not made, to save money:
- (a) The PLLA → collagen clip: the round-1 Flora draft `SPLLA_cephra_draft480_5s_t1.mp4` is kept. Finalizing it at 1080p would need Flora credit.
- (f) Face round vs sculpted: the drawn contour stays. It is restyled to the standard (ink outline, V6 arrows).

**Prompts.** These follow the round-1 wording. Each still ends with "Keep every other pixel identical: the circle, the epidermis, the upper dermis, the fat, the white lowest layer, the lighting, the white background, the framing. No text, no letters, no labels."
- **K1:** "Edit only the deep dermis band: remove the tiny white microparticles; in their place show normal organised collagen: soft pale ivory collagen bundles woven loosely in a criss-cross basket-weave, crossing at varied angles with small open spaces between them, relaxed and gently wavy. …"
- **K2:** "Edit only the collagen bundles in the deep dermis: they are now scar-type collagen, straightened and tightly packed into dense parallel bundles all running horizontally, parallel to the skin surface, with almost no space between them, slightly paler and firmer looking. Keep the band's position and thickness. …"
- **K3:** "Edit only the centre of the deep band of collagen and white particles: a group of the tiny white particles has clumped together into one small rounded nodule, walled in by a dense, smooth, pale ivory fibrous capsule made of concentric collagen layers, with a faint soft rose-pink inflamed halo in the tissue right around it. …"
- **K4:** "Edit only the deep band of collagen and white particles: after repeated treatments it is now about three times thicker, a dense, firm, pale ivory fibrous layer of tightly packed parallel fibres running horizontally, scarred-looking, pushing the upper dermis up slightly, with scattered tiny white particles inside it and one small rounded nodule with a faint soft rose-pink halo on the right side. …"
- **V1–V4:** "First frame is the first image, last frame is the second image. Locked-off camera, a still medical cross-section of skin inside a circle on white. [the change, slowly] … [the layers that] do not move. Locked-off camera, no zoom, no pan, no rotation. Same lighting, same background, same framing in every frame. No text, no logos, no hands, no flicker, no morphing of other features; only the named structure moves."

**Results:**
- K4 came out about 1.3x thicker, not 3x. It does read dense, parallel and scarred, with the nodule.
- ⚠ physician-check: the woven vs scar-type collagen, the nodule, and the session thickening are all illustrations of his argument, not histology.
