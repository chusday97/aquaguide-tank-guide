import { readFileSync } from 'node:fs';

export const CURRENT_IDENTITY_AUTHORITY_PATH = 'evaluation/product/identity-review-effective-targets.v1.json';
export const CURRENT_IDENTITY_AUTHORITY_LABEL = 'P0.2 identity-review effective targets';

type CurrentIdentityAuthority = {
  policy?: {
    humanReviewRequired?: boolean;
    automaticPromotionAllowed?: boolean;
  };
  summary?: {
    actionableRows?: number;
    effectiveReviewTargets?: number;
    historicalActionableRows?: number;
    supersededByReviewedAuthorityRows?: number;
  };
  effectiveTargets?: Array<{
    automatedResearchAllowed?: boolean;
    promotionAllowed?: boolean;
    writesAuthority?: boolean;
    requiresHumanReview?: boolean;
  }>;
};

export const readCurrentIdentityAutomationAuthority = (
  authorityPath = CURRENT_IDENTITY_AUTHORITY_PATH,
): CurrentIdentityAuthority => JSON.parse(readFileSync(authorityPath, 'utf8')) as CurrentIdentityAuthority;

export const assertLegacyIdentityBulkResearchAllowed = (
  activity: string,
  authorityPath = CURRENT_IDENTITY_AUTHORITY_PATH,
) => {
  let authority: CurrentIdentityAuthority;
  try {
    authority = readCurrentIdentityAutomationAuthority(authorityPath);
  } catch (error) {
    throw new Error(
      `[IDENTITY_BULK_SUPERSEDED] ${activity} blocked: current identity authority could not be read from ${authorityPath}. Legacy bulk research must fail closed.`,
      { cause: error },
    );
  }

  const targets = authority.effectiveTargets || [];
  const currentHumanGate = authority.policy?.humanReviewRequired === true
    && targets.length > 0
    && targets.every(target => (
      target.requiresHumanReview === true
      && target.automatedResearchAllowed !== true
      && target.promotionAllowed !== true
      && target.writesAuthority !== true
    ));

  if (currentHumanGate) {
    throw new Error(
      `[IDENTITY_BULK_SUPERSEDED] ${activity} blocked by current ${CURRENT_IDENTITY_AUTHORITY_LABEL}: `
      + `${authority.summary?.actionableRows ?? 'unknown'} actionable rows / `
      + `${authority.summary?.effectiveReviewTargets ?? 'unknown'} effective targets are human-gated and expose no automated research authority. `
      + `Use ${authorityPath} and evaluation/product/compatibility-identity-review-queue.v1.json for current review work instead of the legacy bulk pipeline.`,
    );
  }

  return authority;
};
