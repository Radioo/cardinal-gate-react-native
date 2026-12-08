import React from "react";
import useApiQuery from "@/hooks/queries/useApiQuery";
import {createTestClient, renderWithClient} from "@/__tests__/helpers/renderWithClient";

const mockFetchApi = jest.fn().mockResolvedValue({});
jest.mock("@/services/api", () => ({__esModule: true, fetchApi: (...args: unknown[]) => mockFetchApi(...args)}));

function TestComponent({onResult}: {onResult: (data: {isPending: boolean; isSuccess: boolean}) => void}) {
    const result = useApiQuery<Record<string, unknown>>(["testKey"], "/test-endpoint");
    React.useEffect(() => {
        onResult({isPending: result.isPending, isSuccess: result.isSuccess});
    }, [result, onResult]);
    return React.createElement("Text", null, "test");
}

describe("useApiQuery", () => {
    it("calls fetchApi with the provided endpoint", async () => {
        mockFetchApi.mockClear();
        const client = createTestClient();
        const tree = await renderWithClient(
            client,
            React.createElement(TestComponent, {onResult: () => {}})
        );
        expect(mockFetchApi).toHaveBeenCalledWith("/test-endpoint");
        client.cancelQueries();
        await tree.unmount();
        client.clear();
    });
});
