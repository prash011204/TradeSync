import {
    LayoutDashboard,
    ChartNoAxesCombined
} from "lucide-react";

function Navigation({ activeTab, setActiveTab }) {

    return (
        <nav className="navigation">

            <button
                className={
                    activeTab === "core"
                        ? "nav-tab active"
                        : "nav-tab"
                }
                onClick={() => setActiveTab("core")}
            >
                <LayoutDashboard size={18} />
                Core Dashboard
            </button>

            <button
                className={
                    activeTab === "advanced"
                        ? "nav-tab active"
                        : "nav-tab"
                }
                onClick={() => setActiveTab("advanced")}
            >
                <ChartNoAxesCombined size={18} />
                Advanced Dashboard
            </button>

        </nav>
    );

}

export default Navigation;