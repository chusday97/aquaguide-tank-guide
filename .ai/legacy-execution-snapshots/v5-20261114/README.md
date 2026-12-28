# V5 old acceptance worktree: preserved historical record

Origin: `/Users/chuchu/Documents/New project/n8n/deployment/private/aqua-v5-acceptance-worktree` (same Git commit `e446d9876714898e6aca72c83b09154abd9db3d2` as the current Aqua mainline). The original `.ai/V5_ACCEPTANCE_CURRENT_GOAL.md` and historical `.ai/evals/v5/AQUA_V5_STAGE_STATE.json` are byte-for-byte reproduced in this directory. Three additional untracked V5 reports (`AQUA_V5_STAGE_PLAN.json`, `V5_ACCEPTANCE_ONE.md`, `V5_ACCEPTANCE_TWO.md`) already exist in the authoritative main project with identical SHA256; no duplicate copy was needed.

**Do not resume the historical `Status: ACTIVE` goal as the current truth.** This older record has reconciliation generation 2 (two historical PASS records), whereas the canonical current `.ai/evals/v5/AQUA_V5_STAGE_STATE.json` has generation 14 and a task BLOCKED for `SCOPE_VIOLATION`. The latter remains the current state; the archived V5 artifacts are evidence only.

The source worktree contained no tracked modifications relative to its Git commit. Tracked UI and all project files remain in the current main Git history at `e446d987`. No approved Gemini UI was deleted or overwritten as part of this archival action. No scheduler runtime, secret, database or deployment changed.
