# Aqua n8n V4 Scheduler Adapter Canary

Status: ACCEPTED by the user on 2026-11-06.

## Objective

Verify one bounded `Active Stage → n8n V4 → WebCodex Coding Agent → validation → review → Runner record` loop without changing Aqua product behavior.

## Scope

- One task ID: `scheduler-adapter-canary`.
- The Coding Agent may create only `.ai/evals/SCHEDULER_ADAPTER_CANARY_RESULT.md` and the scheduler may create only `.ai/evals/SCHEDULER_ADAPTER_CANARY_RECORD.json`.
- The result file must contain exactly the contract-pinned canary text.
- Use the existing V4 `real-project-check` validation profile, one persisted Coding Agent Run ID and poll delivery.

## Frozen

All product source, tests, data, UI, database, Git history, deployment and the existing `parent-m0-evaluation` result are frozen. No commit, push, deploy, merge, stash, reset or clean is authorized.

## Pass criteria

The V4 task reaches `succeeded`; exactly one execute attempt has one Run ID; the result file is byte-exact; `runner:record` accepts the evidence; the canary becomes `DONE/PASS`; `parent-m0-evaluation` remains `READY/NOT TESTED`.

## Stop criteria

Stop without redispatch on unknown result, authority/HEAD/manifest drift, scope mismatch, validation or review failure, missing/duplicate Run ID, or artifact mismatch.

## Controlled infrastructure retry

The first dispatch failed before any project edit because the global Runner forced ChatGPT's Codex CLI 0.162.0-alpha with codex-acp 1.13.1 and the `session/prompt` ACP frame exceeded the 32 MiB limit. After restoring the provider-bundled Codex CLI 0.156.1 and passing a live `initialize + session/new` probe, one new dispatch identity is authorized. The original failure record remains immutable; retry writeback uses `.ai/evals/SCHEDULER_ADAPTER_CANARY_RECORD_V2.json`.

That second identity was accepted while Docker Desktop was unresponsive: the V4 Controller stayed healthy, but n8n `/healthz` timed out and no attempt or Coding Agent Run ID was created. It was reconciled and sealed as `RESULT_UNKNOWN` without redispatch. After a non-destructive Docker restart restored `/healthz=200`, one final fresh identity is authorized and writes only `.ai/evals/SCHEDULER_ADAPTER_CANARY_RECORD_V3.json`.

The third identity traversed every V4 stage, but the Agent emitted a structured HTTP 400 `model_not_found` because the bundled CLI cannot use `gpt-6.1-sol` with the ChatGPT account. No artifact was created. V4 now treats structured Agent error events as failure, and dispatch supplies the live-advertised `model=gpt-5.6-sol` run option that passed a direct read-only probe. One final V4 record path is `.ai/evals/SCHEDULER_ADAPTER_CANARY_RECORD_V4.json`.

The fourth identity still used the old in-memory adapter because the long-running V4 Controller had not been reloaded after the model and error-detection patch. Its persisted rollout proves the same `gpt-6.1-sol` HTTP 400 and no artifact. The Controller must be restarted before the next dispatch. The post-reload retry writes only `.ai/evals/SCHEDULER_ADAPTER_CANARY_RECORD_V5.json`.
