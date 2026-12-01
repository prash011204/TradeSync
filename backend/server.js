require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const Trade = require("./models/Trade");

const tradeRoutes = require("./routes/tradeRoutes");

const app = express();

const PORT = process.env.PORT || 5000;


// Middleware
app.use(cors());

app.use(express.json({ limit: "5mb" }));


// Register API routes
app.use("/api", tradeRoutes);


// Start backend server
async function startServer() {

    try {

        if (!process.env.WEBHOOK_SECRET) {
            throw new Error("Webhook secret is missing");
        }

        await connectDB();

        // Ensure the unique trade ID index is created
        await Trade.init();

        app.listen(PORT, () => {

            console.log("--------------------------------");

            console.log("Main Backend Started");

            console.log(`Server: http://localhost:${PORT}`);

            console.log(
                "Mock BSE:",
                process.env.MOCK_BSE_URL
            );

            console.log("--------------------------------");

        });

    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();