const BASE_URL = import.meta.env.VITE_BACKEND_URL;


async function request(endpoint, options = {}) {

    const response = await fetch(
        `${BASE_URL}/api${endpoint}`,
        options
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Something went wrong"
        );
    }

    return data;
}


// Retrieve stored trades
export function getTrades(page = 1, limit = 25) {

    return request(
        `/trades?page=${page}&limit=${limit}`
    );

}


// Initiate new trade pull
export function fetchTrades() {

    return request("/fetch-trades", {
        method: "POST"
    });

}


// Retrieve current processing status
export function getPullStatus() {

    return request("/status");

}