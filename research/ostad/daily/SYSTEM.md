# Ostad daily studio: 3 pieces a day from the iCloud library

Written 2026-12-04 from Naim's brief. The daily runs read this file first, and it should stay under 2 pages. The deep references are linked here, not copied.

## 1. The day

| Time | Who | What |
|---|---|---|
| 05:00 | **Morning run** (Desktop scheduled task, fresh session) | Picks the day's material and builds 3 drafts. Writes the digest. |
| ~07:00 | digest lands | `Desktop\Ostad daily\<date>\DIGEST.html`: the 3 drafts, a still sheet each, why each was picked, open questions (consent, Dr. Ostad sign-off, any Flora spend). |
| by 14:00 | **Naim** | Writes notes in `Desktop\Ostad daily\<date>\NOTES.md`, one line per piece: "ok", a change, or "kill". |
| 14:15 | **Afternoon run** (second scheduled task, fresh session) | Applies the notes as new versions. Re-runs the checks. Exports the posting files and the caption. |
| 16:00 | ready to post | `Desktop\Ostad daily\<date>\POST\`. Naim posts them. The agent never publishes. |

If NOTES.md is empty at 14:15, the afternoon run fixes the failed checks only and marks the pieces "awaiting Naim". It does not post them.

## 2. The three pieces (the approved references are the standard)

| Piece | Standard (approved and posted) | Code | What changes day to day |
|---|---|---|---|
| **Story video** 9:16, ~6–10 s | Black Friday Sun Shade / any-product Story | `brand/remotion/src/promo/SunShade.tsx`, `brand/scripts/product_cutout.py`; AviClear slider Story `src/bastory` | Subject: a product, a device, an offer, an event, or a single before/after. One idea, one link-sticker zone. |
| **Feed post** 4:5 still or carousel | Before/after posts (P0053 rosacea hero + measured zone slide; grid 4/5) | `brand/scripts/ba_post_p0053.py`, `public/brand/ostad/stills/*` → `render_stills.cjs`, `brand/posts/POST_RULES.md` | Subject: a before/after pair, a product, the room, a device, or a quote. About 25 words, real photo, no grading. |
| **Reel** 9:16, 20–60 s | Before/after video (P0005 lip filler, With me / Without me P0053); FAST LANE talking-head reels | `src/bavideo`, `tools/make-reel` (presets), `src/fast/tech.tsx` | Footage: one of his talking clips, or a before/after video pair. |

## 3. Picking from the library (`~/clinic-library`, read-only)

- Pick from `catalog.sqlite` (`assets`) and `catalog/md/*.md`. Patient content needs **consent = yes** and not `needs_review`. Use codes only.
- **The ledger** `research/ostad/daily/ledger.jsonl` gets one row per piece: date, format, asset_ids, procedure, layout family, device, hook, Flora $. An asset already used in a posted piece is never the hero again.
- **Rotation:**
  - The same procedure group may appear at most 1 in 3 days per format.
  - Work down `catalog/md/coverage.md` so every group (toxin, filler, lasers, regenerative, surgery, devices, products, team, events) comes round.
  - Within a group, prefer the items unused the longest.
- **Taste:**
  - Naim's picks and his ok/kill notes go into `research/ostad/daily/taste.jsonl` (asset, piece, verdict, his words).
  - Candidate photos are ranked by closeness to the approved set (local image embeddings over `previews/`, nothing uploaded), then by sharpness and light.
  - The top 3 are kept with their distances in the digest, so Naim sees why each was chosen.
  - `brand/posts/STILL_STUDY.md` and `picks30.jpg` are the first approved set.
- **Instagram fit:** `brand/posts/POST_RULES.md` (measured from his references, Are.na and the feed studies). Plan the grid: a feed post must sit well next to the last 6 posted (the colour and density rhythm in `posts/grid*`).

## 4. Not repetitive

Each format has a set of **layout families**, **motion devices**, **hooks** and **colourways** (inside the brand: ivory, navy, sand, the brand blues, white glass). These live in `research/ostad/daily/variety.json`.

Hard rules:
- No identical (layout, device, hook) combination within 14 days per format.
- No layout family two days running.
- `research/ostad/style/tools/reuse_check.py` on the keyframes against the last 14 days' pieces must beat 0.107.
- Each week, the **Sunday system run** adds at least 1 new layout or device per format, built from what Naim approved that week. That keeps the set growing instead of looping.

## 5. Flora money: an enhancer, not the backbone

Every piece must be finishable at **$0** from real photos, real footage and our own code. That keeps the output level the same every day. Flora is only for what the library cannot show (anatomy, tissue, a mechanism).

- **Budget:** a monthly cap (Naim sets it). The daily allowance is the cap ÷ 30. Unspent money rolls over inside the month.
- **Reuse first:** every generated asset goes into `research/ostad/daily/flora_library.json` with tags (topic, tissue, state, shape, look). A generic one (skin cross-section, collagen, HA gel) is reused across topics before anything new is generated.
- **Cheapest path:** Nano Banana stills ($0.152), then Seedance **480p draft** (~$1 per 5 s), then finalize to 1080p only for clips Naim keeps at 14:00.
- **Approval:** anything over $5 a day or not in the plan waits for Naim. The prompts that worked are in `research/ostad/style/*/FLORA.md`.
- **Balance check:** if the Flora balance is below the day's need, the piece ships with the drawn version and the digest says so.

## 6. Context: fresh each run, memory in files

- Each run is a **new session**. It reads this file, `QUEUE.md`, the last 7 ledger rows, the taste file and the memory index. It does not carry yesterday's conversation.
- The morning run gives each piece its own **subagent** with a short brief: the format standard, the picked assets, the variety slot. Each subagent's context holds one piece only. Renders run one at a time (`--concurrency=3`; the machine ran out of memory before).
- Lessons go to `research/ostad/style/DECISIONS.md` and the format's rules file, never only into a chat. The Sunday run compacts them back into this file, `PLAYBOOK.md` and the skills.

## 7. Getting faster

- **Target:** a reel in under 15 min of machine time; a still in under 3 min. Currently make-reel takes 646 s plus checks.
- Speed comes from the presets and the visual library (`research/ostad/fast/visuals.json`): each new topic adds entries, so the next reel on that topic is mostly assembly.
- The checks stay. A failing check is a redesign.

## 8. Hard rules (all runs)

- iCloud is read-only. No patient media to any AI or online service.
- Consent = yes only. Codes only. No text over faces.
- Footage and photos stay raw.
- Never edit a delivered piece; delete nothing.
- No publishing. No paid generation over the allowance without Naim.
- Dr. Ostad signs off on clinical claims and drawings (flag them in the digest).
