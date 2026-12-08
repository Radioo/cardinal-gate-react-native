import {EnvironmentId} from "@/constants/environments";

export type Profile = {
    id: string;
    environmentId: EnvironmentId;
    accountId: number;
    username: string;
};
