const express = require("express");

const Trade = require("../models/Trade");
const SyncState = require("../models/SyncState");

const buildTradeFilter = require("../utils/tradeFilters");

const router = express.Router();


// ==========================================
// 1. FINANCIAL SUMMARY STATISTICS
// GET /api/analytics/summary
// ==========================================

router.get("/summary", async (req, res) => {

    try {

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(503).json({
                message: "Database is not initialized"
            });

        }

        const filter = buildTradeFilter(
            req.query,
            state.lastTimestamp
        );


        const result = await Trade.aggregate([

            // Filter matching trade records
            {
                $match: filter
            },


            // Calculate individual trade value
            {
                $addFields: {

                    tradeValue: {
                        $multiply: ["$quantity", "$price"]
                    }

                }
            },


            // Calculate summary statistics
            {
                $group: {

                    _id: null,

                    totalTrades: {
                        $sum: 1
                    },

                    totalQuantity: {
                        $sum: "$quantity"
                    },

                    totalTradeValue: {
                        $sum: "$tradeValue"
                    },

                    averageTradeValue: {
                        $avg: "$tradeValue"
                    },

                    largestTrade: {
                        $max: "$tradeValue"
                    },

                    clients: {
                        $addToSet: "$client"
                    },

                    symbols: {
                        $addToSet: "$symbol"
                    }

                }
            },


            // Format final results
            {
                $project: {

                    _id: 0,

                    totalTrades: 1,

                    totalQuantity: 1,

                    totalTradeValue: {
                        $round: ["$totalTradeValue", 2]
                    },

                    averageTradeValue: {
                        $round: ["$averageTradeValue", 2]
                    },

                    largestTrade: {
                        $round: ["$largestTrade", 2]
                    },

                    uniqueClients: {
                        $size: "$clients"
                    },

                    uniqueSymbols: {
                        $size: "$symbols"
                    }

                }
            }

        ]);


        // Return zero values when no trades are found
        const summary = result[0] || {

            totalTrades: 0,

            totalQuantity: 0,

            totalTradeValue: 0,

            averageTradeValue: 0,

            largestTrade: 0,

            uniqueClients: 0,

            uniqueSymbols: 0

        };


        res.status(200).json(summary);


    } catch (error) {

        console.error("Analytics error:", error.message);

        res.status(error.statusCode || 500).json({

            message: error.statusCode === 400
                ? error.message
                : "Unable to retrieve analytics"

        });

    }

});



// ==========================================
// 2. DAILY TRADING ACTIVITY
// GET /api/analytics/trends
// ==========================================

router.get("/trends", async (req, res) => {

    try {

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(503).json({
                message: "Database is not initialized"
            });

        }


        const filter = buildTradeFilter(
            req.query,
            state.lastTimestamp
        );


        const trends = await Trade.aggregate([

            // Filter matching records
            {
                $match: filter
            },


            // Group trades by date in IST
            {
                $group: {

                    _id: {

                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$timestamp",
                            timezone: "Asia/Kolkata"
                        }

                    },

                    totalTrades: {
                        $sum: 1
                    },

                    totalQuantity: {
                        $sum: "$quantity"
                    },

                    totalTradeValue: {
                        $sum: {
                            $multiply: ["$quantity", "$price"]
                        }
                    }

                }
            },


            // Sort dates in ascending order
            {
                $sort: {
                    _id: 1
                }
            },


            // Format final results
            {
                $project: {

                    _id: 0,

                    date: "$_id",

                    totalTrades: 1,

                    totalQuantity: 1,

                    totalTradeValue: {
                        $round: ["$totalTradeValue", 2]
                    }

                }
            }

        ]);


        res.status(200).json(trends);


    } catch (error) {

        console.error("Trends error:", error.message);

        res.status(error.statusCode || 500).json({

            message: error.statusCode === 400
                ? error.message
                : "Unable to retrieve trading trends"

        });

    }

});



// ==========================================
// 3. TOP TRADED STOCK SYMBOLS
// GET /api/analytics/symbols
// ==========================================

router.get("/symbols", async (req, res) => {

    try {

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(503).json({
                message: "Database is not initialized"
            });

        }


        const filter = buildTradeFilter(
            req.query,
            state.lastTimestamp
        );


        const symbols = await Trade.aggregate([

            // Filter matching records
            {
                $match: filter
            },


            // Group trades by stock symbol
            {
                $group: {

                    _id: "$symbol",

                    totalTrades: {
                        $sum: 1
                    },

                    totalQuantity: {
                        $sum: "$quantity"
                    },

                    totalTradeValue: {
                        $sum: {
                            $multiply: ["$quantity", "$price"]
                        }
                    }

                }
            },


            // Rank symbols by number of trades
            {
                $sort: {
                    totalTrades: -1,
                    _id: 1
                }
            },


            // Return top 10 symbols
            {
                $limit: 10
            },


            // Format final results
            {
                $project: {

                    _id: 0,

                    symbol: "$_id",

                    totalTrades: 1,

                    totalQuantity: 1,

                    totalTradeValue: {
                        $round: ["$totalTradeValue", 2]
                    }

                }
            }

        ]);


        res.status(200).json(symbols);


    } catch (error) {

        console.error("Symbol analytics error:", error.message);

        res.status(error.statusCode || 500).json({

            message: error.statusCode === 400
                ? error.message
                : "Unable to retrieve symbol analytics"

        });

    }

});



// ==========================================
// 4. AVAILABLE FILTER OPTIONS
// GET /api/analytics/filters
// ==========================================

router.get("/filters", async (req, res) => {

    try {

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(503).json({
                message: "Database is not initialized"
            });

        }


        // Filter available options by date range only
        const filter = buildTradeFilter(

            {
                from: req.query.from,
                to: req.query.to
            },

            state.lastTimestamp

        );


        // Retrieve unique symbols and clients
        const [symbols, clients] = await Promise.all([

            Trade.distinct("symbol", filter),

            Trade.distinct("client", filter)

        ]);


        // Return alphabetically sorted options
        res.status(200).json({

            symbols: symbols.sort(),

            clients: clients.sort()

        });


    } catch (error) {

        console.error("Filter options error:", error.message);

        res.status(error.statusCode || 500).json({

            message: error.statusCode === 400
                ? error.message
                : "Unable to retrieve filter options"

        });

    }

});



module.exports = router;