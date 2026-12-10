import "./SwapRequests.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createSwapRequest } from "./services/swapRequestService";

export default function SendSwapRequest() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [wardrobe, setWardrobe] = useState([]);
  const [requestedItem, setRequestedItem] = useState(null);
  const [offeredClothing, setOfferedClothing] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const API_URL = "http://localhost:3000/api/clothing";

  useEffect(() => {
    const loadClothing = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        };

        const wardrobeResponse = await fetch(
          `${API_URL}/my-wardrobe`,
          { headers }
        );

        const itemResponse = await fetch(
          `${API_URL}/${id}`,
          { headers }
        );

        if (!wardrobeResponse.ok || !itemResponse.ok) {
          throw new Error("Failed to load clothing");
        }

        const wardrobeData = await wardrobeResponse.json();
        const itemData = await itemResponse.json();

        setWardrobe(
          wardrobeData.filter(
            (item) => item.status === "available"
          )
        );

        setRequestedItem(itemData);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadClothing();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!offeredClothing) {
      setError("Please select an item to offer.");
      return;
    }

    try {
      setSending(true);

      await createSwapRequest({
        offeredClothing,
        requestedClothing: id,
        message
      });

      setSuccess("Swap request sent successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <p>Loading clothing...</p>;
  }

  return (
    <div className="swap-page">

      <h1>Send a Swap Request</h1>

      {error && (
        <p className="swap-error">{error}</p>
      )}

      {success && (
        <div>
          <p className="swap-success">{success}</p>

          <button onClick={() => navigate("/sent-requests")}>
            View My Sent Requests
          </button>
        </div>
      )}

      {requestedItem && (
        <div className="requested-item">

          <h2>You want</h2>

          <img
            src={requestedItem.imageUrl}
            alt={requestedItem.title}
            width="200"
          />

          <h3>{requestedItem.title}</h3>
          <p>Size: {requestedItem.size}</p>
          <p>Condition: {requestedItem.condition}</p>
          <p>Status: {requestedItem.status}</p>

        </div>
      )}

      {!success && requestedItem && (
        <form onSubmit={handleSubmit}>

          <h2>Choose what you want to offer</h2>

          {wardrobe.length === 0 ? (
            <p>
              You have no available clothing in your wardrobe.
              Upload an item before sending a swap request.
            </p>
          ) : (
            <div className="wardrobe-grid">

              {wardrobe.map((item) => (
                <label
                  key={item._id}
                  className="wardrobe-card"
                >
                  <input
                    type="radio"
                    name="offeredClothing"
                    value={item._id}
                    checked={offeredClothing === item._id}
                    onChange={(e) =>
                      setOfferedClothing(e.target.value)
                    }
                  />

                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    width="150"
                  />

                  <h3>{item.title}</h3>
                  <p>Size: {item.size}</p>
                  <p>Condition: {item.condition}</p>

                </label>
              ))}

            </div>
          )}

          <h2>Optional message</h2>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hi! Would you like to swap clothes?"
            rows={4}
            maxLength={500}
          />

          <p>{message.length}/500 characters</p>

          <button
            type="submit"
            disabled={
              sending ||
              !offeredClothing ||
              requestedItem.status !== "available"
            }
          >
            {sending ? "Sending..." : "Send Swap Request"}
          </button>

        </form>
      )}

      <button onClick={() => navigate(-1)}>
        Go Back
      </button>

    </div>
  );
}