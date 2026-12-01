require("dotenv").config();

const express = require("express");

const app = express();

app.use(express.json({ limit: "5mb" }));


app.post("/api/bse/callback", (req, res) => {

    if (
        req.headers["x-webhook-secret"] !==
        process.env.WEBHOOK_SECRET
    ) {

        return res.status(401).json({
            message: "Invalid webhook secret"
        });
    }

    const { jobId, trades } = req.body;

    if (!Array.isArray(trades)) {

        return res.status(400).json({
            message: "Invalid trade data"
        });
    }

    console.log("Webhook received");

    console.log("Job ID:", jobId);

    console.log("Total trades:", trades.length);

    console.log("First trade:", trades[0]);

    console.log("Last trade:", trades[trades.length - 1]);

    res.status(200).json({
        message: "Test data received successfully",
        received: trades.length
    });
});


app.listen(5000, () => {

    console.log("Test receiver running on port 5000");

});