export type HouseholdCareStepCopy = {
  step: 1 | 2 | 3;
  title: string;
  titleEn: string;
  /**
   * 2–3 semicolon-separated (`；`) short action clauses.
   * Each clause MUST begin with a 2–6 char verb/noun label + colon (`：`)
   * so CareArticleDetail automatically renders bold action lead-ins.
   */
  how: string;
  howEn: string;
  /** 1 plain-spoken sentence (<= 48 Chinese chars) explaining why in everyday terms. */
  why: string;
  whyEn: string;
};

export type HouseholdCareGuideCopy = {
  id: string;
  title: string;
  titleEn: string;
  cardExcerpt: string;
  cardExcerptEn: string;
  summary: string;
  summaryEn: string;
  avoid: string;
  avoidEn: string;
  observation: string;
  observationEn: string;
  steps: [HouseholdCareStepCopy, HouseholdCareStepCopy, HouseholdCareStepCopy];
};
