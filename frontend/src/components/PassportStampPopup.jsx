import React, { useEffect, useRef, useSyncExternalStore } from "react";
import PassportBook from "./PassportBook";
import { useLanguage } from "./context/LanguageContext";
import { subscribePassportCelebrations, getPassportCelebrations, dismissPassportCelebration, passportUserId } from "./utils/passportAutoOpen";

function CelebrationDialog({ entry }) {
  const dialog = useRef(null);
  const { language } = useLanguage();
  const ar = language === "ar";
  useEffect(() => {
    const el = dialog.current;
    const active = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    if (!el.open) el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (el.open) el.close();
      document.body.style.overflow = oldOverflow;
      if (active instanceof HTMLElement && active.isConnected) active.focus({preventScroll:true});
    };
  }, []);
  const close = () => dismissPassportCelebration(entry);
  return (
    <dialog ref={dialog} className="rewear-passport-popup" dir={ar ? "rtl" : "ltr"}
      aria-labelledby="rewear-passport-popup-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="rewear-passport-popup-heading">
        <div><p>{ar ? "رحلة جديدة" : "A NEW CHAPTER"}</p>
          <h2 id="rewear-passport-popup-title">{ar ? "تم التبادل بنجاح!" : "Exchange successful!"}</h2></div>
        <button type="button" className="rewear-passport-popup-close" aria-label={ar ? "إغلاق" : "Close passport"} onClick={close} autoFocus>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <PassportBook popup highlightDestination={entry.highlightDestination} animateStamp exchangeId={entry.exchangeId} onClose={close} />
    </dialog>
  );
}
export default function PassportStampPopup() {
  const entries = useSyncExternalStore(subscribePassportCelebrations, getPassportCelebrations);
  const entry = entries.find(item => item.user === passportUserId());
  return entry ? <CelebrationDialog key={`${entry.user}:${entry.exchangeId}`} entry={entry} /> : null;
}
