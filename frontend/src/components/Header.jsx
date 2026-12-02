import { ChartNoAxesCombined } from "lucide-react";

function Header({ connected }) {

    return (
        <header className="header">

            <div className="brand">

                <div className="brand-icon">
                    <ChartNoAxesCombined size={26} />
                </div>

                <div>
                    <h1>TradeSync</h1>
                    <p>BSE Trade Intelligence Platform</p>
                </div>

            </div>

            <div className="connection-status">

                <span className={
                    connected
                        ? "status-dot connected"
                        : "status-dot disconnected"
                } />

                {connected ? "Connected" : "Disconnected"}

            </div>

        </header>
    );

}

export default Header;