import "./SwapRequests.css";
import { useEffect, useState } from "react";
import {
  getSentRequests,
  updateSwapRequest,
  cancelSwapRequest
} from "./services/swapRequestService";

export default function SentRequests() {
  const [requests, setRequests] = useState([]);
  const [wardrobe, setWardrobe] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editedMessage, setEditedMessage] = useState("");
  const [editedClothing, setEditedClothing] = useState("");
  const [busy, setBusy] = useState(false);

  const loadRequests = async () => {
    try {
      const data = await getSentRequests();
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const startEditing = async (request) => {
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      const response = await fetch(
        "http://localhost:3000/api/clothing/my-wardrobe",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load wardrobe");
      }

      const data = await response.json();

      setWardrobe(
        data.filter((item) => item.status === "available")
      );

      setEditingId(request._id);
      setEditedMessage(request.message || "");
      setEditedClothing(request.offeredClothing?._id || "");

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (id) => {
    setError("");
    setSuccess("");

    if (!editedClothing) {
      setError("Please select a clothing item.");
      return;
    }

    try {
      setBusy(true);

      await updateSwapRequest(id, {
        offeredClothing: editedClothing,
        message: editedMessage
      });

      setEditingId(null);
      setSuccess("Swap request updated successfully.");
      await loadRequests();

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this swap request?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setBusy(true);

      await cancelSwapRequest(id);

      setEditingId(null);
      setSuccess("Swap request cancelled successfully.");
      await loadRequests();

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p>Loading swap requests...</p>;
  }

  return (
    <div className="swap-page">

      <h1>My Sent Requests</h1>

      <p>View and manage your clothing swap requests.</p>

      {error && (
        <p className="swap-error">{error}</p>
      )}

      {success && (
        <p className="swap-success">{success}</p>
      )}

      {requests.length === 0 && !error && (
        <p>You have not sent any swap requests yet.</p>
      )}

      <div className="swap-request-list">

        {requests.map((request) => (
          <div
            key={request._id}
            className="swap-request-card"
          >

            <div className="swap-request-header">

              <h2>
                Request to {request.receiver?.name || "User"}
              </h2>

              <span className={`swap-status ${request.status}`}>
                {request.status.toUpperCase()}
              </span>

            </div>

            <p>
              Sent on:{" "}
              {new Date(request.createdAt).toLocaleDateString()}
            </p>

            <div className="swap-items">

              <div className="swap-item">

                <h3>You offered</h3>

                {request.offeredClothing && (
                  <img
                    src={request.offeredClothing.imageUrl}
                    alt={request.offeredClothing.title}
                    width="150"
                  />
                )}

                <p>
                  {request.offeredClothing?.title ||
                    "Item no longer available"}
                </p>

                <p>
                  Size: {request.offeredClothing?.size || "-"}
                </p>

              </div>

              <div className="swap-arrow">⇄</div>

              <div className="swap-item">

                <h3>You requested</h3>

                {request.requestedClothing && (
                  <img
                    src={request.requestedClothing.imageUrl}
                    alt={request.requestedClothing.title}
                    width="150"
                  />
                )}

                <p>
                  {request.requestedClothing?.title ||
                    "Item no longer available"}
                </p>

                <p>
                  Size: {request.requestedClothing?.size || "-"}
                </p>

              </div>

            </div>

            <p>
              <strong>Message:</strong>{" "}
              {request.message || "No message"}
            </p>

            {editingId === request._id ? (

              <div className="swap-edit-form">

                <h3>Edit Swap Request</h3>

                <label>Offered clothing</label>

                <select
                  value={editedClothing}
                  onChange={(e) =>
                    setEditedClothing(e.target.value)
                  }
                >

                  <option value="">
                    Select clothing
                  </option>

                  {wardrobe.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.title} — {item.size}
                    </option>
                  ))}

                </select>

                <label>Message</label>

                <textarea
                  value={editedMessage}
                  onChange={(e) =>
                    setEditedMessage(e.target.value)
                  }
                  rows={4}
                  maxLength={500}
                />

                <button
                  disabled={busy}
                  onClick={() => handleUpdate(request._id)}
                >
                  Save Changes
                </button>

                <button
                  disabled={busy}
                  onClick={() => setEditingId(null)}
                >
                  Discard Changes
                </button>

              </div>

            ) : (

              request.status === "pending" && (

                <div className="swap-actions">

                  <button
                    disabled={busy}
                    onClick={() => startEditing(request)}
                  >
                    Edit Request
                  </button>

                  <button
                    disabled={busy}
                    className="swap-cancel-button"
                    onClick={() => handleCancel(request._id)}
                  >
                    Cancel Request
                  </button>

                </div>

              )

            )}

          </div>
        ))}

      </div>

    </div>
  );
}