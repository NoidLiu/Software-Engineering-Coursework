declare const client: import("axios").AxiosInstance;
export declare const setAuthToken: (token: string | null) => void;
export declare const setUnauthorizedHandler: (handler: (() => void) | null) => void;
export default client;
