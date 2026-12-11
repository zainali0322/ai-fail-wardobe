import { useEffect, useState } from "react";

import {
  addWardrobeItem,
  deleteWardrobeItem,
  generateOutfits,
  listWardrobeItems,
} from "./api.js";
import OutfitCard from "./components/OutfitCard.jsx";
import Upload from "./components/Upload.jsx";
import "./App.css";

const CATEGORIES = ["top", "bottom", "outerwear", "shoes", "accessory", "dress"];
const INITIAL_FORM = { name: "", category: "top", color: "", season: "" };

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [uploadKey, setUploadKey] = useState(0);
  const [outfits, setOutfits] = useState([]);
  const [honestMode, setHonestMode] = useState(false);
  const [loadingItems, setLoadingItems] = useState(true);
  const [savingItem, setSavingItem] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listWardrobeItems()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoadingItems(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAddItem(event) {
    event.preventDefault();
    setSavingItem(true);
    setError("");
    try {
      const created = await addWardrobeItem({
        ...form,
        name: form.name.trim(),
        color: form.color.trim() || null,
        season: form.season || null,
        image_url: uploadedPhoto?.url || null,
      });
      setItems((current) => [...current, created]);
      setForm(INITIAL_FORM);
      setUploadedPhoto(null);
      setUploadKey((current) => current + 1);
      setOutfits([]);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingItem(false);
    }
  }

  async function handleDelete(itemId) {
    setDeletingId(itemId);
    setError("");
    try {
      await deleteWardrobeItem(itemId);
      setItems((current) => current.filter((item) => item.id !== itemId));
      setOutfits([]);
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingId("");
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    try {
      setOutfits(await generateOutfits(honestMode));
    } catch (generateError) {
      setError(generateError.message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="AI Wardrobe home">
          <span className="brand-mark">W</span>
          <span>wearwell</span>
        </a>
        <span className="topbar-note">A little more use from what you own.</span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">YOUR WARDROBE, REIMAGINED</p>
          <h1>Good style starts<br />with what you own.</h1>
          <p className="hero-description">
            Rediscover the pieces already in your closet. Add your clothes and
            get thoughtful outfit ideas, without buying more.
          </p>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>WEAR</span>
          <span>WHAT</span>
          <span>YOU OWN</span>
          <i>✳</i>
        </div>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      <section className="workspace">
        <div className="panel add-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">BUILD YOUR CLOSET</p>
              <h2>Add a piece</h2>
            </div>
            <span className="step-number">01</span>
          </div>
          <form onSubmit={handleAddItem} className="item-form">
            <label className="field-label" htmlFor="item-name">Item name</label>
            <input
              id="item-name"
              className="text-input"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Olive overshirt"
              required
              maxLength={120}
            />

            <div className="form-row">
              <div>
                <label className="field-label" htmlFor="item-category">Category</label>
                <select
                  id="item-category"
                  className="text-input"
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category[0].toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="item-color">Color</label>
                <input
                  id="item-color"
                  className="text-input"
                  value={form.color}
                  onChange={(event) => setForm({ ...form, color: event.target.value })}
                  placeholder="e.g. olive"
                  maxLength={60}
                />
              </div>
            </div>

            <label className="field-label" htmlFor="item-season">Season</label>
            <select
              id="item-season"
              className="text-input"
              value={form.season}
              onChange={(event) => setForm({ ...form, season: event.target.value })}
            >
              <option value="">Any season</option>
              {["spring", "summer", "fall", "winter", "all"].map((season) => (
                <option key={season} value={season}>
                  {season[0].toUpperCase() + season.slice(1)}
                </option>
              ))}
            </select>

            <Upload key={uploadKey} onUploaded={setUploadedPhoto} />
            <button className="button button-primary add-button" disabled={savingItem}>
              {savingItem ? "Adding…" : "Add to wardrobe"}
              <span aria-hidden="true">↗</span>
            </button>
          </form>
        </div>

        <div className="panel wardrobe-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE GOOD STUFF</p>
              <h2>Your wardrobe <span className="item-count">{items.length}</span></h2>
            </div>
            <span className="step-number">02</span>
          </div>

          {loadingItems ? (
            <p className="empty-state">Opening your wardrobe…</p>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <p>Your wardrobe is waiting.</p>
              <span>Add a few pieces to get started.</span>
            </div>
          ) : (
            <ul className="wardrobe-list">
              {items.map((item) => (
                <li className="wardrobe-item" key={item.id}>
                  <span className="item-monogram" aria-hidden="true">
                    {(item.name || "?").trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="wardrobe-item-copy">
                    <strong>{item.name}</strong>
                    <span>{[item.color, item.category].filter(Boolean).join(" · ")}</span>
                  </div>
                  <button
                    className="icon-button"
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    aria-label={`Remove ${item.name}`}
                    title="Remove item"
                  >
                    {deletingId === item.id ? "…" : "×"}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="outfit-controls">
            <label className="honest-toggle">
              <input
                type="checkbox"
                checked={honestMode}
                onChange={(event) => setHonestMode(event.target.checked)}
              />
              <span className="toggle-track" aria-hidden="true" />
              <span>
                <strong>Honesty mode</strong>
                <small>Direct feedback on color clashes</small>
              </span>
            </label>
            <button
              className="button button-primary generate-button"
              type="button"
              onClick={handleGenerate}
              disabled={generating || items.length < 2}
            >
              {generating ? "Styling…" : "Find outfit ideas"}
              <span aria-hidden="true">✦</span>
            </button>
            {items.length < 2 && (
              <p className="helper-text">Add at least two pieces to generate outfits.</p>
            )}
          </div>
        </div>
      </section>

      {outfits.length > 0 && (
        <section className="outfits-section">
          <div className="section-heading outfits-heading">
            <div>
              <p className="eyebrow">MADE FROM YOUR OWN CLOSET</p>
              <h2>Try these together</h2>
            </div>
            <span className="step-number">03</span>
          </div>
          <div className="outfit-grid">
            {outfits.map((outfit, index) => (
              <OutfitCard key={`${index}-${outfit.overall_reason}`} outfit={outfit} index={index} />
            ))}
          </div>
        </section>
      )}

      <footer className="footer">
        <span>wearwell</span>
        <span>Less shopping. More wearing.</span>
      </footer>
    </main>
  );
}
