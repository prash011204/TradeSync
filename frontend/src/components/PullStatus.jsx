import { useState, useEffect } from "react";

import {
    Clock,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import {
    formatDate,
    formatTime
} from "../utils/formatters";

function PullStatus({ job }) {

    const [now, setNow] = useState(() => Date.now());

    const status = job?.status;

    const processing =
        status === "processing" ||
        status === "delivering";


    // Update countdown locally
    useEffect(() => {

        if (!processing) return;

        const timer = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(timer);

    }, [processing]);


    // Successful completion
    if (status === "completed") {

        return (
            <div className="success-banner">

                <CheckCircle size={21} />

                Latest trade pull completed successfully.

            </div>
        );

    }


    // Failed delivery
    if (
        status === "failed" ||
        status === "recovery_required"
    ) {

        return (
            <div className="error-banner">

                <AlertCircle size={21} />

                Trade pull requires attention.
                Check the Mock BSE server.

            </div>
        );

    }


    // Do not display anything when idle
    if (!processing) return null;


    // Calculate remaining time
    const start = new Date(
        job.requestedAt
    ).getTime();

    const end = new Date(
        job.expectedCompletion
    ).getTime();

    const duration = end - start;

    const remaining = Math.max(0, end - now);

    const seconds = Math.ceil(remaining / 1000);

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;


    // Calculate estimated progress
    const progress = duration > 0

        ? Math.min(
            100,
            Math.max(0, ((now - start) / duration) * 100)
        )

        : 0;


    const countdown =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(remainingSeconds).padStart(2, "0")}`;


    return (
        <div className="processing-banner">

            <div className="processing-heading">

                <div className="inline">

                    <Clock size={21} />

                    <strong>Trade pull in progress</strong>

                </div>

                <strong>
                    {remaining > 0
                        ? countdown
                        : "Awaiting delivery"}
                </strong>

            </div>

            <p>
                Your existing trades remain available
                while new trades are being retrieved.
            </p>

            <div className="progress-track">

                <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                />

            </div>

            <div className="processing-footer">

                <span>
                    Estimated completion:{" "}
                    {formatDate(job.expectedCompletion)}
                    {" "}
                    {formatTime(job.expectedCompletion)}
                    {" IST"}
                </span>

                <span>
                    {Math.round(progress)}% estimated
                </span>

            </div>

        </div>
    );

}

export default PullStatus;