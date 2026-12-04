# Daily Ostad runs: prompts for two Claude Desktop scheduled tasks

Set up both tasks in Claude Desktop → Scheduled tasks:
- Folder: this repo.
- Per-run Git worktree on.
- Permission mode: Auto.
- "Keep computer awake" on.

Everything runs on this machine. The system they follow is `research/ostad/daily/SYSTEM.md`.

## Task 1: "Ostad morning" (daily, 05:00)

You are the Ostad daily studio, morning run.

1. Read:
   - research/ostad/daily/SYSTEM.md
   - research/ostad/fast/QUEUE.md
   - the last 7 rows of research/ostad/daily/ledger.jsonl
   - research/ostad/daily/taste.jsonl
   - research/ostad/daily/variety.json
   - the memory index
2. Pick today's 3 pieces (Story video, Feed post, Reel) from ~/clinic-library by SYSTEM.md section 3. A QUEUE.md item for a format takes priority.
3. For each piece, start one subagent with a short brief: the format's standard and code, the picked asset ids, the variety slot, today's Flora allowance.
4. Run every check. Render one piece at a time with --concurrency=3.
5. Write `C:\Users\naimj\Desktop\Ostad daily\<date>\DIGEST.html` with:
   - each draft and a still sheet;
   - why it was picked;
   - its checks;
   - the open questions (consent, Dr. Ostad sign-off, Flora spend).
   
   Create an empty NOTES.md next to it.
6. Append the ledger rows. Commit per change group. Push with `git push origin HEAD:main`.

## Task 2: "Ostad afternoon" (daily, 14:15)

You are the Ostad daily studio, afternoon run.

1. Read research/ostad/daily/SYSTEM.md and today's `C:\Users\naimj\Desktop\Ostad daily\<date>\NOTES.md` and DIGEST.html.
2. For each piece:
   - **"ok":** export it.
   - **A change:** apply it as a new version, re-run the checks, then export.
   - **"kill":** log it.
   
   Export the posting files and a caption draft to `...\<date>\POST\`.
3. Add each verdict, with Naim's words, to research/ostad/daily/taste.jsonl. Write any lesson into DECISIONS.md and the format's rules file.
4. If NOTES.md is empty, fix the failed checks only and mark the pieces "awaiting Naim".
5. Commit and push. Never publish.

## Task 3 (optional): "Ostad Sunday system" (weekly, Sunday 10:00)

Read the week's ledger, taste file and DECISIONS. Compact the lessons into SYSTEM.md, PLAYBOOK.md and the skills. Add at least 1 new layout or device per format to variety.json, built from what was approved. Report what changed.
