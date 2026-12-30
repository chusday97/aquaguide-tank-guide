import type { CatalogWaterType } from '../packages/contracts/src';

export type SpeciesToolRole = '除藻' | '清残饵' | '控螺' | '翻砂' | '造景维护';

export interface Fish {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  /** Explicit catalog field; absent legacy records remain unknown. */
  waterType?: CatalogWaterType;
  /** Explicit structured functional roles; overrides heuristic name matching. */
  toolRoles?: SpeciesToolRole[];
  image: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  waterTemperature: string;
  phLevel: string;
  waterChangeCycle: number; // in days
  description: string;
  diet: string;
  feedingProfile?: {
    dietType?: string;
    feedingType: string;
    recommendedFoods: string;
    feedingFrequency?: string;
    portionRule?: string;
    feedingLayer?: string;
    avoidFoods?: string;
    specialNotes?: string;
    confidence?: string;
    sourceName?: string;
    sourceUrl?: string;
    sourceFields?: string[];
    needsReview?: boolean;
    reviewReason?: string;
  };
  tankSize: string;
  temperament: 'Peaceful' | 'Aggressive' | 'Territorial';
  size: 'Small' | 'Medium' | 'Large';
  housingMode?: '适合混养' | '谨慎混养' | '建议单养';
  housingReason?: string;
  isCustom?: boolean;
}

export type AquariumFishCareStatus = 'healthy' | 'acclimation' | 'watch' | 'isolated';

export interface AquariumFish {
  id: string;
  fishId: string;
  quantity: number;
  entryDate: string; // ISO string
  lastWaterChangeDate?: string; // ISO string; unknown until a real water-change record exists
  batches?: AquariumSpeciesBatch[];
  /** Only show 7-day new-arrival acclimation reminders when explicitly opted in by the user. */
  acclimationWatch?: boolean;
  /** Quick care status displayed directly on the livestock card outside. */
  careStatus?: AquariumFishCareStatus;
}

export type LifeStage = 'unknown' | 'fry' | 'juvenile' | 'subadult' | 'adult';

/** Life stages are recorded only when users explicitly confirm them. */
export type CompatibilityLifeStage = LifeStage;

export type ReproductiveState =
  | 'unknown'
  | 'not_applicable'
  | 'normal'
  | 'pregnant_or_gravid'
  | 'in_labor_or_spawning'
  | 'postpartum_recovery';

export interface AquariumSpeciesBatch {
  id: string;
  quantity: number;
  entryDate: string;
  lifeStage: LifeStage;
  reproductiveState: ReproductiveState;
  stateUpdatedAt: string;
}

export type OnboardingGoal = 'build_tank' | 'browse_species';

export interface OnboardingState {
  version: 1;
  status: 'pending' | 'completed' | 'skipped';
  goal?: OnboardingGoal;
  viewedSpecies: boolean;
  aquariumConfigured: boolean;
  taskCardDismissed: boolean;
  completedAt?: string;
}

export interface Aquarium {
  id: string;
  name: string;
  startedAt?: string;
  startedAtSource?: 'created' | 'inferred' | 'user';
  startedAtConfirmedAt?: string;
  fishes: AquariumFish[];
  lastWaterChangeDate?: string;
  waterChangeHistory?: string[];
  lastWaterStoredDate?: string;
  dimensions?: { length: string; width: string; height: string };
  waterType?: 'Freshwater' | 'Saltwater';
  targetTemperature?: string;
  ph?: string;
  hardnessDgh?: string;
  substrate?: string;
  plants?: string[];
  hardscape?: string[];
  equipment?: {
    filter?: '无' | '瀑布过滤' | '桶滤' | '上滤' | '海绵过滤';
    heater?: boolean;
    oxygen?: boolean;
    light?: '无' | '普通灯' | '水草灯' | '海水灯';
  };
  stabilityContext?: {
    establishedDays?: number | null;
    stableCoexistenceDays?: number | null;
    maintenanceConsistent?: boolean | null;
    recentWaterQualityIncident?: boolean | null;
  };
}

export type SpeciesAdditionIntent = 'record_existing' | 'planned_addition';
export type CompatibilityStatus = 'compatible' | 'caution' | 'not_recommended' | 'insufficient_data';

export type AquariumSetupStatus = 'empty' | 'incomplete' | 'usable' | 'complete';

export type SpeciesAdditionPolicy =
  | 'save'
  | 'save_with_warning'
  | 'save_with_unknown'
  | 'save_with_urgent_warning'
  | 'allow'
  | 'confirm'
  | 'complete_information'
  | 'block';

export type MemorialCauseCode =
  | 'water_quality_change'
  | 'oxygen_shortage'
  | 'temperature_stress'
  | 'acclimation_stress'
  | 'aggression_or_injury'
  | 'feeding_or_digestive'
  | 'suspected_illness'
  | 'recent_medication_or_change'
  | 'age_related'
  | 'unknown'
  | 'other';

export interface DeceasedRecord {
  id: string;
  fishId: string;
  date: string;
  causeCodes?: MemorialCauseCode[];
  reason?: string;
  observation?: string;
  improvement?: string;
  version?: number;
}
