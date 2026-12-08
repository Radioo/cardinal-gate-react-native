import Constants from "expo-constants";

export type EnvironmentId = "dev" | "ganymede" | "nageki" | "mock";

export type Environment = {
    id: EnvironmentId;
    name: string;
    host: string;
};

export const API_PATH = "/api/old_api";

const MOCK_API_PORT = 4010;

const RELEASE_ENVIRONMENTS: Environment[] = [
    {id: "dev", name: "Dev", host: "https://cgate.dev"},
    {id: "ganymede", name: "Ganymede", host: "https://ganymede-cg.net"},
    {id: "nageki", name: "Nageki", host: "https://nageki-cg.net"},
];

function getMockHost(): string {
    const devServerHost = Constants.expoConfig?.hostUri?.split(":")[0];
    return `http://${devServerHost || "localhost"}:${MOCK_API_PORT}`;
}

export const ENVIRONMENTS: Environment[] = __DEV__
    ? [...RELEASE_ENVIRONMENTS, {id: "mock", name: "Mock", host: getMockHost()}]
    : RELEASE_ENVIRONMENTS;

export const DEFAULT_ENVIRONMENT_ID: EnvironmentId = "dev";

export function getEnvironment(id: string): Environment | undefined {
    return ENVIRONMENTS.find((environment) => environment.id === id);
}

export function getApiUrl(environment: Environment): string {
    return `${environment.host}${API_PATH}`;
}
