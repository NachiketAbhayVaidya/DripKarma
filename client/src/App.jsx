import { useEffect, useState } from "react";
import { api } from "./api.js";
import Shop from "./Shop.jsx";
import Auth from "./Auth.jsx";
import Cart from "./Cart.jsx";
import Pay from "./Pay.jsx";
import Orders from "./Orders.jsx";
import Admin from "./Admin.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("shop");
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [toast, setToast] = useState("");
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  useEffect(() => {
    if (localStorage.getItem("dk-token")) api("/auth/me").then(setUser).catch(() => localStorage.removeItem("dk-token"));
  }, []);
  useEffect(() => {
    if (user && user.role === "user") api("/cart").then(setCart).catch(() => {});
    else setCart([]);
  }, [user]);

  const login = (token, u) => { localStorage.setItem("dk-token", token); setUser(u); setView(u.role === "admin" ? "admin" : "shop"); };
  const logout = () => { localStorage.removeItem("dk-token"); setUser(null); setView("shop"); };
  const add = async (p, size) => {
    if (!user) {
      flash("Log in to add items to your bag.");
      setView("auth");
      return false;
    }
    if (user.role === "admin") {
      flash("Log in with a customer account to shop.");
      return false;
    }
    try {
      setCart(await api("/cart", { method: "POST", body: JSON.stringify({ productId: p._id, size }) }));
      flash(`${p.name} (${size}) added to your bag`);
      return true;
    } catch (e) {
      flash(e.message);
      return false;
    }
  };
  const count = cart.reduce((n, i) => n + i.qty, 0);

  return (
    <>
      <nav>
        <button className="disp lnk brand" onClick={() => setView("shop")}>DripKarma</button>
        <span>
          {user && user.role === "admin" && <button className="lnk" onClick={() => setView("admin")}>Admin</button>}
          {user && user.role === "user" && <button className="lnk" onClick={() => setView("orders")}>Orders</button>}
          {(!user || user.role === "user") && <button className="lnk" onClick={() => setView(user ? "cart" : "auth")}>Bag ({count})</button>}
          {user ? <button className="lnk" onClick={logout}>Log out ({user.name.split(" ")[0]})</button>
                : <button className="lnk" onClick={() => setView("auth")}>Log in</button>}
        </span>
      </nav>
      {view === "shop" && <Shop onAdd={add} />}
      {view === "auth" && <Auth onLogin={login} />}
      {view === "cart" && <Cart cart={cart} setCart={setCart} onOrder={(o) => { setOrder(o); setCart([]); setView("pay"); }} />}
      {view === "pay" && order && <Pay order={order} onDone={() => setView("orders")} />}
      {view === "orders" && <Orders onPay={(o) => { setOrder(o); setView("pay"); }} />}
      {view === "admin" && user && user.role === "admin" && <Admin />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
