# Aqua Data Contracts

Updated: 2026-10-23  
Status: CANONICAL ENTRYPOINT

## Species identity

- stable catalog key (for example `sp_xxxx`) is the record identity;
- scientific identity may be reviewed, unresolved, trade-name bounded or hybrid;
- unresolved identity must not silently inherit decision authority.

## Evidence contract

Every decision-relevant fact must distinguish:
- field;
- value/status;
- authority source;
- review status;
- direct vs inherited evidence;
- evidence ceiling/unknown state when applicable.

A search-result URL is not final evidence authority.

## Compatibility result contract

Canonical status:
- `compatible`
- `caution`
- `not_recommended`
- `insufficient_data`

User-facing primary projection:
- verdict;
- primary reason;
- immediate action.

Supporting machine contract may additionally contain:
- ordered action sequence;
- affected species IDs;
- rule codes;
- evidence IDs;
- recheck point;
- stop condition;
- missing decision-critical inputs.

## Unknown contract

Unknown is typed, not generic:
- user-input missing;
- unresolved identity;
- public/reviewed evidence ceiling;
- authority not yet reviewed;
- system/runtime error.

These must not be collapsed into “safe” or a guessed answer.

## Care contract

Each care topic has semantic content sufficient to classify into:
- procedure;
- careChecklist;
- diagnosis;
- knowledge.

Action-level evidence stays attached to the action/conclusion it supports.

## Personal-history contract

Collection history must be repository-backed. UI may not synthesize:
- keeping dates;
- milestones;
- completed actions;
- achievements;
- memorial/history events.

## Canonical detailed references

- `docs/02-design/DATA_MODEL.md`
- `docs/02-design/AI_AND_API_SPEC.md`
- `docs/05-validation/EVIDENCE_MATRIX.md`
- `docs/decisions/P0_COMPATIBILITY_CONTRACT.md`
- `evaluation/` for executable/evaluation contracts.
