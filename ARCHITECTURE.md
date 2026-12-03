# TradeSync — Architecture Note

## System Architecture

```mermaid
flowchart TD
    UI["React Dashboard"]
    API["Node.js / Express Backend"]
    BSE["Mock BSE API"]
    DB[("MongoDB")]
    JOB["One-time 15-minute delay<br/>Temporary trade batch in trades.json"]

    UI -->|REST: fetch trades / start pull| API
    API -->|Stored trades / HTTP 202| UI
    API -->|Socket.IO: trades:updated| UI
    API -->|GET /getTrades| BSE
    BSE -->|HTTP 202 Accepted| API
    BSE --> JOB
    JOB -->|Webhook: POST /api/bse/callback| API
    API <-->|Read and upsert trades / sync checkpoint| DB
    API -->|HTTP 200 after successful storage| BSE
```

## Why This Design?

- **Asynchronous processing:** The Mock BSE API accepts the request with HTTP 202 and simulates the 15-minute processing delay using a one-time timer. This avoids holding an HTTP connection open beyond the 30-second limit.
- **Persistent storage:** MongoDB stores previously synchronized trades, allowing the dashboard to load existing records immediately, even during an active pull.
- **Webhook delivery:** Once processing completes, the Mock BSE server sends the new trade batch to the backend through a separate HTTP request. Failed deliveries retain the batch for manual retry.
- **Real-time updates:** After successful storage, the backend broadcasts a Socket.IO event over WebSocket. Open dashboards retrieve updated data and re-render automatically, without a page refresh, polling loop or recurring scheduler.
- **Data integrity:** Unique trade IDs, upserts and a synchronization checkpoint prevent duplicate inserts and keep partially synchronized batches out of the dashboard. Concurrent pulls are rejected.

## Assumptions and Limitations

The simulated exchange supports asynchronous acceptance and webhook delivery. A real exchange offering only a synchronous 15-minute HTTP response would require a different upstream integration. Job metadata is held in memory and pending batches are stored in a local JSON file; production deployment would require durable job storage and recovery. Webhook retries are manual.
