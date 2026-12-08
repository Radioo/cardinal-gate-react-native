import React from "react";
import useUserData from "@/hooks/queries/useUserData";
import {createTestClient, renderWithClient} from "@/__tests__/helpers/renderWithClient";
import {fetchApi} from "@/services/api";

jest.mock("@/services/api", () => ({
    __esModule: true,
    fetchApi: jest.fn().mockResolvedValue({}),
}));

function TestComponent({onResult}: {onResult: () => void}) {
    const result = useUserData();
    React.useEffect(() => {
        onResult();
    }, [result, onResult]);
    return React.createElement("Text", null, "test");
}

describe("useUserData", () => {
    it("calls useQuery with correct configuration", async () => {
        const client = createTestClient();
        const tree = await renderWithClient(
            client,
            React.createElement(TestComponent, {onResult: () => {}})
        );
        expect(fetchApi).toHaveBeenCalledWith("/api2/me");
        client.cancelQueries();
        await tree.unmount();
        client.clear();
    });

});
