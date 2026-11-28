import { useEffect, useState } from "react";
import { api } from "./api.js";

const L = { pending_payment: "Waiting for payment", payment_submitted: "Payment submitted, being verified", paid: "Paid",
  shipped: "Shipped", delivered: "Delivered", rejected: "Payment not verified, please pay again", cancelled: "Cancelled" };

export default function Orders({ onPay }) {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { api("/orders/mine").then(setList).catch((e) => setMsg(e.message)); }, []);
  return (
    <div className="page">
      <h2 className="disp">Your orders</h2>
      <p className="err">{msg}</p>
      {list && !list.length && <p>No orders yet.</p>}
      {(list || []).map((o) => (
        <div className="card2" key={o._id}>
          <div className="rw"><b>Order #{o._id.slice(-6)} · ₹{o.total.toLocaleString("en-IN")}</b><span>{L[o.status]}</span></div>
          <p>{o.items.map((i) => `${i.name} (${i.size}) × ${i.qty}`).join(", ")}</p>
          {["pending_payment", "rejected"].includes(o.status) && <button className="btn sm" onClick={() => onPay(o)}>Pay now</button>}
        </div>
      ))}
    </div>
  );
}
