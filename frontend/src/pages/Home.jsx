import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";
import { case3Api } from "../api/case3Api";
import { useLanguage } from "../components/context/LanguageContext";
import SaveToCollectionPrompt from "../components/SaveToCollectionPrompt";
import NavIcon from "../components/NavIcon";
import campaignRack from "../assets/images/rewear-campaign-rack.webp";
import campaignFolded from "../assets/images/rewear-campaign-folded.webp";

function Home() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [items, setItems] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [collectionPromptItem, setCollectionPromptItem] = useState(null);

  const clothingEndpoint = `${REWEAR_API_BASE.replace(/\/+$/, "")}/clothing`;

  useEffect(() => {
    let active = true;

    const loadHomepageData = async () => {
      try {
        const response = await fetch(clothingEndpoint);
        const data = await response.json();

        if (!response.ok) {
          throw new Error("Could not load clothing.");
        }

        if (active && Array.isArray(data)) {
          const newestFirst = [...data].sort((a, b) => {
            const dateA = new Date(a.createdAt || a.created_at || 0).getTime();
            const dateB = new Date(b.createdAt || b.created_at || 0).getTime();
            return dateB - dateA;
          });

          setItems(newestFirst.slice(0, 4));
        }
      } catch (error) {
        console.error("Homepage clothing could not be loaded:", error);
      } finally {
        if (active) setLoadingItems(false);
      }

      if (token) {
        try {
          const saved = await case3Api("/wishlist");
          if (active) {
            setSavedItems(Array.isArray(saved) ? saved : []);
          }
        } catch (error) {
          console.error("Homepage wishlist could not be loaded:", error);
        }
      } else if (active) {
        setSavedItems([]);
      }
    };

    loadHomepageData();

    return () => {
      active = false;
    };
  }, [clothingEndpoint, token]);

  const isSaved = (item) => savedItems.some((entry) => {
    const savedClothingId = entry.clothing?._id || entry.clothing;
    return String(savedClothingId) === String(item._id);
  });

  const toggleSaved = async (item) => {
    if (!token) {
      navigate("/login");
      return;
    }

    setSavingId(String(item._id));
    setWishlistMessage("");

    try {
      const existing = savedItems.find((entry) => {
        const savedClothingId = entry.clothing?._id || entry.clothing;
        return String(savedClothingId) === String(item._id);
      });

      if (existing) {
        await case3Api(`/wishlist/${existing._id}`, "DELETE");
        setWishlistMessage(
          isArabic ? "تمت الإزالة من المفضلة." : "Removed from your wishlist."
        );
      } else {
        await case3Api("/wishlist", "POST", { clothing: item._id });
        setWishlistMessage(
          isArabic ? "تمت الإضافة إلى المفضلة." : "Added to your wishlist."
        );
        setCollectionPromptItem(item);
      }

      const refreshed = await case3Api("/wishlist");
      setSavedItems(Array.isArray(refreshed) ? refreshed : []);
    } catch (error) {
      console.error("Wishlist update failed:", error);
      setWishlistMessage(
        isArabic ? "تعذر تحديث المفضلة. حاول مرة أخرى." : "Could not update your wishlist. Please try again."
      );
    } finally {
      setSavingId("");
    }
  };

  const categoryLabels = {
    Tops: isArabic ? "ملابس علوية" : "Tops",
    Bottoms: isArabic ? "ملابس سفلية" : "Bottoms",
    Dresses: isArabic ? "فساتين" : "Dresses",
    Outerwear: isArabic ? "ملابس خارجية" : "Outerwear",
    Shoes: isArabic ? "أحذية" : "Shoes",
    Accessories: isArabic ? "إكسسوارات" : "Accessories"
  };

  const conditionLabels = {
    New: isArabic ? "جديدة" : "New",
    "Like New": isArabic ? "كالجديدة" : "Like New",
    Good: isArabic ? "حالة جيدة" : "Good",
    Fair: isArabic ? "حالة مقبولة" : "Fair"
  };


  const renderImage = (item, className, altText) => (
    <div className={className}>
      {item?.image ? (
        <img
          src={item.image}
          alt={altText || item.description || "ReWear clothing"}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
            event.currentTarget.parentElement?.classList.add("rw-image-missing");
          }}
        />
      ) : null}
      <span className="rw-image-fallback" aria-hidden="true">ReWear.</span>
    </div>
  );

  return (
    <main className="rewear-home rw-home" dir={isArabic ? "rtl" : "ltr"}>
      {/* EDITORIAL HERO */}
      <section className="rw-hero">
        <div className="rw-hero-copy">
          <p className="rw-eyebrow">
            {isArabic ? "ملابس مستعملة. خيارك الأول." : "SECOND-HAND. FIRST CHOICE."}
          </p>

          <h1>
            {isArabic ? (
              <>
                <span>لكل قطعة</span>
                <em>رحلة.</em>
              </>
            ) : (
              <>
                <span>Every Piece</span>
                <em>Has a Journey.</em>
              </>
            )}
          </h1>

          <p className="rw-hero-description">
            {isArabic
              ? "اكتشف قطعاً مميزة، وامنح ملابسك حياة جديدة من خلال التبادل. أزياء أجمل، واستهلاك أذكى."
              : "Discover one-of-a-kind pieces and give your wardrobe a new story. Find something you love, then pass something on."}
          </p>

          <div className="rw-hero-actions">
            <Link to="/swipe" className="rw-button rw-button-primary">
              {isArabic ? "ابدأ رحلتك" : "Start your journey"}
              <NavIcon name="arrow" />
            </Link>
            <Link to="/clothing" className="rw-button rw-button-secondary">
              {isArabic ? "أضف قطعة" : "List a piece"}
            </Link>
          </div>

          <div className="rw-hero-footnote">
            <span>REWEAR / EGYPT</span>
            <span>{isArabic ? "أزياء لها قصة أخرى" : "PRE-LOVED. RE-LOVED."}</span>
          </div>
        </div>

        <div className="rw-hero-gallery" aria-label={isArabic ? "قطع من ريوير" : "ReWear clothing highlights"}>
          <div className="rw-hero-photo rw-hero-photo-main">
            <img src={campaignRack} alt={isArabic ? "مجموعة ملابس بألوان دافئة على حامل" : "Editorial clothing rack with leather, knitwear and a trench coat"} fetchPriority="high" decoding="async" />
          </div>
          <div className="rw-hero-gallery-side">
            <div className="rw-hero-photo rw-hero-photo-small">
              <img src={campaignFolded} alt={isArabic ? "جينز وملابس محبوكة مطوية" : "Folded denim and cream and burgundy knitwear"} decoding="async" />
            </div>
            <div className="rw-gallery-note" dir={isArabic ? "rtl" : "ltr"}>
              <span>01 / 06</span>
              <p>{isArabic ? "أسلوبك. قصتك. اختيارك." : "Your style. Your story. Your choice."}</p>
            </div>
          </div>
          <span className="rw-gallery-caption">{isArabic ? "خزانة ملابس أكثر وعياً" : "A MORE CONSIDERED WARDROBE"}</span>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="rw-arrivals" id="new-arrivals">
        <div className="rw-section-heading">
          <div>
            <p className="rw-eyebrow">{isArabic ? "قطع تستحق اكتشافها" : "FRESH FINDS"}</p>
            <h2>{isArabic ? "وصلت حديثاً" : "New Arrivals"}</h2>
          </div>
          <Link to="/clothing" className="rw-text-link">
            {isArabic ? "عرض كل القطع" : "View all pieces"}
            <NavIcon name="arrow" />
          </Link>
        </div>

        {wishlistMessage && (
          <p className="rw-wishlist-message" role="status">{wishlistMessage}</p>
        )}

        {loadingItems ? (
          <div className="rw-product-grid" aria-label={isArabic ? "جارٍ تحميل القطع" : "Loading pieces"}>
            {[1, 2, 3, 4].map((number) => (
              <div className="rw-product-skeleton" key={number} />
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="rw-product-grid">
            {items.map((item) => {
              const saved = isSaved(item);
              const category = categoryLabels[item.category] || item.category || (isArabic ? "قطعة أزياء" : "Fashion piece");
              const condition = conditionLabels[item.condition] || item.condition || "";

              return (
                <article className="rw-product-card" key={item._id}>
                  <div className="rw-product-image-wrap">
                    {renderImage(item, "rw-product-image", item.description)}
                    <span className="rw-product-label">
                      {isArabic ? "قطعة مميزة" : "PRE-LOVED FIND"}
                    </span>
                    <button
                      type="button"
                      className={`rw-heart-button${saved ? " is-saved" : ""}`}
                      aria-label={saved ? (isArabic ? "إزالة من المفضلة" : "Remove from wishlist") : (isArabic ? "أضف إلى المفضلة" : "Add to wishlist")}
                      aria-pressed={saved}
                      disabled={savingId === String(item._id)}
                      onClick={() => toggleSaved(item)}
                    >
                      <NavIcon name="wishlist" />
                    </button>
                  </div>

                  <div className="rw-product-details">
                    <p className="rw-product-category">{category}</p>
                    <h3 dir="auto">{item.description || (isArabic ? "قطعة بدون وصف" : "Untitled piece")}</h3>
                    <div className="rw-product-meta">
                      <span>{isArabic ? "المقاس" : "Size"}: <bdi>{item.size || "—"}</bdi></span>
                      {condition && <span>{condition}</span>}
                    </div>
                    <Link to="/clothing" className="rw-product-link">
                      {isArabic ? "اكتشف القطعة" : "Discover piece"}
                      <NavIcon name="arrow" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rw-empty-arrivals">
            <p>{isArabic ? "لا توجد قطع جديدة حالياً. كن أول من يضيف قطعة!" : "No pieces have been listed yet. Be the first to share something."}</p>
            <Link to="/clothing" className="rw-button rw-button-primary">
              {isArabic ? "أضف أول قطعة" : "List the first piece"}
              <NavIcon name="arrow" />
            </Link>
          </div>
        )}
      </section>


      {/* HOW REWEAR WORKS */}
      <section className="rw-how-it-works">
        <div className="rw-how-heading">
          <p className="rw-eyebrow">{isArabic ? "طريقة بسيطة لتجديد خزانة ملابسك" : "A BETTER WAY TO REFRESH YOUR WARDROBE"}</p>
          <h2>{isArabic ? "ثلاث خطوات. قصة جديدة." : "Three steps. A new story."}</h2>
          <p>{isArabic ? "اكتشف، تبادل، وامنح القطع فرصة أخرى." : "Discover pieces, exchange what you own, and keep good clothes in circulation."}</p>
        </div>

        <div className="rw-steps-grid">
          <article className="rw-step">
            <span>01</span>
            <h3>{isArabic ? "اكتشف" : "Discover"}</h3>
            <p>{isArabic ? "تصفّح قطعاً اختارها أشخاص مثلك." : "Browse unique pieces shared by the community."}</p>
          </article>
          <article className="rw-step">
            <span>02</span>
            <h3>{isArabic ? "اطلب التبادل" : "Request a swap"}</h3>
            <p>{isArabic ? "اختر قطعة وأرسل طلب تبادل لصاحبها." : "Find a piece you love and send its owner a swap request."}</p>
          </article>
          <article className="rw-step">
            <span>03</span>
            <h3>{isArabic ? "ابدأ قصة جديدة" : "Pass it on"}</h3>
            <p>{isArabic ? "أكمل التبادل وامنح ملابسك حياة جديدة." : "Complete your exchange and give clothing another life."}</p>
          </article>
        </div>
        <div className="rw-exchange-shortcut">
          <Link to="/exchanges" className="rw-text-link">
            {isArabic ? "تبادلاتي" : "My Exchanges"}
            <NavIcon name="arrow" />
          </Link>
        </div>
      </section>

      {/* SMALLER FASHION PASSPORT FEATURE */}
      <section className="rw-passport-promo" id="rewear-experience">
        <div className="rw-passport-mark" aria-hidden="true">
          <span>RW</span>
          <small>FASHION PASSPORT</small>
        </div>
        <div className="rw-passport-copy">
          <p className="rw-eyebrow">{isArabic ? "كل تبادل يترك أثراً" : "COLLECT THE MOMENTS"}</p>
          <h2>{isArabic ? "رحلتك تستحق أن تُحفظ." : "Your journey, collected."}</h2>
          <p>{isArabic ? "اجمع أختام رحلتك مع ريوير واكتشف وجهات مصر من خلال كل تبادل." : "Collect stamps as you exchange, and discover the places and stories that make Egypt unique."}</p>
          <Link to="/passport" className="rw-text-link">
            {isArabic ? "اكتشف جواز السفر" : "Explore the Fashion Passport"}
            <NavIcon name="arrow" />
          </Link>
        </div>
      </section>

      <SaveToCollectionPrompt
        item={collectionPromptItem}
        isArabic={isArabic}
        onClose={() => setCollectionPromptItem(null)}
      />
    </main>
  );
}

export default Home;
