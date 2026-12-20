import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";

import React, { useState } from "react";
import { useLanguage } from "./context/LanguageContext";
import { translations } from "../assets/data/translations";

function ReviewForm({ swapId }) {
  const { language, isArabic } = useLanguage();
  const t = translations[language];

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (rating === 0) {
      setMessage(t.selectRating);
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage(t.pleaseLogin);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${REWEAR_API_BASE}/reviews`,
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

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const serverMessage = (
          data.message || ""
        ).toLowerCase();

        if (
          response.status === 409 ||
          serverMessage.includes("already reviewed")
        ) {
          throw new Error("ALREADY_REVIEWED");
        }

        throw new Error("SUBMIT_FAILED");
      }

      setMessage(t.reviewSuccess);
      setSubmitted(true);

    } catch (error) {
      if (error.message === "ALREADY_REVIEWED") {
        setMessage(t.reviewAlreadySubmitted);
      } else {
        setMessage(t.reviewSubmitFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="review-form"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <h3>{t.reviewQuestion}</h3>

      {!submitted && (
        <form onSubmit={handleSubmit}>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${t.rating} ${star}/5`}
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

          <p>
            {t.rating}: {rating}/5
          </p>

          <textarea
            placeholder={t.writeReview}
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
            {loading ? t.reviewSubmitting : t.submitReview}
          </button>
        </form>
      )}

      {message && (
        <p className="review-message">
          {message}
        </p>
      )}
    </div>
  );
}

export default ReviewForm;
