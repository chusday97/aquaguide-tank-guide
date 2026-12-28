# Aqua Architecture

Updated: 2026-10-23  
Status: CANONICAL ENTRYPOINT

This file is the architecture entrypoint for Project Authority. Detailed historical and subsystem documents remain in the existing docs tree.

## System shape

Aqua is organized around five product authorities:

1. **Tank state / user context**
2. **Species Knowledge**
3. **Compatibility decision engine**
4. **Care / task / reminder loop**
5. **Personal Collection / history**

Supporting systems:

- Vision recognition;
- Admin / SEO / publishing;
- Supabase / API / repository infrastructure;
- evaluation and release gates.

## Core authority flow

### Compatibility

Input:
- tank context;
- current livestock;
- candidate livestock;
- optional measurements/context.

Pipeline:
1. normalize user input;
2. resolve species identity;
3. load reviewed species/taxon facts;
4. evaluate pair/stage/whole-tank deterministic rules;
5. aggregate highest-priority risk;
6. build ordered action plan;
7. project user-facing verdict/reason/action;
8. expose evidence/recheck/stop condition.

AI may explain or assist research but does not own the verdict.

### Species Knowledge

Catalog identity is separate from field-level authority.

Field states include:
- reviewed supported;
- reviewed unknown;
- not applicable;
- unresolved identity/evidence hold;
- safe inherited authority where explicitly allowed.

### Care

Care content uses semantic routing into:
- procedure;
- careChecklist;
- diagnosis;
- knowledge.

Care is designed as an action/recheck loop rather than article rendering.

### Repository boundary

Local repository state is authoritative for ordinary local product state. Cloud APIs are accessed through explicit repository/API boundaries.

## Canonical detailed references

- existing technical architecture: `docs/03-development/TECH_ARCHITECTURE.md`
- information architecture: `docs/02-design/INFORMATION_ARCHITECTURE.md`
- API/AI spec: `docs/02-design/AI_AND_API_SPEC.md`
- Aqua Operations Studio: `.ai/AQUA_OPERATIONS_STUDIO_ARCHITECTURE.md`

If any detailed historical document conflicts with root Project Authority, root Project Authority wins.
