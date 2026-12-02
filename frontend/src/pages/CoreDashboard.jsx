import {
    RefreshCw,
    Download,
    AlertCircle
} from "lucide-react";

import SummaryCards from "../components/SummaryCards";
import PullStatus from "../components/PullStatus";
import TradeTable from "../components/TradeTable";
import Pagination from "../components/Pagination";


function CoreDashboard({
    data,
    job,
    connected,
    loading,
    requesting,
    error,
    onFetch,
    onPageChange,
    onRefresh
}) {

    const status = job.status;

    const processing =
        status === "processing" ||
        status === "delivering";

    const canFetch =
        connected &&
        !requesting &&
        data.totalTrades > 0 &&
        ["idle", "completed"].includes(status);


    return (
        <main className="dashboard">

            {/* Dashboard heading */}

            <div className="dashboard-heading">

                <div>
                    <h2>Trades Overview</h2>

                    <p>
                        Monitor and synchronize exchange trades.
                    </p>
                </div>

                <button
                    className="primary-button"
                    disabled={!canFetch}
                    onClick={onFetch}
                >

                    {requesting || processing
                        ? <RefreshCw size={18} className="spin" />
                        : <Download size={18} />}

                    {requesting
                        ? "Requesting..."
                        : processing
                            ? "Processing..."
                            : "Fetch Trades"}

                </button>

            </div>


            {/* Error message */}

            {error && (

                <div className="error-banner">

                    <AlertCircle size={20} />

                    {error}

                </div>

            )}


            {/* Connection warning */}

            {!connected && (

                <div className="warning-banner">

                    Real-time connection unavailable.
                    Attempting to reconnect.

                </div>

            )}


            {/* Summary cards */}

            <SummaryCards

                totalTrades={data.totalTrades}

                status={status}

                lastTimestamp={data.lastTimestamp}

            />


            {/* Processing status */}

            <PullStatus job={job} />


            {/* Trade records */}

            <section className="table-card">

                <div className="table-heading">

                    <div>

                        <h3>Trade Records</h3>

                        <p>
                            Latest successfully stored trades
                        </p>

                    </div>

                    <button
                        className="secondary-button"
                        onClick={onRefresh}
                        disabled={loading}
                    >

                        <RefreshCw size={16} />

                        Refresh Data

                    </button>

                </div>


                <TradeTable

                    trades={data.trades}

                    loading={loading}

                />


                <Pagination

                    page={data.currentPage}

                    totalPages={data.totalPages}

                    totalTrades={data.totalTrades}

                    loading={loading}

                    onPageChange={onPageChange}

                />

            </section>

        </main>
    );

}

export default CoreDashboard;