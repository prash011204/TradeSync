import {
    Database,
    IndianRupee,
    Layers,
    Users,
    Activity,
    ChartNoAxesCombined
} from "lucide-react";

import {
    formatCurrency,
    formatNumber
} from "../utils/formatters";


function AnalyticsCards({ summary }) {

    const cards = [

        {
            title: "Total Trades",
            value: formatNumber(summary.totalTrades),
            icon: Database,
            description: "Matching trade records"
        },

        {
            title: "Total Trade Value",
            value: formatCurrency(summary.totalTradeValue),
            icon: IndianRupee,
            description: "Total trading turnover"
        },

        {
            title: "Total Quantity",
            value: formatNumber(summary.totalQuantity),
            icon: Layers,
            description: "Total shares traded"
        },

        {
            title: "Unique Clients",
            value: formatNumber(summary.uniqueClients),
            icon: Users,
            description: "Distinct trading clients"
        },

        {
            title: "Unique Symbols",
            value: formatNumber(summary.uniqueSymbols),
            icon: ChartNoAxesCombined,
            description: "Distinct traded stocks"
        },

        {
            title: "Average Trade Value",
            value: formatCurrency(summary.averageTradeValue),
            icon: Activity,
            description: "Average value per trade"
        }

    ];


    return (

        <div className="analytics-summary-grid">

            {cards.map(card => {

                const Icon = card.icon;

                return (

                    <div
                        className="summary-card analytics-card"
                        key={card.title}
                    >

                        <div className="card-heading">

                            <span>{card.title}</span>

                            <Icon size={21} />

                        </div>

                        <h2>{card.value}</h2>

                        <p>{card.description}</p>

                    </div>

                );

            })}

        </div>

    );

}

export default AnalyticsCards;