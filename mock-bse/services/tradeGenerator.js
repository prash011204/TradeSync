// Stock symbols and their simulated base prices
const stocks = [
    { symbol: "RELIANCE", price: 1450 },
    { symbol: "TCS", price: 3500 },
    { symbol: "INFY", price: 1650 },
    { symbol: "HDFCBANK", price: 950 },
    { symbol: "SBIN", price: 820 },
    { symbol: "ITC", price: 450 },
    { symbol: "ICICIBANK", price: 1300 },
    { symbol: "AXISBANK", price: 1100 },
    { symbol: "WIPRO", price: 280 },
    { symbol: "TATAMOTORS", price: 750 },
    { symbol: "TATASTEEL", price: 150 },
    { symbol: "BHARTIARTL", price: 1800 },
    { symbol: "HCLTECH", price: 1700 },
    { symbol: "ONGC", price: 250 },
    { symbol: "NTPC", price: 350 },
    { symbol: "POWERGRID", price: 300 },
    { symbol: "MARUTI", price: 12000 },
    { symbol: "SUNPHARMA", price: 1750 },
    { symbol: "BAJFINANCE", price: 900 },
    { symbol: "LT", price: 3600 }
];


// Convert a timestamp into Indian Standard Time
function formatIST(timestamp) {

    const offset = 330 * 60 * 1000;

    return new Date(timestamp + offset)
        .toISOString()
        .replace("Z", "+05:30");
}


// Generate mock trade records
function generateTrades(startTime, endTime, count, jobId) {

    const trades = [];

    const duration = endTime - startTime;

    // Seeded random number generator
    let seed = endTime >>> 0;

    function random() {

        seed = (
            Math.imul(1664525, seed) + 1013904223
        ) >>> 0;

        return seed / 4294967296;
    }

    for (let i = 1; i <= count; i++) {

        // Select a random stock
        const stock = stocks[
            Math.floor(random() * stocks.length)
        ];

        // Generate a client ID
        const clientId = Math.floor(random() * 100) + 1;

        // Generate quantity between 1 and 500
        const quantity = Math.floor(random() * 500) + 1;

        // Simulate price variation of +/- 5%
        const price = stock.price *
            (0.95 + random() * 0.10);

        // Distribute timestamps between start and end
        const timestamp = startTime +
            Math.ceil((duration * i) / count);

        const trade = {

            tradeId: `TR-${jobId}-${i}`,

            client: `CL${String(clientId).padStart(3, "0")}`,

            symbol: stock.symbol,

            quantity: quantity,

            price: Number(price.toFixed(2)),

            timestamp: formatIST(timestamp)

        };

        trades.push(trade);
    }

    return trades;
}


module.exports = {
    generateTrades,
    formatIST
};