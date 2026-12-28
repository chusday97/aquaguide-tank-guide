# Aqua RAG — Multi-turn Context Acceptance Contract

- Stage: `AQUA-RAG-M0-RESUME-01`
- Task: `two-turn-context`
- Status: **CLOSED — LOCAL PASS, attempt `two-turn-context-2026-11-04-01`; historical evidence only.**
- Parent M0: FAILED · Production: BLOCKED

## Objective

Prove a real Qwen 3.8 Max conversation can retain a user-confirmed species fact, use it to resolve a pronoun follow-up and retrieve the matching reviewed local species evidence, then isolate a new aquarium topic from stale species assumptions.

## Test protocol

Run `scripts/test-aqua-v2-dialogue-context-live.ts` with the project's local `.env.local` loaded through `DOTENV_CONFIG_PATH`. Do not print credentials.

1. Turn 1: user says they keep red neon tetras and asks whether they are schooling fish.
2. Append the actual assistant result to history.
3. Turn 2: user asks whether they can live alone, using only the pronoun `它们`.
4. Verify the actual contextual retrieval query resolves the pronoun to the canonical species name `红绿灯` (the knowledge-catalogue alias for the user's `红绿灯鱼`), and the result admits the reviewed `species:sp_0431:socialBehavior` evidence.5. Append the second actual assistant result.
6. Turn 3: user changes topic to a noisy aquarium filter and asks whether it can be switched off overnight.
7. Verify history is still passed, but the retrieval query and answer do not inherit the red-neon-tetra assumption.

All turns use the configured Qwen 3.8 Max model, structured-answer contract, existing V2 retrieval and verifier. External search is disabled in this stage so it cannot mask local-context behavior.

## Acceptance

- All three requests complete without error.
- Turn 2 receives the prior user and assistant messages.
- Turn 2 retrieval query includes the canonical species name or its catalogue alias derived from the user-confirmed species.- Turn 2 admits a reviewed canonical source for the exact species social-behavior facet.
- Turn 3 receives the prior conversation history but its retrieval query remains independent of the previous species.
- Turn 3 answer does not mention red neon tetras or reuse the previous schooling conclusion.
- No pending care-guide source is promoted into a citation.
- No Production, GitHub or database changes.

## Evidence and limitations

The script writes `evals/aquarium-qa/AQUA_RAG_TWO_TURN_CONTEXT_TRACE_2026-11-04.json`. This proves request-level V2 context behavior only. It does not prove that the formal Care QA browser panel persists and reloads history; that remains part of later public-route/browser acceptance.
