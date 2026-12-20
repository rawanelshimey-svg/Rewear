import { useEffect, useMemo, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { case3Api } from "../api/case3Api";
import { useLanguage } from "../components/context/LanguageContext";
import "../assets/styles/Wishlist.css";

const emptyCollection = { name: "", description: "", items: [] };

const copy = {
  en: {
    eyebrow: "YOUR PERSONAL STYLE",
    title: "My Wishlist",
    subtitle: "Keep the pieces you love, all in one place.",
    savedTab: "Saved items",
    collectionsTab: "Collections",
    savedHeading: "Saved clothing",
    savedCount: "saved pieces",
    noSaved: "Your wishlist is empty for now.",
    explore: "Explore clothing",
    remove: "Remove",
    available: "Available",
    unavailable: "Unavailable",
    category: "Category",
    size: "Size",
    style: "Style",
    condition: "Condition",
    deleted: "Listing no longer available",
    collectionsHeading: "Your collections",
    createCollection: "Create collection",
    noCollections: "Your collections will live here.",
    noCollectionsHint: "Group your saved pieces into collections that match your style.",
    view: "View collection",
    edit: "Edit",
    delete: "Delete",
    savedCountLabel: "pieces",
    collectionEmpty: "This collection is empty.",
    back: "Back to collections",
    removeFromCollection: "Remove from collection",
    collectionName: "Collection name",
    collectionNamePlaceholder: "e.g. Winter essentials",
    description: "Description (optional)",
    descriptionPlaceholder: "What is this collection about?",
    chooseItems: "Choose saved pieces",
    saveCollection: "Save collection",
    cancel: "Cancel",
    loading: "Loading your wishlist…",
    itemRemoved: "Item removed from your wishlist.",
    collectionSaved: "Collection saved.",
    collectionDeleted: "Collection deleted.",
    confirmDelete: "Delete this collection?",
    actionError: "Something went wrong. Please try again.",
    saveFirst: "Save some clothing before creating a collection.",
    untitled: "Untitled collection"
  },
  ar: {
    eyebrow: "أسلوبك الشخصي",
    title: "قائمة المفضلة",
    subtitle: "احتفظ بالقطع التي تحبها في مكان واحد.",
    savedTab: "القطع المحفوظة",
    collectionsTab: "المجموعات",
    savedHeading: "الملابس المحفوظة",
    savedCount: "قطع محفوظة",
    noSaved: "قائمة المفضلة فارغة حالياً.",
    explore: "اكتشف الملابس",
    remove: "إزالة",
    available: "متاحة",
    unavailable: "غير متاحة",
    category: "الفئة",
    size: "المقاس",
    style: "النمط",
    condition: "الحالة",
    deleted: "الإعلان لم يعد متاحاً",
    collectionsHeading: "مجموعاتك",
    createCollection: "إنشاء مجموعة",
    noCollections: "ستظهر مجموعاتك هنا.",
    noCollectionsHint: "نظّم القطع المحفوظة في مجموعات تعبّر عن أسلوبك.",
    view: "عرض المجموعة",
    edit: "تعديل",
    delete: "حذف",
    savedCountLabel: "قطع",
    collectionEmpty: "هذه المجموعة فارغة.",
    back: "العودة إلى المجموعات",
    removeFromCollection: "إزالة من المجموعة",
    collectionName: "اسم المجموعة",
    collectionNamePlaceholder: "مثلاً: أساسيات الشتاء",
    description: "الوصف (اختياري)",
    descriptionPlaceholder: "ما فكرة هذه المجموعة؟",
    chooseItems: "اختر القطع المحفوظة",
    saveCollection: "حفظ المجموعة",
    cancel: "إلغاء",
    loading: "جارٍ تحميل قائمة المفضلة…",
    itemRemoved: "تمت إزالة القطعة من المفضلة.",
    collectionSaved: "تم حفظ المجموعة.",
    collectionDeleted: "تم حذف المجموعة.",
    confirmDelete: "هل تريد حذف هذه المجموعة؟",
    actionError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    saveFirst: "احفظ بعض الملابس قبل إنشاء مجموعة.",
    untitled: "مجموعة بدون اسم"
  }
};

const categoryNames = {
  Tops: "ملابس علوية",
  Bottoms: "ملابس سفلية",
  Dresses: "فساتين",
  Outerwear: "ملابس خارجية",
  Shoes: "أحذية",
  Accessories: "إكسسوارات"
};

const conditionNames = {
  New: "جديدة",
  "Like New": "كالجديدة",
  Good: "حالة جيدة",
  Fair: "حالة مقبولة"
};

function idOf(value) {
  return String(value?._id || value || "");
}

function SavedCard({ item, children, t, isArabic }) {
  const imageMissing = !item?.image;
  const category = item?.category || "";
  const condition = item?.condition || "";

  return (
    <article className="wishlist-card">
      <div className={`wishlist-card-image${imageMissing ? " is-missing" : ""}`}>
        {item?.image && (
          <img
            src={item.image}
            alt={item.description || "ReWear clothing"}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.hidden = true;
              event.currentTarget.parentElement?.classList.add("is-missing");
            }}
          />
        )}
        <div className="wishlist-image-fallback" aria-hidden="true">
          <span>ReWear.</span>
          <small>SECOND-HAND. FIRST CHOICE.</small>
        </div>
      </div>

      <div className="wishlist-card-content">
        <h3 dir="auto">{item ? item.description : t.deleted}</h3>
        {item && (
          <>
            <p className="wishlist-card-meta">
              {t.category}: {isArabic ? (categoryNames[category] || category) : category}
              <span>·</span>
              {t.size}: <bdi>{item.size || "—"}</bdi>
            </p>
            <p className="wishlist-card-meta" dir="auto">
              {t.style}: {item.style || "—"}
              <span>·</span>
              {t.condition}: {isArabic ? (conditionNames[condition] || condition) : condition}
            </p>
            <span className={`wishlist-status${item.availability === true ? " is-available" : " is-unavailable"}`}>
              {item.availability === true ? t.available : t.unavailable}
            </span>
          </>
        )}
        <div className="wishlist-card-actions">{children}</div>
      </div>
    </article>
  );
}

function CollectionCover({ items, name }) {
  const images = items
    .map((entry) => entry.clothing?.image)
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div className={`wishlist-collection-cover${images.length ? " has-images" : ""}`} aria-label={name}>
      {images.length ? (
        <div className={`wishlist-cover-grid count-${images.length}`}>
          {images.map((src, index) => <img src={src} alt="" key={`${src}-${index}`} loading="lazy" />)}
        </div>
      ) : (
        <div className="wishlist-cover-placeholder">
          <span>ReWear.</span>
          <small>CURATED BY YOU</small>
        </div>
      )}
    </div>
  );
}

function Wishlist() {
  const token = localStorage.getItem("token");
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const t = copy[isArabic ? "ar" : "en"];

  const [saved, setSaved] = useState([]);
  const [collections, setCollections] = useState([]);
  const [tab, setTab] = useState("saved");
  const [selectedCollectionId, setSelectedCollectionId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCollection);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [items, groups] = await Promise.all([
      case3Api("/wishlist"),
      case3Api("/collections")
    ]);
    setSaved(Array.isArray(items) ? items : []);
    setCollections(Array.isArray(groups) ? groups : []);
  }

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    Promise.all([case3Api("/wishlist"), case3Api("/collections")])
      .then(([items, groups]) => {
        if (!active) return;
        setSaved(Array.isArray(items) ? items : []);
        setCollections(Array.isArray(groups) ? groups : []);
      })
      .catch((error) => {
        if (active) setMessage(isArabic ? t.actionError : (error?.message || t.actionError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function perform(action, success) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      await load();
      if (success) setMessage(success);
    } catch (error) {
      setMessage(isArabic ? t.actionError : (error?.message || t.actionError));
    } finally {
      setBusy(false);
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyCollection);
  }

  function openCreateForm() {
    if (!saved.some((entry) => entry.clothing)) return;
    setEditingId(null);
    setForm({ ...emptyCollection, items: [] });
    setShowForm(true);
  }

  function openEditForm(group) {
    const validItems = (group.items || []).map(idOf).filter((id) =>
      saved.some((entry) => idOf(entry.clothing) === id)
    );
    setEditingId(group._id);
    setForm({
      name: group.name || "",
      description: group.description || "",
      items: validItems
    });
    setShowForm(true);
  }

  function toggleItem(id) {
    setForm((current) => ({
      ...current,
      items: current.items.includes(id)
        ? current.items.filter((value) => value !== id)
        : [...current.items, id]
    }));
  }

  async function saveCollection(event) {
    event.preventDefault();
    await perform(async () => {
      await case3Api(
        editingId ? `/collections/${editingId}` : "/collections",
        editingId ? "PUT" : "POST",
        form
      );
      closeForm();
      setSelectedCollectionId("");
    }, t.collectionSaved);
  }

  function removeSaved(id) {
    perform(() => case3Api(`/wishlist/${id}`, "DELETE"), t.itemRemoved);
  }

  function deleteCollection(group) {
    if (!window.confirm(t.confirmDelete)) return;
    perform(async () => {
      await case3Api(`/collections/${group._id}`, "DELETE");
      if (selectedCollectionId === group._id) setSelectedCollectionId("");
      if (editingId === group._id) closeForm();
    }, t.collectionDeleted);
  }

  function removeFromCollection(entry, group) {
    const clothingId = idOf(entry.clothing);
    const remaining = (group.items || []).map(idOf).filter((id) => id !== clothingId);
    perform(() => case3Api(`/collections/${group._id}`, "PUT", {
      name: group.name,
      description: group.description || "",
      items: remaining
    }));
  }

  const savedWithClothing = useMemo(
    () => saved.filter((entry) => Boolean(entry.clothing)),
    [saved]
  );

  const selectedCollection = collections.find((group) => group._id === selectedCollectionId);
  const selectedCollectionItems = selectedCollection
    ? savedWithClothing.filter((entry) => (selectedCollection.items || []).some((id) => idOf(id) === idOf(entry.clothing)))
    : [];

  if (!token) return <Navigate to="/login" replace />;

  return (
    <main className="clothing-page wishlist-page" dir={isArabic ? "rtl" : "ltr"}>
      <section className="wishlist-heading">
        <p className="welcome-tagline">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </section>

      <nav className="wishlist-tabs" aria-label={isArabic ? "أقسام المفضلة" : "Wishlist sections"}>
        <button
          type="button"
          className={tab === "saved" ? "active" : ""}
          aria-pressed={tab === "saved"}
          onClick={() => {
            setTab("saved");
            setSelectedCollectionId("");
          }}
        >
          <span>{t.savedTab}</span>
          <span className="wishlist-tab-count">{savedWithClothing.length}</span>
        </button>
        <button
          type="button"
          className={tab === "collections" ? "active" : ""}
          aria-pressed={tab === "collections"}
          onClick={() => {
            setTab("collections");
            setSelectedCollectionId("");
          }}
        >
          <span>{t.collectionsTab}</span>
          <span className="wishlist-tab-count">{collections.length}</span>
        </button>
      </nav>

      {message && <p className="wishlist-message" role="status">{message}</p>}

      {loading ? (
        <p className="wishlist-loading">{t.loading}</p>
      ) : (
        <>
          {tab === "saved" && (
            <section className="wishlist-section">
              <div className="wishlist-section-heading">
                <div>
                  <p className="wishlist-section-eyebrow">REWEAR / FAVOURITES</p>
                  <h2>{t.savedHeading}</h2>
                </div>
                <span>{savedWithClothing.length} {t.savedCount}</span>
              </div>

              {!savedWithClothing.length ? (
                <div className="wishlist-empty">
                  <span className="wishlist-empty-heart" aria-hidden="true">♡</span>
                  <p>{t.noSaved}</p>
                  <Link to="/clothing" className="wishlist-link-button">{t.explore}</Link>
                </div>
              ) : (
                <div className="wishlist-grid">
                  {savedWithClothing.map((entry) => (
                    <SavedCard key={entry._id} item={entry.clothing} t={t} isArabic={isArabic}>
                      <button
                        type="button"
                        disabled={busy}
                        className="wishlist-remove-button"
                        onClick={() => removeSaved(entry._id)}
                      >
                        {t.remove}
                      </button>
                    </SavedCard>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "collections" && (
            <section className="wishlist-section">
              {selectedCollection ? (
                <>
                  <div className="wishlist-section-heading wishlist-collection-detail-heading">
                    <div>
                      <p className="wishlist-section-eyebrow">REWEAR / COLLECTION</p>
                      <h2>{selectedCollection.name}</h2>
                      {selectedCollection.description && <p className="wishlist-collection-description">{selectedCollection.description}</p>}
                    </div>
                    <button type="button" className="wishlist-back-button" onClick={() => setSelectedCollectionId("")}>{t.back}</button>
                  </div>

                  {selectedCollectionItems.length ? (
                    <div className="wishlist-grid">
                      {selectedCollectionItems.map((entry) => (
                        <SavedCard key={entry._id} item={entry.clothing} t={t} isArabic={isArabic}>
                          <button
                            type="button"
                            disabled={busy}
                            className="wishlist-remove-button"
                            onClick={() => removeFromCollection(entry, selectedCollection)}
                          >
                            {t.removeFromCollection}
                          </button>
                        </SavedCard>
                      ))}
                    </div>
                  ) : (
                    <div className="wishlist-empty"><p>{t.collectionEmpty}</p></div>
                  )}
                </>
              ) : (
                <>
                  <div className="wishlist-section-heading wishlist-collections-heading">
                    <div>
                      <p className="wishlist-section-eyebrow">REWEAR / CURATED BY YOU</p>
                      <h2>{t.collectionsHeading}</h2>
                    </div>
                    {collections.length > 0 && (
                      <button
                        type="button"
                        className="wishlist-create-button wishlist-create-icon"
                        onClick={openCreateForm}
                        disabled={!savedWithClothing.length || busy}
                        aria-label={t.createCollection}
                        title={t.createCollection}
                      >
                        <span aria-hidden="true">＋</span>
                      </button>
                    )}
                  </div>

                  {!collections.length ? (
                    <div className="wishlist-empty wishlist-empty-collections">
                      <span className="wishlist-empty-folder" aria-hidden="true">▤</span>
                      <p>{t.noCollections}</p>
                      <small>{savedWithClothing.length ? t.noCollectionsHint : t.saveFirst}</small>
                      {!savedWithClothing.length && <Link to="/clothing" className="wishlist-link-button">{t.explore}</Link>}
                      {savedWithClothing.length > 0 && <button type="button" className="wishlist-empty-create" onClick={openCreateForm}>{t.createCollection}</button>}
                    </div>
                  ) : (
                    <div className="wishlist-collections-grid">
                      {collections.map((group) => {
                        const groupItems = savedWithClothing.filter((entry) =>
                          (group.items || []).some((id) => idOf(id) === idOf(entry.clothing))
                        );
                        return (
                          <article className="wishlist-collection-card" key={group._id}>
                            <button
                              type="button"
                              className="wishlist-collection-open"
                              onClick={() => setSelectedCollectionId(group._id)}
                              aria-label={`${t.view}: ${group.name}`}
                            >
                              <CollectionCover items={groupItems} name={group.name} />
                              <span className="wishlist-collection-open-label">{t.view} <span aria-hidden="true">↗</span></span>
                            </button>
                            <div className="wishlist-collection-info">
                              <div>
                                <h3>{group.name || t.untitled}</h3>
                                <p>{groupItems.length} {t.savedCountLabel}</p>
                              </div>
                              <div className="wishlist-collection-actions">
                                <button type="button" onClick={() => openEditForm(group)} disabled={busy}>{t.edit}</button>
                                <button type="button" className="wishlist-delete-collection" onClick={() => deleteCollection(group)} disabled={busy}>{t.delete}</button>
                              </div>
                            </div>
                            {group.description && <p className="wishlist-collection-card-description">{group.description}</p>}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </>
      )}

      {showForm && (
        <div
          className="wishlist-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) closeForm();
          }}
        >
          <section className="wishlist-modal" role="dialog" aria-modal="true" aria-labelledby="wishlist-form-title">
            <button type="button" className="wishlist-modal-close" onClick={closeForm} disabled={busy} aria-label={isArabic ? "إغلاق" : "Close"}>×</button>
            <p className="wishlist-section-eyebrow">REWEAR / COLLECTIONS</p>
            <h2 id="wishlist-form-title">{editingId ? t.edit : t.createCollection}</h2>
            <form className="wishlist-form" onSubmit={saveCollection}>
              <label>
                <span>{t.collectionName}</span>
                <input
                  required
                  maxLength={60}
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder={t.collectionNamePlaceholder}
                />
              </label>
              <label>
                <span>{t.description}</span>
                <textarea
                  rows={2}
                  maxLength={180}
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  placeholder={t.descriptionPlaceholder}
                />
              </label>
              <fieldset>
                <legend>{t.chooseItems}</legend>
                <div className="wishlist-select-items">
                  {savedWithClothing.map((entry) => {
                    const clothingId = idOf(entry.clothing);
                    return (
                      <label className="wishlist-select-item" key={entry._id}>
                        <input
                          type="checkbox"
                          checked={form.items.includes(clothingId)}
                          onChange={() => toggleItem(clothingId)}
                        />
                        <span className="wishlist-select-item-image">
                          {entry.clothing.image ? <img src={entry.clothing.image} alt="" /> : <span>RW</span>}
                        </span>
                        <span className="wishlist-select-item-name" dir="auto">{entry.clothing.description}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className="wishlist-form-actions">
                <button type="submit" className="wishlist-save-button" disabled={busy || !form.name.trim()}>{busy ? "…" : t.saveCollection}</button>
                <button type="button" className="wishlist-cancel-button" onClick={closeForm} disabled={busy}>{t.cancel}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default Wishlist;
