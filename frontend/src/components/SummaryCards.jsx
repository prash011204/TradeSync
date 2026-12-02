import {
    Database,
    Activity,
    Clock
} from "lucide-react";

import {
    formatDate,
    formatTime,
    formatNumber
} from "../utils/formatters";

function SummaryCards({
    totalTrades,
    status,
    lastTimestamp
}) {

    const statusLabels = {
        idle: "Idle",
        processing: "Processing",
        delivering: "Saving Trades",
        completed: "Completed",
        failed: "Failed",
        recovery_required: "Recovery Required",
        unknown: "Unknown",
        loading: "Loading"
    };

    return (
        <div className="summary-grid">

            <div className="summary-card">

                <div className="card-heading">
                    <span>Total Trades</span>
                    <Database size={21} />
                </div>

                <h2>{formatNumber(totalTrades)}</h2>

                <p>Successfully stored records</p>

            </div>

            <div className="summary-card">

                <div className="card-heading">
                    <span>Pull Status</span>
                    <Activity size={21} />
                </div>

                <h2 className={`status-${status}`}>
                    {statusLabels[status] || status}
                </h2>

                <p>Current synchronization status</p>

            </div>

            <div className="summary-card">

                <div className="card-heading">
                    <span>Latest Trade</span>
                    <Clock size={21} />
                </div>

                <h2>{formatDate(lastTimestamp)}</h2>

                <p>
                    {lastTimestamp
                        ? `${formatTime(lastTimestamp)} IST`
                        : "—"}
                </p>

            </div>

        </div>
    );

}

export default SummaryCards;