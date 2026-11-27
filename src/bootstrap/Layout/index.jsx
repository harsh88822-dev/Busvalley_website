import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Footer from "../../components/Ui/Footer";
import HeaderBottom from "../../components/Ui/Header/HeaderBottom";
import "./style.css";

const Layout = (props) => {
  const {
    title,
    description = "",
    keywords = "",
    author = "",
    children,
    userProfileInfo,
    ...others
  } = props;
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const frame = requestAnimationFrame(() => {
      root.style.scrollBehavior = previous;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const updateMetaTag = (selector, content) => {
      if (!content) return;
      const element = document.querySelector(selector);
      if (element) {
        element.setAttribute("content", content);
      } else {
        // Create element if it doesn't exist (optional, but safer)
        const newTag = document.createElement("meta");
        if (selector.startsWith('meta[name=')) {
          const name = selector.match(/"([^"]+)"/)[1];
          newTag.setAttribute("name", name);
        } else if (selector.startsWith('meta[property=')) {
          const property = selector.match(/"([^"]+)"/)[1];
          newTag.setAttribute("property", property);
        }
        newTag.setAttribute("content", content);
        document.head.appendChild(newTag);
      }
    };

    updateMetaTag('meta[name="description"]', description);
    updateMetaTag('meta[name="keywords"]', keywords);
    updateMetaTag('meta[name="author"]', author);

    // Update OG Tags
    updateMetaTag('meta[property="og:title"]', title);
    updateMetaTag('meta[property="og:description"]', description);
    updateMetaTag('meta[property="twitter:title"]', title);
    updateMetaTag('meta[property="twitter:description"]', description);

  }, [title, description, keywords, author]);

  return (
    <main id="main-content" {...others}>
      <div className="headerWrapper">
        <HeaderBottom userProfileInfo={userProfileInfo} />
      </div>

      {children}

      <Footer />
    </main>
  );
};

export default Layout;
