# Aqua Stage Contract — Species Detail Husbandry Classification

- Stage ID: `AQUA-SD-HUSBANDRY-01`
- Status: **COMPLETED — LOCAL ONLY (Production not released)**
- Started: 2026-11-04
- Product owner decision: user explicitly selected the two Species Detail sections for this stage.
- Supersedes for scheduling only: the prior LLM-first RAG M0 remains **PAUSED / FAILED**, not closed. Its evidence and blockers remain intact.

## 1. Product outcome

Make the two Species Detail sections concise and useful across the complete catalog:

1. **投喂法则与食物偏好** — a small number of coarse feeding categories, with exceptional species notes separated.
2. **造景与水流建议** — a small number of substrate/structure/cover/flow categories, with exceptional requirements separated.

The user explicitly does not want long species essays or routine feeding frequency/portion detail in these two summary blocks.

## 2. Verified baseline

Use the latest Project Authority snapshot, not raw legacy catalog counts:

- Catalog: **486** objects.
- Reviewed feeding presentations: **223**, all 223 resolving to registered public source URLs.
- Reviewed environment knowledge: **226**.
- Reviewed space knowledge: **211**.
- Hardscape/substrate objects: **11**, covered by a separate reviewed material-provenance layer.
- Historical source inventory: 25 effective targets are explicitly adjudicated long-term holds. The 7 remaining targeted space slots are morphology-sensitive selectively bred goldfish holds. They are not reopened by this presentation stage.

A page-visible evidence/provenance path is not the same as a positive husbandry conclusion. This stage must not claim 486/486 positive feeding or habitat recommendations.

## 3. Scope

- Modify only the two Species Detail summary blocks and the pure presentation helper/tests required for them.
- Derive feeding tags only from `resolveSpeciesFeedingPresentation` (reviewed direct or already-approved narrow inheritance).
- Derive habitat/flow tags only from reviewed `SpeciesEnvironmentKnowledge` and `SpeciesSpaceKnowledge` facts/notes.
- Preserve exceptional feeding notes where the reviewed presentation provides them.
- Use reviewed `needsCover`, `needsHidingPlaces`, substrate/space notes and explicit flow wording; do not infer flow from taxonomy, water type, activity layer or generic habitat labels.
- Distinguish `not_applicable`, `reviewed_unknown`, and `unverified` states from positive classifications.
- Plants and hardscape are not animal-feeding subjects. Hardscape entries may show material/layout categories from their separate provenance records.
- Identity/evidence boundaries must produce a concise explanation instead of an empty placeholder.
- Natural-habitat facts may be shown as environment references; do not silently convert them into mandatory aquarium setup instructions.

## 4. Evidence and safety rules

- No raw `fishData.feedingProfile` fallback, template text, Google search-result URL, or unreviewed legacy field may become a displayed category.
- No category may be generated from a `reviewed_unknown` result, identity boundary, or evidence ceiling.
- No automatic reopening of the 25 long-term holds or the 7 morphology-sensitive goldfish space holds.
- No invented feeding frequency, portion, avoid-food list, minimum tank size, or numerical flow rate.
- Flow matching must use explicit phrases and word boundaries. The substring `current` must not match words such as `currently`.
- Keep existing source/provenance disclosures and all unrelated Species Detail, Compatibility, RAG, Care, identity, taxonomy and data-authority behavior unchanged.
- No Supabase writes, database migration, GitHub push, Production deploy, or remote mutation.

## 5. Acceptance criteria

1. All **486/486** catalog objects render a non-empty explicit state in both summary blocks: positive reviewed category, reviewed-unknown/evidence boundary, unverified, or not applicable/material.
2. Positive feeding tags are limited to the coarse groups supported by reviewed feeding evidence (e.g. omnivore, herbivore/algae grazer, carnivore/predator, filter/plankton feeder, detritivore/scavenger, photosymbiotic, specialist).
3. Positive habitat tags are extracted only from reviewed space/environment evidence (e.g. sand/soft substrate, rock/reef, caves/shells, wood/roots, vegetation/cover, burrowable substrate, attachment surface, land-water zones).
4. Flow tags are emitted only for explicit supported flow statements; high oxygen is not mislabelled as flow.
5. Exceptional notes are visible separately and concise. Routine frequency/portion cards are removed from this summary surface, not from the underlying reviewed data.
6. Plants/hardscape show a clear feeding not-applicable state; hardscape shows only its supported material/layout purpose.
7. Unknown/identity-boundary cases do not inherit nearby species claims and never show a fabricated positive category.
8. Tests cover the full 486-object catalog, direct/inherited feeding, unknown boundaries, plant/hardscape, strong/slow/avoided flow, and the `currently` false-positive regression.
9. Existing feeding evidence-boundary, species knowledge, swimming-zone, source-completeness, TypeScript and web build gates pass.
10. Local browser verification covers Chinese and English layouts at desktop and phone widths. This is not a Production release.

## 6. Execution sequence

1. Implement the pure coarse-classification helper and deterministic tests.
2. Wire the helper into only the two existing Species Detail blocks.
3. Run targeted tests, full type check and web build.
4. Run the Species Detail browser check at desktop/phone widths.
5. Update CURRENT_STATE / BACKLOG / ACCEPTANCE with measured results. Stop if any category would require overriding an evidence hold.

## 7. Stop conditions

If full positive classification coverage requires new third-party data ingestion, stop before importing it. First establish the intended commercial-use status and source-specific reuse rights. FishBase/SeaLifeBase non-commercial licenses and Seriously Fish reuse restrictions must not be bypassed by scraping or paraphrase.

## 8. Measured closeout — 2026-11-04

- 486/486 explicit states in both summary sections. Feeding: 218 supported, 94 reviewed_unknown, 95 identity_boundary, 2 evidence_ceiling, 77 not_applicable (66 plants + 11 hardscape). Habitat: 115 supported, 137 reviewed_unknown, 93 identity_boundary, 125 unverified, 5 evidence_ceiling, 11 material.
- All 223 reviewed feeding presentations retain registered source IDs. Five presentations lack a sufficiently explicit feeding-type statement and remain reviewed_unknown; the food list is displayed separately and is not used to infer diet.
- All 11 hardscape objects use their separate reviewed material/layout provenance only. The seven morphology-sensitive goldfish space holds remain unknown and emit no inherited cover/substrate/flow tags. Identity boundaries and evidence ceilings remain closed.
- Routine feeding frequency/portion cards are absent from the summary UI; underlying reviewed data is unchanged. Natural-habitat flow references remain visibly separate from aquarium setup guidance. needsCover / needsHidingPlaces are represented as generic cover/hiding structures, not over-specified as plants/caves.
- PASS: scripts/test-species-detail-husbandry-presentation.ts; npm run test:species-knowledge; npm run test:species-swimming-zone-presentation; scripts/test-species-page-source-completeness.ts; scripts/test-feeding-evidence-display-boundary.ts; npm run lint; npm run build:web.
- Browser PASS: Chinese/English at desktop 1280px and phone 390px; built preview rechecked Chinese desktop and English phone. No browser JS errors or horizontal overflow. Vite reports a non-blocking large-chunk warning.
- No Supabase writes, database migration, GitHub push, Production change, or deployment. Existing dirty worktree was preserved. This local stage does not close the parent RAG M0; M0 remains FAILED / Production BLOCKED.

