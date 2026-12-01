const mongoose = require("mongoose");

const syncStateSchema = new mongoose.Schema({

    _id: {
        type: String
    },

    lastTimestamp: {
        type: Date,
        required: true
    },

    lastJobId: {
        type: String,
        default: null
    }

}, {
    versionKey: false
});

module.exports = mongoose.model(
    "SyncState",
    syncStateSchema
);