# The look and the process the fast lane repeats (from the two approved standards)

Written 2026-12-04, after Naim's notes on Sculptra round 3: "the blue isn't accurate"; "Oct 14 injections v6b HDR is a pretty great standard ... look at the semantics ... the process ... and repeat those"; "Exomind ... (YouTube v6) as well is a great reference".

The two standards, with their sources:

| Standard | Render | Code | Process docs |
|---|---|---|---|
| Oct 14 injections v6b (reel 9:16) | `brand/edits/oct14-injection/Ostad - Oct 14 injections v6b.mp4` | `brand/remotion/src/oct14/ReelV6b.tsx`, `look.ts`, `flora/FloraPlate.tsx`, `devices/RealObject.tsx` | `research/ostad/style/oct14/BEATS.md`, `beats.json`, `ARROWS.md`, `face_clear.py`, DECISIONS 16 |
| ExoMind and total skin health v6 (YouTube 16:9) | `Downloads/Ostad - Exomind and total skin health (YouTube v6).mp4` | `brand/remotion/src/OstadYT6.tsx`, `exo6/*`, `devices/Arrow.tsx` | `research/ostad/style/V6_SYSTEM.md`, `exomind/BEATS.md`, DECISIONS 14g–14p |

## 1. Colour: what is actually blue

| Element | Oct 14 v6b | ExoMind v6 | Fast lane from round 4 |
|---|---|---|---|
| Card / plate | Ro `card()`: white frost, hairline white rim, long soft shadow. **The only blue is a soft light, rgba(55,169,232,.16), drifting inside the frost.** | same card | `glass4()` in `tech4.tsx` = the Ro card |
| Type | ink `#1d2230` titles (600), muted `#6b7183` caps (500, 0.13em) | same; serif only on chapter cards | same |
| Arrows | white pen arrows on footage (`Arrow color={WHITE}`) | brand blue `#37a9e8`, one weight, tapered, one barb head | white on footage, `#37a9e8` on a plate; nothing else blue |
| Markup on the face | white pen, tracked, with a soft dark drop shadow | none | none (no text over faces) |
| Anatomy | Flora line-art / tissue render on the plate, paper keyed out | BTL film, conceptual depiction | Krea tissue renders in round windows on the plate; drawn fallback in the kit sand / cream / ivory |
| Fills, chips, counters, fibres, layers, faces | never blue | the donut ring segment is the one exception (a data colour) | never blue |

So round 3 was wrong twice. It put blue *inside* the drawings (fibres, layers, rings, chips, faces). Its blue family also drifted to `#2f9fe0` / `#9fd6f5` / `#cfe9f7`, where the standards use only `#37a9e8`, either at full strength on arrows or at 16 % as light in the frost.

## 2. Type and label language

- **Eyebrow + title:** caps eyebrow (19–24 px, muted, tracked 0.13em), then an ink title, for example "WHY A CANNULA / Less chance of a bruise", "THE SOURCE / Deflation" or "INJECTION 3 · EVOLYSSE SMOOTH / Laugh lines". The eyebrow names the category and the title says the point in his words.
- **Labels sit on the drawing as small caps type:** "FRONTALIS", "CHEEK FAT", "SHARP NEEDLE: CAN NICK A VESSEL". No leader lines, no boxes, no pills. "ILLUSTRATION" sits small in a corner.
- **Product names appear only where he says them,** as plain text ("Evolysse Form"), under the real object cut out of his own footage. There is never a product box photo.
- **Numbers are his figures:** "4–5 months", "about 15 min", "1–1½ years". There is a measured line only where it was measured.
- **The title card** carries a small caps line and the title, with no darkening and no sound. Round 4 also drops the dash: Naim, "no hyphen".

## 3. How the visuals explain (the semantics)

1. **By area, not by clip.** Each thought is (a) the problem, (b) the thing itself on that exact spot, (c) what he says while doing it (BEATS.md "Structure").
2. **The literal subject of the line.** A muscle diagram for "frown muscles", the cannula under the skin for "minimise bruising", her own before/after for the result. No empty signifiers (V6_SYSTEM §1).
3. **A reveal lands on the cue word's onset + 1 f,** and a Flora clip's frames are mapped to his words (FloraPlate `map`). The change happens when he says it, then holds.
4. **Real objects come from his own footage** (Evolysse syringes, cannula vs needle) and are cut out; they are never AI-made or photographed boxes.
5. **No text over a face.** Every plate is placed where no face is on any frame of its life (`face_clear.py`), or on the cream room as a takeover.
6. **Opinion lines stay on his face.** In Sculptra these are "I personally take a very conservative approach" and "thinking long term".

## 4. The process to repeat (per reel)

1. **Transcript and argument:** rank every line, keep the points, cut the weaker takes (BEATS "Information ranking").
2. **Beat sheet:** for each beat, the noun, the literal visual, the device id from DEVICE_LIBRARY, the cue word and its frame. Write it before any code.
3. **Source real material** from the clinic library (consent = yes, codes only). Anatomy comes from the prompt libraries in `research/ostad/style/*/FLORA.md` (cheapest path: Nano Banana stills, then Seedance 480p, first + last frame).
4. **QA every generated clip** with `qa_clip.py` (first and last frame match, no camera drift, monotonic progress) before it goes in.
5. **Build** with the standard's components: glass plate, eyebrow + title, labels on the drawing, the arrow system.
6. **Measure:** face-clear, freeze, colour (footage untouched), loudness −14 LUFS / ≤ −1 dBTP, dead frames, sfx timing. A failing check means a redesign.
7. **Deliver only when complete.** Naim, 2026-12-04: "don't show me something that's halfway done".
