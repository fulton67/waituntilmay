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

## Round 5 (2026-12-04): Krea shot list (run 2026-12-04 16:35 UTC, see "Round 5 run" below)

Naim's notes on round 4: "I don't actually see scarring". He also wants the face panel made in Krea, and asked to spend carefully. The hard cap for this round is **1,400 CU**, one attempt per shot, no retries.

**Not run because Krea was unreachable.** The claude.ai Krea connector answered 404 "Server not found". The local `krea-ai` server needs Naim to sign in (`/mcp`, then krea-ai). Every shot below is costed from round 4's preflight quotes (nano-banana-2.1 i2i or t2i at 2K: 44.44 CU; seedance-2-5 480p 4 s draft: 304.27 CU). **Run a fresh preflight before generating.**

**Wiring:** each output drops into round 5 by file name in `public/fast/assets/sculptra/`. See `research/ostad/fast/reels/sculptra-product-talk-t9/build.py`. Until then the build uses the round-4 fallbacks.

| # | Shot | Model | Input | Output (public name) | Est. CU |
|---|---|---|---|---|---|
| R1 | Scar B: contracted scar band tethering the surface into a dimple | nano-banana-2.1 i2i 2K 1:1 | `COL_woven_krea.png` (round 4 K1: normal woven dermis) | `scar_pull_krea.png` | 44.44 |
| R2 | Scar pull: woven → contracted band, surface pulled down | seedance-2-5 draft 480p 4 s 1:1, first + last frame | K1 → R1 | `scar_pull_krea.mp4` | 304.27 |
| R3 | Face A: generic bust, mid-face volume loss | nano-banana-2.1 t2i 2K 1:1 | — | (start frame only) | 44.44 |
| R4 | Face B: evenly rounded, diffuse fullness | nano-banana-2.1 i2i | R3 | (end frame) | 44.44 |
| R5 | Face C: cheekbone, jaw angle and chin defined | nano-banana-2.1 i2i | R3 | (end frame) | 44.44 |
| R6 | Face A → B | seedance-2-5 draft 480p 4 s | R3 → R4 | `face_round_krea.mp4` | 304.27 |
| R7 | Face A → C | seedance-2-5 draft 480p 4 s | R3 → R5 | `face_sculpt_krea.mp4` | 304.27 |
| R8 | Macro skin surface (for the dive) | nano-banana-2.1 t2i 2K 1:1 | — | `skin_surface_krea.png` | 44.44 |
| | **Total** | | | | **1,134.99 CU** (cap 1,400) |

**Run order:** R1–R2 (the scar), then R3–R7 (the faces), then R8 only if the fresh preflight total still fits under the cap.

**Prompts** (round-1/4 wording; tissue stills end with the usual "Keep every other pixel identical: the circle, …, the framing. No text, no letters, no labels."):
- **R1:** "Edit the deep dermis band and the skin surface above its centre: the woven collagen in the middle third of the band has become a dense, pale, slightly glossy fibrotic scar: tight parallel bundles packed together, contracted and puckered, and as it contracts it pulls the tissue above it downward so the skin surface directly over it dips into a visible small dimple; thin taut fibrous strands run from the scar up toward the dimple. Either side of the scar the woven collagen and the smooth surface stay as they are. …"
- **R2:** "First frame is the first image, last frame is the second image. Locked-off camera, a still medical cross-section of skin inside a circle on white. Slowly, the woven collagen in the middle of the deep band tightens into a dense, pale, glossy scar that contracts and draws together, and as it contracts it pulls the skin surface directly above it down into a small dimple. The rest of the dermis, the fat and the white lowest layer do not move. Locked-off camera, no zoom, no pan, no rotation. Same lighting, same background, same framing in every frame. No text, no logos, no hands, no flicker, no morphing of other features; only the named structure moves."
- **R3:** "Clean medical illustration of a generic, neutral human head and shoulders bust, front view, sculpted from smooth matte clay-like material in soft warm peach-pink skin tone, eyes closed and calm, no hair (smooth cap), simplified anatomically correct features, not a real person, no likeness of anyone, in the style of a premium 3D skincare explainer. The mid-face shows mild volume loss: slightly hollow cheeks under the cheekbones, a soft jawline and flat temples. Pure white background, soft even studio light from the upper left, gentle subsurface glow, centred with a generous white margin, 1:1. No labels, no text, no letters, no numbers, no arrows, no lines, no watermark."
- **R4:** "Edit only the volume of the face: the whole lower and mid face is now evenly fuller and rounder, puffed out uniformly everywhere, cheeks, mid-face, jaw and chin all softly inflated with no definition, a round, diffuse fullness. Keep the head shape above the brows, the eyes, nose, mouth, the clay material, the lighting, the white background and the framing identical. No text."
- **R5:** "Edit only the volume of the face: defined, lifted high cheekbones, a crisp jaw angle, and a slightly projected, defined chin; the hollow under the cheekbones is lightly supported but the face stays slim and sculpted, not puffy. Keep … identical. No text."
- **R6 / R7:** the first + last frame template: "Locked-off camera, front view, a still clay-like medical bust on white. Slowly, [the face fills out evenly and rounds / the cheekbones lift and define, the jaw angle and chin sharpen]. The eyes stay closed and still, no expression change, no head movement. Locked-off camera, … only the named volume changes."
- **R8:** "Macro close-up of smooth, healthy facial skin surface seen straight on, soft warm peach-pink, fine natural pores and fine skin texture, soft even studio light, shallow depth of field at the edges, clean medical-illustration realism, no hair, no makeup, no blemishes, no person, no face, fills the whole frame, 1:1. No text, no labels, no marks."

Generic illustration only. No Dr. Ostad or patient media goes to Krea. QA each output with `brand/edits/flora-anatomy/sculptra/qa/qa_clip.py` and `pair.py` as in round 4.

### Round 5 run (2026-12-04, local krea-ai MCP after Naim's sign-in)

The model ids on this server are `google/nano-banana-2.1` and `bytedance/seedance-2-5` (`draft: true`, 480p, 4 s, 1:1, first + last frame).
- **Balance before:** 7,205.16 CU.
- **Fresh preflight:** 44.44 per still, 304.27 per draft, 1,135.02 total, under the 1,400 cap.
- **Spent:** 1,135.02 CU, one attempt each, no retries.
- **Balance after:** 6,070.13 CU.
- **Input:** the only one was the round-4 K1 still (`COL_woven_krea.png`, a generic illustration), uploaded to Krea assets.

| # | Krea job | Saved as (`brand/edits/flora-anatomy/sculptra/`) | Public name | QA |
|---|---|---|---|---|
| R1 | 1b4c33e5 | stills/SCAR_pull_krea.png | scar_pull_krea.png (1600 px) | PASS. The scar is a dense pale knot (u 0.50, v 0.47–0.62); taut strands pull the surface into a clear dimple (u 0.49, v 0.28–0.33); the rest is unchanged (mean abs 3.52; qa/pair_SCAR_pull.jpg) |
| R2 | 67125c98 | clips/SCAR_pull_krea.mp4 | scar_pull_krea.mp4 | PASS. 97 f; progress 10/50/90 % at f26/68/91, no backtrack; static drift 1.06; the dimple forms as the band contracts (qa/SCAR_pull_krea_sheet.jpg) |
| R3 | 231125d0 | stills/FACE_A_krea.png | (start frame) | PASS. Generic clay bust, eyes closed, not a likeness; mild mid-face hollowing |
| R4 | e3221f21 | stills/FACE_B_round_krea.png | (end frame) | PASS. Evenly rounded; cheek edge u 0.35 → 0.31 at v 0.54; brow up unchanged (qa/faces_BAC.jpg). Strong but on brief |
| R5 | 1c55139a | stills/FACE_C_sculpt_krea.png | (end frame) | PASS. Subtle: cheekbone shading and a sharper jaw angle; silhouette nearly unchanged (mean abs 1.80), so the arrows carry the read |
| R6 | 6fbc53b8 | clips/FACE_round_krea.mp4 | face_round_krea.mp4 | PASS. Progress f16/57/90; no eye spikes; static drift 1.06 |
| R7 | 9a09fd7c | clips/FACE_sculpt_krea.mp4 | face_sculpt_krea.mp4 | PASS. Progress f6/65/91, backtrack 0.044; no eye spikes; static drift 0.76 |
| R8 | 133e5c95 | stills/SKIN_surface_krea.png | skin_surface_krea.png (1600 px) | PASS. Macro pores, no face, no marks |

### Round 5b (2026-12-04): R9 Inflammation, one still

Naim: "inflammation and nodules are the same images". In round 5 the Inflammation tile used the round-4 nodule still (K3), and the Nodules tile used the nodule clip that ends on that same frame.

- **Model:** `google/nano-banana-2.1` i2i at 1K, 1:1. The tile is about 290 px wide, so 1K is enough.
- **Input:** `splla_b`, the same base the nodule came from, so the two tiles match.
- **Preflight:** 33.33 CU (the 2K quote was 44.44).
- **Spent:** 33.33 CU, one attempt, no clip.
- **Balance:** 6,070.13 → 6,036.80 CU.

| # | Krea job | Saved as | Public name | QA |
|---|---|---|---|---|
| R9 | 3de03327 | stills/INF_inflammation_krea.png | inf_inflammation_krea.png | PASS. A diffuse warm-red flush along the particle band (u 0.51, v 0.50–0.65); clustered small immune cells around the particles; a few larger multinucleated giant cells; no capsule, no lump, no parallel scar fibres. Changes stay inside the band (mean abs 4.86; qa/pair_INF_inflammation.jpg). It reads as clearly different from the nodule and the scar (qa/risks_three.jpg). |

**Prompt:** "Edit the deep dermis band where the white PLLA particles sit: around the particles there is now an inflammatory reaction. The tissue around the particles is swollen and flushed a warm reddish pink, with a soft warm red halo spreading into the surrounding dermis. Clusters of small round immune cells (macrophages) gather tightly around the particles, with a few larger multinucleated giant cells among them … It is a diffuse, spread-out reaction along the band: no capsule, no round lump, no single nodule, no dense parallel scar fibres. Keep every other pixel identical … No text, no letters, no labels."

**Still repeated elsewhere (not fixed; each needs a new render):**
- The Scarring tile is R1, the last frame of the B3 scar hero clip, about 8 s earlier.
- The HA gel is one render family (`sha`, `sha_swell`, and `ha_swell_krea` made from them), shown in three places: B1 materials, the B5 "Not with hyaluronic acid" tile, and the B7 takeover.

### Round 5c (2026-12-04): the remaining repeats, three stills

These fix the repeats listed under 5b.
- **Model:** `google/nano-banana-2.1` i2i at 1K.
- **Preflight:** 33.33 CU each, 100.00 CU total, under the 120 CU cap.
- **Spent:** 100.00 CU, one attempt each.
- **Balance:** 6,036.80 → 5,936.80 CU.
- **Inputs:** R1 (already on Krea) and `sha.png` (uploaded). Both are tissue renders only.

| # | Krea job | Input | Saved as | Public name | Used in | QA |
|---|---|---|---|---|---|---|
| R10 | e4581f59 | R1 | stills/SCAR_close_krea.png | scar_close_krea.png | B5 Scarring tile | PASS. Full-bleed, closer, slightly side-on: the scar bundle with taut strands tethering the puckered surface (dimple u 0.50 v 0.17, knot u 0.47 v 0.55). Not the circle view of the B3 hero, so it doesn't read as a repeat. |
| R11 | be094145 | sha | stills/HA_macro_krea.png | ha_macro_krea.png | B1 materials (right) | PASS. A macro of the gel itself: glossy, cohesive, with micro-bubbles; full-bleed. |
| R12 | 9f53bbad | sha | stills/HA_spread_krea.png | ha_spread_krea.png | B5 "Not with hyaluronic acid" tile | PASS. The gel is spread thinly and evenly along one plane (v 0.46–0.62); the tissue is calm (no redness, cells or lumps); the rest is unchanged (mean abs 3.35; qa/pair_HA_spread.jpg). |

The B7 HA takeover keeps `ha_swell_krea.mp4`.

**Nodules tile (no CU):** the clip now runs f58 → f71 (`NOD_N` − 1) over the tile's life. The capsule is already formed at f58, and the baked ripple from f72 stays out.

**Audit after 5c:** every media source is used once.

**Near-repeat left (not in the brief):** B1's PLLA still `splla_a` is close to the first frame of the B2 mechanism clip `splla.mp4`.

QA sheet for all three: qa/r5c_new.jpg (R1 | R10 | R11 | R12 | sha).

### Round 5d (2026-12-04): session states, four stills

Naim on 5c: "Within repeated treatments I don't see anything changing." Each session word now steps to its own still. The stills are a chain of i2i edits, each one from the previous output, so only the fibrous layer changes.
- **Model:** `google/nano-banana-2.1` i2i at 1K.
- **Preflight:** 33.33 CU each, 133.33 CU total, under the 150 CU cap.
- **Spent:** 133.33 CU, one attempt each.
- **Balance:** 5,936.80 → 5,803.47 CU.
- **Inputs:** `splla_b` (already on Krea), then each previous output. Tissue renders only.

| # | Krea job | Input | Saved as | Public name | Used at | QA |
|---|---|---|---|---|---|---|
| R13 | ff6769b0 | splla_b | stills/SES_s1_krea.png | ses_s1_krea.png | session 1 (f894) | PASS. A thin, even cream fibrous stripe on top of the woven band (v 0.455–0.49 at u 0.28). The rest is unchanged (mean abs 3.07; qa/pair_SES_s1.jpg). |
| R14 | c4d6b192 | R13 | stills/SES_s2_krea.png | ses_s2_krea.png | session 2 (f936) | PASS. The layer is about 3× thicker (v 0.342–0.49) and grows up into the dermis. Mean abs 3.23. |
| R15 | 43cf6bda | R14 | stills/SES_s3_krea.png | ses_s3_krea.png | session 3 (f961) | PASS. The same thickness, now white knotted scar bundles. They pull the surface into a central dimple. Mean abs 5.94. |
| R16 | 2151c6be | R15 | stills/SES_s4_later_krea.png | ses_s4_later_krea.png | later (f1090) | PASS. One firm nodule (u 0.70, v 0.44) in the scar layer, with a red-pink inflamed halo and a few immune cells. Mean abs 3.88. |

**How the dive uses them:**
- The dive goes through the skin surface at f872, so all three session words fall on the cross-section. Before that, the dive kept showing the surface until f975, and the sessions were never on screen.
- Each still snaps in on its word, and a bracket at u 0.28 measures the layer in steps.
- `sessions_krea.mp4` is no longer used.
