import { useEffect, useState } from "react";
import { api } from "./api.js";
import { DEFAULTS } from "./defaults.js";
import ProductRailGallery from "./components/ui/product-rail-gallery.jsx";

export default function Shop({ onAdd }) {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api("/products").then((items) => setProducts(Array.isArray(items) && items.length ? items : DEFAULTS)).catch(() => setProducts(DEFAULTS));
  }, []);
  return <main className="shop-home"><ProductRailGallery products={products} onAdd={onAdd} /></main>;
}
