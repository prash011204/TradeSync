// Format date in IST
export function formatDate(timestamp) {

    if (!timestamp) return "—";

    return new Date(timestamp).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata"
        }
    );

}


// Format time in IST
export function formatTime(timestamp) {

    if (!timestamp) return "—";

    return new Date(timestamp).toLocaleTimeString(
        "en-IN",
        {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: "Asia/Kolkata"
        }
    ).toUpperCase();

}


// Format Indian currency
export function formatCurrency(value) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(value);

}


// Format Indian numbers
export function formatNumber(value) {

    return Number(value).toLocaleString("en-IN");

}