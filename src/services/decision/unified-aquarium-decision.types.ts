export type SpeciesEvidenceTier =
  | 'source_backed'        // 374 living records with institutional/publisher care references (B1 80 + household 291 + amphibian 3)
  | 'trade_identity_hold'  // Commercial trade-name records with unresolved base-species identity lock (sp_0021 / sp_0002 / sp_0428)
  | 'baseline_unverified'  // Living records without source-backed care references yet (66 plants + 35 corals/marine inverts)
  | 'not_applicable';      // 11 hardscape records

export type UnifiedDecisionDimension =
  | 'behavior'
  | 'temperature'
  | 'water_chemistry'
  | 'space_bioload'
  | 'group_size'
  | 'evidence_gap';

export type UnifiedReasonItem = {
  code: string;
  dimension: UnifiedDecisionDimension;
  severity: 'blocking' | 'warning' | 'info';
  headlineZh: string;
  headlineEn: string;
  whyDetailZh: string;
  whyDetailEn: string;
  affectedSpeciesIds: string[];
};

export type SpeciesEvidenceInfo = {
  tier: SpeciesEvidenceTier;
  noteZh?: string;
  noteEn?: string;
};

export type UnifiedAquariumDecision = {
  status: 'compatible' | 'caution' | 'not_recommended' | 'insufficient_data';
  relationshipBadgeZh: string;
  relationshipBadgeEn: string;
  hasBehaviorConflict: boolean;
  hasTemperatureIssue: boolean;
  reasons: UnifiedReasonItem[];
  speciesEvidence: Record<string, SpeciesEvidenceInfo>;
  promptAnchorBlock: string;
};
