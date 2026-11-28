import { useEffect, useState } from "react";
import { api } from "./api.js";
import { shrink } from "./tint.js";

const blank = { type: "tee", name: "", price: "", description: "", color: "#ff5a36", mode: "cutout", image: "" };

function OrdersTab() {
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");
  const load = () => api("/orders/admin/all").then(setList).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const set = async (id, status) => {
    try { await api("/orders/admin/" + id, { method: "PATCH", body: JSON.stringify({ status }) }); load(); } catch (e) { setMsg(e.message); }
  };
  return (
    <div>
      <p className="err">{msg}</p>
      {!list.length && <p>No orders yet.</p>}
      {list.map((o) => (
        <div className="card2" key={o._id}>
          <div className="rw"><b>#{o._id.slice(-6)} · ₹{o.total.toLocaleString("en-IN")}</b><span>{o.status.replace(/_/g, " ")}</span></div>
          <p>{o.user && `${o.user.name} (${o.user.email})`}<br />{o.fullName}, {o.phone}<br />{o.address}</p>
          <p>{o.items.map((i) => `${i.name} (${i.size}) × ${i.qty}`).join(", ")}</p>
          {o.paymentRef && <p>UPI transaction ID: <b>{o.paymentRef}</b></p>}
          {o.paymentProof && <img className="thumb" style={{ maxHeight: 220 }} src={o.paymentProof} alt="Payment screenshot" />}
          <div style={{ marginTop: 10 }}>
            {["paid", "rejected", "shipped", "delivered", "cancelled"].map((s) => <button key={s} className="btn sm alt" onClick={() => set(o._id, s)}>Mark {s}</button>)}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsTab() {
  const [items, setItems] = useState([]);
  const [f, setF] = useState(blank);
  const [msg, setMsg] = useState("");
  const load = () => api("/products").then((d) => setItems(Array.isArray(d) ? d : [])).catch(() => {});
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async () => {
    if (!f.name.trim()) return setMsg("Give the piece a name.");
    try { await api("/products", { method: "POST", body: JSON.stringify({ ...f, price: Number(f.price || 0) }) }); setF(blank); setMsg("Added."); load(); }
    catch (e) { setMsg(e.message); }
  };
  const del = async (id) => { try { await api("/products/" + id, { method: "DELETE" }); load(); } catch (e) { setMsg(e.message); } };
  return (
    <div>
      <label>Piece type
        <select value={f.type} onChange={set("type")}>
          <option value="tee">T-shirt</option><option value="hood">Hoodie</option><option value="cargo">Trousers</option>
          <option value="bomber">Jacket</option><option value="shoe">Sneakers</option><option value="cap">Cap</option>
        </select>
      </label>
      <label>Name<input maxLength={28} value={f.name} onChange={set("name")} /></label>
      <label>Price in ₹<input type="number" min="0" value={f.price} onChange={set("price")} /></label>
      <label>Description<input maxLength={90} value={f.description} onChange={set("description")} /></label>
      <label>Card colour<input type="color" value={f.color} onChange={set("color")} /></label>
      <label>Product photo (optional)
        <input type="file" accept="image/*" onChange={async (e) => e.target.files[0] && setF({ ...f, image: await shrink(e.target.files[0]) })} />
      </label>
      <label>Photo background
        <select value={f.mode} onChange={set("mode")}>
          <option value="cutout">Remove background (recommended)</option><option value="keep">Keep photo as it is</option>
        </select>
      </label>
      <p className="err">{msg}</p>
      <button className="btn" onClick={add}>Add product</button>
      <h3>Products</h3>
      {items.map((it) => (
        <div className="rw" key={it._id}><span>{it.name} (₹{it.price})</span><button className="btn sm" onClick={() => del(it._id)}>Remove</button></div>
      ))}
    </div>
  );
}

function PaymentTab() {
  const [p, setP] = useState({ qr: "", upiId: "", payee: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => { api("/settings/payment").then(setP).catch(() => {}); }, []);
  const save = async () => {
    try { await api("/settings/payment", { method: "PUT", body: JSON.stringify(p) }); setMsg("Saved. Customers will now see this QR code at checkout."); }
    catch (e) { setMsg(e.message); }
  };
  return (
    <div>
      <label>Payment QR code image
        <input type="file" accept="image/*" onChange={async (e) => e.target.files[0] && setP({ ...p, qr: await shrink(e.target.files[0]) })} />
      </label>
      {p.qr && <img className="qr" src={p.qr} alt="Current payment QR code" />}
      <label>UPI ID (optional)<input value={p.upiId} onChange={(e) => setP({ ...p, upiId: e.target.value })} /></label>
      <label>Payee name (optional)<input value={p.payee} onChange={(e) => setP({ ...p, payee: e.target.value })} /></label>
      <button className="btn" onClick={save}>Save payment details</button>
      <p className="ok">{msg}</p>
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("orders");
  return (
    <div className="page">
      <h2 className="disp">Admin</h2>
      <div className="tabs">
        {[["orders", "Orders"], ["products", "Products"], ["payment", "Payment QR"]].map(([k, n]) =>
          <button key={k} className={"btn sm" + (tab === k ? "" : " alt")} onClick={() => setTab(k)}>{n}</button>)}
      </div>
      {tab === "orders" && <OrdersTab />}
      {tab === "products" && <ProductsTab />}
      {tab === "payment" && <PaymentTab />}
    </div>
  );
}
