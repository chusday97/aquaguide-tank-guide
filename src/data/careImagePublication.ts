// The manifest stays server/build-side, never imported by browser JS.
// The build only supplies exact rights- and SHA-validated published paths.
declare const __AQUAGUIDE_APPROVED_CARE_IMAGE_PATHS__: readonly string[];

// Tests outside Vite have no injected constant and must fail closed.
const approvedPaths = typeof __AQUAGUIDE_APPROVED_CARE_IMAGE_PATHS__ === 'undefined'
  ? [] : __AQUAGUIDE_APPROVED_CARE_IMAGE_PATHS__;
const publicationCandidates = new Set(approvedPaths);

export const isCareImageApprovedForPublication = (url: string): boolean =>
  publicationCandidates.has(url);
