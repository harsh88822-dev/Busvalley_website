import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const MEASUREMENT_ID = "G-X4QC6TGE2D";

/**
 * Send a page view on client-side route changes.
 * The first view is already sent by gtag config in index.html.
 */
const GoogleAnalytics = () => {
  const location = useLocation();
  const isFirstView = useRef(true);

  useEffect(() => {
    if (isFirstView.current) {
      isFirstView.current = false;
      return;
    }
    if (typeof window.gtag !== "function") return;

    const pagePath = `${location.pathname}${location.search || ""}`;
    window.gtag("event", "page_view", {
      send_to: MEASUREMENT_ID,
      page_path: pagePath,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
};

export default GoogleAnalytics;
