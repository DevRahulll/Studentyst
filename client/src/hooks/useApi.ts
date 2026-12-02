import { useCallback, useEffect, useState } from "react";
import { api } from "../config/api";

type Params = Record<string, string | number | undefined>;

interface State<T> {
    key: string;
    data?: T;
    error?: Error;
}

/**
 * GET a URL and keep the result. Refetches when the path or params change.
 * While refetching, `data` keeps showing the previous result.
 */
export function useApi<T>(path: string, params?: Params, enabled = true) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<State<T>>({ key: "" });

    const key = JSON.stringify([path, params]);
    const requestKey = `${key}#${attempt}`;

    useEffect(() => {
        if (!enabled) return;
        let ignore = false;
        const [url, query] = JSON.parse(key) as [string, Params | undefined];
        api.get<T>(url, { params: query })
            .then((res) => {
                if (!ignore) setState({ key: requestKey, data: res.data });
            })
            .catch((error: Error) => {
                if (!ignore)
                    setState((s) => ({ ...s, key: requestKey, error }));
            });
        return () => {
            ignore = true;
        };
    }, [key, requestKey, enabled]);

    const settled = state.key === requestKey;

    return {
        data: state.data,
        //an error only counts for the request that produced it
        error: settled ? state.error : undefined,
        loading: enabled && !settled,
        reload: useCallback(() => setAttempt((n) => n + 1), []),
        //change the loaded data locally (e.g after deleting a row)
        mutate: useCallback(
            (fn: (data: T) => T) =>
                setState((s) => (s.data ? { ...s, data: fn(s.data) } : s)),
            [],
        ),
    };
}
