/**
 * Home page – hero, search form, and lazy-loaded sections (How it works, Journey, Mobile app, Blog, Subscribe).
 * SEO and filter state passed to Layout and SearchForm.
 */

import React, { useEffect, useRef, useState, lazy, Suspense, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import Layout from "../../bootstrap/Layout";
import Hero from "../../components/Ui/Hero";
import SearchForm from "../../components/Ui/SearchFrom";
import languageData from "../../lib/lang.config.json";
import { HeroArea, SearchFromArea } from "./Home.styles.js";
import Skeleton from "../../bootstrap/Skeleton";

// Lazy load below-the-fold sections for faster initial load
const Work = lazy(() => import("../../components/Ui/Work"));
const Journy = lazy(() => import("../../components/Ui/Journy"));
const MobileApp = lazy(() => import("../../components/Ui/MobileApp"));
const Blog = lazy(() => import("../../components/Ui/Blog"));
const Subscribe = lazy(() => import("../../components/Ui/Subscribe"));

// Loading fallback component for lazy-loaded sections
const SectionLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
    <Skeleton width="100%" height="200px" borderRadius="10px" />
  </div>
);

export const Home = ({ appData }) => {
  const locationRef = useRef(null);
  const { webSettingData } = useSelector((state) => state.busLists);
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [filterBus, setFilterBus] = useState([]);

  // Memoize user profile retrieval to avoid unnecessary re-parsing
  useEffect(() => {
    const storedProfile = localStorage.getItem("userProfileInfo");
    if (storedProfile) {
      try {
        setUserProfileInfo(JSON.parse(storedProfile));
      } catch (e) {
        console.error("Error parsing user profile:", e);
      }
    }
  }, []);

  // Memoize callback to prevent unnecessary re-renders of SearchForm
  const handleSetFilterBus = useCallback((buses) => {
    setFilterBus(buses);
  }, []);

  // Memoize SEO data
  const seoData = useMemo(() => ({
    title: languageData?.seo_home_title?.[webSettingData?.language] || "BusValley - Online Bus Ticket Booking",
    description: languageData?.seo_home_description?.[webSettingData?.language] || "Book tickets for your next bus journey with BusValley. We offer the easiest way to find and book bus tickets online with the best prices.",
  }), [webSettingData?.language]);

  return (
    <Layout
      title={seoData.title}
      description={seoData.description}
      keywords="bus booking, online tickets, BusValley, travel, bus transport"
      userProfileInfo={userProfileInfo}
    >
      <HeroArea>
        <Hero locationRef={locationRef} />
        <SearchFromArea>
          <SearchForm locationRef={locationRef} setFilterBus={handleSetFilterBus} />
        </SearchFromArea>
      </HeroArea>

      <Suspense fallback={<SectionLoader />}>
        <Work />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <Journy />
      </Suspense>
      
      {/* <Testimonial /> Hidden by client request */}
      
      <Suspense fallback={<SectionLoader />}>
        <MobileApp appData={appData} />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <Blog />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <Subscribe />
      </Suspense>
    </Layout>
  );
};
