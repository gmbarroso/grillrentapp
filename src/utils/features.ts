// Guest list, booking fee and doorman access depend on backend endpoints that are not live yet.
// Keep them dev-only until the BFF ships them, then switch this flag on for production.
export const GUEST_LIST_FEATURE_ENABLED = import.meta.env.DEV
