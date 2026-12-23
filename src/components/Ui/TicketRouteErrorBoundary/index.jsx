import React from "react";
import languageData from "../../../lib/lang.config.json";

const readLang = () => {
  try {
    return localStorage.getItem("lang") || "en";
  } catch (error) {
    return "en";
  }
};

const label = (key, fallback) =>
  languageData?.[key]?.[readLang()] || fallback;

class TicketRouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Ticket page error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "50vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            textAlign: "center",
            gap: 16,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 20 }}>
            {label("ticket_error_title", "Unable to display your ticket")}
          </h2>
          <p style={{ margin: 0, color: "#64748b", maxWidth: 420 }}>
            {label(
              "ticket_error_body",
              "Your booking was saved. Please refresh or open Print Ticket and enter your booking ID."
            )}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: "none",
              background: "#2563eb",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            {label("ticket_error_refresh", "Refresh page")}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default TicketRouteErrorBoundary;
