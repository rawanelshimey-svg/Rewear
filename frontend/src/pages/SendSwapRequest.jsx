import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";
import '../assets/styles/SwapRequests.css';
import '../assets/styles/PrivateOffer.css';
import { useLanguage } from '../components/context/LanguageContext';
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { createSwapRequest } from '../api/swapRequestService';

const API_BASE = REWEAR_API_BASE.replace(/\/+$/, "");
const API = `${API_BASE}/clothing`;
const TRANSLATION_API = `${API_BASE}/translate`;
const categories = { Tops: "ملابس علوية", Bottoms: "ملابس سفلية", Dresses: "فساتين", Outerwear: "ملابس خارجية", Shoes: "أحذية", Accessories: "إكسسوارات" };
const conditions = { New: "جديدة", "Like New": "كالجديدة", Good: "حالة جيدة", Fair: "حالة مقبولة" };
const accessorySizes = { "One Size": "مقاس واحد", Adjustable: "قابل للتعديل", Custom: "مقاس مخصص", "Not Applicable": "لا ينطبق" };
const placeholder = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#e9e0cf"/><path d="M200 135v-15a19 19 0 1 1 19 19l-19 18-100 70q-10 10 5 10h190q15 0 5-10l-100-70" fill="none" stroke="#1c293d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>');


// Translate user-entered clothing names in this swap-request screen too.
// This uses the same authenticated /translate API contract as Clothing.jsx.
const swapTranslationCache = new Map();
const pendingSwapTranslations = new Map();
const swapTranslationQueue = [];
let activeSwapTranslations = 0;

function processSwapTranslationQueue() {
  while (activeSwapTranslations < 2 && swapTranslationQueue.length > 0) {
    const job = swapTranslationQueue.shift();
    activeSwapTranslations += 1;
    Promise.resolve()
      .then(job.run)
      .then(job.resolve, job.reject)
      .finally(() => {
        activeSwapTranslations -= 1;
        processSwapTranslationQueue();
      });
  }
}

function queueSwapTranslation(run) {
  return new Promise((resolve, reject) => {
    swapTranslationQueue.push({ run, resolve, reject });
    processSwapTranslationQueue();
  });
}

function detectSwapTextLanguage(value) {
  return /[\u0600-\u06FF]/.test(String(value || "")) ? "ar" : "en";
}

function translateSwapText(value, targetLang, token) {
  const text = String(value || "").trim();
  if (!text || detectSwapTextLanguage(text) === targetLang) {
    return Promise.resolve(text);
  }

  const sourceLang = detectSwapTextLanguage(text);
  const cacheKey = JSON.stringify([text, targetLang]);
  if (swapTranslationCache.has(cacheKey)) {
    return Promise.resolve(swapTranslationCache.get(cacheKey));
  }
  if (pendingSwapTranslations.has(cacheKey)) {
    return pendingSwapTranslations.get(cacheKey);
  }

  const request = queueSwapTranslation(async () => {
    const response = await fetch(TRANSLATION_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ text, sourceLang, targetLang }),
      signal: AbortSignal.timeout(40000)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.translatedText !== "string" || !data.translatedText.trim()) {
      throw new Error(data.message || "Translation failed.");
    }

    const translated = data.translatedText.trim();
    if (swapTranslationCache.size >= 200) {
      const oldestKey = swapTranslationCache.keys().next().value;
      if (oldestKey) swapTranslationCache.delete(oldestKey);
    }
    swapTranslationCache.set(cacheKey, translated);
    return translated;
  }).finally(() => {
    pendingSwapTranslations.delete(cacheKey);
  });

  pendingSwapTranslations.set(cacheKey, request);
  return request;
}

function TranslatedSwapItemName({ text, language, token }) {
  const original = String(text || "");
  const needsTranslation = Boolean(original.trim()) && detectSwapTextLanguage(original) !== language;
  const [translated, setTranslated] = useState("");
  const [loadingTranslation, setLoadingTranslation] = useState(false);
  const [translationFailed, setTranslationFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    if (!needsTranslation || !token) {
      setTranslated(original);
      setLoadingTranslation(false);
      setTranslationFailed(false);
      return () => { active = false; };
    }

    setTranslated("");
    setTranslationFailed(false);
    setLoadingTranslation(true);

    translateSwapText(original, language, token)
      .then(result => {
        if (active) setTranslated(result);
      })
      .catch(error => {
        console.error("Swap item translation failed:", error);
        if (active) setTranslationFailed(true);
      })
      .finally(() => {
        if (active) setLoadingTranslation(false);
      });

    return () => { active = false; };
  }, [original, language, token, needsTranslation, retryCount]);

  const fallback = loadingTranslation
    ? (language === "ar" ? "جارٍ الترجمة..." : "Translating...")
    : original;

  return (
    <span dir="auto" aria-busy={loadingTranslation}>
      {needsTranslation && translated ? translated : fallback}
      {needsTranslation && translationFailed && !loadingTranslation && (
        <button
          type="button"
          className="swap-item-translation-retry"
          style={{ display: "inline-block", width: "auto", minWidth: 0, minHeight: 0, padding: "0 4px", marginInlineStart: "6px", border: 0, borderRadius: 0, background: "transparent", color: "#91383d", boxShadow: "none", fontSize: "0.72rem", textDecoration: "underline" }}
          onClick={() => setRetryCount(count => count + 1)}
        >
          {language === "ar" ? "إعادة المحاولة" : "Retry translation"}
        </button>
      )}
    </span>
  );
}
export default function SendSwapRequest() {
  const { language } = useLanguage();
  const tr = (en, ar) => language === "ar" ? ar : en;
  const {id} = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const suggestedOfferedId = searchParams.get('offered') || '';
  const [wardrobe, setWardrobe] = useState([]);
  const [requestedItem, setRequestedItem] = useState(null);
  const [offeredClothing, setOfferedClothing] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setSuccess(false); setRequestedItem(null); setOfferedClothing(''); setMessage('');
    async function load() {
      try {
        if (!localStorage.getItem('token')) { navigate('/login', {replace: true}); return; }
        const headers = {Authorization: `Bearer ${localStorage.getItem('token')}`};
        const [all, mine] = await Promise.all([fetch(API), fetch(`${API}/my-wardrobe`, {headers})]);
        if (!all.ok || !mine.ok) throw new Error('Failed to load clothing. Please check your login.');
        const [items, own] = await Promise.all([all.json(), mine.json()]);
        const target = items.find(item => item._id === id);
        if (!target || target.availability !== true) throw new Error('Requested clothing is unavailable.');
        if (own.some(item => item._id === id)) throw new Error('You cannot request your own clothing.');
        if (active) {
          const availableOwnItems = own.filter(item => item.availability === true);
          setRequestedItem(target);
          setWardrobe(availableOwnItems);
          setOfferedClothing(
            availableOwnItems.some(item => String(item._id) === String(suggestedOfferedId))
              ? suggestedOfferedId
              : ''
          );
        }
      } catch (err) {if (active) setError(err.message);}
      finally {if (active) setLoading(false);}
    }
    load();
    return () => {active = false;};
  }, [id, navigate, suggestedOfferedId]);

  async function submit(e) {
    e.preventDefault();
    if (sending || success) return;
    setError('');
    if (!offeredClothing) {setError(tr("Choose an item to offer.", "اختر قطعة لتقديمها.")); return;}
    setSending(true);
    try {
      if (!wardrobe.some(item => item._id === offeredClothing && item.availability === true)) {
        throw new Error(tr("Choose an available piece from your wardrobe.", "اختر قطعة متاحة من خزانتك."));
      }
      await createSwapRequest({offeredClothing, requestedClothing: id, message});
      setSuccess(true);
    }
    catch (err) {
      setError(
        language === 'ar' && err.message.includes('already part of an active swap')
          ? 'إحدى القطعتين مرتبطة بالفعل بطلب تبادل جارٍ.'
          : err.message
      );
    }
    finally {setSending(false);}
  }
  if (loading) return <p>{tr("Loading clothing...", "جاري تحميل الملابس...")}</p>;
  return <main className="swap-page quick-offer-page" dir={language === "ar" ? "rtl" : "ltr"}>
    <h1>{tr("Send a Swap Request", "إرسال طلب تبادل")}</h1>
    {error && <p className="swap-error" role="alert">{error}</p>}
    {success && <><p className="swap-success">{tr("Swap request sent successfully!", "تم إرسال طلب التبادل بنجاح!")}</p><button onClick={() => navigate('/exchanges?tab=sent')}>{tr("View My Sent Requests", "عرض طلباتي المرسلة")}</button></>}
    {requestedItem && <div className="requested-item"><h2>{tr("You want", "القطعة المطلوبة")}</h2><img src={requestedItem.image || placeholder} alt={requestedItem.description} onError={e => { if (e.currentTarget.getAttribute("src") !== placeholder) e.currentTarget.src = placeholder; }}/><h3><TranslatedSwapItemName text={requestedItem.description} language={language} token={localStorage.getItem("token")} /></h3><p>{tr("Size", "المقاس")}: {tr(requestedItem.size, accessorySizes[requestedItem.size] || requestedItem.size)}</p><p>{tr("Condition", "الحالة")}: {tr(requestedItem.condition, conditions[requestedItem.condition] || requestedItem.condition)}</p></div>}
    {!success && requestedItem && <form onSubmit={submit}>
      <h2>{tr("Choose from My Wardrobe", "اختر من خزانة ملابسي")}</h2>
      <p className="quick-hint">{tr("Tap any available piece, including private pieces that are not publicly listed.", "اختر أي قطعة متاحة، بما في ذلك القطع الخاصة غير المنشورة.")}</p>
      {wardrobe.length === 0 && <p className="quick-empty-wardrobe" role="status">{tr("No available pieces in your wardrobe yet.", "لا توجد قطع متاحة في خزانتك حالياً.")}</p>}
      <div className="quick-wardrobe-grid" role="group" aria-label={tr("Your available pieces", "قطعك المتاحة")}>
        {wardrobe.map(item => <button type="button" key={item._id} className={`quick-offer-tile ${offeredClothing === item._id ? "is-selected" : ""}`} aria-pressed={offeredClothing === item._id} onClick={() => setOfferedClothing(item._id)} disabled={sending}>
          <div className="quick-tile-photo"><img src={item.image || placeholder} alt="" onError={e => { if (e.currentTarget.getAttribute("src") !== placeholder) e.currentTarget.src = placeholder; }}/>{offeredClothing === item._id && <span className="quick-selected-mark" aria-hidden="true">✓</span>}</div>
          <strong><TranslatedSwapItemName text={item.description} language={language} token={localStorage.getItem("token")} /></strong><small>{tr(item.category, categories[item.category] || item.category)} · {tr(item.size, accessorySizes[item.size] || item.size)} · {tr(item.condition, conditions[item.condition] || item.condition)}</small>
          {item.privateOffer === true && <small className="private-piece-label">{tr("Private · Not listed", "خاصة · غير منشورة")}</small>}
        </button>)}
      </div>
      <details className="quick-optional quick-message"><summary>{tr("Add a message (optional)", "إضافة رسالة (اختياري)")}</summary><label htmlFor="swap-message">{tr("Optional message", "رسالة اختيارية")}</label><textarea id="swap-message" value={message} onChange={e => setMessage(e.target.value)} rows={4} maxLength={500} placeholder={tr("Hi! Would you like to swap clothes?", "مرحباً! هل ترغب في تبادل الملابس؟")}/><p>{message.length}/500</p></details>
      <button className="quick-send" type="submit" disabled={sending || !offeredClothing}>{sending ? tr("Sending...", "جاري الإرسال...") : tr("Send Swap Request", "إرسال الطلب")}</button>
    </form>}
    <button className="quick-back" onClick={() => navigate('/clothing')}>{tr("Back to Clothing", "العودة إلى الملابس")}</button>
  </main>;
}
