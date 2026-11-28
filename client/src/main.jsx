import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// Shows the error on screen instead of a blank page if something crashes.
class Boundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, fontFamily: "system-ui", color: "#f2efe6" }}>
        <h2>Something went wrong</h2>
        <pre style={{ whiteSpace: "pre-wrap", marginTop: 12 }}>{String(this.state.error.message || this.state.error)}</pre>
        <p style={{ marginTop: 12 }}>Press F12 and check the Console tab for details.</p>
      </div>
    );
  }
}

createRoot(document.getElementById("root")).render(<Boundary><App /></Boundary>);
