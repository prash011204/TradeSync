function invalidDateError() {

    const error = new Error(
        "Invalid date range. Use YYYY-MM-DD format."
    );

    error.statusCode = 400;

    return error;
}


function parseDate(value) {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw invalidDateError();
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        throw invalidDateError();
    }

    return new Date(`${value}T00:00:00.000+05:30`);
}


function buildTradeFilter(query, lastTimestamp) {

    const { from, to, symbol, client, search } = query;


    // Include only successfully synchronized trades
    const filter = {
        timestamp: {
            $lte: lastTimestamp
        }
    };


    // Date range filter
    if (from !== undefined || to !== undefined) {

        if (!from || !to) {
            throw invalidDateError();
        }

        const startDate = parseDate(from);
        const endDate = parseDate(to);

        if (startDate > endDate) {
            throw invalidDateError();
        }

        endDate.setTime(
            endDate.getTime() + 24 * 60 * 60 * 1000
        );

        filter.timestamp.$gte = startDate;
        filter.timestamp.$lt = endDate;

    }


    // Stock symbol filter
    if (typeof symbol === "string" && symbol !== "all") {

        if (symbol.trim()) {
            filter.symbol = symbol.trim().toUpperCase();
        }

    }


    // Client filter
    if (typeof client === "string" && client !== "all") {

        if (client.trim()) {
            filter.client = client.trim().toUpperCase();
        }

    }


    // Search filter
    if (typeof search === "string" && search.trim()) {

        // Escape special regular expression characters
        const safeSearch = search.trim()
            .slice(0, 100)
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const pattern = new RegExp(safeSearch, "i");

        filter.$or = [
            { tradeId: pattern },
            { client: pattern },
            { symbol: pattern }
        ];

    }


    return filter;

}


module.exports = buildTradeFilter;