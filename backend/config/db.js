const mongoose = require("mongoose");

async function connectDB() {

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");
    console.log("Database:", mongoose.connection.name);

}

module.exports = connectDB;