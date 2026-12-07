import React, { useState } from "react";

function ReviewForm({ swapId }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (rating === 0) {
      setMessage("Please select a rating.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please log in first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:3000/api/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            swapId,
            rating,
            comment
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit review."
        );
      }

      setMessage("Review submitted successfully!");
      setSubmitted(true);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-form">
      <h3>Rate your exchange experience</h3>

      {!submitted && (
        <form onSubmit={handleSubmit}>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Rate ${star} out of 5`}
                aria-pressed={rating === star}
                className={
                  star <= rating
                    ? "star selected"
                    : "star"
                }
                onClick={() => setRating(star)}
              >
                ★
              </button>
            ))}
          </div>

          <p>Rating: {rating}/5</p>

          <textarea
            placeholder="Tell us about your exchange experience..."
            value={comment}
            onChange={(event) =>
              setComment(event.target.value)
            }
            rows={4}
          />

          <button
            type="submit"
            disabled={loading}
            className="submit-review-button"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {message && (
        <p className="review-message">{message}</p>
      )}
    </div>
  );
}

export default ReviewForm;