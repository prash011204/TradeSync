const express = require("express");

const {
    startTradePull,
    getStatus,
    retryDelivery
} = require("../services/tradeProcessor");

const router = express.Router();


// Start a new trade pull
router.get("/getTrades", (req, res) => {

    try {

        // Capture the exact request time
        const requestTime = Date.now();

        const currentStatus = getStatus().status;

        // Prevent overlapping jobs and data loss
        if (
            currentStatus !== "idle" &&
            currentStatus !== "completed"
        ) {

            return res.status(409).json({
                message: "A previous trade pull is pending",
                status: currentStatus
            });
        }

        // Previous successful trade timestamp
        const from = req.query.from;

        if (!from) {

            return res.status(400).json({
                message: "Previous timestamp is required"
            });
        }

        // Require an explicit timezone
        if (!/(Z|[+-]\d{2}:\d{2})$/.test(from)) {

            return res.status(400).json({
                message: "Timestamp must include a timezone"
            });
        }

        const startTime = new Date(from).getTime();

        // Validate timestamp
        if (
            Number.isNaN(startTime) ||
            startTime >= requestTime
        ) {

            return res.status(400).json({
                message: "Invalid previous timestamp"
            });
        }

        const job = startTradePull(
            startTime,
            requestTime
        );

        // Respond immediately
        return res.status(202).json({

            message: "Trade pull accepted",

            ...job

        });

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            message: "Unable to start trade pull"
        });
    }
});


// Check processing status manually
router.get("/status", (req, res) => {

    res.status(200).json(getStatus());
});


// Check server health
router.get("/health", (req, res) => {

    res.status(200).json({
        message: "Mock BSE server is running"
    });
});


// Retry a failed delivery
router.post("/retry", (req, res) => {

    if (getStatus().status !== "failed") {

        return res.status(409).json({
            message: "No failed delivery available"
        });
    }

    res.status(202).json(retryDelivery());
});


module.exports = router;