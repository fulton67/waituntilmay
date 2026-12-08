# Trial reels v2: Flora ledger

Hard budget **$12.00** for all six hooks (Naim, 2026-12-08). Workspace RISD EDU (`ws_qd79c614xtmypkpczymr6rp92n8fjazp`), project
`prj_ns738k4092mn4jgqhg9ctytky18jggq4` (the workspace is at its project cap). Balance before: $86.816 available.
Rules: drafts (480p) first, QA, finalize only passing takes; no AI hands; no patient or Dr. Ostad media to Flora (prompts are text,
or our own earlier generic AI renders).

Quotes 2026-12-08 (flora_create_generations quote=true): Nano Banana 2.1 1K $0.052 (2K ~$0.077, 4K ~$0.152); Seedance 2.5
r2v 4 s: draft $0.926, 720p $1.987, 1080p $4.888.

Reused at $0: rosacea `brand/edits/flora-anatomy/rosacea/clips/R1_cephra_1080_10s_t1.mp4` (red -> clear face, 1080p, paid 2026-11-19).

| # | hook | model | what | quoted | charged | run id | verdict |
|---|---|---|---|---|---|---|---|
| 1 | aging | NB 2.1 t2i 2K 9:16 s8101 | AG_A full mid-face, generic woman | 0.077 | 0.077 | run_m170jmsh226ph0k6cbmmetgbz58kqx1p | PASS |
| 2 | frown | NB 2.1 t2i 2K 9:16 s8201 | FR_A frowning, glabellar lines | 0.077 | 0.077 | run_m1778k5vtef5vdf0q6zb8b7dfn8kp6c2 | PASS |
| 3 | exomind | NB 2.1 t2i 2K 9:16 s8301 | EX_A glass head profile, pearl brain | 0.077 | 0.077 | run_m17dkqkz20zjhefr9vdcp7eqqx8kpzmf | PASS |
| 4 | aviclear | NB 2.1 t2i 2K 1:1 s8401 | AV_A loupe: swollen oil gland, clogged pore | 0.077 | 0.077 | run_m17bhbfaw3verw4gm6n61hvy0d8kpzg8 | PASS |
| 5 | aging | NB 2.1 i2i 2K s8111 | AG_B deflated (temples, tear trough, folds, early jowl) | 0.077 | 0.077 | run_m17fsf1wdtqs7pa7caaqs2a7en8kqxmy | PASS, diff only on volume |
| 6 | frown | NB 2.1 i2i 2K s8211 | FR_B frown released, glabella smooth | 0.077 | 0.077 | run_m17873q1cy9x3vca9rccjpnm7x8kpake | PASS |
| 7 | exomind | NB 2.1 i2i 2K s8311 | EX_B prefrontal glows blue, neuron web | 0.077 | 0.077 | run_m17dw2bsxat2qwnfwa51n04cxd8kqgfs | PASS |
| 8 | aviclear | NB 2.1 i2i 2K s8411 | AV_B gland shrunk, pore clear, redness gone | 0.077 | 0.077 | run_m17bqybybmctbngxmsjhc8mg958kqngf | PASS |
| 9 | aging | Seedance 2.5 r2v draft 4 s 9:16 | AG_A -> AG_B deflation | 0.926 | 0.857 | run_m1782xnavebnstsmpg6dxhcavn8kqmkt | PASS: smooth deflation, no blink, steps max 0.30 |
| 10 | frown | Seedance 2.5 r2v draft 4 s 9:16 | FR_A -> FR_B frown releases | 0.926 | 0.857 | run_m17a52ztw5v2rjgwetamqfjxy98kqvbt | PASS: frown releases, no blink, steps max 0.35 |
| 11 | exomind | Seedance 2.5 r2v draft 4 s 9:16 | EX_A -> EX_B prefrontal web grows | 0.926 | 0.857 | run_m170zw5gte5mmy0z89kt0426ah8kpps0 | PASS: blue web grows f36-95, steps max 0.59 |
| 12 | aviclear | Seedance 2.5 r2v draft 4 s 1:1 | AV_A -> AV_B gland glows, shrinks, pore clears | 0.926 | 0.856 | run_m1721c76jvm3mressgkvac4zdh8kp1fn | PASS: gland glows then shrinks, plug + redness clear |
| 13 | serum | Seedance 2.5 r2v draft 4 s 3:4 | Krea ha_A -> ha_B (paid 2026-12-04 stills, uploaded) serum soaks in, dermis holds water | 0.926 | 0.880 | run_m170ygd0ctg4xdn2gm1by3g16x8kq8hz | PASS: drop spreads, sinks, dermis fills |

1080p finalize: Flora's "Finalize in 1080p" is UI-only (no API). Instead the five PASS drafts were upscaled with Flora's Topaz
Upscaler (`video-upscaler-topaz`, same frames and motion, 24 fps kept), $0.099 each, no re-roll risk.

| 14 | aging | Topaz upscaler x2.25 | AG draft -> 1080x1922 | 0.099 | 0.099 | run_m172zg7bwvcnty4bztkg6hpxmd8kqr8f | not used: Topaz smooths the pores away (waxy, reads AI) |
| 15 | frown | Topaz upscaler x2.25 | FR draft -> 1080x1922 | 0.099 | 0.099 | run_m173pha2qsa4m2wrw4smpyx4vs8kq5zc | not used: same waxy skin |
| 16 | exomind | Topaz upscaler x2.25 | EX draft -> 1080x1922 | 0.099 | 0.099 | run_m17eaynch7w4f5hyg6nqjnt1rh8kp8k3 | PASS (no skin texture to lose; used) |
| 17 | aviclear | Topaz upscaler x1.69 | AV draft -> 1080x1080 | 0.099 | 0.099 | run_m17cnhhbknvw6ffpkcje059zb58kq2ts | PASS (no skin texture to lose; used) |
| 18 | serum | Topaz upscaler x1.93 | SE draft -> 1080x1450 | 0.099 | 0.099 | run_m179b6y7rhcdwhm9nq5w894p9h8kpz1t | PASS (no skin texture to lose; used) |
| 19 | aging | Seedance 2.5 r2v 720p 4 s 9:16 | AG_A -> AG_B, native 720p for real skin texture | 1.987 | 1.987 | run_m178adtxbyb1m166b0s5yzndh18kp20v | PASS (used): real pores, no blink (eye-band step max 0.59 at f0), steps max 0.29; change subtler than the draft |
| 20 | frown | Seedance 2.5 r2v 720p 4 s 9:16 | FR_A -> FR_B, native 720p | 1.987 | 1.962 | run_m17cg91pefaf68j81e19q427g98kqgf9 | PASS (used): frown releases smoothly, no blink, steps max 0.90 (no isolated spike) |

**Total charged: $9.368** of the $12.00 budget (8 stills $0.616 + 5 drafts $4.308 + 5 Topaz upscales $0.495 + 2 native 720p
re-runs $3.949). Rosacea reused a paid clip ($0). Unused: AG/FR Topaz upscales ($0.198, waxy skin).
