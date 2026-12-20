import PublicProfileLink from "../components/PublicProfileLink";

import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";
import React, { useEffect, useState } from "react";
import ReviewForm from "../components/ReviewForm";
import SentRequests from "../components/SentRequests";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../components/context/LanguageContext";
import { translations } from "../assets/data/translations";
import { openPassportCelebration } from "../components/utils/passportAutoOpen";
import "../assets/styles/ExchangeButtonsFix.css";

import {
  GOVERNORATE_STAMPS,
  SPECIAL_STAMPS
} from "../assets/data/cityStamps";

const API = `${REWEAR_API_BASE}/exchanges`;

function getStoredUserId() {
  try {
    const user = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    return String(
      user?._id || user?.id || user?.userId || ""
    );
  } catch {
    return "";
  }
}

function getConfirmationUserId(confirmation) {
  const user = confirmation?.user;

  return String(
    user?._id || user?.id || user || ""
  );
}

function Exchanges() {
  const { language, isArabic } = useLanguage();
  const t = translations[language];

  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [activeExchanges, setActiveExchanges] = useState([]);
  const [history, setHistory] = useState([]);

  const location = useLocation();
  const { search } = location;

  const getTabFromSearch = () => {
    const requestedTab = new URLSearchParams(search).get("tab");

    return ["sent", "received", "active", "history"].includes(requestedTab)
      ? requestedTab
      : "received";
  };

  const [activeTab, setActiveTab] = useState(getTabFromSearch);

  const [selectedDestinations, setSelectedDestinations] =
    useState({});

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const token = localStorage.getItem("token");
  const currentUserId = getStoredUserId();

  useEffect(() => {
    setActiveTab(getTabFromSearch());
  }, [search]);

  // ==========================================
  // LOAD EXCHANGES
  // ==========================================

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

      const destinations = {};

      activeData.forEach((request) => {
        destinations[request._id] =
          request.exchangeDestination || "";
      });

      setSelectedDestinations(destinations);

      setMessage("");

    } catch (error) {
      console.error(error);
      setMessage(t.couldNotLoadExchanges);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, [token, language]);

  // ==========================================
  // ACCEPT OR REJECT REQUEST
  // ==========================================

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
        throw new Error(data.message || "ACTION_FAILED");
      }

      await fetchExchanges();

      const successMessages = {
        accept: t.requestAccepted,
        reject: t.requestRejected
      };

      setMessage(successMessages[action] || t.success);

    } catch (error) {
      console.error(error);
      setMessage(t.exchangeActionFailed);

    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // CONFIRM EXCHANGE DESTINATION
  // ==========================================

  const confirmLocation = async (request) => {
    const destination =
      selectedDestinations[request._id] ||
      request.exchangeDestination ||
      "";

    if (!destination) {
      setMessage(t.selectDestinationError);
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/${request._id}/complete`,
        {
          method: "PATCH",

          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            destination
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "CONFIRM_FAILED");
      }

      if (data.completed === true) {
        const exchangeId = String(data.request?._id || request._id);
        const confirmedDestination = data.request?.exchangeDestination || destination;
        openPassportCelebration(confirmedDestination, exchangeId);
        await fetchExchanges();
        setActiveTab("history");
        setMessage(t.bothParticipantsConfirmed);
        return;
      }

      await fetchExchanges();
      setMessage(t.waitingForOtherConfirmation);

    } catch (error) {
      console.error(error);
      setMessage(t.locationConfirmationFailed);

    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // DESTINATION LABELS
  // ==========================================

  const getDestinationLabel = (destination) => {
    const stamp =
      GOVERNORATE_STAMPS[destination] ||
      SPECIAL_STAMPS[destination];

    if (isArabic) {
      return stamp?.arabic || destination;
    }

    return destination;
  };

  // ==========================================
  // EXCHANGE FILTERING
  // ==========================================

  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  );

  const displayedRequests =
    activeTab === "received"
      ? pendingRequests
      : activeTab === "active"
      ? activeExchanges
      : history;

  // ==========================================
  // CLOTHING DISPLAY + ARABIC VALUE LABELS
  // ==========================================

  const arabicCategoryLabels = {
    Tops: "ملابس علوية",
    Bottoms: "ملابس سفلية",
    Dresses: "فساتين",
    Outerwear: "ملابس خارجية",
    Shoes: "أحذية",
    Accessories: "إكسسوارات"
  };

  const arabicConditionLabels = {
    New: "جديدة",
    "Like New": "كالجديدة",
    Good: "حالة جيدة",
    Fair: "حالة مقبولة"
  };

  const arabicSizeLabels = {
    "One Size": "مقاس واحد",
    Adjustable: "قابل للتعديل",
    Custom: "مقاس مخصص",
    "Not Applicable": "لا ينطبق"
  };

  const translateItemValue = (value, translationsMap) => {
    if (!value) return "-";
    return isArabic ? (translationsMap[value] || value) : value;
  };

  const renderItemDetail = (label, value) => (
    <p
      className="exchange-item-detail"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <span className="exchange-item-detail-label">
        {label}:
      </span>
      <bdi className="exchange-item-detail-value">
        {value || "-"}
      </bdi>
    </p>
  );

  const renderClothing = (item, label) => {
    const category = translateItemValue(
      item?.category,
      arabicCategoryLabels
    );
    const size = translateItemValue(
      item?.size,
      arabicSizeLabels
    );
    const condition = translateItemValue(
      item?.condition,
      arabicConditionLabels
    );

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

        {renderItemDetail(t.category, category)}
        {renderItemDetail(t.size, size)}
        {renderItemDetail(t.condition, condition)}
      </div>
    );
  };

  // ==========================================
  // EXCHANGE TITLE
  // ==========================================

  const getExchangeTitle = (request) => {
    const template = activeTab === "received" ? t.swapRequestFrom : t.exchangeBetween;
    const people = { name: request.requester, requester: request.requester, receiver: request.receiver };
    return template.split(/(\{name\}|\{requester\}|\{receiver\})/g).map((part, index) => {
      const key = part.slice(1, -1);
      return Object.prototype.hasOwnProperty.call(people, key)
        ? <PublicProfileLink key={index} user={people[key]} fallback={isArabic ? "عضو ريوير" : "ReWear member"} />
        : part;
    });
  };

  // ==========================================
  // LOCATION CONFIRMATION DISPLAY
  // ==========================================

  const renderLocationConfirmation = (request) => {
    const confirmations =
      request.locationConfirmations || [];

    const confirmedUsers = new Set(
      confirmations
        .map(getConfirmationUserId)
        .filter(Boolean)
    );

    const ownConfirmed =
      currentUserId &&
      confirmedUsers.has(currentUserId);

    const otherConfirmed = [
      ...confirmedUsers
    ].some(id => id !== currentUserId);

    const selectedDestination =
      selectedDestinations[request._id] ??
      request.exchangeDestination ??
      "";

    const alreadyConfirmed =
      ownConfirmed &&
      selectedDestination === request.exchangeDestination;

    return (
      <div className="exchange-location-panel">

        <h3>{t.chooseExchangeDestination}</h3>

        <p>{t.exchangeDestination}</p>

        <select
          className="exchange-location-select"

          value={selectedDestination}

          disabled={busy}

          onChange={(event) =>
            setSelectedDestinations(previous => ({
              ...previous,
              [request._id]: event.target.value
            }))
          }
        >
          <option value="">
            {t.selectDestinationPlaceholder}
          </option>

          <optgroup label={t.governorates}>
            {Object.entries(GOVERNORATE_STAMPS).map(
              ([destination, stamp]) => (
                <option
                  key={destination}
                  value={destination}
                >
                  {isArabic
                    ? stamp.arabic
                    : destination}
                </option>
              )
            )}
          </optgroup>

          <optgroup label={t.specialDestinations}>
            {Object.entries(SPECIAL_STAMPS).map(
              ([destination, stamp]) => (
                <option
                  key={destination}
                  value={destination}
                >
                  {isArabic
                    ? stamp.arabic
                    : destination}
                </option>
              )
            )}
          </optgroup>
        </select>

        {request.exchangeDestination && (
          <p className="exchange-selected-destination">
            {t.exchangeDestination}:{" "}
            {getDestinationLabel(
              request.exchangeDestination
            )}
          </p>
        )}

        {ownConfirmed && (
          <p className="exchange-confirmation-status">
            {t.locationConfirmed}

            {confirmedUsers.size < 2 &&
              ` — ${t.waitingForOtherConfirmation}`}
          </p>
        )}

        {!ownConfirmed && otherConfirmed && (
          <p className="exchange-confirmation-status">
            {t.waitingForConfirmation}
          </p>
        )}

        {confirmations.length > 0 && (
          <p className="exchange-confirmation-count">
            {confirmations.length}/2
          </p>
        )}

        <button
          className="complete-button"

          disabled={
            busy ||
            !selectedDestination ||
            alreadyConfirmed
          }

          onClick={() =>
            confirmLocation(request)
          }
        >
          {busy
            ? t.confirmingLocation
            : t.confirmLocation}
        </button>

      </div>
    );
  };

  // ==========================================
  // MAIN PAGE
  // ==========================================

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

            {request.exchangeDestination && (
              <p>
                {t.exchangeDestination}:{" "}
                {getDestinationLabel(
                  request.exchangeDestination
                )}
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
                renderLocationConfirmation(request)
              )}

              {request.status === "completed" && (
                <div className="completed-exchange">

                  <p>{t.exchangeCompleted}</p>

                  {request.exchangeDestination && (
                    <>
                      <p>
                        <strong>
                          {t.passportStampUnlocked}
                        </strong>
                      </p>

                      <button
                        type="button"
                        className="show-passport-button"
                        onClick={() =>
                          navigate("/passport", {
                            state: {
                              highlightDestination: request.exchangeDestination,
                              stampAnimation: false
                            }
                          })
                        }
                      >
                        {t.showMyPassport}
                      </button>
                    </>
                  )}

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
