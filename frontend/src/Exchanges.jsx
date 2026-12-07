import React, { useEffect, useState } from "react";
import ReviewForm from "./ReviewForm";

const API = "http://localhost:3000/api/exchanges";

function Exchanges() {
  const [requests, setRequests] = useState([]);
  const [activeExchanges, setActiveExchanges] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("received");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const token = localStorage.getItem("token");

  const fetchExchanges = async () => {
    setLoading(true);

    try {
      if (!token) {
        setMessage("Please log in first.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [receivedResponse, activeResponse, historyResponse] =
        await Promise.all([
          fetch(`${API}/received`, { headers }),
          fetch(`${API}/active`, { headers }),
          fetch(`${API}/history`, { headers })
        ]);

      if (
        !receivedResponse.ok ||
        !activeResponse.ok ||
        !historyResponse.ok
      ) {
        throw new Error("Could not load exchanges.");
      }

      const receivedData = await receivedResponse.json();
      const activeData = await activeResponse.json();
      const historyData = await historyResponse.json();

      setRequests(receivedData);
      setActiveExchanges(activeData);
      setHistory(historyData);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, [token]);

  const updateExchange = async (id, action) => {
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/${id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Action failed.");
      }

      setMessage(data.message);
      await fetchExchanges();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  );

  const displayedRequests =
    activeTab === "received"
      ? pendingRequests
      : activeTab === "active"
      ? activeExchanges
      : history;

  const renderClothing = (item, label) => {
    return (
      <div className="exchange-item">
        <h4>{label}</h4>

        {item?.image && (
          <img
            src={item.image}
            alt={item.description || label}
          />
        )}

        <h3>{item?.description || "Item unavailable"}</h3>
        <p>Category: {item?.category || "-"}</p>
        <p>Size: {item?.size || "-"}</p>
        <p>Condition: {item?.condition || "-"}</p>
      </div>
    );
  };

  return (
    <div className="exchanges-container">
      <h1>My Exchanges</h1>

      <p>
        Give clothes a second life by managing your
        clothing exchanges.
      </p>

      <div className="exchange-tabs">
        <button
          className={activeTab === "received" ? "active" : ""}
          onClick={() => setActiveTab("received")}
        >
          Incoming Requests ({pendingRequests.length})
        </button>

        <button
          className={activeTab === "active" ? "active" : ""}
          onClick={() => setActiveTab("active")}
        >
          Active Exchanges ({activeExchanges.length})
        </button>

        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          Exchange History ({history.length})
        </button>
      </div>

      {message && (
        <p className="exchange-message">{message}</p>
      )}

      {loading ? (
        <p>Loading exchanges...</p>
      ) : displayedRequests.length === 0 ? (
        <div className="exchange-empty">
          <h3>No exchanges found</h3>
          <p>Your clothing exchanges will appear here.</p>
        </div>
      ) : (
        displayedRequests.map((request) => (
          <div
            className="exchange-card"
            key={request._id}
          >
            <div className="exchange-card-header">
              <h3>
                {activeTab === "received"
                  ? `Swap request from ${
                      request.requester?.name || "User"
                    }`
                  : `Exchange between ${
                      request.requester?.name || "User"
                    } and ${
                      request.receiver?.name || "User"
                    }`}
              </h3>

              <span
                className={`exchange-status ${request.status}`}
              >
                {request.status}
              </span>
            </div>

            <div className="exchange-items">
              {renderClothing(
                request.offeredClothing,
                "Offered Item"
              )}

              <div className="swap-symbol">⇄</div>

              {renderClothing(
                request.requestedClothing,
                "Requested Item"
              )}
            </div>

            {request.message && (
              <p>Message: {request.message}</p>
            )}

            <div className="exchange-actions">
              {request.status === "pending" && (
                <>
                  <button
                    className="accept-button"
                    disabled={busy}
                    onClick={() =>
                      updateExchange(request._id, "accept")
                    }
                  >
                    Accept
                  </button>

                  <button
                    className="reject-button"
                    disabled={busy}
                    onClick={() =>
                      updateExchange(request._id, "reject")
                    }
                  >
                    Reject
                  </button>
                </>
              )}

              {request.status === "accepted" && (
                <button
                  className="complete-button"
                  disabled={busy}
                  onClick={() =>
                    updateExchange(request._id, "complete")
                  }
                >
                  Complete Exchange
                </button>
              )}

              {request.status === "completed" && (
                <div className="completed-exchange">
                  <p>Exchange completed successfully.</p>

                  <ReviewForm swapId={request._id} />
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Exchanges;