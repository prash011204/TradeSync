require("dotenv").config();

const express = require("express");

const tradeRoutes = require("./routes/tradeRoutes");

const app = express();

const PORT = process.env.PORT || 5001;


// Parse incoming JSON
app.use(express.json());


// Register API routes
app.use("/", tradeRoutes);


// Start server
app.listen(PORT, () => {

    console.log("-----------------------------------");

    console.log("Mock BSE Server Started");

    console.log(`Server: http://localhost:${PORT}`);

    console.log(
        "Batch Size:",
        process.env.TRADE_BATCH_SIZE
    );

    console.log(
        "Processing Delay:",
        process.env.TRADE_PULL_DELAY_MS / 60000,
        "minutes"
    );

    console.log("-----------------------------------");

});