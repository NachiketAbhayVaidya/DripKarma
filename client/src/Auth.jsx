import { useState } from "react";
import { api } from "./api.js";

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async () => {
    try { const r = await api("/auth/" + mode, { method: "POST", body: JSON.stringify(f) }); onLogin(r.token, r.user); }
    catch (e) { setMsg(e.message); }
  };
  return (
    <div className="page narrow">
      <h2 className="disp">{mode === "login" ? "Log in" : "Sign up"}</h2>
      {mode === "register" && <label>Name<input value={f.name} onChange={set("name")} /></label>}
      <label>Email<input type="email" value={f.email} onChange={set("email")} /></label>
      <label>Password<input type="password" value={f.password} onChange={set("password")} onKeyDown={(e) => e.key === "Enter" && submit()} /></label>
      <p className="err">{msg}</p>
      <button className="btn" onClick={submit}>{mode === "login" ? "Log in" : "Create account"}</button>
      <button className="btn alt" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMsg(""); }}>
        {mode === "login" ? "New here? Sign up" : "Have an account? Log in"}
      </button>
    </div>
  );
}
