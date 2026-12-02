import {
    formatDate,
    formatTime,
    formatCurrency,
    formatNumber
} from "../utils/formatters";

function TradeTable({ trades, loading }) {

    return (
        <div className="table-wrapper">

            <table className="trade-table">

                <thead>

                    <tr>
                        <th>Trade ID</th>
                        <th>Client</th>
                        <th>Symbol</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Date</th>
                        <th>Time (IST)</th>
                    </tr>

                </thead>

                <tbody>

                    {trades.map(trade => (

                        <tr key={trade.tradeId}>

                            <td>
                                <span
                                    className="trade-id"
                                    title={trade.tradeId}
                                >
                                    {trade.tradeId}
                                </span>
                            </td>

                            <td>{trade.client}</td>

                            <td className="stock-symbol">
                                {trade.symbol}
                            </td>

                            <td>
                                {formatNumber(trade.quantity)}
                            </td>

                            <td>
                                {formatCurrency(trade.price)}
                            </td>

                            <td>
                                {formatDate(trade.timestamp)}
                            </td>

                            <td>
                                {formatTime(trade.timestamp)}
                            </td>

                        </tr>

                    ))}


                    {trades.length === 0 && (

                        <tr>

                            <td
                                colSpan={7}
                                className="empty-table"
                            >
                                {loading
                                    ? "Loading trade records..."
                                    : "No trade records available."}
                            </td>

                        </tr>

                    )}

                </tbody>

            </table>

        </div>
    );

}

export default TradeTable;