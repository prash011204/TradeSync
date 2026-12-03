# TradeSync — Setup Instructions

## 1. Prerequisites

- Node.js 24.x and npm
- MongoDB Community Server
- Git

## 2. Clone the Repository

Copy the HTTPS repository URL from GitHub's **Code** button.

```bash
git clone <repository-url>
cd TradeSync
```

Replace `https://github.com/prash011204/TradeSync` with the copied URL.

## 3. Install Dependencies

Run these commands from the project root:

```bash
cd mock-bse
npm ci
cd ..

cd backend
npm ci
cd ..

cd frontend
npm ci
cd ..
```

## 4. Configure Environment Variables

Create a `.env` file in each of the three folders using the corresponding `.env.example` file as a template.

**mock-bse/.env**

```env
PORT=5001
TRADE_BATCH_SIZE=2000
TRADE_PULL_DELAY_MS=900000
WEBHOOK_URL=http://localhost:5000/api/bse/callback
WEBHOOK_SECRET=your_local_secret
```

**backend/.env**

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bse_trades_db
MOCK_BSE_URL=http://localhost:5001
WEBHOOK_SECRET=your_local_secret
INITIAL_TRADE_COUNT=2000
TRADE_BATCH_SIZE=2000
```

**frontend/.env**

```env
VITE_BACKEND_URL=http://localhost:5000
```

Use the same private `WEBHOOK_SECRET` in both server configuration files. The default processing delay is 15 minutes. Do not commit `.env` files.

## 5. Start MongoDB and Seed the Database

Ensure MongoDB is running locally on port `27017`. On Windows, if installed as a service, run `Get-Service MongoDB` in PowerShell to check its status. If stopped, run `Start-Service MongoDB` in an Administrator PowerShell.

From the project root, initialize the database:

```bash
cd backend
npm run seed
cd ..
```

This creates the initial 2,000 simulated trade records on first setup.

## 6. Run the Application

Open three separate terminals from the project root.

**Terminal 1 — Mock BSE API**

```bash
cd mock-bse
npm start
```

**Terminal 2 — Main Backend**

```bash
cd backend
npm start
```

**Terminal 3 — React Frontend**

```bash
cd frontend
npm run dev
```

Keep MongoDB and all three servers running.

## 7. Open the Dashboard

Visit [http://localhost:5173](http://localhost:5173) in your browser.

| Service | Address |
| --- | --- |
| Frontend | http://localhost:5173 |
| Main Backend | http://localhost:5000 |
| Mock BSE API | http://localhost:5001 |

The dashboard initially displays 2,000 seeded trades on a fresh database. Click **Fetch New Trades** to initiate a pull. New records appear automatically after the configured 15-minute processing delay.
