import {
    useState,
    useEffect
} from "react";

import { RefreshCw, AlertCircle } from "lucide-react";

import AnalyticsFilters from "../components/AnalyticsFilters";

import AnalyticsCards from "../components/AnalyticsCards";

import AnalyticsCharts from "../components/AnalyticsCharts";

import TradeTable from "../components/TradeTable";

import Pagination from "../components/Pagination";

import {
    getTrades,
    getAnalyticsSummary,
    getAnalyticsTrends,
    getAnalyticsSymbols,
    getAnalyticsFilters
} from "../services/api";


function AdvancedDashboard({
    lastTimestamp,
    connected
}) {

    const [filters, setFilters] = useState({});

    const [page, setPage] = useState(1);

    const [refreshVersion, setRefreshVersion] = useState(0);

    const [result, setResult] = useState(null);


    // Identify the currently requested dataset
    const requestKey = JSON.stringify({

        filters,

        page,

        lastTimestamp,

        connected,

        refreshVersion

    });


    const loading = result?.key !== requestKey;


    // Retrieve analytics and filtered trade records
    useEffect(() => {

        let cancelled = false;


        Promise.all([

            getAnalyticsSummary(filters),

            getAnalyticsTrends(filters),

            getAnalyticsSymbols(filters),

            getAnalyticsFilters(),

            getTrades(page, 25, filters)

        ])

        .then(([summary, trends, symbols, options, table]) => {

            if (cancelled) return;


            setResult({

                key: requestKey,

                summary,

                trends,

                symbols,

                options,

                table,

                error: ""

            });

        })

        .catch(error => {

            if (cancelled) return;

            setResult({

                key: requestKey,

                error: error.message

            });

        });


        return () => {

            cancelled = true;

        };


    }, [filters, page, requestKey]);


    // Apply new filters and return to page 1
    function handleApplyFilters(newFilters) {

        setPage(1);

        setFilters(newFilters);

    }


    function handleRefresh() {

        setRefreshVersion(previous => previous + 1);

    }


    const options = result?.options || {
        symbols: [],
        clients: []
    };


    return (

        <main className="dashboard">

            {/* Dashboard heading */}

            <div className="dashboard-heading">

                <div>

                    <h2>Trade Analytics</h2>

                    <p>
                        Analyze trading activity across
                        selected periods and clients.
                    </p>

                </div>


                <button
                    className="secondary-button"
                    onClick={handleRefresh}
                    disabled={loading}
                >

                    <RefreshCw size={18} />

                    Refresh Analytics

                </button>

            </div>


            {!connected && (

                <div className="warning-banner">

                    Real-time connection unavailable.
                    Analytics may not update automatically.

                </div>

            )}


            {/* Date, symbol, client and search filters */}

            <AnalyticsFilters
                options={options}
                onApply={handleApplyFilters}
            />


            {/* Loading state */}

            {loading && (

                <div className="analytics-loading">

                    <RefreshCw size={22} className="spin" />

                    <span>Loading trade analytics...</span>

                </div>

            )}


            {/* Error state */}

            {!loading && result?.error && (

                <div className="error-banner">

                    <AlertCircle size={20} />

                    {result.error}

                </div>

            )}


            {/* Analytics content */}

            {!loading && result?.summary && (

                <>

                    <AnalyticsCards
                        summary={result.summary}
                    />


                    <AnalyticsCharts

                        trends={result.trends}

                        symbols={result.symbols}

                    />


                    <section className="table-card">

                        <div className="table-heading">

                            <div>

                                <h3>Filtered Trade Records</h3>

                                <p>
                                    Trades matching selected filters
                                </p>

                            </div>

                        </div>


                        <TradeTable

                            trades={result.table.trades}

                            loading={false}

                        />


                        <Pagination

                            page={result.table.currentPage}

                            totalPages={result.table.totalPages}

                            totalTrades={result.table.totalTrades}

                            loading={false}

                            onPageChange={setPage}

                        />

                    </section>

                </>

            )}

        </main>

    );

}

export default AdvancedDashboard;