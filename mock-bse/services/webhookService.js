async function sendTrades(jobId, trades) {

    const response = await fetch(
        process.env.WEBHOOK_URL,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "x-webhook-secret": process.env.WEBHOOK_SECRET
            },

            body: JSON.stringify({
                jobId: jobId,
                status: "completed",
                recordCount: trades.length,
                trades: trades
            }),

            signal: AbortSignal.timeout(25000)
        }
    );

    if (response.status !== 200) {

        throw new Error(
            `Webhook failed: HTTP ${response.status}`
        );
    }

    console.log("Webhook delivered successfully");
}


module.exports = { sendTrades };