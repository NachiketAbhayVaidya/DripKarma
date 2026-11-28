import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { api } from "./api.js";
import { SVG } from "./garments.js";
import { tint } from "./tint.js";
import { DEFAULTS } from "./defaults.js";

gsap.registerPlugin(ScrollTrigger);
const pad = (n) => String(n).padStart(2, "0");

function Card({ it, i, step }) {
  const [src, setSrc] = useState(null);
  useEffect(() => { if (it.image) tint(it.image, it.color, it.mode).then(setSrc); }, [it]);
  return (
    <div className="card" style={{ "--a": i * step + "deg", "--c": it.color, "--dl": -i * 0.7 + "s" }}>
      <div className="in">
        <div className="art">
          {it.image ? src && <img src={src} alt={it.name} />
            : <svg viewBox="-5 0 230 220" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SVG[it.type] }} />}
        </div>
        <div className="tag"><span>{pad(i + 1)}</span><b>{it.name}</b></div>
      </div>
    </div>
  );
}

export default function Shop({ onAdd }) {
  const [items, setItems] = useState([]);
  const [act, setAct] = useState(0);
  const [size, setSize] = useState("M");
  const [err, setErr] = useState("");
  const ring = useRef(), sc = useRef(), scene = useRef();
  const S = useRef({ step: 60, target: 0, ang: 0, act: -1, n: 0, lenis: null });

  const load = () => api("/products")
    .then((d) => { if (!Array.isArray(d)) throw new Error("bad"); setItems(d); setErr(""); })
    .catch(() => { setItems(DEFAULTS); setErr("Demo mode: the server is not connected, so these are sample pieces."); });
  useEffect(() => { load(); }, []);

  // scroll engine: Lenis smooth scroll + GSAP drives the ring rotation
  useEffect(() => {
    const s = S.current, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let lenis = null;
    if (!reduce) { lenis = new Lenis({ lerp: 0.1 }); lenis.on("scroll", ScrollTrigger.update); s.lenis = lenis; }
    const raf = (t) => lenis && lenis.raf(t * 1000);
    gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    const trig = ScrollTrigger.create({ trigger: sc.current, start: "top top", end: "bottom bottom",
      onUpdate: (t) => { s.target = t.progress * (360 - s.step); } });
    const tick = () => {
      s.ang += (s.target - s.ang) * (reduce ? 1 : 0.12);
      const r = ring.current; if (!r) return;
      r.style.transform = `rotateY(${-s.ang}deg)`;
      [...r.children].forEach((c, i) => {
        const rel = ((i * s.step - s.ang) % 360 + 540) % 360 - 180, k = Math.min(1, Math.abs(rel) / 120);
        c.style.opacity = 1 - k * 0.8; c.style.filter = `brightness(${1 - k * 0.5})`;
      });
      const idx = Math.max(0, Math.min(s.n - 1, Math.round(s.ang / s.step)));
      if (s.n && idx !== s.act) { s.act = idx; setAct(idx); }
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(raf); gsap.ticker.remove(tick); trig.kill(); lenis && lenis.destroy(); };
  }, []);

  // re-measure whenever the product list changes
  useEffect(() => {
    const s = S.current, n = items.length;
    if (!n) return;
    const layout = () => {
      s.n = n; s.step = 360 / n; sc.current.style.height = (n + 1) * 100 + "vh";
      const w = Math.min(280, innerWidth * 0.52);
      scene.current.style.setProperty("--R", Math.max(w * 1.35, (w / 2) / Math.tan(Math.PI / n) * 1.12) + "px");
      ScrollTrigger.refresh();
    };
    layout(); addEventListener("resize", layout);
    return () => removeEventListener("resize", layout);
  }, [items]);

  const cur = items[Math.min(act, items.length - 1)];
  useEffect(() => { if (cur) document.documentElement.style.setProperty("--glow", cur.color); }, [cur]);

  const go = (i) => {
    const s = S.current; i = Math.max(0, Math.min(s.n - 1, i));
    const y = sc.current.offsetTop + (i * s.step / ((360 - s.step) || 1)) * (sc.current.offsetHeight - innerHeight);
    s.lenis ? s.lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: "smooth" });
  };
  const tilt = (e) => {
    ring.current.style.setProperty("--tx", (e.clientX / innerWidth - 0.5) * 24 + "deg");
    ring.current.style.setProperty("--ty", -(e.clientY / innerHeight - 0.5) * 20 + "deg");
  };

  return (
    <>
            <main id="sc" ref={sc}>
        <section className="stage" aria-label="Pieces">
          <div className="glow" />
          <div className="word disp" aria-hidden="true">The Pieces</div>
          <span className="cnt">{items.length ? `${pad(act + 1)} / ${pad(items.length)}` : ""}</span>
          {err && items.length > 0 && <span className="cnt" style={{ left: "auto", right: 24, maxWidth: "40ch", textAlign: "right", opacity: 0.7 }}>{err}</span>}
          <div className="scene" ref={scene} onPointerMove={tilt}>
            <div className="ring" ref={ring}>
              {items.map((it, i) => <Card key={it._id || i} it={it} i={i} step={360 / items.length} />)}
            </div>
          </div>
          <div className="info">
            {cur ? (<>
              <div><h2 className="disp">{cur.name}</h2><p>{cur.description}</p></div>
              <div className="buy">
                <button className="arr" aria-label="Previous piece" onClick={() => go(act - 1)}>←</button>
                <button className="arr" aria-label="Next piece" onClick={() => go(act + 1)}>→</button>
                <b>₹{Number(cur.price || 0).toLocaleString("en-IN")}</b><select className="sz" aria-label="Size" value={size} onChange={(e) => setSize(e.target.value)}>{["S", "M", "L", "XL"].map((z) => <option key={z}>{z}</option>)}</select>
                <button className="btn" onClick={() => onAdd(cur, size)}>Add to bag</button>
              </div></>) : <p>{err || "No pieces yet. Add one from the Admin panel."}</p>}
          </div>
        </section>
      </main>
      <section className="end"><h2 className="disp">Wear it. It comes back.</h2><p>Scroll or use the arrows to spin through the drop.</p></section>
    </>
  );
}
