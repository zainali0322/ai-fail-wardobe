export default function OutfitCard({ outfit, index }) {
  return (
    <article className="outfit-card">
      <div className="outfit-card-heading">
        <span className="outfit-number">LOOK {String(index + 1).padStart(2, "0")}</span>
        {outfit.honest_mode && <span className="honest-badge">Honest mode</span>}
      </div>
      <div className="outfit-items">
        {outfit.items.map((item) => (
          <div className="outfit-item" key={item.id}>
            <span className="outfit-item-mark" aria-hidden="true">✦</span>
            <div>
              <strong>{item.name}</strong>
              <span className="outfit-item-meta">
                {[item.color, item.category].filter(Boolean).join(" · ")}
              </span>
              <p>{item.reason}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="outfit-reason">{outfit.overall_reason}</p>
    </article>
  );
}
