require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const Trade = require("./models/Trade");
const tradeRoutes = require("./routes/tradeRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();

const PORT = process.env.PORT || 5000;


// Create HTTP server
const server = http.createServer(app);


// Initialize Socket.IO
const io = new Server(server, {

    cors: {
        origin: "*"
    },

    transports: ["websocket"]

});


// Make Socket.IO available inside API routes
app.set("io", io);


// Handle Socket.IO connections
io.on("connection", (socket) => {

    console.log("Socket connected:", socket.id);

    socket.on("disconnect", () => {

        console.log("Socket disconnected:", socket.id);

    });

});


// Middleware
app.use(cors());

app.use(express.json({ limit: "5mb" }));


// Register API routes
app.use("/api", tradeRoutes);

app.use("/api/analytics", analyticsRoutes);

// Start backend server
async function startServer() {

    try {

        if (!process.env.WEBHOOK_SECRET) {

            throw new Error("Webhook secret is missing");

        }

        await connectDB();

        await Trade.init();

        server.listen(PORT, () => {

            console.log("--------------------------------");

            console.log("Main Backend Started");

            console.log(`Server: http://localhost:${PORT}`);

            console.log("Mock BSE:", process.env.MOCK_BSE_URL);

            console.log("Socket.IO enabled");

            console.log("--------------------------------");

        });

    } catch (error) {

        console.error("Server startup failed:", error.message);

        process.exit(1);

    }
}

startServer();