jest.mock("expo-constants", () => ({__esModule: true, default: {expoConfig: {hostUri: "192.168.1.20:8081"}}}));

type Global = {__DEV__?: boolean};

function loadEnvironments(dev: boolean) {
    const original = (global as Global).__DEV__;
    (global as Global).__DEV__ = dev;
    let mod: typeof import("@/constants/environments") | undefined;
    jest.isolateModules(() => {
        mod = require("@/constants/environments");
    });
    (global as Global).__DEV__ = original;
    return mod!;
}

describe("environments", () => {
    it("adds Mock on the dev server host in development builds only", () => {
        const {ENVIRONMENTS, getEnvironment} = loadEnvironments(true);
        expect(ENVIRONMENTS.at(-1)).toEqual({id: "mock", name: "Mock", host: "http://192.168.1.20:4010"});
        expect(getEnvironment("mock")).toBeDefined();
        expect(loadEnvironments(false).getEnvironment("mock")).toBeUndefined();
    });

    it("builds API URLs with the shared API path", () => {
        const {getApiUrl, getEnvironment} = loadEnvironments(false);
        expect(getApiUrl(getEnvironment("ganymede")!)).toBe("https://ganymede-cg.net/api/old_api");
    });
});
