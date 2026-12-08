import {buildAuthHeaders, buildAuthRequestInit, AUTH_HEADER_NAME} from "@/services/auth-headers";
import {getSecureValue} from "@/services/secure-storage";
import {clearProfiles, makeProfile, setProfiles} from "../helpers/profiles";

jest.mock("@/services/secure-storage", () => ({
    getSecureValue: jest.fn(),
}));

const mockGetSecureValue = getSecureValue as jest.MockedFunction<typeof getSecureValue>;

describe("buildAuthRequestInit", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        setProfiles([makeProfile("dev", 1), makeProfile("nageki", 2)], "dev_1");
    });

    it("adds CG-Token header from the active profile token", async () => {
        mockGetSecureValue.mockResolvedValue("test-token");
        const result = await buildAuthRequestInit();
        expect(result.headers).toEqual({[AUTH_HEADER_NAME]: "test-token"});
        expect(mockGetSecureValue).toHaveBeenCalledWith("TOKEN_dev_1");
    });

    it("uses the given profile instead of the active one", async () => {
        mockGetSecureValue.mockResolvedValue("other-token");
        await buildAuthRequestInit(undefined, "nageki_2");
        expect(mockGetSecureValue).toHaveBeenCalledWith("TOKEN_nageki_2");
    });

    it("does not add CG-Token header when token is null", async () => {
        mockGetSecureValue.mockResolvedValue(null);
        const result = await buildAuthRequestInit();
        expect(result.headers).toEqual({});
    });

    it("does not add CG-Token header when no profile is active", async () => {
        clearProfiles();
        const result = await buildAuthHeaders();
        expect(result).toEqual({});
        expect(mockGetSecureValue).not.toHaveBeenCalled();
    });

    it("merges with existing init headers", async () => {
        mockGetSecureValue.mockResolvedValue("test-token");
        const result = await buildAuthRequestInit({
            headers: {"Content-Type": "application/json"},
        });
        expect(result.headers).toEqual({
            "Content-Type": "application/json",
            [AUTH_HEADER_NAME]: "test-token",
        });
    });

    it("preserves other init properties", async () => {
        mockGetSecureValue.mockResolvedValue("test-token");
        const result = await buildAuthRequestInit({method: "POST"});
        expect(result.method).toBe("POST");
    });
});
