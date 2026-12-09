import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { case3Api } from "./case3Api";
import "./Wishlist.css";

const emptyCollection = { name: "", description: "", items: [] };
const categories = ["Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", "Accessories"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

function SavedCard({ item, children }) {
  return <article className="clothing-card">
    {item && <img className="clothing-image" src={item.image} alt={item.description} />}
    <div className="clothing-info">
      <h3>{item ? item.description : "Listing deleted"}</h3>
      {item && <><p>{item.category} · Size {item.size}</p><p>{item.style} · {item.condition}</p></>}
      <p className="case3-status">{item?.availability ? "Available" : "Unavailable"}</p>
      <div className="clothing-actions">{children}</div>
    </div>
  </article>;
}

function Wishlist() {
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

  return <main className="clothing-page case3-page">
    <section className="clothing-heading"><p className="welcome-tagline">YOUR PERSONAL STYLE</p><h1>My Wishlist</h1><p>Save what you love, organize your favourites and discover clothing that suits you.</p></section>
    <nav className="clothing-nav">
      <button onClick={() => setTab("saved")}>Saved items ({saved.length})</button>
      <button onClick={() => setTab("collections")}>Collections</button>
      <button onClick={() => setTab("preferences")}>Preferences & discovery</button>
    </nav>
    {message && <p className="clothing-message" role="status">{message}</p>}
    {loading ? <p>Loading your wishlist...</p> : <>
      {tab === "saved" && <section>
        <h2>Saved clothing</h2>
        <div className="clothing-filters">
          <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select>
          <select aria-label="Size" value={size} onChange={e => setSize(e.target.value)}><option value="">All sizes</option>{sizes.map(value => <option key={value}>{value}</option>)}</select>
          <select aria-label="Availability" value={availability} onChange={e => setAvailability(e.target.value)}><option value="">All availability</option><option value="available">Available</option><option value="unavailable">Unavailable</option></select>
          <select aria-label="Collection" value={collectionId} onChange={e => setCollectionId(e.target.value)}><option value="">All collections</option>{collections.map(group => <option key={group._id} value={group._id}>{group.name}</option>)}</select>
          <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest saved</option><option value="oldest">Oldest saved</option><option value="name">Name A–Z</option></select>
        </div>
        {!filtered.length && <p>No matching saved clothing. <Link to="/clothing">Explore clothing</Link></p>}
        <div className="clothing-grid">{filtered.map(entry => <SavedCard key={entry._id} item={entry.clothing}><button disabled={busy} className="delete-button" onClick={() => remove(entry._id)}>Remove</button></SavedCard>)}</div>
      </section>}
      {tab === "collections" && <section>
        <h2>Your collections</h2>
        <div className="case3-collections">{collections.map(group => <article key={group._id} className="case3-panel"><h3>{group.name}</h3><p>{group.description}</p><p>{group.items.filter(id => saved.some(entry => entry.clothing?._id === id)).length} saved items</p><div className="clothing-actions"><button onClick={() => {setCollectionId(group._id); setCategory(""); setSize(""); setAvailability(""); setTab("saved");}}>View</button><button onClick={() => editCollection(group)}>Edit</button><button className="delete-button" disabled={busy} onClick={() => perform(async () => {await case3Api(`/collections/${group._id}`, "DELETE"); if (collectionId === group._id) setCollectionId(""); if (editing === group._id) { setEditing(null); setForm(emptyCollection); }}, "Collection deleted.")}>Delete</button></div></article>)}</div>
        <div className="clothing-form-section"><h2>{editing ? "Edit collection" : "Create collection"}</h2><form className="clothing-form" onSubmit={saveCollection}>
          <label>Collection name<input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></label>
          <label>Description<input value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></label>
          <fieldset><legend>Select saved clothing</legend>{saved.filter(entry => entry.clothing).map(entry => <label className="case3-check" key={entry._id}><input type="checkbox" checked={form.items.includes(entry.clothing._id)} onChange={() => toggleItem(entry.clothing._id)} />{entry.clothing.description}</label>)}{!saved.some(entry => entry.clothing) && <p>Save clothing first to add it to collections.</p>}</fieldset>
          <button disabled={busy} type="submit">Save collection</button>{editing && <button type="button" onClick={() => {setEditing(null); setForm(emptyCollection);}}>Cancel edit</button>}
        </form></div>
      </section>}
      {tab === "preferences" && <section>
        <div className="clothing-form-section"><h2>My preferences</h2><form className="clothing-form" onSubmit={savePreferences}>
          <fieldset><legend>Preferred sizes</legend>{sizes.map(value => <label className="case3-check" key={value}><input type="checkbox" checked={preferences.sizes.includes(value)} onChange={() => togglePreference("sizes", value)} />{value}</label>)}</fieldset>
          <fieldset><legend>Preferred categories</legend>{categories.map(value => <label className="case3-check" key={value}><input type="checkbox" checked={preferences.categories.includes(value)} onChange={() => togglePreference("categories", value)} />{value}</label>)}</fieldset>
          <label>Preferred styles (comma separated)<input value={styles} placeholder="Casual, Formal" onChange={e => setStyles(e.target.value)} /></label><p>Leave a group empty to match any value in that group.</p><button disabled={busy} type="submit">Save preferences</button>
        </form></div>
        <h2>Recommended for you</h2>{!recommended.length && <p>No matches yet. Set your preferences or try broader choices.</p>}
        <div className="clothing-grid">{recommended.map(item => {const entry = saved.find(record => record.clothing?._id === item._id); return <SavedCard key={item._id} item={item}><button disabled={busy} onClick={() => entry ? remove(entry._id) : perform(() => case3Api("/wishlist", "POST", {clothing: item._id}), "Item saved.")}>{entry ? "Remove from wishlist" : "Save to wishlist"}</button></SavedCard>;})}</div>
      </section>}
    </>}
  </main>;
}
export default Wishlist;
