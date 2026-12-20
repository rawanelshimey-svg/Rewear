import PublicProfileLink from "./PublicProfileLink";
import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";
import '../assets/styles/SwapRequests.css';
import { useLanguage } from './context/LanguageContext';
import { useEffect, useState } from 'react';
import { getSentRequests, updateSwapRequest, cancelSwapRequest } from '../api/swapRequestService';

function SwapItem({heading, item, tr}) {
  return <div className="swap-item"><h3>{heading}</h3>{item && <img src={item.image} alt={item.description}/>}<p>{item?.description || tr('Item no longer available', 'القطعة غير متاحة')}</p><p>{tr("Size", "المقاس")}: {item?.size || '-'}</p></div>;
}
export default function SentRequests() {
  const { language } = useLanguage();
  const tr = (en, ar) => language === "ar" ? ar : en;
  const [requests, setRequests] = useState([]);
  const [wardrobe, setWardrobe] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editedMessage, setEditedMessage] = useState('');
  const [editedClothing, setEditedClothing] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadRequests() {
    try {setRequests(await getSentRequests());}
    catch (err) {setError(err.message);}
    finally {setLoading(false);}
  }
  useEffect(() => {loadRequests();}, []);
  async function startEditing(request) {
    setError(''); setSuccess(''); setBusy(true);
    try {
      const response = await fetch(`${REWEAR_API_BASE}/clothing/my-wardrobe`, {headers: {Authorization: `Bearer ${localStorage.getItem('token')}`}});
      if (!response.ok) throw new Error('Failed to load wardrobe');
      const items = (await response.json()).filter(item => item.availability === true);
      const offered = request.offeredClothing?._id || '';
      setWardrobe(items); setEditingId(request._id); setEditedMessage(request.message || ''); setEditedClothing(items.some(item => item._id === offered) ? offered : '');
    } catch (err) {setError(err.message);}
    finally {setBusy(false);}
  }
  async function handleUpdate(id) {
    setError(''); setSuccess('');
    if (!editedClothing) {setError('Please select a clothing item.'); return;}
    setBusy(true);
    try {await updateSwapRequest(id, {offeredClothing: editedClothing, message: editedMessage}); setEditingId(null); setSuccess(tr('Swap request updated successfully.', 'تم تعديل الطلب بنجاح.')); await loadRequests();}
    catch (err) {setError(err.message);}
    finally {setBusy(false);}
  }
  async function handleCancel(id) {
    if (!window.confirm(tr('Are you sure you want to cancel this swap request?', 'هل أنت متأكد من إلغاء طلب التبادل؟'))) return;
    setError(''); setSuccess(''); setBusy(true);
    try {await cancelSwapRequest(id); setEditingId(null); setSuccess(tr('Swap request cancelled successfully.', 'تم إلغاء الطلب بنجاح.')); await loadRequests();}
    catch (err) {setError(err.message);}
    finally {setBusy(false);}
  }
  if (loading) return <p>{tr("Loading swap requests...", "جاري تحميل الطلبات...")}</p>;
  return <main className="swap-page" dir={language === "ar" ? "rtl" : "ltr"}><h1>{tr("My Sent Requests", "طلباتي المرسلة")}</h1><p>{tr("View and manage your clothing swap requests.", "عرض وإدارة طلبات تبادل الملابس.")}</p>
    {error && <p className="swap-error" role="alert">{error}</p>}{success && <p className="swap-success">{success}</p>}
    {requests.length === 0 && !error && <p>{tr("You have not sent any swap requests yet.", "لم ترسل أي طلبات تبادل بعد.")}</p>}
    <div className="swap-request-list">{requests.map(request => <article key={request._id} className="swap-request-card">
      <div className="swap-request-header"><h2>{tr("Request to", "طلب إلى") } <PublicProfileLink user={request.receiver} fallback={tr("ReWear member", "عضو ريوير")} /></h2><span className={`swap-status ${request.status}`}>{tr(request.status.toUpperCase(), ({pending:'قيد الانتظار',accepted:'مقبول',rejected:'مرفوض',cancelled:'ملغى',completed:'مكتمل'})[request.status] || request.status)}</span></div>
      <p>{tr("Sent on", "تاريخ الإرسال")}: {new Date(request.createdAt).toLocaleDateString()}</p>
      <div className="swap-items"><SwapItem heading={tr("You offered", "القطعة المقدمة")} tr={tr} item={request.offeredClothing}/><div className="swap-arrow">⇄</div><SwapItem heading={tr("You requested", "القطعة المطلوبة")} tr={tr} item={request.requestedClothing}/></div>
      <p><strong>{tr("Message:", "الرسالة:")}</strong> {request.message || tr('No message', 'لا توجد رسالة')}</p>
      {request.status === 'pending' && (editingId === request._id ? <div className="swap-edit-form"><h3>{tr("Edit Swap Request", "تعديل طلب التبادل")}</h3><label htmlFor="edit-offer">{tr("Offered clothing", "القطعة المقدمة")}</label><select id="edit-offer" value={editedClothing} onChange={e => setEditedClothing(e.target.value)}><option value="">{tr("Select clothing", "اختر قطعة")}</option>{wardrobe.map(item => <option key={item._id} value={item._id}>{item.description} — {item.size}</option>)}</select><label htmlFor="edit-message">{tr("Message", "الرسالة")}</label><textarea id="edit-message" value={editedMessage} onChange={e => setEditedMessage(e.target.value)} rows={4} maxLength={500}/><button disabled={busy || !editedClothing} onClick={() => handleUpdate(request._id)}>{tr("Save Changes", "حفظ التعديلات")}</button><button disabled={busy} onClick={() => setEditingId(null)}>{tr("Discard Changes", "تجاهل التعديلات")}</button></div> : <div className="swap-actions"><button disabled={busy} onClick={() => startEditing(request)}>{tr("Edit Request", "تعديل الطلب")}</button><button disabled={busy} className="swap-cancel-button" onClick={() => handleCancel(request._id)}>{tr("Cancel Request", "إلغاء الطلب")}</button></div>)}
    </article>)}</div>
  </main>;
}
