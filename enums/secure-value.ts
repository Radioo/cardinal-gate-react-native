export enum SecureValue {
    /** Single token from before profiles existed; only read to migrate it. */
    LEGACY_TOKEN = "TOKEN",
    /** Per-profile token keys are this prefix plus the profile id. */
    PROFILE_TOKEN_PREFIX = "TOKEN_",
}
