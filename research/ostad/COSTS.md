# Apify spend

Spec cap $20. Real ceiling: account limit $10/month with $2.73 already used before this run, so the run budget is $6.50.

**Total this run: $5.30** across 38 runs (sum of per-run `usageTotalUsd` as logged).

**Reconciled 2026-11-01 against the account** (`/v2/users/me/limits`): monthly usage $8.68 − $2.73 before the run = **$5.95 actually billed**. That covers storage, the failed Reddit attempts and usage that was reported after we logged it. REPORT.md's $6.17 is the conservative estimate (max of logged and estimated per run). Every figure is under the $20 cap and the $10 account limit.

| key | actor | run id | items | usd | status |
|---|---|---|---|---|---|
| test__ads | curious_coder/facebook-ads-library-scraper | iONmuOymk0oLJpAzG | 1 | 0.0001 | SUCCEEDED |
| test__ig_hashtag | apify/instagram-hashtag-scraper | sxVXpZmo9ywnBmpIa | 5 | 0.0000 | SUCCEEDED |
| test__ig_profile | apify/instagram-scraper | sQaxd0B4Ladvw4u7p | 5 | 0.0027 | SUCCEEDED |
| test__yt | streamers/youtube-scraper | QBFYUzBb9MjEBgQBl | 5 | 0.0160 | SUCCEEDED |
| test__reddit | trudax/reddit-scraper-lite | HklfxrnRxeHyqVNUY | 5 | 0.0600 | SUCCEEDED |
| test__reddit2 | trudax/reddit-scraper-lite | mSK1bMPD3NPCHaVn1 | 0 | 0.0400 | SUCCEEDED |
| test__tiktok | clockworks/tiktok-scraper | ZfXs0dhM1JcFBrvWe | 5 | 0.0010 | SUCCEEDED |
| test__reddit3 | trudax/reddit-scraper-lite | f48kd3zotnlAsFb0o | 0 | 0.0400 | SUCCEEDED |
| test__reddit4 | trudax/reddit-scraper-lite | ZufIW0ofH5nzERV36 | 0 | 0.0400 | SUCCEEDED |
| test__reddit5 | fatihtahta/reddit-scraper-search-fast | TB6T0hqZX9p62is00 | 0 | 0.0000 | SUCCEEDED |
| test__reddit6 | harshmaur/reddit-scraper | cuVa0IX8v7k5KvpYO | 0 | 0.0200 | SUCCEEDED |
| own__tiktok__profile | clockworks/tiktok-scraper | hP8vd0ktBIsoI5nY7 | 32 | 0.0010 | SUCCEEDED |
| own__ig__drarielostad | apify/instagram-scraper | srUmt4lxYpFiELnAF | 150 | 0.3996 | SUCCEEDED |
| own__tiktok__search | clockworks/tiktok-scraper | DCNi5iVWCt4cU4Uxh | 17 | 0.0639 | SUCCEEDED |
| own__yt__channel | streamers/youtube-scraper | wgXbuXqMdUTLUPW2R | 120 | 0.4720 | SUCCEEDED |
| ads__meta__med-spa | curious_coder/facebook-ads-library-scraper | 1cagqhLC6uFf1Lx3n | 20 | 0.0001 | SUCCEEDED |
| ads__meta__morpheus8 | curious_coder/facebook-ads-library-scraper | rCID7OTSaF1RHWdah | 20 | 0.0001 | SUCCEEDED |
| ads__meta__dermatologist | curious_coder/facebook-ads-library-scraper | TxXxtpD3U1GIcCp1P | 20 | 0.0001 | SUCCEEDED |
| ads__meta__botox | curious_coder/facebook-ads-library-scraper | A22nesKbqhNObudkc | 20 | 0.0001 | SUCCEEDED |
| ads__meta__skin-cancer | curious_coder/facebook-ads-library-scraper | gyXOwzCbJrIBOXua6 | 20 | 0.0001 | SUCCEEDED |
| tiktok__search-3-mohs-surgery | clockworks/tiktok-scraper | stAdsjEgzzBn1zR6V | 90 | 0.3007 | SUCCEEDED |
| tiktok__search-2-thread-lift | clockworks/tiktok-scraper | euckVbUEYdib70t3r | 81 | 0.3007 | SUCCEEDED |
| tiktok__search-0-dermatologist | clockworks/tiktok-scraper | hMswMpLaAg9bWBAh6 | 81 | 0.3007 | SUCCEEDED |
| tiktok__search-1-botox | clockworks/tiktok-scraper | 5LxQAKjHfnmKQXBjB | 82 | 0.3044 | SUCCEEDED |
| instagram__hashtags-1-sculptra | apify/instagram-hashtag-scraper | HiQYzQZ5N6vbcWSMN | 60 | 0.1248 | SUCCEEDED |
| tiktok__search-4-glass-skin | clockworks/tiktok-scraper | IayyxNbZ0qjPc6uBU | 81 | 0.2674 | SUCCEEDED |
| instagram__hashtags-2-medspa | apify/instagram-hashtag-scraper | Y3Ua6x7TqA11HjxFa | 55 | 0.0000 | SUCCEEDED |
| instagram__hashtags-0-dermatologist | apify/instagram-hashtag-scraper | IdoYusB8s4ztkKKdI | 60 | 0.1404 | SUCCEEDED |
| instagram__hashtags-3-peptides | apify/instagram-hashtag-scraper | 28dkJPL2qXJjtGGyK | 55 | 0.1274 | SUCCEEDED |
| bench__tiktok__0 | clockworks/tiktok-scraper | jo0kcsgSGE6UcjbPk | 76 | 0.2267 | SUCCEEDED |
| bench__tiktok__1 | clockworks/tiktok-scraper | d6gCnixS2zb0a9Uyp | 62 | 0.2304 | SUCCEEDED |
| youtube__search-1-botox | streamers/youtube-scraper | Xq2ION2yRn55a4lFX | 50 | 0.1800 | SUCCEEDED |
| youtube__search-0-dermatologist | streamers/youtube-scraper | btCnGoNWAMi8IQXJN | 47 | 0.1880 | SUCCEEDED |
| youtube__search-2-thread-lift | streamers/youtube-scraper | aWYvRc2XI6PidZkrG | 50 | 0.1920 | SUCCEEDED |
| youtube__search-3-mohs-surgery | streamers/youtube-scraper | WW99hys44ei0KyEz9 | 50 | 0.1960 | SUCCEEDED |
| youtube__search-4-glass-skin | streamers/youtube-scraper | ZvFHiVnWCEvdhqxKX | 42 | 0.1640 | SUCCEEDED |
| bench__tiktok__nyc | clockworks/tiktok-scraper | TGW6QChbyWkuD7yXd | 48 | 0.1786 | SUCCEEDED |
| questions__tiktok-comments | clockworks/tiktok-comments-scraper | L5oMLP1vPftggrOsm | 600 | 0.7250 | SUCCEEDED |

# Reel generation spend (FAST LANE, from 2026-11-25)

Rule: check the asset library first. Any paid generation gets its cost and reason stated, one attempt, then stop and show it. No automatic retries. Hard cap $5 a reel without Naim's OK. Each session ends with the day's total.
`make-reel` itself is free: local whisper, MediaPipe and Remotion, plus two `claude -p` text readers on the Claude Code plan (no media generation).

| date | reel | service / model | what | usd | approved by |
|---|---|---|---|---|---|
| 2026-11-25 | (setup session) | none | FAST LANE setup + test run | 0.00 | n/a |

**2026-11-25 total: $0.00**

| date | reel | service / model | what | usd | approved by |
|---|---|---|---|---|---|
| 2026-12-06 | nia-rosacea (IMG_1743 nurse, Nia-C+) | Flora RISD / Nano Banana 2.1 i2i 2K | face_cream_s1743: R1 red face + cream film on cheeks/nose | 0.077 | Naim ("use the flora credits", $100 for ~20 videos) |
| 2026-12-06 | nia-rosacea | Flora RISD / Seedance 2.5 draft 480p 5 s | A: red -> cream spreads on (run_m1718b89gcqdejqevedm48ryvs8kjpat) | 1.071 | Naim |
| 2026-12-06 | nia-rosacea | Flora RISD / Seedance 2.5 draft 480p 5 s | B: cream absorbs -> clear (run_m17bw7p205wy32jk5y624s97pn8kjv06) | 1.071 | Naim |

Budget from 2026-12-06: Flora RISD balance $99.77 must cover ~20 reels over a month (~$5 a reel). Drafts first; 1080p only for approved takes (Flora "Finalize in 1080p" or a 720p/1080p re-run). Never 4K.
| 2026-12-06 | nia-rosacea | Flora RISD / Seedance 2.5 draft 480p 7 s | A2: two fingers per side dab + rub cream on red cheeks/nose (run_m17d43b3fjc874b5az459zpf6s8kkfep), Naim asked for finger application | 1.506 | Naim |

| 2026-12-06 | nia-rosacea | Flora RISD / Nano Banana 2.1 t2i 2K | N1A barrier cracked (brick/mortar stratum corneum, flushed dermis), run_m177ngrb9xpe80qn6hewssd6158kjhwz | 0.077 | Naim (round-2 notes: explain niacinamide) |
| 2026-12-06 | nia-rosacea | Flora RISD / Nano Banana 2.1 i2i 2K | N1B barrier sealed + calm, run_m17c64q0n2bmp903xtsc407k1x8kjgqj; animated in Remotion, no Seedance | 0.077 | Naim |

A2 (two-finger rub) rejected by Naim 2026-12-06: hands look fake/AI. No AI hands from now on.

| 2026-12-06 | nia-rosacea | Flora RISD / Seedance 2.5 draft 480p 4 s 1:1 | N1 barrier: lipid fills cracks + flush calms (N1A→N1B), run_m17a2fjr8b867q15pk4gxcvvbd8kjeft, PASS | 0.856 | Naim ($8/day cap, ~$5 a video) |

**2026-12-06 total so far: $4.735** (nia-rosacea reel $4.735 of $5, closed; Jan 7 reels capped at $3.10; day cap $8; Flora RISD balance after: ~$95.03)

| date | reel | service / model | what | usd | approved by |
|---|---|---|---|---|---|
| 2026-12-06 | jan07-plan / jan07-after (P0007 filler, IMG_1731 + IMG_1740) | Flora RISD / Nano Banana 2.1 t2i 2K 4:3 | J1A temple block, hollow (run_m170nsxa04n3vs3e9dv41pkgn98kkght) | 0.077 | Naim via coordinator (<= $5 for both Jan 7 reels) |
| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 t2i 2K 4:3 | J2A laugh-line block, deep crease (run_m17e7wemy7yr6dse1h7pstj0bx8kjhke) | 0.077 | Naim |
| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 t2i 2K 4:3 | J3A nose cut-away, bridge dip (run_m172pe4qqv7fj221jty23b9c5s8kkejj) | 0.077 | Naim |
| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 i2i 2K | J1B temple: gel deep on bone, surface level (run_m1739vnv5vzrz19s91hnd3pyyd8kjbv7) | 0.077 | Naim |
| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 i2i 2K | J2B laugh line: gel under crease, groove soft (run_m170fh5pje24n9gzbrvvwwnj758kkks3) | 0.077 | Naim |
| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 i2i 2K | J3B nose: gel line on bridge, profile straight (run_m17ds9btc97737re0dykrqg5s18kja5y) | 0.077 | Naim |
| 2026-12-06 | jan07 | Flora RISD / Seedance 2.5 draft 480p 5 s 4:3 | J1 temple hollow refills, J1A -> J1B (run_m173r8810k5s0brtd9afhynej98kjvka) | 1.100 | Naim |
| 2026-12-06 | jan07 | Flora RISD / Seedance 2.5 draft 480p 5 s 4:3 | J2 laugh line softens, J2A -> J2B (run_m17fh80qcfrxbn32rnv7n01twx8kkq7t) | 1.100 | Naim |

| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 t2i 2K 4:3 | V1A needle tip in tissue block nicks a vessel, bleed (run_m17dghnj60kmptrw5b7wch5jnx8kkn8c) | 0.077 | Naim (cap now $3.10 for both Jan 7 reels) |
| 2026-12-06 | jan07 | Flora RISD / Nano Banana 2.1 i2i 2K | V1B blunt cannula slides past, vessel pushed aside intact (run_m17cpjmdp1s237f6xk7tqcw54h8kk8qt) | 0.077 | Naim |

**Jan 07 reels total: $2.816** of the $3.10 cap (was $2.662 before the V1 pair) (no patient footage, frame or audio sent; tissue prompted from text only). Nose J3 kept as stills (the edit was too subtle for a clip).
