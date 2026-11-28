import { useState } from "react";
import { api } from "./api.js";

export default function Cart({ cart, setCart, onOrder }) {
  const [f, setF] = useState({ fullName: "", phone: "", address: "" });
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const total = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const run = async (fn) => { try { setCart(await fn()); setMsg(""); } catch (e) { setMsg(e.message); } };
  const qty = (i, q) => run(() => api("/cart/" + i._id, { method: "PUT", body: JSON.stringify({ qty: q }) }));
  const del = (i) => run(() => api("/cart/" + i._id, { method: "DELETE" }));
  const clear = () => run(() => api("/cart", { method: "DELETE" }));
  const place = async () => { try { onOrder(await api("/orders", { method: "POST", body: JSON.stringify(f) })); } catch (e) { setMsg(e.message); } };

  if (!cart.length) return <div className="page"><h2 className="disp">Your bag</h2><p>Your bag is empty.</p></div>;
  return (
    <div className="page">
      <h2 className="disp">Your bag</h2>
      {cart.map((i) => (
        <div className="rw" key={i._id}>
          <span><b>{i.product.name}</b> · size {i.size}<br />₹{i.product.price.toLocaleString("en-IN")}</span>
          <span>
            <button className="btn sm alt" onClick={() => qty(i, i.qty - 1)} aria-label="Less">−</button>
            {i.qty}
            <button className="btn sm alt" style={{ marginLeft: 6 }} onClick={() => qty(i, i.qty + 1)} aria-label="More">+</button>
            <button className="btn sm" style={{ marginLeft: 10 }} onClick={() => del(i)}>Remove</button>
          </span>
        </div>
      ))}
      <h3>Total: ₹{total.toLocaleString("en-IN")}</h3>
      <button className="btn sm alt" onClick={clear}>Clear bag</button>
      <h3>Delivery details</h3>
      <label>Full name<input value={f.fullName} onChange={set("fullName")} /></label>
      <label>Phone (10 digits)<input value={f.phone} onChange={set("phone")} inputMode="numeric" maxLength={10} /></label>
      <label>Address<textarea rows={3} value={f.address} onChange={set("address")} /></label>
      <p className="err">{msg}</p>
      <button className="btn" onClick={place}>Place order and pay</button>
    </div>
  );
}
