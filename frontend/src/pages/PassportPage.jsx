import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import PassportBook from "../components/PassportBook";

function PassportPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [storedEntry, setStoredEntry] = useState(() => location.state || {});
  // Accept a new completion even if the user is already viewing their passport.
  const passportEntry = location.state || storedEntry;

  useEffect(() => {
    if (!location.state) return;
    setStoredEntry(location.state);
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [location.state, location.pathname, location.search, navigate]);

  return (
    <PassportBook
      key={passportEntry.exchangeId || passportEntry.highlightDestination || "ordinary-passport"}
      onClose={() => navigate(passportEntry.exchangeId ? "/exchanges?tab=history" : "/#rewear-experience")}
      highlightDestination={passportEntry.highlightDestination || ""}
      animateStamp={passportEntry.stampAnimation === true}
      exchangeId={passportEntry.exchangeId || ""}
    />
  );
}

export default PassportPage;
