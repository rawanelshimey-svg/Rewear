import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { case3Api } from "./case3Api";
import { useLanguage } from "./LanguageContext";
import "./Wishlist.css";

const emptyCollection = { name: "", description: "", items: [] };
const categories = ["Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", "Accessories"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

function case3CategoryLabel(value, language) {
  const labels = {
    tops: "ملابس علوية", bottoms: "ملابس سفلية", dresses: "فساتين",
    outerwear: "ملابس خارجية", shoes: "أحذية", accessories: "إكسسوارات",
    shirts: "قمصان", pants: "بناطيل", jackets: "سترات", other: "أخرى"
  };
  return language === "ar" ? (labels[String(value).toLowerCase()] || value) : value;
}

const case3Messages = {
  "Item removed.": "تمت إزالة العنصر.",
  "Collection saved.": "تم حفظ المجموعة.",
  "Preferences saved. Recommendations updated.": "تم حفظ التفضيلات وتحديث الاقتراحات.",
  "Collection deleted.": "تم حذف المجموعة.",
  "Item saved.": "تم حفظ العنصر.",
  "Failed to fetch": "تعذر الاتصال بالخادم."
};

function SavedCard({ item, children }) {
  const { language } = useLanguage();
  const tr = (en, ar) => language === "ar" ? ar : en;
  return <article className="clothing-card">
    {item && <img className="clothing-image" src={item.image} alt={item.description} />}
    <div className="clothing-info">
      <h3>{item ? item.description : tr("Listing deleted", "تم حذف الإعلان")}</h3>
      {item && <><p>{case3CategoryLabel(item.category, language)} · {tr("Size", "المقاس")} {item.size}</p><p>{item.style} · {item.condition}</p></>}
      <p className="case3-status">{item?.availability ? tr("Available", "متاح") : tr("Unavailable", "غير متاح")}</p>
      <div className="clothing-actions">{children}</div>
    </div>
  </article>;
}

function Wishlist() {
  const { language } = useLanguage();
  const tr = (en, ar) => language === "ar" ? ar : en;
  const token = localStorage.getItem("token");
  const [saved, setSaved] = useState([]);
  const [collections, setCollections] = useState([]);
  const [preferences, setPreferences] = useState({ sizes: [], categories: [] });
  const [styles, setStyles] = useState("");
  const [recommended, setRecommended] = useState([]);
  const [tab, setTab] = useState("saved");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [availability, setAvailability] = useState("");
  const [sort, setSort] = useState("newest");
  const [collectionId, setCollectionId] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCollection);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [items, groups, prefs, matches] = await Promise.all([
      case3Api("/wishlist"), case3Api("/collections"),
      case3Api("/preferences"), case3Api("/preferences/recommendations")
    ]);
    setSaved(items);
    setCollections(groups);
    setPreferences({ sizes: prefs.sizes, categories: prefs.categories });
    setStyles(prefs.styles.join(", "));
    setRecommended(matches);
  }

  useEffect(() => {
    if (token) load().catch(error => setMessage(error.message)).finally(() => setLoading(false));
  }, [token]);

  async function perform(action, success) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      await load();
      setMessage(success);
    } catch (error) {
      setMessage(error.message);
    } finally { setBusy(false); }
  }

  function remove(id) {
    perform(() => case3Api(`/wishlist/${id}`, "DELETE"), "Item removed.");
  }

  function saveCollection(event) {
    event.preventDefault();
    perform(async () => {
      await case3Api(editing ? `/collections/${editing}` : "/collections", editing ? "PUT" : "POST", form);
      setEditing(null);
      setForm(emptyCollection);
    }, "Collection saved.");
  }

  function editCollection(group) {
    setEditing(group._id);
    setForm({ name: group.name, description: group.description,
      items: group.items.filter(id => saved.some(entry => entry.clothing?._id === id)) });
    setTab("collections");
  }

  function toggleItem(id) {
    setForm({ ...form, items: form.items.includes(id) ? form.items.filter(value => value !== id) : [...form.items, id] });
  }

  function togglePreference(field, value) {
    const choices = preferences[field];
    setPreferences({ ...preferences, [field]: choices.includes(value) ? choices.filter(choice => choice !== value) : [...choices, value] });
  }

  function savePreferences(event) {
    event.preventDefault();
    perform(() => case3Api("/preferences", "PUT", { ...preferences, styles: styles.split(",").map(value => value.trim()).filter(Boolean) }), "Preferences saved. Recommendations updated.");
  }

  if (!token) return <Navigate to="/login" replace />;
  const selected = collections.find(group => group._id === collectionId);
  const filtered = saved.filter(entry => {
    const item = entry.clothing;
    return (!category || item?.category === category) && (!size || item?.size === size) &&
      (!availability || (availability === "available" ? item?.availability === true : !item?.availability)) &&
      (!selected || selected.items.includes(item?._id));
  }).sort((a, b) => sort === "oldest" ? new Date(a.createdAt) - new Date(b.createdAt) :
    sort === "name" ? (a.clothing?.description || "").localeCompare(b.clothing?.description || "") : new Date(b.createdAt) - new Date(a.createdAt));

  return <main className="clothing-page case3-page" dir={language === "ar" ? "rtl" : "ltr"}>
    <section className="clothing-heading"><p className="welcome-tagline">{tr("YOUR PERSONAL STYLE", "أسلوبك الشخصي")}</p><h1>{tr("My Wishlist", "المفضلة")}</h1><p>{tr("Save what you love, organize your favourites and discover clothing that suits you.", "احفظ ما تحب، ونظّم مفضلاتك، واكتشف الملابس التي تناسبك.")}</p></section>
    <nav className="clothing-nav">
      <button onClick={() => setTab("saved")}>{tr("Saved items", "العناصر المحفوظة")} ({saved.length})</button>
      <button onClick={() => setTab("collections")}>{tr("Collections", "المجموعات")}</button>
      <button onClick={() => setTab("preferences")}>{tr("Preferences & discovery", "التفضيلات والاكتشاف")}</button>
    </nav>
    {message && <p className="clothing-message" role="status">{language === "ar" ? (case3Messages[message] || message) : message}</p>}
    {loading ? <p>{tr("Loading your wishlist...", "جارٍ تحميل المفضلة...")}</p> : <>
      {tab === "saved" && <section>
        <h2>{tr("Saved clothing", "الملابس المحفوظة")}</h2>
        <div className="clothing-filters">
          <select aria-label={tr("Category", "الفئة")} value={category} onChange={e => setCategory(e.target.value)}><option value="">{tr("All categories", "جميع الفئات")}</option>{categories.map(value => <option key={value} value={value}>{case3CategoryLabel(value, language)}</option>)}</select>
          <select aria-label={tr("Size", "المقاس")} value={size} onChange={e => setSize(e.target.value)}><option value="">{tr("All sizes", "جميع المقاسات")}</option>{sizes.map(value => <option key={value}>{value}</option>)}</select>
          <select aria-label={tr("Availability", "التوفر")} value={availability} onChange={e => setAvailability(e.target.value)}><option value="">{tr("All availability", "جميع حالات التوفر")}</option><option value="available">{tr("Available", "متاح")}</option><option value="unavailable">{tr("Unavailable", "غير متاح")}</option></select>
          <select aria-label={tr("Collection", "المجموعة")} value={collectionId} onChange={e => setCollectionId(e.target.value)}><option value="">{tr("All collections", "جميع المجموعات")}</option>{collections.map(group => <option key={group._id} value={group._id}>{group.name}</option>)}</select>
          <select aria-label={tr("Sort", "الترتيب")} value={sort} onChange={e => setSort(e.target.value)}><option value="newest">{tr("Newest saved", "الأحدث حفظًا")}</option><option value="oldest">{tr("Oldest saved", "الأقدم حفظًا")}</option><option value="name">{tr("Name A–Z", "حسب الاسم")}</option></select>
        </div>
        {!filtered.length && <p>{tr("No matching saved clothing.", "لا توجد ملابس محفوظة مطابقة.")} <Link to="/clothing">{tr("Explore clothing", "استكشف الملابس")}</Link></p>}
        <div className="clothing-grid">{filtered.map(entry => <SavedCard key={entry._id} item={entry.clothing}><button disabled={busy} className="delete-button" onClick={() => remove(entry._id)}>{tr("Remove", "إزالة")}</button></SavedCard>)}</div>
      </section>}
      {tab === "collections" && <section>
        <h2>{tr("Your collections", "مجموعاتك")}</h2>
        <div className="case3-collections">{collections.map(group => <article key={group._id} className="case3-panel"><h3>{group.name}</h3><p>{group.description}</p><p>{group.items.filter(id => saved.some(entry => entry.clothing?._id === id)).length} {tr("saved items", "عناصر محفوظة")}</p><div className="clothing-actions"><button onClick={() => {setCollectionId(group._id); setCategory(""); setSize(""); setAvailability(""); setTab("saved");}}>{tr("View", "عرض")}</button><button onClick={() => editCollection(group)}>{tr("Edit", "تعديل")}</button><button className="delete-button" disabled={busy} onClick={() => perform(async () => {await case3Api(`/collections/${group._id}`, "DELETE"); if (collectionId === group._id) setCollectionId(""); if (editing === group._id) { setEditing(null); setForm(emptyCollection); }}, "Collection deleted.")}>{tr("Delete", "حذف")}</button></div></article>)}</div>
        <div className="clothing-form-section"><h2>{editing ? tr("Edit collection", "تعديل المجموعة") : tr("Create collection", "إنشاء مجموعة")}</h2><form className="clothing-form" onSubmit={saveCollection}>
          <label>{tr("Collection name", "اسم المجموعة")}<input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></label>
          <label>{tr("Description", "الوصف")}<input value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></label>
          <fieldset><legend>{tr("Select saved clothing", "اختر الملابس المحفوظة")}</legend>{saved.filter(entry => entry.clothing).map(entry => <label className="case3-check" key={entry._id}><input type="checkbox" checked={form.items.includes(entry.clothing._id)} onChange={() => toggleItem(entry.clothing._id)} />{entry.clothing.description}</label>)}{!saved.some(entry => entry.clothing) && <p>{tr("Save clothing first to add it to collections.", "احفظ الملابس أولًا لإضافتها إلى المجموعات.")}</p>}</fieldset>
          <button disabled={busy} type="submit">{tr("Save collection", "حفظ المجموعة")}</button>{editing && <button type="button" onClick={() => {setEditing(null); setForm(emptyCollection);}}>{tr("Cancel edit", "إلغاء التعديل")}</button>}
        </form></div>
      </section>}
      {tab === "preferences" && <section>
        <div className="clothing-form-section"><h2>{tr("My preferences", "تفضيلاتي")}</h2><form className="clothing-form" onSubmit={savePreferences}>
          <fieldset><legend>{tr("Preferred sizes", "المقاسات المفضلة")}</legend>{sizes.map(value => <label className="case3-check" key={value}><input type="checkbox" checked={preferences.sizes.includes(value)} onChange={() => togglePreference("sizes", value)} />{value}</label>)}</fieldset>
          <fieldset><legend>{tr("Preferred categories", "الفئات المفضلة")}</legend>{categories.map(value => <label className="case3-check" key={value}><input type="checkbox" checked={preferences.categories.includes(value)} onChange={() => togglePreference("categories", value)} />{case3CategoryLabel(value, language)}</label>)}</fieldset>
          <label>{tr("Preferred styles (comma separated)", "الأنماط المفضلة (افصل بينها بفاصلة)")}<input value={styles} placeholder="Casual, Formal" onChange={e => setStyles(e.target.value)} /></label><p>{tr("Leave a group empty to match any value in that group.", "اترك أي مجموعة فارغة لتشمل جميع الخيارات فيها.")}</p><button disabled={busy} type="submit">{tr("Save preferences", "حفظ التفضيلات")}</button>
        </form></div>
        <h2>{tr("Recommended for you", "اقتراحات لك")}</h2>{!recommended.length && <p>{tr("No matches yet. Set your preferences or try broader choices.", "لا توجد نتائج مطابقة بعد. حدّد تفضيلاتك أو جرّب خيارات أوسع.")}</p>}
        <div className="clothing-grid">{recommended.map(item => {const entry = saved.find(record => record.clothing?._id === item._id); return <SavedCard key={item._id} item={item}><button disabled={busy} onClick={() => entry ? remove(entry._id) : perform(() => case3Api("/wishlist", "POST", {clothing: item._id}), "Item saved.")}>{entry ? tr("Remove from wishlist", "إزالة من المفضلة") : tr("Save to wishlist", "إضافة إلى المفضلة")}</button></SavedCard>;})}</div>
      </section>}
    </>}
  </main>;
}
export default Wishlist;
