import { useEffect, useState } from "react";
import { api } from "./api.js";
import { DEFAULTS } from "./defaults.js";
import ProductRailGallery, { PhotoCredit } from "./components/ui/product-rail-gallery.jsx";

const SIZES = ["S", "M", "L", "XL"];

function ProductCard({ product, onAdd }) {
  const [size, setSize] = useState("M");
  const [adding, setAdding] = useState(false);
  const [addedSize, setAddedSize] = useState("");
  const add = async () => {
    if (adding) return;
    setAdding(true);
    try {
      if (await onAdd(product, size)) setAddedSize(size);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="shop-product-card">
      <div className="shop-product-image" style={{ "--product-color": product.color || "#25252b" }}>
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <span aria-hidden="true">{product.type}</span>
        )}
        <PhotoCredit product={product} className="shop-image-credit" />
      </div>
      <div className="shop-product-info">
        <div className="shop-product-heading">
          <h3>{product.name}</h3>
          <b>₹{Number(product.price).toLocaleString("en-IN")}</b>
        </div>
        {product.description && <p>{product.description}</p>}
        <div className="shop-product-buy">
          <label>
            <span className="visually-hidden">Size for {product.name}</span>
            <select value={size} onChange={(event) => setSize(event.target.value)}>
              {SIZES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <button type="button" onClick={add} disabled={adding}>
            {adding ? "Adding..." : addedSize === size ? "Added to bag ✓" : "Add to bag"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Shop({ onAdd }) {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api("/products").then((items) => setProducts(Array.isArray(items) && items.length ? items : DEFAULTS)).catch(() => setProducts(DEFAULTS));
  }, []);
  const clothing = products.filter((product) => product.type === "tee" || product.type === "hood");
  const railProducts = clothing.filter((product) => product.placement === "rail");
  const cardProducts = clothing.filter((product) => product.placement !== "rail");

  return (
    <main className="shop-home">
      <ProductRailGallery products={railProducts} onAdd={onAdd} />
      <section className="product-catalog" aria-labelledby="product-catalog-heading">
        <header className="product-catalog-header">
          <div>
            <p className="rail-kicker">The collection</p>
            <h2 id="product-catalog-heading">Find your next favourite.</h2>
          </div>
          <span>{cardProducts.length} {cardProducts.length === 1 ? "piece" : "pieces"}</span>
        </header>
        {cardProducts.length > 0 ? (
          <div className="shop-product-grid">
            {cardProducts.map((product) => (
              <ProductCard key={product._id || product.name} product={product} onAdd={onAdd} />
            ))}
          </div>
        ) : (
          <p className="product-catalog-empty">
            {railProducts.length ? "Everything else will show up here." : "No products yet. Check back soon."}
          </p>
        )}
      </section>
    </main>
  );
}
