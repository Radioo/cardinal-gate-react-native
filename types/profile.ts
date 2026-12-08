import {EnvironmentId} from "@/constants/environments";

/**
 * A saved account on one environment. The auth token is not part of this
 * record: it lives in secure storage under a per-profile key.
 */
export type Profile = {
    /** `${environmentId}_${accountId}`: stable across re-logins, and safe as a SecureStore key suffix. */
    id: string;
    environmentId: EnvironmentId;
    accountId: number;
    /** Display name. Starts as what was typed at login, then follows /api2/me. */
    username: string;
};
