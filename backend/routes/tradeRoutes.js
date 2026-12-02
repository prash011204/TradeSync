const express = require("express");
const mongoose = require("mongoose");

const Trade = require("../models/Trade");
const SyncState = require("../models/SyncState");
const buildTradeFilter = require("../utils/tradeFilters");

const {
    fetchNewTrades,
    getBSEStatus
} = require("../services/bseService");

const router = express.Router();

let savingTrades = false;


// -----------------------------------
// 1. Check backend health
// -----------------------------------

router.get("/health", (req, res) => {

    res.status(200).json({

        message: "Main backend is running",

        database: mongoose.connection.readyState === 1
            ? "connected"
            : "disconnected"

    });
});


// -----------------------------------
// 2. Retrieve existing trades
// -----------------------------------

router.get("/trades", async (req, res) => {

    try {

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(503).json({
                message: "Run npm run seed first"
            });
        }

        const page = Number(req.query.page || 1);

        const limit = Number(req.query.limit || 25);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {

            return res.status(400).json({
                message: "Invalid pagination values"
            });
        }

        // Only display successfully synchronized records
        const filter = buildTradeFilter(
            req.query,
            state.lastTimestamp
        );

        const trades = await Trade.find(filter)

            .sort({ timestamp: -1, tradeId: 1 })

            .skip((page - 1) * limit)

            .limit(limit)

            .lean();

        const totalTrades = await Trade.countDocuments(
            filter
        );

        res.status(200).json({

            totalTrades: totalTrades,

            currentPage: page,

            totalPages: Math.ceil(totalTrades / limit),

            lastTimestamp: state.lastTimestamp,

            trades: trades

        });

    } catch (error) {

    console.error(error.message);

    res.status(error.statusCode || 500).json({

        message: error.statusCode === 400
            ? error.message
            : "Unable to retrieve trades"

    });

}
});


// -----------------------------------
// 3. Start a new trade pull
// -----------------------------------

router.post("/fetch-trades", async (req, res) => {

    try {

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(400).json({
                message: "Initial trade data is missing"
            });
        }

        // Request trades after last successful timestamp
        const result = await fetchNewTrades(
            state.lastTimestamp
        );


        // Notify frontend when a pull is accepted
        if (result.status === 202) {

            const io = req.app.get("io");

            io.emit("pull:started", result.data);

            console.log("Socket event emitted: pull:started");

        }

        res.status(result.status).json(result.data);

    } catch (error) {

        console.error("BSE request failed:", error.message);

        res.status(502).json({
            message: "Unable to communicate with Mock BSE"
        });
    }
});


// -----------------------------------
// 4. Receive completed trades
// -----------------------------------

router.post("/bse/callback", async (req, res) => {

    // Verify the webhook secret
    if (
        req.headers["x-webhook-secret"] !==
        process.env.WEBHOOK_SECRET
    ) {

        return res.status(401).json({
            message: "Invalid webhook secret"
        });
    }

    // Prevent overlapping webhook processing
    if (savingTrades) {

        return res.status(409).json({
            message: "A batch is already being saved"
        });
    }

    savingTrades = true;

    try {

        const {
            jobId,
            status,
            recordCount,
            trades
        } = req.body || {};

        const expectedCount = Number(
            process.env.TRADE_BATCH_SIZE || 2000
        );

        // Validate the batch
        if (
            typeof jobId !== "string" ||
            !jobId ||
            status !== "completed" ||
            !Array.isArray(trades) ||
            trades.length !== expectedCount ||
            recordCount !== trades.length
        ) {

            return res.status(400).json({
                message: "Invalid trade batch"
            });
        }

        const state = await SyncState.findById("trades");

        if (!state) {

            return res.status(503).json({
                message: "Database is not initialized"
            });
        }

        // Handle a repeated delivery safely
        if (state.lastJobId === jobId) {

            return res.status(200).json({
                message: "Batch already stored successfully",
                inserted: 0
            });
        }

        const tradeIds = new Set();

        let latestTimestamp = state.lastTimestamp.getTime();

        // Validate the individual trade records
        for (const trade of trades) {

            const timestamp = new Date(
                trade?.timestamp
            ).getTime();

            if (
                !trade ||
                typeof trade.tradeId !== "string" ||
                !trade.tradeId.startsWith(`TR-${jobId}-`) ||
                typeof trade.client !== "string" ||
                !trade.client ||
                typeof trade.symbol !== "string" ||
                !trade.symbol ||
                !Number.isInteger(trade.quantity) ||
                trade.quantity < 1 ||
                !Number.isFinite(trade.price) ||
                trade.price < 0 ||
                !Number.isFinite(timestamp) ||
                timestamp <= state.lastTimestamp.getTime() ||
                timestamp > Date.now() ||
                tradeIds.has(trade.tradeId)
            ) {

                return res.status(400).json({
                    message: "Invalid trade record"
                });
            }

            tradeIds.add(trade.tradeId);

            latestTimestamp = Math.max(
                latestTimestamp,
                timestamp
            );
        }

        // Prepare bulk database operations
        const operations = trades.map(trade => ({

            updateOne: {

                filter: {
                    tradeId: trade.tradeId
                },

                update: {
                    $setOnInsert: {
                        tradeId: trade.tradeId,
                        client: trade.client,
                        symbol: trade.symbol,
                        quantity: trade.quantity,
                        price: trade.price,
                        timestamp: new Date(trade.timestamp)
                    }
                },

                upsert: true
            }

        }));

        // Save the complete batch
        const result = await Trade.bulkWrite(operations);

        // Verify that every trade exists in MongoDB
        const savedCount = await Trade.countDocuments({

            tradeId: {
                $in: Array.from(tradeIds)
            }

        });

        if (savedCount !== trades.length) {

            throw new Error("Incomplete trade batch");
        }

        // Update timestamp only after successful storage
        state.lastTimestamp = new Date(latestTimestamp);

        state.lastJobId = jobId;

        await state.save();

        const totalTrades = await Trade.countDocuments({

            timestamp: {
                $lte: state.lastTimestamp
            }

        });

        console.log("--------------------------------");

        console.log("Webhook received successfully");

        console.log("Job ID:", jobId);

        console.log("Received trades:", trades.length);

        console.log(
            "New records inserted:",
            result.upsertedCount
        );

        console.log("Total records:", totalTrades);

        console.log("--------------------------------");

        // Notify frontend about newly stored trades
        const io = req.app.get("io");

        io.emit("trades:updated", {

            jobId: jobId,

            status: "completed",

            received: trades.length,

            inserted: result.upsertedCount,

            totalTrades: totalTrades,

            lastTimestamp: state.lastTimestamp

        });

        console.log("Socket event emitted: trades:updated");

        // Confirm successful storage to Mock BSE
        res.status(200).json({

            message: "Trades stored successfully",

            received: trades.length,

            inserted: result.upsertedCount,

            totalTrades: totalTrades

        });

    } catch (error) {

        console.error("Webhook failed:", error.message);

        res.status(500).json({
            message: "Unable to store trade records"
        });

    } finally {

        savingTrades = false;

    }
});


// -----------------------------------
// 5. Get trade pull status
// -----------------------------------

router.get("/status", async (req, res) => {

    try {

        const result = await getBSEStatus();

        res.status(result.status).json(result.data);

    } catch (error) {

        res.status(502).json({
            message: "Unable to retrieve BSE status"
        });
    }
});


module.exports = router;