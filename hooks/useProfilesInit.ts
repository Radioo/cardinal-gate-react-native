import {useCallback, useEffect, useState} from "react";
import {initProfiles} from "@/services/profiles";

type State = {status: "pending"} | {status: "ready"} | {status: "error"; error: Error};

export default function useProfilesInit() {
    const [state, setState] = useState<State>({status: "pending"});

    const load = useCallback(() => {
        initProfiles().then(
            () => setState({status: "ready"}),
            (error: unknown) => setState({status: "error", error: error instanceof Error ? error : new Error(String(error))}),
        );
    }, []);

    useEffect(load, [load]);

    const retry = useCallback(() => {
        setState({status: "pending"});
        load();
    }, [load]);

    return {...state, retry};
}
