# Aqua Historical File Archive Policy

Updated: 2026-11-05
Authority: process/retention rules only; the live project status belongs to `CURRENT_STATE.md`, `BACKLOG.md`, `.ai/ACTIVE_STAGE_CONTRACT.md`, and the live Runner.

## Why archives exist

Historical handoffs and snapshots are useful for audit but must never compete with current Project Authority. Archiving is **content-preserving**, not deleting evidence or rewriting history. A shorter root directory is not proof of project progress.

## Classes and treatment

| Class | Examples | Treatment |
|---|---|---|
| A — current authority, policy and active contracts | `AGENTS.md`, `.ai/BOOTSTRAP.md`, `PRODUCT.md`, `RULES.md`, `CURRENT_STATE.md`, `BACKLOG.md`, `DECISIONS.md`, `ACCEPTANCE.md`, `CONSTRAINTS.yaml`, `FROZEN.yaml`, `.ai/ACTIVE_STAGE_CONTRACT.md` | Keep original paths; never archive by age |
| B — referenced runtime / test / machine data | `CONTRACT.md`, `HANDOFF.md`, `.ai/PROJECT_STATE.json`, `.ai/CHANGELOG.md` | Keep original paths while any consumer exists; update consumers only in a separate bounded contract |
| C — historical handoffs with zero confirmed internal path references | `HANDOFF-2026-08-17.md` | Eligible for one-at-a-time content-addressed archive after checks and immutable copy |
| D — historical evidence / evaluation artifacts | `evals/**`, Runner attempts, decision ledger, browser screenshots, comparison before/after files | Preserve original paths and all failed attempts; never deduplicate solely from filenames |
| E — modified, ambiguous or externally consumed legacy files | `.ai/PRODUCT_RECOVERY_STATUS.md`, old current-goal/task-queue snapshots, other unconfirmed candidates | HOLD until references, semantic uniqueness and ownership are independently verified |

## Safe-archive gate (all mandatory)

1. Read `AGENTS.md`, Bootstrap, root Project Authority, active stage, `FROZEN.yaml`, and worktree status.
2. Confirm candidate is historical, not current authority, not a frozen record, and does not contain active rules that only exist in that file.
3. Search all project text/config/source/CI/script references for the **exact original path**; additionally check likely basename consumers, links and the project's tests. Record scan scope. Absence of internal references is not proof of absence of external consumers.
4. Check Git status. Never overwrite, clean, reset or archive a dirty candidate. Only one clean candidate per batch.
5. Compute SHA-256 and byte count. Copy its **original exact bytes** to `docs/archive/<class>/<year>/`; abort if the destination already exists or content mismatches.
6. Leave a short Markdown navigation stub at the old path so external bookmarks still locate the full archive; include relative link, original hash and historical-only status. Do not preserve an old claim of CURRENT or ACTIVE in the stub.
7. Add one machine-readable record to `docs/archive/manifest.json` (original path, new path, original hash/bytes, scan, compatibility strategy, decision and rollback steps).
8. Re-run original-path scan, archive byte/hash equality, Git diff check, documentation checks and Runner regression. Any failure means the batch is not accepted; preserve the copied source and recover safely.

## Retention and cleanup

- **Indefinite retention by default** for raw traces, failed runs, identity/source reviews, contracts, pictures, rollback evidence, and original archived bytes.
- No automatic age-based deletion or bulk move. `archive` means make the old document historical, not send it to Trash.
- Future new status is written only to root Project Authority; historical documents are immutable evidence except a narrow correction with proof.
- Review possible future candidates only when the user explicitly selects an archive phase; record `HOLD` instead of silently moving.
- No third-party sharing, GitHub push, deployment, Production database write, or repository commit from this process.

## Restore one item

Before restoring, verify the archived file SHA-256 against the manifest and ensure the old path is still the expected compatibility stub. Replace only that stub with the archived original bytes; do not modify unrelated work. Mark the manifest record as restored and review the diff. Never use `git clean`, `git reset`, broad checkout or a project-wide rollback.

## Pilot result (2026-11-05)

`HANDOFF-2026-08-17.md` was a clean, tracked dated handoff. A local text/config scan found zero references to its exact path among 2,407 inspected files. The preserved source is at `docs/archive/handoffs/2026/HANDOFF-2026-08-17.md`; original SHA-256 is recorded in the manifest. Its root path is a compatibility pointer, **not** the authoritative current status.

## 第二批候选审计（2026-11-05）

第二批扫描记录见 `docs/archive/PHASE3_HOLD_AUDIT_2026-11-05.md`。在 2,390 个受检文本/代码/配置文件中，剩余候选因 Git 已修改、现存文档/脚本/CI 引用，或独有产品约束尚未证明已纳入权威文件，全部 **HOLD**。零路径引用本身不足以批准归档。本批不新增归档副本或重写原路径。
