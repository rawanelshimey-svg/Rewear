import React, { useEffect, useState } from "react";
import ReviewForm from "./ReviewForm";
import SentRequests from "./SentRequests";
import { useLocation } from "react-router-dom";
import { useLanguage } from "./LanguageContext";
import { translations } from "./translations";

const API = "http://localhost:3000/api/exchanges";

function Exchanges() {
  const { language, isArabic } = useLanguage();
  const t = translations[language];

  const [requests, setRequests] = useState([]);
  const [activeExchanges, setActiveExchanges] = useState([]);
  const [history, setHistory] = useState([]);
  const { search } = useLocation();
  const [activeTab, setActiveTab] = useState(
    new URLSearchParams(search).get("tab") === "sent" ? "sent" : "received"
  );

  useEffect(() => {
    if (new URLSearchParams(search).get("tab") === "sent") setActiveTab("sent");
  }, [search]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const token = localStorage.getItem("token");

  const fetchExchanges = async () => {
    setLoading(true);

    try {
      if (!token) {
        setMessage(t.pleaseLogin);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [
        receivedResponse,
        activeResponse,
        historyResponse
      ] = await Promise.all([
        fetch(`${API}/received`, { headers }),
        fetch(`${API}/active`, { headers }),
        fetch(`${API}/history`, { headers })
      ]);

      if (
        !receivedResponse.ok ||
        !activeResponse.ok ||
        !historyResponse.ok
      ) {
        throw new Error("LOAD_FAILED");
      }

      const receivedData = await receivedResponse.json();
      const activeData = await activeResponse.json();
      const historyData = await historyResponse.json();

      setRequests(receivedData);
      setActiveExchanges(activeData);
      setHistory(historyData);
      setMessage("");

    } catch (error) {
      setMessage(t.couldNotLoadExchanges);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, [token, language]);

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
        throw new Error("ACTION_FAILED");
      }

      const successMessages = {
        accept: t.requestAccepted,
        reject: t.requestRejected,
        complete: t.exchangeMarkedCompleted
      };

      setMessage(successMessages[action] || t.success);

      await fetchExchanges();

    } catch (error) {
      setMessage(t.exchangeActionFailed);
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

        <h3>
          {item?.description || t.itemUnavailable}
        </h3>

        <p>
          {t.category}: {item?.category || "-"}
        </p>

        <p>
          {t.size}: {item?.size || "-"}
        </p>

        <p>
          {t.condition}: {item?.condition || "-"}
        </p>
      </div>
    );
  };

  const getExchangeTitle = (request) => {
    if (activeTab === "received") {
      return t.swapRequestFrom.replace(
        "{name}",
        request.requester?.name || "User"
      );
    }

    return t.exchangeBetween
      .replace(
        "{requester}",
        request.requester?.name || "User"
      )
      .replace(
        "{receiver}",
        request.receiver?.name || "User"
      );
  };

  return (
    <div
      className="exchanges-container"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <h1>{t.exchanges}</h1>

      <p>{t.exchangesIntro}</p>

      <div className="exchange-tabs">
        <button
          className={activeTab === "sent" ? "active" : ""}
          onClick={() => setActiveTab("sent")}
        >
          {isArabic ? "الطلبات المرسلة" : "Sent Requests"}
        </button>
        <button
          className={activeTab === "received" ? "active" : ""}
          onClick={() => setActiveTab("received")}
        >
          {t.incomingRequests} ({pendingRequests.length})
        </button>

        <button
          className={activeTab === "active" ? "active" : ""}
          onClick={() => setActiveTab("active")}
        >
          {t.activeExchanges} ({activeExchanges.length})
        </button>

        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          {t.exchangeHistory} ({history.length})
        </button>
      </div>

      {activeTab !== "sent" && message && (
        <p className="exchange-message">
          {message}
        </p>
      )}

      {activeTab === "sent" ? (
        <SentRequests />
      ) : loading ? (
        <p>{t.loadingExchanges}</p>
      ) : displayedRequests.length === 0 ? (
        <div className="exchange-empty">
          <h3>{t.noExchanges}</h3>
          <p>{t.exchangeEmpty}</p>
        </div>
      ) : (
        displayedRequests.map((request) => (
          <div
            className="exchange-card"
            key={request._id}
          >
            <div className="exchange-card-header">
              <h3>{getExchangeTitle(request)}</h3>

              <span
                className={`exchange-status ${request.status}`}
              >
                {t[request.status] || request.status}
              </span>
            </div>

            <div className="exchange-items">
              {renderClothing(
                request.offeredClothing,
                t.offeredItem
              )}

              <div className="swap-symbol">⇄</div>

              {renderClothing(
                request.requestedClothing,
                t.requestedItem
              )}
            </div>

            {request.message && (
              <p>
                {t.message}: {request.message}
              </p>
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
                    {t.accept}
                  </button>

                  <button
                    className="reject-button"
                    disabled={busy}
                    onClick={() =>
                      updateExchange(request._id, "reject")
                    }
                  >
                    {t.reject}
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
                  {t.completeExchange}
                </button>
              )}

              {request.status === "completed" && (
                <div className="completed-exchange">
                  <p>{t.exchangeCompleted}</p>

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
