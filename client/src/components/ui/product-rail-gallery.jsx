import { useEffect, useState } from "react";
import { tint } from "../../tint.js";

export function PhotoCredit({ product, className = "" }) {
  if (!product.imageCredit) return null;
  const credit = `Photo by ${product.imageCredit}`;
  const href = typeof product.imageCreditUrl === "string" && product.imageCreditUrl.startsWith("https://")
    ? product.imageCreditUrl
    : null;

  return href
    ? <a className={className} href={href} target="_blank" rel="noreferrer">{credit}</a>
    : <span className={className}>{credit}</span>;
}

const CHART = [
  ["S", "36 in", "28 in", "27 in"],
  ["M", "40 in", "30 in", "28 in"],
  ["L", "44 in", "32 in", "29 in"],
  ["XL", "48 in", "34 in", "30 in"],
];

function RailImage({ src, color, mode, cutout, alt }) {
  const [rendered, setRendered] = useState(src);

  useEffect(() => {
    let alive = true;
    setRendered(src);
    if (src && cutout) {
      tint(src, color || "#ffffff", mode)
        .then((next) => alive && setRendered(next))
        .catch(() => {});
    }
    return () => { alive = false; };
  }, [src, color, mode, cutout]);

  if (!rendered) {
    return (
      <span className="look-piece-placeholder" aria-hidden="true" style={{ "--placeholder-color": color || "#8b8791" }}>
        <i />
      </span>
    );
  }

  return <img src={rendered} alt={alt} draggable="false" className={cutout ? "uploaded-cutout" : ""} />;
}

export default function ProductRailGallery({ products = [], onAdd }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState("M");
  const [chart, setChart] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addedKey, setAddedKey] = useState("");
  const catalog = products.map((product) => ({
    name: product.name,
    price: `₹${Number(product.price).toLocaleString("en-IN")}`,
    image: product.image || "",
    product,
    custom: Boolean(product.image) && product.mode !== "keep",
    color: product.color,
    mode: product.mode,
  }));
  if (!catalog.length) {
    return (
      <section className="look-rail look-rail-empty">
        <header className="look-rail-header">
          <p>New + trending</p>
          <h1>Fresh drops, hanging front and center.</h1>
        </header>
        <div className="look-rail-stage">
          <div className="look-rail-bar" aria-hidden="true"><i /><i /></div>
          <p className="look-rail-empty-message">
            Your rail is ready. In Admin → Products, choose “New + trending rail” for a product to feature it here.
          </p>
        </div>
      </section>
    );
  }
  const selectedIndex = Math.min(active, catalog.length - 1);
  const piece = catalog[selectedIndex];

  const addKey = `${piece.product._id || piece.name}:${size}`;
  const add = async () => {
    if (adding) return;
    setAdding(true);
    try {
      if (await onAdd(piece.product, size)) setAddedKey(addKey);
    } finally {
      setAdding(false);
    }
  };

  return (
    <section className="look-rail">
      <header className="look-rail-header">
        <p>New + trending · {catalog.length} {catalog.length === 1 ? "piece" : "pieces"}</p>
        <h1>Fresh drops, hanging front and center.</h1>
      </header>
      <div className="look-rail-stage">
        <div className="look-rail-bar" aria-hidden="true"><i /><i /></div>
        <div className="look-rail-items" style={{ "--pieces": catalog.length }}>
          {catalog.map((item, index) => (
            <button
              className={`look-piece ${index === selectedIndex ? "selected" : ""}`}
              key={item.product._id || item.name}
              type="button"
              onClick={() => index === selectedIndex ? setOpen(true) : setActive(index)}
              aria-label={`Show ${item.name}`}
            >
              <RailImage src={item.image} alt={item.name} cutout={item.custom} color={item.color} mode={item.mode} />
              <span>{item.price}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="look-rail-caption">
        <p>{piece.name}</p>
        <PhotoCredit product={piece.product} className="look-image-credit" />
        <button type="button" onClick={() => setOpen(true)}>Select size · add to bag</button>
      </div>
      {open && (
        <div className="look-modal" role="dialog" aria-modal="true" aria-label={piece.name}>
          <button className="look-modal-backdrop" aria-label="Close" onClick={() => setOpen(false)} />
          <button className="look-close" onClick={() => setOpen(false)}>Close ×</button>
          <div>
            <RailImage src={piece.image} alt={piece.name} cutout={piece.custom} color={piece.color} mode={piece.mode} />
            <section>
              <p>New + trending</p>
              <h2>{piece.name}</h2>
              {piece.product.description && <p className="look-product-description">{piece.product.description}</p>}
              <PhotoCredit product={piece.product} className="look-image-credit" />
              <b>{piece.price}</b>
              <label className="size-label">
                Select size
                <select value={size} onChange={(event) => setSize(event.target.value)}>
                  {["S", "M", "L", "XL"].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <button className="size-chart-link" type="button" onClick={() => setChart(!chart)}>Size chart {chart ? "−" : "+"}</button>
              {chart && (
                <table className="size-chart">
                  <thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Length</th></tr></thead>
                  <tbody>{CHART.map((row) => <tr key={row[0]}>{row.map((value) => <td key={value}>{value}</td>)}</tr>)}</tbody>
                </table>
              )}
              <button className="bag-cta" type="button" onClick={add} disabled={adding}>
                {adding ? "Adding..." : addedKey === addKey ? "Added to bag ✓" : `Add ${size} to bag`}
              </button>
            </section>
          </div>
        </div>
      )}
    </section>
  );
}
