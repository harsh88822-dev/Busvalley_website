import { useEffect, useState } from "react";
import { getOptimizedUrl } from "../../../../helpers/getOptimizedUrl";
import { useSelector, useDispatch } from "react-redux";
import navigationBarPhoto from "../../../../assets/images/navBar.png";
import Container from "../../../../bootstrap/Container/";
import SinglePhoto from "../../SinglePhoto/";
import languageDataLocal from "../../../../lib/lang.config.json";
import { releaseIncompleteBookingHolds } from "../../../../helpers/activeBooking.js";
import {
  HeaderBottomWrapper,
  Logo,
  LogoLink,
  NavigationBar,
  NavigationBarIcon,
  NavigationUl,
  NavigationWithOutRes,
  NavigationWrapper,
  NavLink,
  SingleNavItem,
  Wrapper,
  MobileMenuWrapper,
  MobileNavigationWrapper,
  MobileNavigationDrawer,
  MobileLangSwitch,
  CloseButton,
  MobileNavigationUl,
  MobileNavItem,
  MobileNavLink,
  LangSwitchWrapper,
  NotificationSlot,
  LangSwitchGlobe,
  MobileLangSwitchPill,
  MobileLangOption,
} from "./HeaderBottom.styles.js";
import { FaGlobe, FaUser } from "react-icons/fa";
import NotificationBell from "../../NotificationBell";
import { addBusName, webSetting } from "../../../../redux/action/busAction";
import { clearLocalizedPlaceCaches } from "../../../../helpers/appCache.js";
import { useRTLContext } from "../../../RTLProvider";
import { PUSH_AUTH_EVENT } from "../../../../services/pushNotifications";

const readStoredProfile = () => {
  try {
    return JSON.parse(localStorage.getItem("userProfileInfo") || "null");
  } catch (error) {
    return null;
  }
};

const HeaderBottom = ({ userProfileInfo }) => {
  const { webSettingData } = useSelector(
    (state) => state.busLists
  );
  const [showNavItem, setShowNavItem] = useState(false);
  const [token, setToken] = useState(null);
  const [storedProfile, setStoredProfile] = useState(readStoredProfile);
  const [isMobile, setIsMobile] = useState(false);
  const profile = userProfileInfo || storedProfile;
  const dispatch = useDispatch();

  // RTL Context
  const { isRTL, setLanguageDirection } = useRTLContext();

  // Language switcher logic
  const [lang, setLang] = useState(
    webSettingData?.language || localStorage.getItem("lang") || "en"
  );

  // Check if mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 992);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Use local lang.config for menu labels so "Our Partners" and "Print Ticket" always show (API may return old names)
  const langKey = webSettingData?.language || "en";
  const getNavLabel = (key) => languageDataLocal?.[key]?.[langKey];

  // Function to render menu items in correct order
  const renderMenuItems = () => {
    const menuItems = [
      {
        key: "home",
        to: "/",
        text: getNavLabel("navigation_home_button"),
      },
      {
        key: "work",
        to: "/partners",
        text: getNavLabel("navigation_work_button"),
      },
      {
        key: "blog",
        to: "/blog",
        text: getNavLabel("navigation_blog_button"),
      },
      {
        key: "track",
        to: "/print-ticket",
        text: getNavLabel("navigation_track_button"),
      },
      {
        key: "login",
        to: token ? "/tickets" : "/login",
        text: token
          ? profile?.first_name
          : getNavLabel("navigation_login_button"),
      },
    ];

    // Reverse the order for RTL
    const orderedItems = isRTL ? [...menuItems].reverse() : menuItems;

    return orderedItems.map((item) => (
      <SingleNavItem key={item.key} isRTL={isRTL}>
        <NavLink to={item.to} isRTL={isRTL} title={item.key === "login" ? item.text : undefined}>
          {item.key === "login" ? (
            <>
              <FaUser size={14} style={{ marginRight: 6, verticalAlign: "middle" }} aria-hidden />
              {item.text}
            </>
          ) : (
            item.text
          )}
        </NavLink>
      </SingleNavItem>
    ));
  };

  // Function to render mobile menu items
  const renderMobileMenuItems = () => {
    const menuItems = [
      {
        key: "home",
        to: "/",
        text: getNavLabel("navigation_home_button"),
      },
      {
        key: "work",
        to: "/partners",
        text: getNavLabel("navigation_work_button"),
      },
      {
        key: "blog",
        to: "/blog",
        text: getNavLabel("navigation_blog_button"),
      },
      {
        key: "track",
        to: "/print-ticket",
        text: getNavLabel("navigation_track_button"),
      },
      {
        key: "login",
        to: token ? "/tickets" : "/login",
        text: token
          ? profile?.first_name
          : getNavLabel("navigation_login_button"),
      },
    ];

    // Reverse the order for RTL
    const orderedItems = isRTL ? [...menuItems].reverse() : menuItems;

    return orderedItems.map((item) => (
      <MobileNavItem key={item.key}>
        <MobileNavLink to={item.to} isRTL={isRTL} title={item.key === "login" ? item.text : undefined}>
          {item.key === "login" ? (
            <>
              <FaUser size={16} style={{ marginRight: 8, verticalAlign: "middle" }} aria-hidden />
              {item.text}
            </>
          ) : (
            item.text
          )}
        </MobileNavLink>
      </MobileNavItem>
    ));
  };

  useEffect(() => {
    setLang(webSettingData?.language || localStorage.getItem("lang") || "en");
  }, [webSettingData?.language]);

  const applyLanguage = (newLang) => {
    setLang(newLang);
    localStorage.setItem("lang", newLang);
    // Drop cached trip lists so pickup/drop labels refetch with the new lang.
    clearLocalizedPlaceCaches();
    dispatch(addBusName([]));
    dispatch(webSetting({ ...webSettingData, language: newLang }));
    setLanguageDirection(newLang);
  };

  const handleLangSwitch = () => {
    applyLanguage(lang === "en" ? "ar" : "en");
  };

  const setLanguage = (newLang) => {
    if (lang === newLang) return;
    applyLanguage(newLang);
  };

  const handleMobileMenuToggle = () => {
    setShowNavItem(!showNavItem);
  };

  const handleMobileMenuClose = () => {
    setShowNavItem(false);
  };

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, [userProfileInfo]); // Update token when userProfileInfo changes

  // Listen for storage changes to update token when user logs in/out
  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("token"));
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleStorageChange);
    window.addEventListener(PUSH_AUTH_EVENT, handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleStorageChange);
      window.removeEventListener(PUSH_AUTH_EVENT, handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const syncProfile = () => setStoredProfile(readStoredProfile());
    syncProfile();
    window.addEventListener("storage", syncProfile);
    window.addEventListener("focus", syncProfile);
    window.addEventListener(PUSH_AUTH_EVENT, syncProfile);
    return () => {
      window.removeEventListener("storage", syncProfile);
      window.removeEventListener("focus", syncProfile);
      window.removeEventListener(PUSH_AUTH_EVENT, syncProfile);
    };
  }, []);

  return (
    <Wrapper bg={webSettingData?.headercolor} isRTL={isRTL}>
      <Container>
        <HeaderBottomWrapper
          style={{ position: "relative" }}
          isRTL={isRTL}
          className="header-bottom-wrapper"
        >
          <Logo isRTL={isRTL} className="logo-container">
            <LogoLink
              to="/"
              onClick={() => {
                if (localStorage.getItem("holdActive") === "true") {
                  void releaseIncompleteBookingHolds({ useBeacon: true });
                }
              }}
            >
              <SinglePhoto
                img={getOptimizedUrl(webSettingData?.headerlogo, 300)}
                alt="logo"
                style={{
                  height: "50px",
                  transform: "scale(1.6)",
                  transformOrigin: isRTL ? "right center" : "left center",
                  transition: "transform 0.3s ease",
                }}
              />
            </LogoLink>
          </Logo>

          {/* Navigation Menu - Center */}
          <NavigationWrapper isRTL={isRTL} className="navigation-wrapper">
            <NavigationWithOutRes
              isRTL={isRTL}
              className={
                isRTL
                  ? "navigation-rtl navigation-without-res"
                  : "navigation-ltr navigation-without-res"
              }
            >
              {renderMenuItems()}
            </NavigationWithOutRes>
          </NavigationWrapper>

          {token ? (
            <NotificationSlot isRTL={isRTL}>
              <NotificationBell userProfileInfo={profile || undefined} />
            </NotificationSlot>
          ) : null}

          {/* Language Switch - white pill with globe (inline styles so it always shows) */}
          {!isMobile && (
            <LangSwitchWrapper isRTL={isRTL} className="language-switch">
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  background: "#ffffff",
                  border: "1px solid rgba(0,0,0,0.08)",
                  borderRadius: "999px",
                  padding: "4px 6px 4px 10px",
                  minWidth: "108px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                }}
              >
                <span style={{ display: "flex", color: "#64748b", fontSize: "14px", marginRight: "4px" }} aria-hidden="true">
                  <FaGlobe />
                </span>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  aria-pressed={lang === "en"}
                  aria-label="English"
                  style={{
                    flex: 1,
                    minWidth: "38px",
                    padding: "6px 12px",
                    border: "none",
                    borderRadius: "999px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    background: lang === "en" ? (webSettingData?.buttoncolor || "#1976d2") : "transparent",
                    color: lang === "en" ? "#fff" : "#475569",
                    boxShadow: lang === "en" ? "0 1px 4px rgba(0,0,0,0.2)" : "none",
                  }}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("ar")}
                  aria-pressed={lang === "ar"}
                  aria-label="العربية"
                  style={{
                    flex: 1,
                    minWidth: "38px",
                    padding: "6px 12px",
                    border: "none",
                    borderRadius: "999px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    background: lang === "ar" ? (webSettingData?.buttoncolor || "#1976d2") : "transparent",
                    color: lang === "ar" ? "#fff" : "#475569",
                    boxShadow: lang === "ar" ? "0 1px 4px rgba(0,0,0,0.2)" : "none",
                  }}
                >
                  AR
                </button>
              </div>
            </LangSwitchWrapper>
          )}

          {/* Mobile Menu Button */}
          <MobileMenuWrapper isRTL={isRTL}>
            <NavigationBar isRTL={isRTL}>
              <NavigationBarIcon
                src={navigationBarPhoto}
                alt="navigationIcon"
                onClick={handleMobileMenuToggle}
                style={{ cursor: "pointer" }}
              />
            </NavigationBar>
          </MobileMenuWrapper>
        </HeaderBottomWrapper>

        {/* Mobile Navigation Overlay */}
        <MobileNavigationWrapper isOpen={showNavItem}>
          <MobileNavigationDrawer isRTL={isRTL} isOpen={showNavItem}>
            <CloseButton isRTL={isRTL} onClick={handleMobileMenuClose}>
              ×
            </CloseButton>

            <MobileNavigationUl>
              {renderMobileMenuItems()}
            </MobileNavigationUl>

            <MobileLangSwitch>
              <MobileLangSwitchPill>
                <LangSwitchGlobe $isLight={true} style={{ marginLeft: 0, color: "rgba(255,255,255,0.9)" }} aria-hidden="true">
                  <FaGlobe />
                </LangSwitchGlobe>
                <MobileLangOption
                  type="button"
                  $active={lang === "en"}
                  $activeColor={webSettingData?.buttoncolor}
                  onClick={() => setLanguage("en")}
                  aria-pressed={lang === "en"}
                  aria-label="English"
                >
                  EN
                </MobileLangOption>
                <MobileLangOption
                  type="button"
                  $active={lang === "ar"}
                  $activeColor={webSettingData?.buttoncolor}
                  onClick={() => setLanguage("ar")}
                  aria-pressed={lang === "ar"}
                  aria-label="العربية"
                >
                  AR
                </MobileLangOption>
              </MobileLangSwitchPill>
            </MobileLangSwitch>
          </MobileNavigationDrawer>
        </MobileNavigationWrapper>
      </Container>
    </Wrapper>
  );
};

export default HeaderBottom;
