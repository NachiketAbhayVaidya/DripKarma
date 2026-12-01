import { useEffect, useState } from "react";
import { api } from "./api.js";
import { shrink } from "./tint.js";

const blank = {
  type: "tee",
  name: "",
  price: "",
  description: "",
  color: "#ff5a36",
  mode: "cutout",
  image: "",
  imageCredit: "",
  imageCreditUrl: "",
  placement: "cards",
};
const types = [["tee", "T-shirt"], ["hood", "Hoodie"]];

function ProductsTab() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState("");

  const load = () => api("/products").then((data) => setItems(Array.isArray(data) ? data : [])).catch((error) => setMsg(error.message));

  useEffect(() => { load(); }, []);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const save = async () => {
    if (!form.name.trim() || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setMsg("Enter a product name and valid price.");
      return;
    }

    try {
      const body = { ...form, price: Number(form.price) };
      await api(editing ? `/products/${editing}` : "/products", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      setMsg(editing ? "Product updated in the catalog." : "Product added to the catalog.");
      setForm(blank);
      setEditing(null);
      load();
    } catch (error) {
      setMsg(error.message);
    }
  };
  const edit = (product) => {
    setEditing(product._id);
    setForm({
      type: product.type,
      name: product.name,
      price: String(product.price),
      description: product.description || "",
      color: product.color,
      mode: product.mode,
      image: product.image || "",
      imageCredit: product.imageCredit || "",
      imageCreditUrl: product.imageCreditUrl || "",
      placement: product.placement === "rail" ? "rail" : "cards",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const remove = async (product) => {
    if (!confirm(`Remove ${product.name}? This also removes it from customer bags.`)) return;
    try {
      await api(`/products/${product._id}`, { method: "DELETE" });
      setMsg("Product removed.");
      load();
    } catch (error) {
      setMsg(error.message);
    }
  };

  return (
    <div className="admin-products">
      <div className="admin-form-head">
        <p>{editing ? "Editing product" : "New product"}</p>
        <h3>{editing ? form.name || "Untitled piece" : "Add a product"}</h3>
      </div>
      <label>Product type
        <select value={form.type} onChange={set("type")}>
          {editing && !types.some(([value]) => value === form.type) && (
            <option value={form.type}>{form.type} · legacy (hidden from storefront)</option>
          )}
          {types.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
      <label>Name<input maxLength={28} value={form.name} onChange={set("name")} /></label>
      <label>Price in ₹<input type="number" min="0" value={form.price} onChange={set("price")} /></label>
      <label>Description<input maxLength={90} value={form.description} onChange={set("description")} /></label>
      <label>Brand colour<input type="color" value={form.color} onChange={set("color")} /></label>
      <label>Product photo
        <input
          type="file"
          accept="image/*"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (file) {
              const image = await shrink(file);
              setForm((current) => ({ ...current, image, imageCredit: "", imageCreditUrl: "" }));
            }
          }}
        />
      </label>
      {form.image && <img className="admin-preview" src={form.image} alt="Product preview" />}
      <label>Photo credit (optional)<input maxLength={100} value={form.imageCredit} onChange={set("imageCredit")} /></label>
      <label>Credit link (optional)<input type="url" maxLength={400} value={form.imageCreditUrl} onChange={set("imageCreditUrl")} /></label>
      <label>Show product in
        <select value={form.placement} onChange={set("placement")}>
          <option value="rail">New + trending rail</option>
          <option value="cards">Product cards below the rail</option>
        </select>
      </label>
      <p className="err" role="status">{msg}</p>
      <button className="btn" onClick={save}>{editing ? "Save changes" : "Add product"}</button>
      {editing && <button className="btn alt" onClick={() => { setEditing(null); setForm(blank); }}>Cancel edit</button>}
      <h3 className="admin-list-title">Catalog · {items.length}</h3>
      {items.map((product) => {
        const typeName = types.find(([value]) => value === product.type)?.[1];
        return (
        <div className="admin-product-row" key={product._id}>
          {product.image && <img src={product.image} alt="" />}
          <span>
            <b>{product.name}</b>
            <small>{typeName || `${product.type} · legacy`} · ₹{product.price.toLocaleString("en-IN")} · {typeName ? (product.placement === "rail" ? "New + trending rail" : "Product cards") : "Hidden from storefront"}</small>
          </span>
          <div>
            <button className="btn sm alt" onClick={() => edit(product)}>Edit</button>
            <button className="btn sm" onClick={() => remove(product)}>Remove</button>
          </div>
        </div>
        );
      })}
    </div>
  );
}

function OrdersTab() {
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");
  const load = () => api("/orders/admin/all").then(setList).catch((error) => setMsg(error.message));

  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try {
      await api(`/orders/admin/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      load();
    } catch (error) {
      setMsg(error.message);
    }
  };

  return (
    <div>
      <p className="err">{msg}</p>
      {!list.length && <p>No orders yet.</p>}
      {list.map((order) => (
        <div className="card2" key={order._id}>
          <div className="rw"><b>#{order._id.slice(-6)} · ₹{order.total.toLocaleString("en-IN")}</b><span>{order.status.replace(/_/g, " ")}</span></div>
          <p>{order.user && `${order.user.name} (${order.user.email})`}<br />{order.fullName}, {order.phone}<br />{order.address}</p>
          <p>{order.items.map((item) => `${item.name} (${item.size}) × ${item.qty}`).join(", ")}</p>
          {order.paymentRef && <p>UPI transaction ID: <b>{order.paymentRef}</b></p>}
          <div>{["paid", "rejected", "shipped", "delivered", "cancelled"].map((status) => <button key={status} className="btn sm alt" onClick={() => setStatus(order._id, status)}>Mark {status}</button>)}</div>
        </div>
      ))}
    </div>
  );
}

function PaymentTab() {
  const [payment, setPayment] = useState({ qr: "", upiId: "", payee: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => { api("/settings/payment").then(setPayment).catch(() => {}); }, []);

  const save = async () => {
    try {
      await api("/settings/payment", { method: "PUT", body: JSON.stringify(payment) });
      setMsg("Payment details saved.");
    } catch (error) {
      setMsg(error.message);
    }
  };

  return (
    <div>
      <label>Payment QR code
        <input type="file" accept="image/*" onChange={async (event) => {
          const file = event.target.files?.[0];
          if (file) {
            const qr = await shrink(file);
            setPayment((current) => ({ ...current, qr }));
          }
        }} />
      </label>
      {payment.qr && <img className="qr" src={payment.qr} alt="Current payment QR" />}
      <label>UPI ID<input value={payment.upiId} onChange={(event) => setPayment({ ...payment, upiId: event.target.value })} /></label>
      <label>Payee name<input value={payment.payee} onChange={(event) => setPayment({ ...payment, payee: event.target.value })} /></label>
      <button className="btn" onClick={save}>Save payment details</button>
      <p className="ok">{msg}</p>
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("orders");

  return (
    <div className="page">
      <p className="rail-kicker">Store control room</p>
      <h2 className="disp">Admin</h2>
      <div className="tabs">
        {[["orders", "Orders"], ["products", "Products"], ["payment", "Payment QR"]].map(([key, name]) => (
          <button key={key} className={`btn sm ${tab === key ? "" : "alt"}`} onClick={() => setTab(key)}>{name}</button>
        ))}
      </div>
      {tab === "orders" && <OrdersTab />}
      {tab === "products" && <ProductsTab />}
      {tab === "payment" && <PaymentTab />}
    </div>
  );
}
