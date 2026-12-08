import {useCallback, useEffect, useState} from "react";
import {initProfiles} from "@/services/profiles";

type State = {status: "pending"} | {status: "ready"} | {status: "error"; error: Error};

/**
 * Waits for saved profiles to load (and the legacy-token migration to run)
 * so no screen or request runs before the active profile is known.
 */
export default function useProfilesInit() {
    const [state, setState] = useState<State>({status: "pending"});

    const run = useCallback(() => {
        setState({status: "pending"});
        initProfiles().then(
            () => setState({status: "ready"}),
            (error: unknown) => setState({status: "error", error: error instanceof Error ? error : new Error(String(error))}),
        );
    }, []);

    useEffect(run, [run]);

    return {...state, retry: run};
}
