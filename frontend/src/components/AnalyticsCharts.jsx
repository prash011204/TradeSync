import { useState } from "react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import {
    formatCurrency,
    formatNumber
} from "../utils/formatters";


function AnalyticsCharts({ trends, symbols }) {

    const [metric, setMetric] = useState("totalTrades");


    const metricLabels = {

        totalTrades: "Total Trades",

        totalQuantity: "Total Quantity",

        totalTradeValue: "Total Trade Value"

    };


    function formatMetric(value) {

        return metric === "totalTradeValue"

            ? formatCurrency(value)

            : formatNumber(value);

    }


    function compactNumber(value) {

        return new Intl.NumberFormat("en-IN", {

            notation: "compact",

            maximumFractionDigits: 1

        }).format(value);

    }


    return (

        <div className="analytics-charts-grid">

            {/* Daily trading activity */}

            <section className="chart-card">

                <div className="chart-heading">

                    <div>

                        <h3>Daily Trading Activity</h3>

                        <p>Trading activity over time</p>

                    </div>

                    <select
                        aria-label="Chart metric"
                        value={metric}
                        onChange={event =>
                            setMetric(event.target.value)
                        }
                    >

                        <option value="totalTrades">
                            Total Trades
                        </option>

                        <option value="totalQuantity">
                            Total Quantity
                        </option>

                        <option value="totalTradeValue">
                            Trade Value
                        </option>

                    </select>

                </div>


                {trends.length > 0 ? (

                    <ResponsiveContainer
                        width="100%"
                        height={320}
                    >

                        <BarChart data={trends}>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="date"
                                tick={{ fontSize: 11 }}
                            />

                            <YAxis
                                tickFormatter={compactNumber}
                                tick={{ fontSize: 11 }}
                            />

                            <Tooltip
                                formatter={value => [
                                    formatMetric(value),
                                    metricLabels[metric]
                                ]}
                            />

                            <Bar
                                dataKey={metric}
                                fill="#315c85"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={65}
                            />

                        </BarChart>

                    </ResponsiveContainer>

                ) : (

                    <div className="empty-chart">
                        No matching trading activity.
                    </div>

                )}

            </section>


            {/* Top stock symbols */}

            <section className="chart-card">

                <div className="chart-heading">

                    <div>

                        <h3>Top Traded Symbols</h3>

                        <p>Ranked by number of trades</p>

                    </div>

                </div>


                {symbols.length > 0 ? (

                    <ResponsiveContainer
                        width="100%"
                        height={320}
                    >

                        <BarChart
                            data={symbols}
                            layout="vertical"
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                                horizontal={false}
                            />

                            <XAxis
                                type="number"
                                allowDecimals={false}
                                tick={{ fontSize: 11 }}
                            />

                            <YAxis
                                type="category"
                                dataKey="symbol"
                                width={90}
                                tick={{ fontSize: 11 }}
                            />

                            <Tooltip
                                formatter={value => [
                                    formatNumber(value),
                                    "Total Trades"
                                ]}
                            />

                            <Bar
                                dataKey="totalTrades"
                                fill="#315c85"
                                radius={[0, 4, 4, 0]}
                                maxBarSize={24}
                            />

                        </BarChart>

                    </ResponsiveContainer>

                ) : (

                    <div className="empty-chart">
                        No matching stock symbols.
                    </div>

                )}

            </section>

        </div>

    );

}

export default AnalyticsCharts;