# The two reference videos Naim calls the standard (2026-12-04)

Naim: "Oct 14 injections v6b HDR is a pretty great standard ... the visuals were pretty understandable. The text looks amazing." Exomind YouTube v6 is "a great reference" too. Every new Ostad edit, including the FAST LANE reels, repeats their **process and language**, not their graphics. Each topic gets new graphics.

## 1. Ostad - Oct 14 injections v6b (reel, 9:16, 24 fps)

- **Render:** `brand/edits/oct14-injection/Ostad - Oct 14 injections v6b.mp4`.
  - The v6b HDR files there are marked FAILED / "blur flaw".
  - The good HDR master is v6c: `Ostad - Oct 14 injections v6c HDR.mp4`, also on `Desktop\Ostad reels`. It is v6b plus the official Evolus syringes and gel clips.
- **Code:** `brand/remotion/src/oct14/ReelV6b.tsx` (composition `Oct14ReelV6b`) and `ReelV6c.tsx`. Commits `18c7604` (v6), `1629015` (v6b), `8c6dbc5` (v6c).
- **Process and measurements:** `research/ostad/style/oct14/`:
  - `ARGUMENT.md`: what he argues, beat by beat
  - `BEATS.md` + `beats.json`: the beat sheet
  - `ARROWS.md`
  - `LAB.md`
  - `AI_SLOTS.md`
  - `cut.json` / `plan.json`
  - checks: `face_clear_v6b.json`, `colour_v6b.json`, `freeze_v6b.json`, `audio_joins_v6b.json`, `verify*.json`
- **Why it works:**
  - **The argument stays intact.** Cut by area, and every claim keeps its reason.
  - **Real objects, not words:** real syringes and gel clips (official Evolus), placed beside him and never over his face.
  - **Raw colour:** footage is never graded.
  - **Clean audio joins.** No strike-through text.
  - **White surgeon markings and glass cards with a before/after window.** No label boxes.
  - **Measured type and timing:** −14.2 LUFS / −1.3 dBTP, face-clear 0 px.

## 2. Ostad - Exomind and total skin health (YouTube v6, 16:9)

- **Code:** `brand/remotion/src/OstadYT6.tsx` (composition `OstadYT6`) + `brand/remotion/src/exo6/`; the reusable devices are in `brand/remotion/src/devices/`.
- **Start here:** `research/ostad/style/V6_SYSTEM.md`, read in its order. Then:
  - `research/ostad/style/exomind/specs/DESIGN_PER_BEAT.md` and `EXOMIND_REDO.md`
  - `brand/motion/RULES.md` + `MOTION.md`: entries settle in 7.2 f, moves 8 f, animated exits
  - `research/ostad/style/DECISIONS.md` entries 14m–14p
  - `research/ostad/style/exomind/gap/ROUND1.md`, `ROUND2.md`
- **Workflow skill:** `.claude/skills/ostad-video/SKILL.md`.
- **Why it works:**
  - **Every beat is designed:** 3 concepts per line, then a pick. A device library with at least 3 animations that exist only for this topic.
  - **Show the thing:** every image is the literal subject (his products, his rooms, the real patient and her quote). Kinetic text on at most 1 beat in 5.
  - **Immersion is measured:** image fill ≥ 35 %, ≥ 3 full-frame takeovers per minute, no layout family for more than 15 s.
  - **Title, section and end cards:** a section title is fully lit for at least 60 f.
  - **Presenter:** keyed on the left, with footage in a clean rounded window. No blurred side-fill. Feathered edges, and a true circular PiP centred on his face from the head track.
  - **Arrows:** one brand-blue system (`#37a9e8`), tapered, real head. Blue is for arrows, not for fills.
  - **Checks fail the render:**
    - `variety_check`
    - `reuse_check` (> 0.107 from earlier edits)
    - `lint_compositions`
    - `arrow_text_lint`
    - `edge_check`
    - tracking error (p95 < 15 px)
    - −14 LUFS / ≤ −1 dBTP

## Shared rules (both videos)

- Real material comes from `C:\Users\naimj\clinic-library` (read `HANDOFF.md`; read-only; codes only; consent = yes).
- No text over faces. Footage raw (`toneMapped={false}`).
- Never edit a delivered composition; never overwrite or delete renders.
- Clinical claims get Dr. Ostad's sign-off.
