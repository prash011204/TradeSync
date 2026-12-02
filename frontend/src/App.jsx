import { useState, useEffect, useCallback, useRef } from "react";

import Header from "./components/Header";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";

import CoreDashboard from "./pages/CoreDashboard";
import AdvancedDashboard from "./pages/AdvancedDashboard";

import { getTrades, fetchTrades, getPullStatus } from "./services/api";

import socket from "./services/socket";

import "./App.css";


function App() {

  // ----------------------------------
  // Application states
  // ----------------------------------

  const [activeTab, setActiveTab] = useState("core");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");

  const [job, setJob] = useState({
    status: "loading",
  });

  const [data, setData] = useState({
    trades: [],
    totalTrades: 0,
    currentPage: 1,
    totalPages: 0,
    lastTimestamp: null,
  });


  // Prevent outdated API responses
  const tradeRequestId = useRef(0);
  const statusRequestId = useRef(0);
  const requestInProgress = useRef(false);


  // ----------------------------------
  // Retrieve trade records
  // ----------------------------------

  const loadTrades = useCallback((page = 1) => {

    const requestId = ++tradeRequestId.current;

    return getTrades(page)

      .then((result) => {

        if (requestId === tradeRequestId.current) {
          setData(result);
        }

      })

      .catch((err) => {

        if (requestId === tradeRequestId.current) {
          setError(err.message);
        }

      })

      .finally(() => {

        if (requestId === tradeRequestId.current) {
          setLoading(false);
        }

      });

  }, []);


  // ----------------------------------
  // Retrieve current pull status
  // ----------------------------------

  const loadStatus = useCallback(() => {

    const requestId = ++statusRequestId.current;

    return getPullStatus()

      .then((result) => {

        if (requestId === statusRequestId.current) {
          setJob(result);
        }

      })

      .catch((err) => {

        if (requestId === statusRequestId.current) {

          setJob({
            status: "unknown",
          });

          setError(err.message);

        }

      });

  }, []);


  // ----------------------------------
  // Invalidate pending API responses
  // ----------------------------------

  const invalidateRequests = useCallback(() => {

    tradeRequestId.current++;
    statusRequestId.current++;

  }, []);


  // ----------------------------------
  // Initiate a new trade pull
  // ----------------------------------

  async function handleFetchTrades() {

    if (requestInProgress.current) return;

    requestInProgress.current = true;

    setRequesting(true);
    setError("");

    const requestId = ++statusRequestId.current;

    try {

      const result = await fetchTrades();

      if (requestId === statusRequestId.current) {
        setJob(result);
      }

    } catch (err) {

      setError(err.message);

      await loadStatus();

    } finally {

      setRequesting(false);

      requestInProgress.current = false;

    }

  }


  // ----------------------------------
  // Core Dashboard pagination
  // ----------------------------------

  function handlePageChange(page) {

    setLoading(true);
    setError("");

    loadTrades(page);

  }


  // ----------------------------------
  // Manual data refresh
  // ----------------------------------

  function handleRefresh() {

    setError("");
    setLoading(true);

    loadTrades(1);
    loadStatus();

  }


  // ----------------------------------
  // Socket.IO integration
  // ----------------------------------

  useEffect(() => {

    // Connected or reconnected
    function onConnect() {

      setConnected(true);
      setError("");
      setLoading(true);

      console.log("Socket connected:", socket.id);

      loadTrades(1);
      loadStatus();

    }


    // Disconnected
    function onDisconnect() {

      setConnected(false);

      console.log("Socket disconnected");

    }


    // Connection error
    function onConnectError() {

      setConnected(false);

    }


    // New trade pull started
    function onPullStarted(result) {

      statusRequestId.current++;

      setJob(result);

      console.log("Pull started:", result);

    }


    // New records successfully stored
    function onTradesUpdated(result) {

      statusRequestId.current++;

      setJob(result);
      setError("");
      setLoading(true);

      console.log("Trades updated:", result);

      // Retrieve updated records.
      // The updated lastTimestamp also triggers
      // automatic Advanced Dashboard updates.
      loadTrades(1);

    }


    // Register Socket.IO event listeners
    socket.on("connect", onConnect);

    socket.on("disconnect", onDisconnect);

    socket.on("connect_error", onConnectError);

    socket.on("pull:started", onPullStarted);

    socket.on("trades:updated", onTradesUpdated);


    // Retrieve existing records immediately
    loadTrades(1);

    loadStatus();


    // Establish shared Socket.IO connection
    socket.connect();


    // Cleanup event listeners
    return () => {

      socket.off("connect", onConnect);

      socket.off("disconnect", onDisconnect);

      socket.off("connect_error", onConnectError);

      socket.off("pull:started", onPullStarted);

      socket.off("trades:updated", onTradesUpdated);

      socket.disconnect();

      invalidateRequests();

    };

  }, [loadTrades, loadStatus, invalidateRequests]);


  // ----------------------------------
  // Render the application
  // ----------------------------------

  return (

    <div className="app">

      {/* Shared header */}

      <Header connected={connected} />


      {/* Dashboard navigation */}

      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />


      {/* Dashboard content */}

      {activeTab === "core" ? (

        <CoreDashboard
          data={data}
          job={job}
          connected={connected}
          loading={loading}
          requesting={requesting}
          error={error}
          onFetch={handleFetchTrades}
          onPageChange={handlePageChange}
          onRefresh={handleRefresh}
        />

      ) : (

        <AdvancedDashboard
          lastTimestamp={data.lastTimestamp}
          connected={connected}
        />

      )}


      {/* Shared footer */}

      <Footer />

    </div>

  );

}

export default App;