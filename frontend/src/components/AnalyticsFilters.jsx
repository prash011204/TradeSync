import { useState } from "react";

import { Filter, RotateCcw } from "lucide-react";

import {
    getDateRange,
    getISTToday
} from "../utils/dateRanges";


const initialFilters = {
    period: "all",
    from: "",
    to: "",
    symbol: "all",
    client: "all",
    search: ""
};


function AnalyticsFilters({
    options,
    onApply
}) {

    const [filters, setFilters] = useState(initialFilters);

    const [error, setError] = useState("");


    function handleChange(event) {

        const { name, value } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: value
        }));

        setError("");

    }


    function handleApply(event) {

        event.preventDefault();

        try {

            const dates = getDateRange(
                filters.period,
                filters.from,
                filters.to
            );

            onApply({

                ...dates,

                symbol: filters.symbol,

                client: filters.client,

                search: filters.search.trim()

            });

            setError("");

        } catch (err) {

            setError(err.message);

        }

    }


    function handleReset() {

        setFilters(initialFilters);

        setError("");

        onApply({});

    }


    return (

        <form
            className="analytics-filter-panel"
            onSubmit={handleApply}
        >

            <div className="filter-heading">

                <Filter size={20} />

                <h3>Trade Filters</h3>

            </div>


            <div className="filter-grid">

                <label className="filter-field">

                    <span>Reporting Period</span>

                    <select
                        name="period"
                        value={filters.period}
                        onChange={handleChange}
                    >

                        <option value="all">All Time</option>

                        <option value="today">Today</option>

                        <option value="yesterday">Yesterday</option>

                        <option value="last7days">Last 7 Days</option>

                        <option value="currentMonth">Current Month</option>

                        <option value="previousMonth">Previous Month</option>

                        <option value="currentYear">Current Year</option>

                        <option value="previousYear">Previous Year</option>

                        <option value="custom">Custom Date Range</option>

                    </select>

                </label>


                <label className="filter-field">

                    <span>Stock Symbol</span>

                    <select
                        name="symbol"
                        value={filters.symbol}
                        onChange={handleChange}
                    >

                        <option value="all">All Symbols</option>

                        {options.symbols.map(symbol => (

                            <option key={symbol} value={symbol}>

                                {symbol}

                            </option>

                        ))}

                    </select>

                </label>


                <label className="filter-field">

                    <span>Client</span>

                    <select
                        name="client"
                        value={filters.client}
                        onChange={handleChange}
                    >

                        <option value="all">All Clients</option>

                        {options.clients.map(client => (

                            <option key={client} value={client}>

                                {client}

                            </option>

                        ))}

                    </select>

                </label>


                <label className="filter-field">

                    <span>Search Trades</span>

                    <input
                        name="search"
                        type="text"
                        value={filters.search}
                        onChange={handleChange}
                        placeholder="Trade ID, client or symbol"
                        maxLength={100}
                    />

                </label>

            </div>


            {filters.period === "custom" && (

                <div className="custom-date-grid">

                    <label className="filter-field">

                        <span>From Date</span>

                        <input
                            type="date"
                            name="from"
                            value={filters.from}
                            onChange={handleChange}
                            max={filters.to || getISTToday()}
                            required
                        />

                    </label>


                    <label className="filter-field">

                        <span>To Date</span>

                        <input
                            type="date"
                            name="to"
                            value={filters.to}
                            onChange={handleChange}
                            min={filters.from || undefined}
                            max={getISTToday()}
                            required
                        />

                    </label>

                </div>

            )}


            {error && (

                <p className="filter-error">{error}</p>

            )}


            <div className="filter-actions">

                <button
                    type="button"
                    className="secondary-button"
                    onClick={handleReset}
                >

                    <RotateCcw size={16} />

                    Reset Filters

                </button>


                <button
                    type="submit"
                    className="primary-button"
                >

                    <Filter size={16} />

                    Apply Filters

                </button>

            </div>

        </form>

    );

}

export default AnalyticsFilters;