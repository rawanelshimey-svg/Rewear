import { useEffect, useState } from "react";
import { case3Api } from "../api/case3Api";
import "../assets/styles/SaveToCollectionPrompt.css";

const copy = {
  en: {
    title: "Saved to your wishlist",
    subtitle: "Would you like to add this piece to a collection?",
    existing: "Add to an existing collection",
    create: "Create a new collection",
    notNow: "Not now",
    name: "Collection name",
    namePlaceholder: "e.g. Winter essentials",
    description: "Description (optional)",
    descriptionPlaceholder: "A little note about this collection",
    save: "Create collection",
    cancel: "Back",
    loading: "Loading your collections…",
    empty: "You don't have any collections yet.",
    error: "Couldn't update your collections. Please try again.",
    added: "Added"
  },
  ar: {
    title: "تمت الإضافة إلى المفضلة",
    subtitle: "هل تريد إضافة هذه القطعة إلى إحدى مجموعاتك؟",
    existing: "أضف إلى مجموعة موجودة",
    create: "إنشاء مجموعة جديدة",
    notNow: "ليس الآن",
    name: "اسم المجموعة",
    namePlaceholder: "مثلاً: أساسيات الشتاء",
    description: "الوصف (اختياري)",
    descriptionPlaceholder: "ملاحظة بسيطة عن هذه المجموعة",
    save: "إنشاء المجموعة",
    cancel: "رجوع",
    loading: "جارٍ تحميل مجموعاتك…",
    empty: "ليس لديك أي مجموعات حتى الآن.",
    error: "تعذر تحديث المجموعات. حاول مرة أخرى.",
    added: "تمت الإضافة"
  }
};

function idOf(value) {
  return String(value?._id || value || "");
}

export default function SaveToCollectionPrompt({ item, isArabic = false, onClose }) {
  const t = copy[isArabic ? "ar" : "en"];
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("choose");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!item?._id) return undefined;

    let active = true;
    setLoading(true);
    setMessage("");
    setMode("choose");
    setName("");
    setDescription("");

    case3Api("/collections")
      .then((data) => {
        if (active) setCollections(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setMessage(t.error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [item?._id, t.error]);

  if (!item) return null;

  async function addToCollection(group) {
    setBusy(true);
    setMessage("");

    try {
      const currentItems = (group.items || []).map(idOf);
      if (!currentItems.includes(String(item._id))) {
        await case3Api(`/collections/${group._id}`, "PUT", {
          name: group.name,
          description: group.description || "",
          items: [...currentItems, String(item._id)]
        });
      }
      onClose();
    } catch {
      setMessage(t.error);
    } finally {
      setBusy(false);
    }
  }

  async function createCollection(event) {
    event.preventDefault();
    if (!name.trim()) return;

    setBusy(true);
    setMessage("");

    try {
      await case3Api("/collections", "POST", {
        name: name.trim(),
        description: description.trim(),
        items: [String(item._id)]
      });
      onClose();
    } catch {
      setMessage(t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="save-collection-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        className="save-collection-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-collection-title"
        dir={isArabic ? "rtl" : "ltr"}
      >
        <button
          type="button"
          className="save-collection-close"
          aria-label={isArabic ? "إغلاق" : "Close"}
          onClick={onClose}
          disabled={busy}
        >
          ×
        </button>

        <div className="save-collection-mark" aria-hidden="true">♡</div>
        <p className="save-collection-eyebrow">REWEAR / SAVED</p>
        <h2 id="save-collection-title">{t.title}</h2>
        <p className="save-collection-subtitle">{t.subtitle}</p>

        <div className="save-collection-item">
          <div className="save-collection-item-image">
            {item.image ? (
              <img src={item.image} alt="" />
            ) : (
              <span>ReWear.</span>
            )}
          </div>
          <div className="save-collection-item-copy">
            <strong dir="auto">{item.description || (isArabic ? "قطعة ملابس" : "Clothing piece")}</strong>
            <span>{item.category || ""}{item.size ? ` · ${item.size}` : ""}</span>
          </div>
        </div>

        {loading ? (
          <p className="save-collection-loading">{t.loading}</p>
        ) : mode === "new" ? (
          <form className="save-collection-form" onSubmit={createCollection}>
            <label>
              <span>{t.name}</span>
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t.namePlaceholder}
                maxLength={60}
                required
              />
            </label>
            <label>
              <span>{t.description}</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t.descriptionPlaceholder}
                rows={2}
                maxLength={180}
              />
            </label>
            <div className="save-collection-actions">
              <button type="submit" className="save-collection-primary" disabled={busy || !name.trim()}>
                {busy ? "…" : t.save}
              </button>
              <button type="button" className="save-collection-secondary" onClick={() => setMode("choose")} disabled={busy}>
                {t.cancel}
              </button>
            </div>
          </form>
        ) : (
          <div className="save-collection-choices">
            {collections.length > 0 && (
              <div className="save-collection-existing">
                <p>{t.existing}</p>
                {collections.map((group) => {
                  const alreadyAdded = (group.items || []).some((id) => idOf(id) === String(item._id));
                  return (
                    <button
                      type="button"
                      className="save-collection-choice"
                      key={group._id}
                      onClick={() => addToCollection(group)}
                      disabled={busy || alreadyAdded}
                    >
                      <span className="save-collection-folder" aria-hidden="true">▤</span>
                      <span className="save-collection-choice-name">{group.name}</span>
                      <span className="save-collection-choice-action">{alreadyAdded ? t.added : "＋"}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className="save-collection-new-button"
              onClick={() => setMode("new")}
              disabled={busy}
            >
              <span aria-hidden="true">＋</span>
              {t.create}
            </button>
          </div>
        )}

        {message && <p className="save-collection-error" role="alert">{message}</p>}

        {mode === "choose" && (
          <button type="button" className="save-collection-not-now" onClick={onClose} disabled={busy}>
            {t.notNow}
          </button>
        )}
      </section>
    </div>
  );
}
