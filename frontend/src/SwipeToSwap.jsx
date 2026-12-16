import PublicProfileLink from "./PublicProfileLink";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API_BASE } from "./apiConfig";
import { useLanguage } from "./LanguageContext";
import "./SwipeToSwap.css";
import { case3Api } from "./case3Api";
import SaveToCollectionPrompt from "./SaveToCollectionPrompt";

const API = `${API_BASE}/swaps`;

const INVALID_LISTING_IMAGE_PATTERNS = [
  /placehold/i,
  /placeholder/i,
  /dummyimage/i,
  /via\.placeholder\.com/i,
  /placehold\.co/i,
  /400\s*[x×]\s*400/i
];

function hasUsableListingImage(item) {
  const imageUrl = typeof item?.image === "string" ? item.image.trim() : "";
  if (!imageUrl) return false;
  const haystack = `${imageUrl} ${item?.description || ""}`;
  return !INVALID_LISTING_IMAGE_PATTERNS.some(pattern => pattern.test(haystack));
}

function swipeFeedPath(replayOffset = 0, excludedIds = []) {
  const params = new URLSearchParams();
  if (Number.isSafeInteger(replayOffset) && replayOffset > 0) {
    params.set("replayOffset", String(replayOffset));
  }

  // Keep the URL bounded while remembering broken image listings for this session.
  const safeExcludedIds = [...new Set(excludedIds)].slice(-150);
  if (safeExcludedIds.length) params.set("excludeIds", safeExcludedIds.join(","));

  const query = params.toString();
  return `/swipe/feed${query ? `?${query}` : ""}`;
}

async function swipeApi(path, token, method = "GET", body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      Authorization: `Bearer ${token}`
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong.");
    error.status = response.status;
    throw error;
  }

  return data;
}

function SwipeIcon({ name, size = 25 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };

  if (name === "heart") {
    return <svg {...common}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z" /></svg>;
  }

  if (name === "pass") {
    return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
  }

  if (name === "info") {
    return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>;
  }

  if (name === "sparkle") {
    return <svg {...common}><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></svg>;
  }

  if (name === "arrow") {
    return <svg {...common}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
  }

  return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
}

function itemDescription(item, language) {
  return (
    item?.descriptionTranslations?.[language] ||
    item?.description ||
    (language === "ar" ? "قطعة ملابس" : "Clothing piece")
  );
}

// Displays the complete uploaded clothing photo without cropping it.
function ClothingPhoto({ item, className = "", alt, onImageError }) {
  const [failed, setFailed] = useState(false);
  const image = item?.image;

  useEffect(() => {
    setFailed(false);
  }, [image]);

  if (!hasUsableListingImage(item) || failed) {
    return (
      <div className={`swipe-photo-fallback ${className}`}>
        <span className="swipe-fallback-mark">ReWear.</span>
        <span>{alt || "Clothing photo"}</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={image}
      alt={alt || itemDescription(item, "en")}
      onError={() => {
        setFailed(true);
        onImageError?.(item);
      }}
      draggable="false"
    />
  );
}

function MatchItemPreview({ item, language, label }) {
  return (
    <div className="swipe-match-item">
      <ClothingPhoto item={item} alt={itemDescription(item, language)} />
      <span>{label}</span>
      <strong>{itemDescription(item, language)}</strong>
    </div>
  );
}

export default function SwipeToSwap() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  const tr = (english, arabic) => isArabic ? arabic : english;

  const [items, setItems] = useState([]);
  const [replay, setReplay] = useState(false);
  const replayOffset = useRef(0);
  const unusableImageIds = useRef(new Set());
  const [liked, setLiked] = useState([]);
  const [received, setReceived] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [collectionItem, setCollectionItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(!token);
  const [hasAvailableItems, setHasAvailableItems] = useState(true);
  const [eligibleCount, setEligibleCount] = useState(0);
  const [ownAvailableCount, setOwnAvailableCount] = useState(0);
  const [showMatches, setShowMatches] = useState(
    ["matches", "interest", "liked"].includes(new URLSearchParams(location.search).get("tab"))
  );
  const [matchModal, setMatchModal] = useState(null);
  const [detailsItem, setDetailsItem] = useState(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragStart = useRef(null);
  const currentItem = items[0] || null;

  const applyFeed = useCallback((feed) => {
    const feedItems = Array.isArray(feed.items) ? feed.items : [];
    const visibleItems = feedItems
      .filter(item => (
        hasUsableListingImage(item) &&
        !unusableImageIds.current.has(String(item._id))
      ))
      // Older database records may predate the availability field. Treat a missing
      // value as available; only an explicit false means that a listing is unavailable.
      .map(item => ({ ...item, availability: item.availability !== false }));

    setItems(visibleItems);
    setHasAvailableItems(Boolean(feed.hasAvailableItems));
    setEligibleCount(Number.isFinite(feed.eligibleCount) ? feed.eligibleCount : visibleItems.length);
    setOwnAvailableCount(Number.isFinite(feed.ownAvailableCount) ? feed.ownAvailableCount : (feed.hasAvailableItems ? 1 : 0));
    setReplay(Boolean(feed.replay));
    replayOffset.current = Number.isSafeInteger(feed.nextReplayOffset) ? feed.nextReplayOffset : 0;
  }, []);

  const loadData = useCallback(async () => {
    if (!token) {
      setAuthRequired(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setAuthRequired(false);
    replayOffset.current = 0;

    try {
      const [feed, interestData] = await Promise.all([
        swipeApi(swipeFeedPath(0, [...unusableImageIds.current]), token),
        swipeApi("/swipe/interests", token)
      ]);

      applyFeed(feed);
      setLiked(Array.isArray(interestData.liked) ? interestData.liked : []);
      setReceived(Array.isArray(interestData.received) ? interestData.received : []);
    } catch (loadError) {
      console.error("Swipe to Swap could not load:", loadError);
      if (loadError.status === 401) {
        setAuthRequired(true);
      } else {
        setError(tr(
          "We couldn't load the swipe experience. Please try again.",
          "تعذر تحميل تجربة التمرير. حاول مرة أخرى."
        ));
      }
    } finally {
      setLoading(false);
    }
  }, [token, isArabic, applyFeed]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    case3Api("/wishlist").then(data => { if (active && Array.isArray(data)) setSavedIds(data.map(x => String(x.clothing?._id || x.clothing))); }).catch(() => {});
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (!token || !showMatches) return;
    let active = true;
    const refresh = () => swipeApi("/swipe/interests", token).then(data => { if (active) { setLiked(data.liked || []); setReceived(data.received || []); } }).catch(() => {});
    refresh();
    const interval = window.setInterval(refresh, 15000);
    return () => { active = false; window.clearInterval(interval); };
  }, [token, showMatches, location.search]);

  useEffect(() => {
    setShowMatches(
      ["matches", "interest", "liked"].includes(new URLSearchParams(location.search).get("tab"))
    );
  }, [location.search]);

  useEffect(() => {
    if (!matchModal && !detailsItem) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMatchModal(null);
        setDetailsItem(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [matchModal, detailsItem]);

  const handleStartExchange = (item) => {
    if (!item?._id || item.availability !== true) {
      setError(tr("This item is no longer available.", "هذه القطعة لم تعد متاحة."));
      return;
    }
    navigate(`/swap-request/${item._id}`);
  };

  const saveToWishlist = async (item) => {
    if (!item?._id || saving || item.availability !== true) return;
    setSaving(true);
    setSaveError("");
    try {
      await case3Api("/wishlist", "POST", { clothing: item._id });
      setSavedIds(previous => [...new Set([...previous, String(item._id)])]);
      setMatchModal(null);
      setCollectionItem(item);
    } catch (error) {
      setSaveError(tr("Could not save this piece. Please try again.", "تعذر حفظ القطعة. حاول مرة أخرى."));
    } finally { setSaving(false); }
  };

  const handleBrokenImage = useCallback(async (item) => {
    const itemId = String(item?._id || "");
    if (!itemId || unusableImageIds.current.has(itemId)) return;

    unusableImageIds.current.add(itemId);
    const remaining = items.filter(entry =>
      !unusableImageIds.current.has(String(entry._id))
    );
    setItems(remaining);

    // If the failed photo belonged to the last card, fetch the next eligible page.
    if (remaining.length === 0 && token) {
      setLoading(true);
      try {
        const nextFeed = await swipeApi(
          swipeFeedPath(replayOffset.current, [...unusableImageIds.current]),
          token
        );
        applyFeed(nextFeed);
      } catch (feedError) {
        console.error("Could not skip a broken-photo listing:", feedError);
        setError(tr(
          "Could not load the next piece. Tap Refresh to retry.",
          "تعذر تحميل القطعة التالية. اضغط على تحديث للمحاولة مجدداً."
        ));
      } finally {
        setLoading(false);
      }
    }
  }, [items, token, applyFeed, isArabic]);

  const handleSwipe = async (action) => {
    if (!currentItem || busy || !token) return;

    setBusy(true);
    setError("");

    try {
      const result = await swipeApi("/swipe", token, "POST", {
        clothingId: currentItem._id,
        action
      });

      const remaining = items.slice(1);
      setItems(remaining);
      setDragX(0);

      if (action === "like") {
        setSaveError("");
        setLiked(previous => [{ _id: currentItem._id, clothing: currentItem, owner: currentItem.owner }, ...previous.filter(x => String(x.clothing?._id) !== String(currentItem._id))]);
        setMatchModal({ item: currentItem, notificationSent: result.notificationSent === true, alreadyLiked: result.alreadyLiked === true });
      }

      if (remaining.length === 0) {
        try {
          const nextFeed = await swipeApi(swipeFeedPath(replayOffset.current, [...unusableImageIds.current]), token);
          applyFeed(nextFeed);
        } catch (feedError) {
          console.error("Could not refresh swipe feed:", feedError);
          setReplay(false);
          setError(tr("Could not refresh clothing. Tap Refresh to retry.", "تعذر تحديث الملابس. اضغط على تحديث للمحاولة مجدداً."));
        }
      }
    } catch (swipeError) {
      console.error("Swipe action failed:", swipeError);
      setError(
        swipeError.status === 409
          ? tr("This item has just become unavailable. Refreshing your feed…", "أصبحت هذه القطعة غير متاحة للتو. جارٍ تحديث القائمة…")
          : tr("Your swipe wasn't saved. Please try again.", "لم يتم حفظ اختيارك. حاول مرة أخرى.")
      );

      if (swipeError.status === 409) {
        try {
          const refreshed = await swipeApi(swipeFeedPath(replayOffset.current, [...unusableImageIds.current]), token);
          applyFeed(refreshed);
          setDragX(0);
        } catch (refreshError) {
          console.error(refreshError);
        }
      }
    } finally {
      setBusy(false);
      setDragX(0);
      setDragging(false);
      dragStart.current = null;
    }
  };

  const handlePointerDown = (event) => {
    if (busy || matchModal || detailsItem || event.target.closest?.("a, button, input")) return;
    dragStart.current = {
      x: event.clientX,
      y: event.clientY
    };
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is not available in every embedded browser.
    }
  };

  const handlePointerMove = (event) => {
    if (!dragStart.current || busy) return;
    setDragX(event.clientX - dragStart.current.x);
  };

  const handlePointerUp = (event) => {
    if (!dragStart.current || busy) return;

    const deltaX = event.clientX - dragStart.current.x;
    const deltaY = event.clientY - dragStart.current.y;
    dragStart.current = null;
    setDragging(false);

    if (deltaX > 105) {
      handleSwipe("like");
    } else if (deltaX < -105) {
      handleSwipe("pass");
    } else if (deltaY < -90 && Math.abs(deltaX) < 80 && currentItem) {
      setDetailsItem(currentItem);
      setDragX(0);
    } else {
      setDragX(0);
    }
  };

  const handlePointerCancel = () => {
    dragStart.current = null;
    setDragging(false);
    setDragX(0);
  };

  const toggleMatches = () => {
    const next = !showMatches;
    setShowMatches(next);
    setError("");
    navigate(next ? "/swipe?tab=liked" : "/swipe", { replace: true });
  };

  const startCardTransform = {
    transform: `translate3d(${dragX}px, 0, 0) rotate(${dragX * 0.045}deg)`,
    transition: dragging ? "none" : "transform 220ms ease, opacity 220ms ease"
  };

  if (authRequired) {
    return (
      <main className="swipe-page" dir={isArabic ? "rtl" : "ltr"}>
        <section className="swipe-auth-card">
          <span className="swipe-eyebrow">REWEAR / DISCOVER</span>
          <div className="swipe-auth-icon"><SwipeIcon name="heart" size={34} /></div>
          <h1>{tr("Your next swap starts here.", "تبدأ رحلتك القادمة من هنا.")}</h1>
          <p>{tr("Log in to discover clothing, like your favourites and request swaps.", "سجّل الدخول لاكتشاف الملابس والإعجاب بالقطع وإرسال طلبات التبادل.")}</p>
          <div className="swipe-auth-actions">
            <Link to="/login" className="swipe-primary-link">{tr("Log in", "تسجيل الدخول")}</Link>
            <Link to="/register" className="swipe-secondary-link">{tr("Create an account", "إنشاء حساب")}</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="swipe-page" dir={isArabic ? "rtl" : "ltr"}>
      <header className="swipe-page-header">
        <div>
          <span className="swipe-eyebrow">REWEAR / DISCOVER</span>
          <h1>{tr("Swipe to Swap", "اكتشف وبدّل")}</h1>
          <p>{tr(
            "Discover pieces one by one. Like what you love and find your next swap.",
            "اكتشف القطع واحدة تلو الأخرى. أعجبك شيء؟ ابدأ رحلة تبادل جديدة."
          )}</p>
        </div>

        <button
          type="button"
          className={`swipe-matches-toggle ${showMatches ? "is-active" : ""}`}
          onClick={toggleMatches}
        >
          <SwipeIcon name="heart" size={17} />
          <span>{tr("Liked pieces", "القطع التي أعجبتني")}</span>
          <b>{liked.length}</b>
        </button>
      </header>

      {!hasAvailableItems && !loading && (
        <div className="swipe-wardrobe-notice">
          <span>{tr(
            "No listed pieces? You can offer a private piece when you request a swap.",
            "لا توجد قطع معروضة؟ يمكنك تقديم قطعة خاصة عند إرسال طلب تبادل."
          )}</span>

        </div>
      )}

      {error && <p className="swipe-error" role="alert">{error}</p>}

      {showMatches ? (
        <section className="swipe-matches-section">
          <div className="swipe-subheading">
            <h2>{tr("Your liked pieces", "القطع التي أعجبتك")}</h2>
            <button type="button" className="swipe-text-button" onClick={toggleMatches}>{tr("Back to swiping", "العودة للاكتشاف")}</button>
          </div>
          {saveError && <p className="swipe-error" role="alert">{saveError}</p>}
          {loading ? <p>{tr("Loading…", "جارٍ التحميل…")}</p> : liked.length === 0 ? <p>{tr("Pieces you love will appear here.", "ستظهر هنا القطع التي تعجبك.")}</p> : (
            <div className="swipe-match-grid">
              {liked.map(entry => {
                const item = entry.clothing;
                return <article className="swipe-match-card" key={item._id}>
                  <div className="swipe-match-photos swipe-interest-photo"><ClothingPhoto item={item} alt={itemDescription(item, language)} /></div>
                  <div className="swipe-match-copy">
                    <strong className="swipe-match-name">{itemDescription(item, language)}</strong>
                    <p><PublicProfileLink user={entry.owner} fallback={tr("ReWear member", "عضو ريوير")} /></p>
                    <div className="swipe-interest-actions">
                      <button type="button" className="swipe-primary-link" disabled={!item.availability} onClick={() => handleStartExchange(item)}>{tr("Send swap request", "إرسال طلب تبادل")}</button>
                      <button type="button" className="swipe-secondary-link" disabled={saving || !item.availability || savedIds.includes(String(item._id))} onClick={() => saveToWishlist(item)}>{savedIds.includes(String(item._id)) ? tr("Saved to wishlist", "تم الحفظ في المفضلة") : tr("Add to wishlist", "إضافة إلى المفضلة")}</button>
                    </div>
                  </div>
                </article>;
              })}
            </div>
          )}
          <div className="swipe-subheading swipe-interest-heading"><h2>{tr("Loved by others", "قطعك التي أعجبت الآخرين")}</h2></div>
          {received.length === 0 ? <p>{tr("When someone loves your piece, you'll see it here.", "عندما يعجب أحد بقطعتك، سيظهر هنا.")}</p> : (
            <div className="swipe-match-grid">{received.map(entry => <article className="swipe-match-card" key={entry._id}>
              <div className="swipe-match-photos swipe-interest-photo"><ClothingPhoto item={entry.clothing} alt={itemDescription(entry.clothing, language)} /></div>
              <div className="swipe-match-copy"><strong className="swipe-match-name">{itemDescription(entry.clothing, language)}</strong><p>{tr(`${entry.user?.name || "Someone"} loved your piece.`, `أُعجب ${entry.user?.name || "أحد الأعضاء"} بقطعتك.`)}</p></div>
            </article>)}</div>
          )}
        </section>
      ) : (
        <section className="swipe-discovery-layout">
          {loading ? (
            <div className="swipe-loading-card">
              <div className="swipe-loading-photo" />
              <p>{tr("Finding pieces for you…", "جارٍ العثور على قطع مناسبة لك...")}</p>
            </div>
          ) : items.length === 0 ? (
            <div className="swipe-empty-state swipe-empty-feed">
              <div className="swipe-empty-icon"><SwipeIcon name="sparkle" size={30} /></div>
              <h2>{eligibleCount === 0
                ? tr("Waiting for community listings", "في انتظار قطع من أعضاء المجتمع")
                : tr("No pieces to show right now", "لا توجد قطع للعرض حالياً")}</h2>
              <p>{eligibleCount === 0
                ? tr(
                    `Your wardrobe has ${ownAvailableCount} available listed piece${ownAvailableCount === 1 ? "" : "s"}, but your own listings do not appear in your discovery feed. Swipe to Swap only shows real public listings from other ReWear members. The sample wardrobe pieces are previews, not real listings. When another member lists a piece, it will appear here.`,
                    `لديك ${ownAvailableCount} قطعة متاحة ومعروضة في خزانتك، لكن القطع الخاصة بحسابك لا تظهر في قائمة اكتشافك. تعرض خاصية التمرير القطع العامة الحقيقية من أعضاء ريوير الآخرين فقط. القطع التجريبية مجرد معاينة وليست إعلانات حقيقية. ستظهر القطع هنا عندما يعرض عضو آخر قطعة للبيع أو التبادل.`
                  )
                : tr(
                    `There are ${eligibleCount} eligible community listing${eligibleCount === 1 ? "" : "s"}, but none could be loaded into this view. Refresh to try again.`,
                    `يوجد ${eligibleCount} قطعة مؤهلة من المجتمع، لكن تعذر تحميلها في هذه الصفحة. حدّث الصفحة وحاول مرة أخرى.`
                  )}</p>
              <div className="swipe-empty-actions">
                <button type="button" className="swipe-primary-link" onClick={loadData}>{tr("Refresh", "تحديث")}</button>
                <Link to="/clothing" className="swipe-secondary-link">{tr("Explore clothing", "اكتشف الملابس")}</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="swipe-deck-area">
                {replay && (
                  <p className="swipe-replay-notice" role="status" style={{ textAlign: "center", color: "#67717C", fontSize: "13px", margin: "0 0 16px", lineHeight: 1.5 }}>
                    {tr("You're all caught up! Rediscover pieces while we wait for new arrivals.", "لقد شاهدت كل القطع الجديدة! استكشف القطع مرة أخرى حتى تصل قطع جديدة.")}
                  </p>
                )}
                <div className="swipe-deck">
                  {items.slice(1, 3).map((item, index) => (
                    <div
                      className={`swipe-card swipe-card-back swipe-card-back-${index + 1}`}
                      key={item._id}
                      aria-hidden="true"
                    >
                      <ClothingPhoto
                        item={item}
                        alt=""
                        onImageError={handleBrokenImage}
                      />
                    </div>
                  ))}

                  <article
                    className={`swipe-card swipe-card-front ${dragging ? "is-dragging" : ""} ${busy ? "is-busy" : ""}`}
                    style={startCardTransform}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerCancel}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowRight") handleSwipe("like");
                      if (event.key === "ArrowLeft") handleSwipe("pass");
                      if (event.key === "Enter") setDetailsItem(currentItem);
                    }}
                    tabIndex={0}
                    role="group"
                    aria-label={tr("Swipe card. Use left and right arrow keys to pass or like.", "بطاقة تمرير. استخدم الأسهم للتخطي أو الإعجاب.")}
                  >
                    <div className="swipe-card-photo-wrap">
                      <ClothingPhoto
                        item={currentItem}
                        className="swipe-card-photo"
                        alt={itemDescription(currentItem, language)}
                        onImageError={handleBrokenImage}
                      />
                      <div className="swipe-photo-shade" />
                      <div className={`swipe-stamp swipe-stamp-like ${dragX > 30 ? "is-visible" : ""}`} style={{ opacity: Math.min(1, Math.max(0, dragX / 115)) }}>
                        {tr("LIKE", "أعجبني")}
                      </div>
                      <div className={`swipe-stamp swipe-stamp-pass ${dragX < -30 ? "is-visible" : ""}`} style={{ opacity: Math.min(1, Math.max(0, Math.abs(dragX) / 115)) }}>
                        {tr("PASS", "تخطي")}
                      </div>
                      <div className="swipe-card-topline">
                        <span>REWEAR</span>
                        <span>{tr("A NEW STORY", "حكاية جديدة")}</span>
                      </div>
                    </div>

                    <div className="swipe-card-information">
                      <div className="swipe-card-owner-row">
                        <span><PublicProfileLink user={currentItem.owner} fallback={tr("ReWear member", "عضو ريوير")} /></span>
                        <span className="swipe-card-category">{currentItem.category || tr("Clothing", "ملابس")}</span>
                      </div>
                      <h2 dir="auto">{itemDescription(currentItem, language)}</h2>
                      <div className="swipe-card-meta">
                        {currentItem.size && <span>{tr("Size", "المقاس")} <bdi>{currentItem.size}</bdi></span>}
                        {currentItem.condition && <span>{currentItem.condition}</span>}
                        {currentItem.style && <span>{currentItem.style}</span>}
                      </div>
                    </div>
                  </article>
                </div>

                <div className="swipe-actions" aria-label={tr("Swipe actions", "خيارات التمرير")}>
                  <button
                    type="button"
                    className="swipe-action-button swipe-action-pass"
                    aria-label={tr("Pass", "تخطي")}
                    title={tr("Pass", "تخطي")}
                    disabled={busy || !currentItem}
                    onClick={() => handleSwipe("pass")}
                  >
                    <SwipeIcon name="pass" size={28} />
                  </button>

                  <button
                    type="button"
                    className="swipe-action-button swipe-action-details"
                    aria-label={tr("View details", "عرض التفاصيل")}
                    title={tr("View details", "عرض التفاصيل")}
                    disabled={busy || !currentItem}
                    onClick={() => setDetailsItem(currentItem)}
                  >
                    <SwipeIcon name="info" size={23} />
                  </button>

                  <button
                    type="button"
                    className="swipe-action-button swipe-action-like"
                    aria-label={tr("Like", "إعجاب")}
                    title={tr("Like", "إعجاب")}
                    disabled={busy || !currentItem}
                    onClick={() => handleSwipe("like")}
                  >
                    <SwipeIcon name="heart" size={29} />
                  </button>
                </div>

                <p className="swipe-gesture-hint">
                  {tr("Swipe left to pass · right to like · up for details", "اسحب لليسار للتخطي · لليمين للإعجاب · للأعلى للتفاصيل")}
                </p>
              </div>
            </>
          )}
        </section>
      )}

      <footer className="swipe-page-footer">
        <span>{tr("A better way to refresh your wardrobe.", "طريقة أذكى لتجديد خزانة ملابسك.")}</span>
        <Link to="/clothing">{tr("Manage my wardrobe", "إدارة خزانتي")}</Link>
      </footer>

      {detailsItem && (
        <div className="swipe-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDetailsItem(null);
        }}>
          <section className="swipe-details-modal" role="dialog" aria-modal="true" aria-labelledby="swipe-details-title">
            <button type="button" className="swipe-modal-close" aria-label={tr("Close", "إغلاق")} onClick={() => setDetailsItem(null)}>×</button>
            <ClothingPhoto item={detailsItem} className="swipe-details-photo" alt={itemDescription(detailsItem, language)} />
            <span className="swipe-eyebrow">{detailsItem.category || tr("Clothing", "ملابس")}</span>
            <h2 id="swipe-details-title" dir="auto">{itemDescription(detailsItem, language)}</h2>
            <p>{tr("Listed by", "أضيفت بواسطة")} <PublicProfileLink user={detailsItem.owner} fallback={tr("ReWear member", "عضو ريوير")} /></p>
            <div className="swipe-details-meta">
              {detailsItem.size && <span>{tr("Size", "المقاس")}: <bdi>{detailsItem.size}</bdi></span>}
              {detailsItem.condition && <span>{tr("Condition", "الحالة")}: {detailsItem.condition}</span>}
              {detailsItem.style && <span>{tr("Style", "النمط")}: {detailsItem.style}</span>}
            </div>
            <div className="swipe-details-actions">
              <button type="button" className="swipe-secondary-link" onClick={() => {
                setDetailsItem(null);
                handleSwipe("pass");
              }}>{tr("Pass", "تخطي")}</button>
              <button type="button" className="swipe-primary-link" onClick={() => {
                setDetailsItem(null);
                handleSwipe("like");
              }}>{tr("Like this piece", "أعجبتني هذه القطعة")} <SwipeIcon name="heart" size={17} /></button>
            </div>
          </section>
        </div>
      )}

      {matchModal && (
        <div className="swipe-modal-backdrop swipe-match-backdrop" role="presentation">
          <section className="swipe-new-match-modal" role="dialog" aria-modal="true" aria-labelledby="swipe-match-title">
            <button type="button" className="swipe-modal-close" aria-label={tr("Close", "إغلاق")} onClick={() => setMatchModal(null)}>×</button>
            <div className="swipe-match-celebration-icon"><SwipeIcon name="heart" size={34} /></div>
            <h2 id="swipe-match-title">{tr("Love this piece?", "أعجبتك هذه القطعة؟")}</h2>
            <p>{matchModal.notificationSent ? (matchModal.alreadyLiked ? tr("You already loved this piece. Your like is saved.", "لقد أعجبتك هذه القطعة من قبل. تم حفظ إعجابك.") : tr("The owner has been notified.", "تم إشعار صاحب القطعة.")) : tr("Your like is saved. The owner notification could not be confirmed.", "تم حفظ إعجابك. تعذر تأكيد إشعار صاحب القطعة.")}</p>
            <div className="swipe-interest-preview"><MatchItemPreview item={matchModal.item} language={language} label={tr("Your discovery", "اكتشافك")} /></div>
            {saveError && <p className="swipe-error" role="alert">{saveError}</p>}
            <div className="swipe-interest-actions">
              <button type="button" className="swipe-primary-link" disabled={saving} onClick={() => handleStartExchange(matchModal.item)}>{tr("Send swap request", "إرسال طلب تبادل")}</button>
              <button type="button" className="swipe-secondary-link" disabled={saving || savedIds.includes(String(matchModal.item._id))} onClick={() => saveToWishlist(matchModal.item)}><SwipeIcon name="heart" size={17} />{savedIds.includes(String(matchModal.item._id)) ? tr("Saved to wishlist", "تم الحفظ في المفضلة") : tr("Add to wishlist", "إضافة إلى المفضلة")}</button>
              <button type="button" className="swipe-text-button" disabled={saving} onClick={() => setMatchModal(null)}>{tr("Continue swiping", "واصل التمرير")}</button>
            </div>
          </section>
        </div>
      )}
      <SaveToCollectionPrompt item={collectionItem} isArabic={isArabic} onClose={() => setCollectionItem(null)} />
    </main>
  );
}