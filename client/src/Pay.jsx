import { useEffect, useState } from "react";
import { api } from "./api.js";
import { shrink } from "./tint.js";

export default function Pay({ order, onDone }) {
  const [pay, setPay] = useState(null);
  const [ref, setRef] = useState("");
  const [proof, setProof] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { api("/settings/payment").then(setPay).catch(() => {}); }, []);
  const submit = async () => {
    try {
      await api(`/orders/${order._id}/pay`, { method: "POST", body: JSON.stringify({ paymentRef: ref, paymentProof: proof }) });
      onDone();
    } catch (e) { setMsg(e.message); }
  };
  return (
    <div className="page narrow">
      <h2 className="disp">Pay ₹{order.total.toLocaleString("en-IN")}</h2>
      {pay && pay.qr ? <img className="qr" src={pay.qr} alt="Payment QR code" /> : <p>The shop hasn't uploaded a payment QR code yet. Please check back soon.</p>}
      {pay && pay.upiId && <p>UPI ID: <b>{pay.upiId}</b>{pay.payee && ` (${pay.payee})`}</p>}
      <p>Scan with any UPI app and pay the exact amount. Then enter the transaction ID below so we can confirm your order.</p>
      <label>UPI transaction ID<input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. 412345678901" /></label>
      <label>Payment screenshot (optional)
        <input type="file" accept="image/*" onChange={async (e) => e.target.files[0] && setProof(await shrink(e.target.files[0]))} />
      </label>
      <p className="err">{msg}</p>
      <button className="btn" onClick={submit}>I have paid</button>
      <button className="btn alt" onClick={onDone}>Pay later</button>
    </div>
  );
}
