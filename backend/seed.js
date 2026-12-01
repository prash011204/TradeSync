require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./config/db");
const Trade = require("./models/Trade");
const SyncState = require("./models/SyncState");

const {
    generateTrades
} = require("../mock-bse/services/tradeGenerator");


async function seedTrades() {

    try {

        await connectDB();

        await Trade.init();

        // Check whether initial data already exists
        const existingState = await SyncState.findById(
            "trades"
        );

        if (existingState) {

            console.log("Database is already initialized");

            console.log(
                "Total records:",
                await Trade.countDocuments()
            );

            return;
        }

        // Prevent accidental seeding over unrelated data
        const existingTrade = await Trade.exists({
            tradeId: {
                $not: /^TR-INITIAL-\d+$/
            }
        });

        if (existingTrade) {
            throw new Error(
                "Existing trade data found without sync state"
            );
        }

        const count = Number(
            process.env.INITIAL_TRADE_COUNT || 2000
        );

        // Initial dataset ends one hour before current time
        const endTime = Date.now() - 60 * 60 * 1000;

        // Initial dataset covers the preceding 24 hours
        const startTime = endTime - 24 * 60 * 60 * 1000;

        const trades = generateTrades(
            startTime,
            endTime,
            count,
            "INITIAL"
        );

        // Insert or update initial records safely
        const operations = trades.map(trade => ({

            updateOne: {

                filter: {
                    tradeId: trade.tradeId
                },

                update: {
                    $set: trade
                },

                upsert: true
            }

        }));

        await Trade.bulkWrite(operations);

        // Record the last successful timestamp
        await SyncState.create({

            _id: "trades",

            lastTimestamp: new Date(endTime),

            lastJobId: null

        });

        console.log("Initial data inserted successfully");

        console.log("Total records:", trades.length);

    } catch (error) {

        console.error("Seeding failed:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }
}

seedTrades();