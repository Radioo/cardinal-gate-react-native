import {holdResponses, untilResponsesAllowed} from "@/lib/response-hold";

const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));

describe("holdResponses", () => {
    it("lets responses through when nothing is held", async () => {
        await expect(untilResponsesAllowed()).resolves.toBeUndefined();
    });

    it("keeps responses waiting until released", async () => {
        const delivered = jest.fn();
        const release = holdResponses();
        void untilResponsesAllowed().then(delivered);
        await nextTask();
        expect(delivered).not.toHaveBeenCalled();

        release();
        await nextTask();
        expect(delivered).toHaveBeenCalledTimes(1);
        await expect(untilResponsesAllowed()).resolves.toBeUndefined();
    });
});
