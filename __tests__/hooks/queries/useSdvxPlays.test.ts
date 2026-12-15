import React from "react";
import {waitFor} from "@testing-library/react-native";
import {QueryClientProvider} from "@tanstack/react-query";
import useSdvxPlays from "@/hooks/queries/useSdvxPlays";
import {createTestClient, renderWithClient} from "@/__tests__/helpers/renderWithClient";
import {fetchApi} from "@/services/api";

jest.mock("@/services/api", () => ({
    __esModule: true,
    fetchApi: jest.fn().mockResolvedValue({}),
}));

function TestComponent({page, onResult}: {page: number; onResult: () => void}) {
    const result = useSdvxPlays(page);
    React.useEffect(() => {
        onResult();
    }, [result, onResult]);
    return React.createElement("Text", null, "test");
}

describe("useSdvxPlays", () => {
    it("calls useQuery with correct configuration", async () => {
        const client = createTestClient();
        const tree = await renderWithClient(
            client,
            React.createElement(TestComponent, {page: 1, onResult: () => {}})
        );
        expect(fetchApi).toHaveBeenCalledWith("/api2/sdvx/plays?page=1");
        client.cancelQueries();
        await tree.unmount();
        client.clear();
    });

    it("asks for a given page size", async () => {
        (fetchApi as jest.Mock).mockResolvedValueOnce({pages: 1, plays: []});
        function SizedPage() {
            useSdvxPlays(2, 21);
            return null;
        }
        const client = createTestClient();
        const tree = await renderWithClient(client, React.createElement(SizedPage));
        expect((fetchApi as jest.Mock)).toHaveBeenCalledWith("/api2/sdvx/plays?page=2&per_page=21");
        await tree.unmount();
        client.clear();
    });

    it("keeps the previous page on screen while the next one loads", async () => {
        const mockedFetch = fetchApi as jest.Mock;
        mockedFetch.mockResolvedValueOnce({pages: 3, plays: []});
        mockedFetch.mockReturnValueOnce(new Promise(() => {}));
        const captured: ReturnType<typeof useSdvxPlays>[] = [];
        function Capture({page}: {page: number}) {
            captured.push(useSdvxPlays(page));
            return React.createElement("Text", null, "test");
        }
        const client = createTestClient();
        const tree = await renderWithClient(client, React.createElement(Capture, {page: 1}));
        await waitFor(() => expect(captured.at(-1)?.isSuccess).toBe(true));
        await tree.rerender(React.createElement(QueryClientProvider, {client}, React.createElement(Capture, {page: 2})));
        await waitFor(() => expect(mockedFetch).toHaveBeenCalledWith("/api2/sdvx/plays?page=2"));
        const latest = captured.at(-1);
        expect(latest?.isPlaceholderData).toBe(true);
        expect(latest?.data?.pages).toBe(3);
        client.cancelQueries();
        await tree.unmount();
        client.clear();
    });
});
