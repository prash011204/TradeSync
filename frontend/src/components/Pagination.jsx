import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight
} from "lucide-react";

import { formatNumber } from "../utils/formatters";

function Pagination({
    page,
    totalPages,
    totalTrades,
    onPageChange,
    loading
}) {

    const start = totalTrades === 0
        ? 0
        : (page - 1) * 25 + 1;

    const end = Math.min(page * 25, totalTrades);


    return (
        <div className="pagination">

            <p>
                Showing {formatNumber(start)}–
                {formatNumber(end)} of{" "}
                {formatNumber(totalTrades)} trades
            </p>

            <div className="pagination-buttons">

                <button
                    title="First page"
                    aria-label="First page"
                    disabled={page <= 1 || loading}
                    onClick={() => onPageChange(1)}
                >
                    <ChevronsLeft size={18} />
                </button>


                <button
                    title="Previous page"
                    aria-label="Previous page"
                    disabled={page <= 1 || loading}
                    onClick={() => onPageChange(page - 1)}
                >
                    <ChevronLeft size={18} />
                </button>


                <span>
                    Page {page} of {Math.max(1, totalPages)}
                </span>


                <button
                    title="Next page"
                    aria-label="Next page"
                    disabled={page >= totalPages || loading}
                    onClick={() => onPageChange(page + 1)}
                >
                    <ChevronRight size={18} />
                </button>


                <button
                    title="Last page"
                    aria-label="Last page"
                    disabled={page >= totalPages || loading}
                    onClick={() => onPageChange(totalPages)}
                >
                    <ChevronsRight size={18} />
                </button>

            </div>

        </div>
    );

}

export default Pagination;