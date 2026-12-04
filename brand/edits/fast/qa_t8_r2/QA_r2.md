# Sculptra round 4 (t8) r2 QA, 2026-12-04

File: brand/edits/fast/Ostad - Sculptra FAST LANE round 4 (v6b standard, Krea tissue) - NOT DELIVERED (r2).mp4. It is not on the Desktop.
Raw render: sculptra-product-talk-t8_r2_raw.mp4. Length 59.0 s.

## Fix

The sessions label column was re-laid. Labels now sit in fixed rows in layer order: Skin, New fibrous layer, Scarring, Fat, Nodule/inflammation.
- Type is 26 px, with no wrap except two set line breaks.
- The nodule label ends about 48 px above the glass edge.
- Checked by stills at f900, 1040, 1110, 1160 and 1180 (sessions_r2.jpg).

## Checks

| Check | Result |
|---|---|
| sfx_check | PASS. 2 sounds, both within 1 f of settle. |
| dead_frames | PASS. 18 graphics, 0 dead runs over 12 f. |
| Loudness | −14.3 LUFS integrated, −1.6 dBTP. |
| Face (YuNet, best-scoring box per frame) | 0 % of the unpadded face is covered by any panel. |

Notes on the face check:
- Panel tops are at 1156–1160. The chin bottom is at about 1124–1145, so the gap is 11–36 px.
- The panels touch only the 12 % padding margin below the chin.
- The risks loupe is falsely detected as a face (score 0.58–0.61) at f600–624. It was ignored.
- f289–301: the mechanism cream-room takeover wipes off. It is a full-frame takeover, which is allowed.

## Stills

t8_r2_stills_sheet.jpg holds frames 40, 150, 270, 335, 600, 790, 1000, 1160, 1330 and 1400.
