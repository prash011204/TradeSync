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


// Build query parameters
function buildQuery(filters = {}) {

    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {

        if (
            value !== undefined &&
            value !== null &&
            value !== "" &&
            value !== "all"
        ) {
            params.set(key, value);
        }

    }

    const query = params.toString();

    return query ? `?${query}` : "";

}


// =================================
// Existing Core Dashboard APIs
// =================================

export function getTrades(
    page = 1,
    limit = 25,
    filters = {}
) {

    const query = buildQuery({
        ...filters,
        page,
        limit
    });

    return request(`/trades${query}`);

}


export function fetchTrades() {

    return request("/fetch-trades", {
        method: "POST"
    });

}


export function getPullStatus() {

    return request("/status");

}


// =================================
// Advanced Dashboard APIs
// =================================

export function getAnalyticsSummary(filters = {}) {

    return request(
        `/analytics/summary${buildQuery(filters)}`
    );

}


export function getAnalyticsTrends(filters = {}) {

    return request(
        `/analytics/trends${buildQuery(filters)}`
    );

}


export function getAnalyticsSymbols(filters = {}) {

    return request(
        `/analytics/symbols${buildQuery(filters)}`
    );

}


export function getAnalyticsFilters(filters = {}) {

    return request(
        `/analytics/filters${buildQuery(filters)}`
    );

}