import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";
import { case3Api } from "./case3Api";

const API = "http://localhost:3000/api/clothing";

const emptyForm = {
  description: "",
  category: "",
  size: "",
  style: "",
  condition: "",
  image: ""
};

function Clothing() {
  const [clothes, setClothes] = useState([]);
  const [myClothes, setMyClothes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState("explore");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [condition, setCondition] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");
  const [savedItems, setSavedItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const loadSaved = async () => {
    if (!token) return;
    try { setSavedItems(await case3Api("/wishlist")); }
    catch (error) { setMessage(error.message); }
  };

  const toggleSaved = async (item) => {
    setSaving(true);
    try {
      const existing = savedItems.find(entry => entry.clothing?._id === item._id);
      if (existing) await case3Api(`/wishlist/${existing._id}`, "DELETE");
      else await case3Api("/wishlist", "POST", { clothing: item._id });
      await loadSaved();
      setMessage(existing ? "Removed from wishlist." : "Saved to wishlist!");
    } catch (error) { setMessage(error.message); }
    finally { setSaving(false); }
  };

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  const loadClothes = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();
      if (response.ok) setClothes(data);
    } catch {
      setMessage("Could not load clothing.");
    }
  };

  const loadMyClothes = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API}/my-wardrobe`, {
        headers: authHeaders
      });
      const data = await response.json();

      if (response.ok) setMyClothes(data);
      else setMessage(data.message);
    } catch {
      setMessage("Could not load your wardrobe.");
    }
  };

  useEffect(() => {
    loadClothes();
    loadMyClothes();
    loadSaved();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setMessage("Please login first.");
      return;
    }

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: authHeaders,
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong.");
        return;
      }

      setMessage(
        editingId
          ? "Clothing updated successfully!"
          : "Clothing uploaded successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);

      await loadClothes();
      await loadMyClothes();
      setPage("wardrobe");
    } catch {
      setMessage("Could not connect to the server.");
    }
  };

  const startEditing = (item) => {
    setForm({
      description: item.description,
      category: item.category,
      size: item.size,
      style: item.style,
      condition: item.condition,
      image: item.image
    });

    setEditingId(item._id);
    setPage("upload");
    setMessage("");
  };

  const deleteClothing = async (id) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: authHeaders
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Clothing deleted successfully!");
        await loadClothes();
        await loadMyClothes();
      } else {
        setMessage(data.message || "Delete failed.");
      }
    } catch {
      setMessage("Could not connect to the server.");
    }
  };

  const openUpload = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setPage("upload");
  };

  const filteredClothes = clothes.filter((item) => {
    return (
      item.description.toLowerCase().includes(search.toLowerCase()) &&
      (!category || item.category === category) &&
      (!size || item.size === size) &&
      (!condition || item.condition === condition)
    );
  });

  const ClothingCards = ({ items, ownerActions = false }) => (
    <div className="clothing-grid">
      {items.length === 0 ? (
        <p>No clothing found.</p>
      ) : (
        items.map((item) => (
          <div className="clothing-card" key={item._id}>
            <img
              src={item.image}
              alt={item.description}
              className="clothing-image"
            />
            <div className="clothing-info">
              <h3>{item.description}</h3>
              <p>{item.category} · Size {item.size}</p>
              <p>{item.style} · {item.condition}</p>
              {item.owner?.name && (
                <p>Listed by {item.owner.name}</p>
              )}

              {!ownerActions && String(item.owner?._id || item.owner) !== String(currentUser?._id || currentUser?.id) && (
                <div className="clothing-actions">
                  {token ? <button disabled={saving} onClick={() => toggleSaved(item)}>
                    {savedItems.some(entry => entry.clothing?._id === item._id) ? "♥ Saved — remove" : "♡ Save to wishlist"}
                  </button> : <Link to="/login">Login to save</Link>}
                  {item.availability === true && !myClothes.some(own => own._id === item._id) && (
                    <Link to={token ? `/swap-request/${item._id}` : "/login"}>
                      <span className="editorial-button primary">Request Swap</span>
                    </Link>
                  )}
                </div>
              )}

              {ownerActions && (
                <div className="clothing-actions">
                  <button onClick={() => startEditing(item)}>
                    Edit
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => deleteClothing(item._id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <main className="clothing-page">
      <section className="clothing-heading">
        <p className="welcome-tagline">SECOND-HAND. FIRST CHOICE.</p>
        <h1>Discover pre-loved fashion</h1>
        <p>Give beautiful clothes a second life.</p>
      </section>

      <nav className="clothing-nav">
        <button onClick={() => setPage("explore")}>Explore</button>
        <button onClick={openUpload}>Upload Clothing</button>
        <button onClick={() => {
          loadMyClothes();
          setPage("wardrobe");
        }}>
          My Wardrobe
        </button>
      </nav>

      {message && <p className="clothing-message">{message}</p>}

      {page === "explore" && (
        <section>
          <h2>Explore Clothing</h2>

          <div className="clothing-filters">
            <input
              placeholder="Search clothing..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Tops">Tops</option>
              <option value="Bottoms">Bottoms</option>
              <option value="Dresses">Dresses</option>
              <option value="Outerwear">Outerwear</option>
              <option value="Shoes">Shoes</option>
              <option value="Accessories">Accessories</option>
            </select>

            <select value={size} onChange={(e) => setSize(e.target.value)}>
              <option value="">All Sizes</option>
              {["XS", "S", "M", "L", "XL", "XXL"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select value={condition} onChange={(e) => setCondition(e.target.value)}>
              <option value="">All Conditions</option>
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>

            <button onClick={() => {
              setSearch("");
              setCategory("");
              setSize("");
              setCondition("");
            }}>
              Clear Filters
            </button>
          </div>

          <ClothingCards items={filteredClothes} />
        </section>
      )}

      {page === "upload" && (
        <section className="clothing-form-section">
          <h2>{editingId ? "Edit Listing" : "Upload Your Clothing"}</h2>

          <form onSubmit={handleSubmit} className="clothing-form">
            <input
              name="description"
              placeholder="Clothing description"
              value={form.description}
              onChange={handleChange}
              required
            />

            <select name="category" value={form.category} onChange={handleChange} required>
              <option value="">Select Category</option>
              {["Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", "Accessories"].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select name="size" value={form.size} onChange={handleChange} required>
              <option value="">Select Size</option>
              {["XS", "S", "M", "L", "XL", "XXL"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <input
              name="style"
              placeholder="Style (e.g. Casual)"
              value={form.style}
              onChange={handleChange}
              required
            />

            <select name="condition" value={form.condition} onChange={handleChange} required>
              <option value="">Select Condition</option>
              {["New", "Like New", "Good", "Fair"].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <input
              name="image"
              placeholder="Image URL"
              value={form.image}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {editingId ? "Save Changes" : "Upload Clothing"}
            </button>

            <button type="button" onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setPage("explore");
            }}>
              Cancel
            </button>
          </form>
        </section>
      )}

      {page === "wardrobe" && (
        <section>
          <h2>My Wardrobe</h2>
          <p>Manage your clothing listings here.</p>
          <ClothingCards items={myClothes} ownerActions={true} />
        </section>
      )}
    </main>
  );
}

export default Clothing;
