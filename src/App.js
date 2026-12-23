/**
 * App.js – Main application entry and router
 * Bus booking frontend: routes, global data (API settings, language, contact),
 * offline handling, RTL support, and session timeout.
 * Route-level code splitting for better mobile performance (smaller initial bundle).
 */

import { lazy, Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import { Redirect, Route, Switch } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Skeleton from "./bootstrap/Skeleton";
import PrivateRoute from "./components/Ui/PrivateRoute";
import { RTLProvider } from "./components/RTLProvider";
import { Home } from "./pages";
import Login from "./pages/Login";
import Tickets from "./pages/Tickets";
import TicketTraking from "./pages/TicketTraking";
import OfflineScreen from "./components/Ui/OfflineScreen";
import GoogleAnalytics from "./components/GoogleAnalytics";
import {
  appDataAction,
  contactInfo,
  webSetting,
} from "./redux/action/busAction";
import { rtlManager } from "./utils/rtlUtils";
import languageData from "./lib/lang.config.json";
import { readEditPaySession } from "./services/ticketEditApi";
import { logoutUser } from "./services/pushNotifications";
import PushNotificationBanner from "./components/Ui/PushNotificationBanner";

/* Lazy-load all routes except Home to reduce initial bundle and improve mobile performance */
const AllBlog = lazy(() => import("./pages/AllBlog"));
const AllWork = lazy(() => import("./pages/AllWork"));
const SingleWork = lazy(() => import("./pages/SingleWork"));
const SingleBlog = lazy(() => import("./pages/SingleBlog"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Signup = lazy(() => import("./pages/Signup"));
const Booking = lazy(() => import("./pages/Booking"));
const Checkout = lazy(() => import("./pages/Checkout"));
const CheckoutPayment = lazy(() => import("./pages/Checkout/checkPayment"));
const Payment = lazy(() => import("./pages/Payment"));
const PrintTicket = lazy(() => import("./pages/PrintTicket"));
const About = lazy(() => import("./pages/About"));
const Cookies = lazy(() => import("./pages/Cookies"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Faq = lazy(() => import("./pages/Faq"));
const ContactUs = lazy(() => import("./pages/ContactUs/index"));
const AllReview = lazy(() => import("./pages/AllReview"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const DeleteAccount = lazy(() => import("./pages/DeleteAccount"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Geidea = lazy(() => import("./components/Ui/PaymentGateway/GeIdea"));
const ChangeTicket = lazy(() => import("./pages/ChangeTicket"));
const ChooseReturnLater = lazy(() => import("./pages/ReturnLater/ChooseReturn"));
const ModifyReturnLater = lazy(() => import("./pages/ReturnLater/ModifyReturn"));

const RouteFallback = () => (
  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
    <Skeleton width="120px" height="120px" borderRadius="15px" />
  </div>
);

function App() {
  const webSettingData = useSelector((state) => state.busLists.webSettingData);
  const [appData, setAppData] = useState(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const dispatch = useDispatch();
  const history = useHistory();

  // Offline detection: show OfflineScreen when network is unavailable
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Fetch footer/contact content from API and store in Redux
  const getContactInfo = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/website/seetings/footer/content`
      );
      const result = await response.json();

      if (result.status === "success") {
        dispatch(contactInfo(result?.data[0]));
      }
    } catch (error) {
      console.warn("Footer address error", error);
    }
  };

  // Initial load: fetch app config, website settings, and contact info
  useEffect(() => {
    getContactInfo();

    // Load cached app data immediately
    const cachedAppData = localStorage.getItem("appData");
    if (cachedAppData) {
      try {
        const parsedAppData = JSON.parse(cachedAppData);
        setAppData(parsedAppData);
        dispatch(appDataAction(parsedAppData));
      } catch (e) {}
    }

    fetch(`${process.env.REACT_APP_API_DOMAIN}/app`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success") {
          setAppData(result?.data[0]);
          dispatch(appDataAction(result?.data[0]));
          localStorage.setItem("appData", JSON.stringify(result?.data[0]));
        }
      })
      .catch((error) => {
        console.warn("App config load failed", error);
      });

    // Load cached website settings immediately to unblock render
    const cachedSettings = localStorage.getItem("webSettings");
    if (cachedSettings) {
      try {
        const parsedSettings = JSON.parse(cachedSettings);
        const cachedLang = localStorage.getItem("lang") || parsedSettings?.language || "en";
        dispatch(webSetting({ ...parsedSettings, language: cachedLang }));
        rtlManager.setLanguage(cachedLang);
      } catch (e) {}
    }

    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/website/seetings`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success") {
          const lang =
            localStorage.getItem("lang") || result?.data?.language || "en";
          dispatch(webSetting({ ...result?.data, language: lang }));
          localStorage.setItem("webSettings", JSON.stringify(result?.data));

          // Initialize RTL system with current language
          rtlManager.setLanguage(lang);
        }
      })
      .catch((error) => {
        console.warn("Website settings load failed", error);
      });
  }, []);

  // Keep RTL (right-to-left) in sync when user changes language
  useEffect(() => {
    if (webSettingData?.language) {
      rtlManager.setLanguage(webSettingData.language);
    }
    const skip = document.querySelector(".skip-link");
    if (skip) {
      const lang = webSettingData?.language || "en";
      skip.textContent =
        languageData?.skip_to_main_content?.[lang] || "Skip to main content";
    }
  }, [webSettingData?.language]);

  // Apply theme from API: font family, favicon
  useEffect(() => {
    if (webSettingData?.fontfamely) {
      // Load Google Font with multiple weights for headings and body
      const fontName = webSettingData.fontfamely;
      const fontLink = document.querySelector('link[data-font="dynamic"]');
      const fontUrl = `https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, '+')}:wght@300;400;500;600;700;800&display=swap`;
      
      if (fontLink) {
        fontLink.href = fontUrl;
      } else {
        // Create new link element if doesn't exist (load async to avoid render-blocking)
        const newLink = document.createElement('link');
        newLink.rel = 'stylesheet';
        newLink.setAttribute('data-font', 'dynamic');
        newLink.href = fontUrl;
        newLink.media = 'print';
        newLink.onload = () => { newLink.media = 'all'; };
        document.head.appendChild(newLink);
      }

      // Apply font to body
      document.body.style.fontFamily = `"${fontName}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    }

    if (webSettingData?.favicon) {
      const favicon = document.querySelector('link[rel="icon"]');
      if (favicon) favicon.href = webSettingData.favicon;
    }
  }, [webSettingData]);

  // Resume a card payment that redirected away from the change-ticket page.
  useEffect(() => {
    const saved = readEditPaySession();
    if (!saved?.booking_id || !localStorage.getItem("token")) return;
    const target = `/account/tickets/${saved.booking_id}/change`;
    if (history.location?.pathname !== target) {
      history.replace(target);
    }
  }, [history]);

  // Session timeout: logout and redirect to home after 30 minutes of inactivity
  useEffect(() => {
    const timeout = setTimeout(() => {
      logoutUser().finally(() => {
        history.push("/");
        window.location.reload();
      });
    }, 30 * 60 * 1000);
    return () => clearTimeout(timeout);
  }, [history]);

  // Clear stale hold timer only when there is no active booking in progress
  useEffect(() => {
    const hasBooking = localStorage.getItem("bookingInfo") || localStorage.getItem("journeyInfo");
    if (!hasBooking) {
      localStorage.removeItem("holdActive");
      localStorage.removeItem("holdExpiry");
    }
  }, []);

  if (!isOnline) {
    return <OfflineScreen />;
  }

  // Render routes after app bootstrap; show loading skeleton only when needed
  return (
    <RTLProvider>
      <GoogleAnalytics />
      <ToastContainer />
      <PushNotificationBanner />

      <Suspense fallback={<RouteFallback />}>
        <Switch>
          <Route exact path="/" render={() => <Home appData={appData} />} />
          <Route exact path="/blog" component={AllBlog} />
          <Route exact path="/partners" component={AllWork} />
          <Route exact path="/partners/:id" component={SingleWork} />
          <Redirect exact from="/work" to="/partners" />
          <Redirect from="/work/:id" to="/partners/:id" />
          <Route exact path="/blog/details/:id" component={SingleBlog} />
          <Route exact path="/login" component={Login} />
          <Route exact path="/forgotpassword" component={ForgotPassword} />
          <Route exact path="/signup" component={Signup} />
          <Route exact path="/booking" component={Booking} />
          <Route exact path="/geidea" component={Geidea} />
          <Route exact path="/checkout" component={Checkout} />
          <Route exact path="/payment" component={Payment} />
          <Route exact path="/check-payment/:id" component={CheckoutPayment} />

          <PrivateRoute exact path="/tickets">
            <Tickets />
          </PrivateRoute>
          <PrivateRoute exact path="/account/tickets/:bookingId/change">
            <ChangeTicket />
          </PrivateRoute>
          <PrivateRoute exact path="/account/return-later/booking/:bookingId/modify">
            <ModifyReturnLater />
          </PrivateRoute>
          <PrivateRoute exact path="/account/return-later/booking/:bookingId">
            <ChooseReturnLater />
          </PrivateRoute>
          <PrivateRoute exact path="/account/return-later/:entitlementId/modify">
            <ModifyReturnLater />
          </PrivateRoute>
          <PrivateRoute exact path="/account/return-later/:entitlementId">
            <ChooseReturnLater />
          </PrivateRoute>
          <Route exact path="/ticket-traking" component={TicketTraking} />
          <Route exact path="/print-ticket" component={PrintTicket} />
          <Route exact path="/about" component={About} />
          <Route exact path="/cookies" component={Cookies} />
          <Route exact path="/privacy" component={Privacy} />
          <Route exact path="/terms-and-condition" component={Terms} />
          <Route exact path="/faq" component={Faq} />
          <Route exact path="/contact-us" component={ContactUs} />
          <Route exact path="/all-review" component={AllReview} />
          <Route exact path="/reset-password" component={ResetPassword} />
          <Route exact path="/delete-account" component={DeleteAccount} />
          <Route path="*" component={NotFound} />
        </Switch>
      </Suspense>
    </RTLProvider>
  );
}

export default App;
