import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE } from "../api/apiConfig";
import { useLanguage } from "../components/context/LanguageContext";
import { translateDescription } from "./Clothing";
import PublicProfileLink from "../components/PublicProfileLink";
import "../assets/styles/PublicProfile.css";

const labels = { Tops: "ملابس علوية", Bottoms: "ملابس سفلية", Dresses: "فساتين", Outerwear: "ملابس خارجية", Shoes: "أحذية", Accessories: "إكسسوارات", New: "جديدة", "Like New": "كالجديدة", Good: "حالة جيدة", Fair: "حالة مقبولة", "One Size": "مقاس واحد", Adjustable: "قابل للتعديل", Custom: "مقاس مخصص", "Not Applicable": "لا ينطبق" };
function LocalText({ text, saved, language }) {
  const original = String(text || "");
  const target = saved?.[language] || "";
  const token = localStorage.getItem("token");
  const needs = !target && original.trim() && (/[\u0600-\u06ff]/.test(original) ? "ar" : "en") !== language;
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    if (needs && token) translateDescription(original, language, token).then(value => {
      if (active) setResult({ original, language, value });
    }).catch(() => {
      if (active) setResult({ original, language, value: original });
    });
    return () => { active = false; };
  }, [original, language, token, needs]);
  return <bdi>{target || (result?.original === original && result?.language === language ? result.value : original)}</bdi>;
}
function Photo({ src, name, avatar = false }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return <div className={avatar ? "rw-public-avatar" : "rw-public-photo"}>
    {src && !failed ? <img src={src} alt={name || ""} loading="lazy" onError={() => setFailed(true)} /> : <span aria-hidden="true">{avatar ? (name || "R").trim().charAt(0).toUpperCase() : "ReWear."}</span>}
  </div>;
}
function Stars({ rating, label }) {
  return <span className="rw-public-stars" role="img" aria-label={label} dir="ltr"><span aria-hidden="true">★★★★★</span><span aria-hidden="true" className="rw-public-stars-fill" style={{width: `${Math.min(5, Math.max(0, rating)) * 20}%`}}>★★★★★</span></span>;
}
export default function PublicProfile() {
  const { userId } = useParams();
  const { language } = useLanguage();
  const ar = language === "ar";
  const tr = (en, arabic) => ar ? arabic : en;
  const format = number => new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-GB", { maximumFractionDigits: 1 }).format(number);
  const local = value => ar ? (labels[value] || String(value || "").replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[Number(d)])) : value;
  const [state, setState] = useState({ id: null, status: "loading" });
  const [tab, setTab] = useState("listings");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setTab("listings");
    setState({ id: userId, status: "loading" });
    fetch(`${API_BASE}/profile/public/${encodeURIComponent(userId)}`, {signal: controller.signal})
      .then(async response => {
        if (response.status === 404 || response.status === 400) return {status: "missing"};
        if (!response.ok) throw new Error("Profile request failed");
        const data = await response.json();
        if (!data.user || !Array.isArray(data.listings) || !Array.isArray(data.reviews)) throw new Error("Invalid response");
        return { status: "ready", data };
      }).then(next => { if (!controller.signal.aborted) setState({ id: userId, ...next }); })
      .catch(() => { if (!controller.signal.aborted) setState({ id: userId, status: "error" }); });
    return () => controller.abort();
  }, [userId, retry]);
  const status = state.id === userId ? state.status : "loading";
  const token = localStorage.getItem("token");
  let ownId = "";
  try { const own = JSON.parse(localStorage.getItem("user") || "null"); ownId = String(own?._id || own?.id || own?.userId || ""); } catch {}
  return <main className="rw-public-page" dir={ar ? "rtl" : "ltr"}>
    <Link className="rw-public-back" to="/clothing">{tr("← Explore clothing", "العودة لاكتشاف الملابس")}</Link>
    {status === "loading" ? <p role="status">{tr("Loading member profile…", "جارٍ تحميل الحساب…")}</p> : status !== "ready" ? <div className="rw-public-empty" role="alert">
      <p>{status === "missing" ? tr("This member is no longer available.", "هذا العضو غير متاح.") : tr("We couldn't load this profile.", "تعذر تحميل هذا الحساب.")}</p>
      {status === "error" && <button className="rw-public-action" onClick={() => setRetry(n => n + 1)}>{tr("Try again", "حاول مرة أخرى")}</button>}
    </div> : (() => {
      const { user, listings, reviews, completedSwaps } = state.data;
      const ratings = reviews.map(r => Number(r.rating)).filter(r => Number.isInteger(r) && r >= 1 && r <= 5);
      const average = ratings.length ? ratings.reduce((a,b) => a+b, 0) / ratings.length : 0;
      const scoreLabel = `${tr("Average rating", "متوسط التقييم")}: ${format(average)} / ${format(5)}`;
      return <>
        <section className="rw-public-identity">
          <Photo src={user.profilePicture} name={user.name} avatar />
          <div className="rw-public-person"><p className="rw-public-eyebrow">{tr("REWEAR MEMBER", "عضو في ريوير")}</p><h1><bdi>{user.name}</bdi></h1>
            <div className="rw-public-rating">{ratings.length ? <><Stars rating={average} label={scoreLabel} /><bdi>{format(average)} / {format(5)}</bdi><span>({format(reviews.length)})</span></> : <span>{tr("No reviews yet", "لا توجد تقييمات بعد")}</span>}</div>
            <p className="rw-public-bio">{user.bio ? <LocalText text={user.bio} language={language} /> : tr("Every piece has a journey.", "لكل قطعة رحلة.")}</p>
            {ownId === String(user._id) && <Link className="rw-public-back" to="/profile">{tr("My private profile", "حسابي الشخصي")}</Link>}
          </div>
        </section>
        <div className="rw-public-stats"><div><strong>{format(completedSwaps || 0)}</strong><span>{tr("Completed swaps", "تبادلات مكتملة")}</span></div><div><strong>{format(listings.length)}</strong><span>{tr("Listed pieces", "قطع معروضة")}</span></div></div>
        <div className="rw-public-tabs" role="group" aria-label={tr("Profile sections", "أقسام الحساب")}>
          <button type="button" className={tab === "listings" ? "is-active" : ""} aria-pressed={tab === "listings"} onClick={() => setTab("listings")}>{tr("Listed pieces", "القطع المعروضة")} ({format(listings.length)})</button>
          <button type="button" className={tab === "reviews" ? "is-active" : ""} aria-pressed={tab === "reviews"} onClick={() => setTab("reviews")}>{tr("Reviews", "التقييمات")} ({format(reviews.length)})</button>
        </div>
        {tab === "listings" ? (listings.length ? <div className="rw-public-grid">{listings.map(item => <article className="rw-public-card" key={item._id}>
          <Photo src={item.image} name={item.description} /><div className="rw-public-card-body"><h2><LocalText text={item.description} saved={item.descriptionTranslations} language={language} /></h2><p>{local(item.category)} · <bdi>{local(item.size)}</bdi></p><p>{local(item.condition)}{item.style && <> · <LocalText text={item.style} language={language} /></>}</p>
          {ownId !== String(user._id) && <Link className="rw-public-action" to={token ? `/swap-request/${item._id}` : "/login"}>{tr("Request swap", "طلب تبادل")}</Link>}</div></article>)}</div> : <p className="rw-public-empty">{tr("No publicly listed pieces right now.", "لا توجد قطع معروضة حاليًا.")}</p>) : (reviews.length ? <div className="rw-public-reviews">{reviews.map(review => <article className="rw-public-review" key={review._id}><div className="rw-public-review-top"><Photo src={review.reviewer?.profilePicture} name={review.reviewer?.name} avatar /><div className="rw-public-review-person"><PublicProfileLink user={review.reviewer} fallback={tr("ReWear member", "عضو ريوير")} /><time dateTime={review.createdAt}>{review.createdAt && !Number.isNaN(new Date(review.createdAt).getTime()) ? new Date(review.createdAt).toLocaleDateString(ar ? "ar-EG" : "en-GB", {day:"numeric",month:"short",year:"numeric"}) : ""}</time></div><Stars rating={Number(review.rating) || 0} label={`${tr("Rating", "التقييم")}: ${format(review.rating)} / ${format(5)}`} /></div><p>{review.comment?.trim() ? <LocalText text={review.comment} language={language} /> : tr("No written comment.", "لا يوجد تعليق مكتوب.")}</p></article>)}</div> : <p className="rw-public-empty">{tr("No community reviews yet.", "لا توجد تقييمات بعد.")}</p>)}
      </>;
    })()}
  </main>;
}
