const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const {
    generateTrades,
    formatIST
} = require("./tradeGenerator");

const { sendTrades } = require("./webhookService");


// Temporary dataset location
const filePath = path.join(
    __dirname,
    "../data/trades.json"
);


// Configuration
const batchSize = Number(process.env.TRADE_BATCH_SIZE);

const processingDelay = Number(
    process.env.TRADE_PULL_DELAY_MS
);


// Current processing job
let currentJob = null;


// Read temporary trade records
function readTrades() {

    const data = fs.readFileSync(filePath, "utf8");

    return JSON.parse(data);
}


// Save records to JSON file
function saveTrades(trades) {

    fs.writeFileSync(
        filePath,
        JSON.stringify(trades, null, 4)
    );
}


// Return current job status
function getStatus() {

    if (!currentJob) {

        return {
            status: readTrades().length > 0
                ? "recovery_required"
                : "idle"
        };
    }

    return { ...currentJob };
}


// Deliver generated trades to main backend
async function deliverTrades() {

    currentJob.status = "delivering";

    try {

        const trades = readTrades();

        await sendTrades(currentJob.jobId, trades);

        // Clear JSON only after successful delivery
        saveTrades([]);

        currentJob.status = "completed";

        currentJob.completedAt = formatIST(Date.now());

        delete currentJob.error;

        console.log("Trade pull completed successfully");

        console.log("Temporary JSON file cleared");

    } catch (error) {

        currentJob.status = "failed";

        currentJob.error = error.message;

        console.error("Trade delivery failed:", error.message);

        console.log("JSON data preserved for retry");
    }
}


// Start a new trade pull
function startTradePull(startTime, requestTime) {

    const jobId = randomUUID();

    // Generate the new batch
    const trades = generateTrades(
        startTime,
        requestTime,
        batchSize,
        jobId
    );

    // Temporarily store generated records
    saveTrades(trades);

    currentJob = {

        jobId: jobId,

        status: "processing",

        from: formatIST(startTime),

        requestedAt: formatIST(requestTime),

        expectedCompletion: formatIST(
            requestTime + processingDelay
        ),

        recordCount: trades.length

    };

    console.log("New trade pull initiated");

    console.log("Generated records:", trades.length);

    console.log("Request time:", currentJob.requestedAt);

    console.log(
        "Expected completion:",
        currentJob.expectedCompletion
    );

    // Calculate remaining time from original request
    const remainingDelay = Math.max(
        0,
        requestTime + processingDelay - Date.now()
    );

    // Wait asynchronously for the processing delay
    setTimeout(deliverTrades, remainingDelay);

    return { ...currentJob };
}


// Retry a failed webhook delivery
function retryDelivery() {

    deliverTrades();

    return getStatus();
}


module.exports = {
    startTradePull,
    getStatus,
    retryDelivery
};