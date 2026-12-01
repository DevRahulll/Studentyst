import axios from "axios";

export const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:3000",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Make every failed request carry what the pages already read from it:
//   err.message    -> the server's message (e.g. "Email already in use"),
//                     instead of axios' "Request failed with status code 400"
//   err.statusCode -> the HTTP status (404, 402, ...)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isAxiosError(error)) {
            const serverMessage = error.response?.data.message;
            if (serverMessage) error.message = String(serverMessage);
            else if (error.code === "ERR_NETWORK")
                error.message =
                    "Can't reach the server. Make sure the backend is running.";
            (error as typeof error & { statusCode?: number }).statusCode =
                error.response?.status;
        }
        return Promise.reject(error);
    },
);

export const getErrorMessage = (
    err: unknown,
    fallback = "Something went wrong. Please try again",
): string => (err instanceof Error && err.message ? err.message : fallback);
