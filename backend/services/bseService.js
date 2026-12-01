// Send a GET request to Mock BSE
async function requestBSE(endpoint, params = {}) {

    const url = new URL(
        endpoint,
        process.env.MOCK_BSE_URL
    );

    for (const key in params) {

        url.searchParams.set(key, params[key]);

    }

    const response = await fetch(url, {

        method: "GET",

        signal: AbortSignal.timeout(10000)

    });

    const data = await response.json();

    return {
        status: response.status,
        data: data
    };
}


// Request new trades
async function fetchNewTrades(lastTimestamp) {

    return requestBSE("/getTrades", {

        from: lastTimestamp.toISOString()

    });
}


// Get current processing status
async function getBSEStatus() {

    return requestBSE("/status");

}


module.exports = {
    fetchNewTrades,
    getBSEStatus
};