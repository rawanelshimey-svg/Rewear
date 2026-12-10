import './SwapRequests.css';
import { useLanguage } from './LanguageContext';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createSwapRequest } from './services/swapRequestService';

const API = 'http://localhost:3000/api/clothing';
export default function SendSwapRequest() {
  const { language } = useLanguage();
  const tr = (en, ar) => language === "ar" ? ar : en;
  const {id} = useParams();
  const navigate = useNavigate();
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
        if (active) {setRequestedItem(target); setWardrobe(own.filter(item => item.availability === true));}
      } catch (err) {if (active) setError(err.message);}
      finally {if (active) setLoading(false);}
    }
    load();
    return () => {active = false;};
  }, [id, navigate]);

  async function submit(e) {
    e.preventDefault(); setError('');
    if (!offeredClothing) {setError('Choose an item to offer.'); return;}
    setSending(true);
    try {await createSwapRequest({offeredClothing, requestedClothing: id, message}); setSuccess(true);}
    catch (err) {setError(err.message);}
    finally {setSending(false);}
  }
  if (loading) return <p>{tr("Loading clothing...", "جاري تحميل الملابس...")}</p>;
  return <main className="swap-page" dir={language === "ar" ? "rtl" : "ltr"}>
    <h1>{tr("Send a Swap Request", "إرسال طلب تبادل")}</h1>
    {error && <p className="swap-error" role="alert">{error}</p>}
    {success && <><p className="swap-success">{tr("Swap request sent successfully!", "تم إرسال طلب التبادل بنجاح!")}</p><button onClick={() => navigate('/exchanges?tab=sent')}>{tr("View My Sent Requests", "عرض طلباتي المرسلة")}</button></>}
    {requestedItem && <div className="requested-item"><h2>{tr("You want", "القطعة المطلوبة")}</h2><img src={requestedItem.image} alt={requestedItem.description}/><h3>{requestedItem.description}</h3><p>{tr("Size", "المقاس")}: {requestedItem.size}</p><p>{tr("Condition", "الحالة")}: {requestedItem.condition}</p></div>}
    {!success && requestedItem && <form onSubmit={submit}>
      <h2>{tr("Choose what you want to offer", "اختر القطعة التي ترغب في تقديمها")}</h2>
      {wardrobe.length === 0 ? <p>{tr("You have no available clothing. Upload an item first.", "لا توجد قطع متاحة في خزانتك. أضف قطعة أولاً.")}</p> : <div className="wardrobe-grid">{wardrobe.map(item => <label className="wardrobe-card" key={item._id}><input type="radio" name="offeredClothing" value={item._id} checked={offeredClothing === item._id} onChange={e => setOfferedClothing(e.target.value)}/><img src={item.image} alt={item.description}/><h3>{item.description}</h3><p>{tr("Size", "المقاس")}: {item.size}</p><p>{item.condition}</p></label>)}</div>}
      <label htmlFor="swap-message">{tr("Optional message", "رسالة اختيارية")}</label><textarea id="swap-message" value={message} onChange={e => setMessage(e.target.value)} rows={4} maxLength={500} placeholder={tr("Hi! Would you like to swap clothes?", "مرحباً! هل ترغب في تبادل الملابس؟")}/><p>{message.length}/500</p>
      <button type="submit" disabled={sending || !offeredClothing}>{sending ? tr("Sending...", "جاري الإرسال...") : tr("Send Swap Request", "إرسال الطلب")}</button>
    </form>}
    <button onClick={() => navigate('/clothing')}>{tr("Back to Clothing", "العودة إلى الملابس")}</button>
  </main>;
}
