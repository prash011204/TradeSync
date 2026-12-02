// Convert date into YYYY-MM-DD format
function formatISODate(date) {

    return date.toISOString().slice(0, 10);

}


// Get the current calendar date in IST
export function getISTToday() {

    const offset = 330 * 60 * 1000;

    return formatISODate(
        new Date(Date.now() + offset)
    );

}


// Calculate predefined date ranges
export function getDateRange(period, from, to) {

    const today = new Date(
        `${getISTToday()}T00:00:00.000Z`
    );

    const year = today.getUTCFullYear();

    const month = today.getUTCMonth();

    const day = today.getUTCDate();

    const todayString = formatISODate(today);


    switch (period) {

        case "all":

            return {};


        case "today":

            return {
                from: todayString,
                to: todayString
            };


        case "yesterday": {

            const yesterday = new Date(
                Date.UTC(year, month, day - 1)
            );

            return {
                from: formatISODate(yesterday),
                to: formatISODate(yesterday)
            };

        }


        case "last7days": {

            const start = new Date(
                Date.UTC(year, month, day - 6)
            );

            return {
                from: formatISODate(start),
                to: todayString
            };

        }


        case "currentMonth":

            return {

                from: formatISODate(
                    new Date(Date.UTC(year, month, 1))
                ),

                to: todayString

            };


        case "previousMonth":

            return {

                from: formatISODate(
                    new Date(Date.UTC(year, month - 1, 1))
                ),

                to: formatISODate(
                    new Date(Date.UTC(year, month, 0))
                )

            };


        case "currentYear":

            return {

                from: `${year}-01-01`,

                to: todayString

            };


        case "previousYear":

            return {

                from: `${year - 1}-01-01`,

                to: `${year - 1}-12-31`

            };


        case "custom":

            if (!from || !to || from > to) {

                throw new Error(
                    "Please select a valid date range."
                );

            }

            return { from, to };


        default:

            return {};

    }

}