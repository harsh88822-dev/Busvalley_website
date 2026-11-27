import React, { useState, useRef, useEffect, useCallback } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import Spinner from "../../../bootstrap/Spinner";
import { geideaMerchantReferenceId } from "../../../helpers/finalizePaymentBooking";

const GeideaDropInCheckout = ({ 
  sessionId, 
  onSuccess, 
  onError, 
  onCancel, 
  onClose 
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [paymentInitialized, setPaymentInitialized] = useState(false);
  const checkoutContainerRef = useRef(null);
  const paymentInstanceRef = useRef(null);
  const history = useHistory();

  // Memoize callbacks to prevent re-renders
  const handleSuccess = useCallback((data) => {
    console.log("Payment success:", data);
    setIsProcessing(false);
    onSuccess(data);
  }, [onSuccess]);

  const handleError = useCallback((data) => {
    console.log("Payment error:", data);
    setIsProcessing(false);
    onError(data);
  }, [onError]);

  const handleCancel = useCallback((data) => {
    console.log("Payment cancelled:", data);
    setIsProcessing(false);
    onCancel(data);
  }, [onCancel]);

  // Load Geidea script
  useEffect(() => {
    const loadGeideaScript = () => {
      return new Promise((resolve, reject) => {
        if (window.GeideaCheckout) {
          setScriptLoaded(true);
          resolve(window.GeideaCheckout);
          return;
        }

        const script = document.createElement("script");
        script.src = "https://www.merchant.geidea.net/hpp/geideaCheckout.min.js";
        script.async = true;
        script.onload = () => {
          if (window.GeideaCheckout) {
            setScriptLoaded(true);
            resolve(window.GeideaCheckout);
          } else {
            reject(new Error("Geidea Checkout not available after script load"));
          }
        };
        script.onerror = () => {
          reject(new Error("Failed to load Geidea script"));
        };
        document.body.appendChild(script);
      });
    };

    loadGeideaScript()
      .then(() => {
        console.log("Geidea script loaded successfully");
      })
      .catch((error) => {
        console.error("Error loading Geidea script:", error);
        toast.error(
          languageData?.payment_system_load_failed?.[lang] ||
            "Failed to load payment system. Please try again."
        );
        handleError({ message: "Script loading failed" });
      });
  }, [handleError]);

  // Initialize payment when script is loaded and sessionId is available
  useEffect(() => {
    if (!scriptLoaded || !sessionId || !checkoutContainerRef.current || paymentInitialized) {
      return;
    }

    // Ensure the container element exists and has the correct ID
    if (!checkoutContainerRef.current || !checkoutContainerRef.current.id) {
      console.error("Payment container not found or missing ID");
      return;
    }

    const initializePayment = () => {
      try {
        setIsLoading(true);
        
        // Clear any existing payment instance
        if (paymentInstanceRef.current) {
          paymentInstanceRef.current = null;
        }

        // Clear the container before creating new payment
        if (checkoutContainerRef.current) {
          checkoutContainerRef.current.innerHTML = '';
        }
        
        // Create payment instance with memoized callbacks
        const payment = new window.GeideaCheckout(
          handleSuccess,
          handleError,
          handleCancel
        );

        // Store payment instance reference
        paymentInstanceRef.current = payment;

        // Start payment in drop-in mode (embedded iframe)
        // The third parameter is the container ID for embedded mode
        const merchantReferenceId = geideaMerchantReferenceId(sessionId);
        console.log("Starting Geidea payment in drop-in mode:", {
          sessionId,
          merchantReferenceId,
          containerId: checkoutContainerRef.current.id,
        });

        payment.startPayment(
          sessionId,
          merchantReferenceId,
          checkoutContainerRef.current.id
        );
        
        setIsLoading(false);
        setPaymentInitialized(true);
      } catch (error) {
        console.error("Error initializing payment:", error);
        setIsLoading(false);
        toast.error(
          languageData?.payment_init_failed_message?.[lang] ||
            "Failed to initialize payment. Please try again."
        );
        handleError({ message: "Payment initialization failed" });
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(initializePayment, 100);
    return () => clearTimeout(timer);
  }, [scriptLoaded, sessionId, handleSuccess, handleError, handleCancel, paymentInitialized]);

  // Reset payment initialization when sessionId changes
  useEffect(() => {
    setPaymentInitialized(false);
  }, [sessionId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (paymentInstanceRef.current) {
        // Clean up payment instance if needed
        paymentInstanceRef.current = null;
      }
      // Clear the container
      if (checkoutContainerRef.current) {
        checkoutContainerRef.current.innerHTML = '';
      }
    };
  }, []);

  if (!sessionId) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <p>{languageData?.payment_session_unavailable?.[lang] || "No payment session available"}</p>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        padding: "20px",
        width: "100%",
        minHeight: "500px",
        position: "relative",
        boxSizing: "border-box",
        maxWidth: "100%",
        overflow: "hidden",
      }}
    >
      {/* Header with close button */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          paddingBottom: "15px",
          borderBottom: "1px solid #e5e7eb",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <h3 style={{ 
          margin: 0, 
          fontSize: "20px", 
          fontWeight: "600", 
          color: "#1976d2",
          flex: "1",
          minWidth: "200px"
        }}>
          {languageData?.payment_complete_title?.[lang] || "Complete Payment"}
        </h3>
        <button
          onClick={onClose}
          style={{
            background: "#f5f5f5",
            border: "1px solid #ddd",
            fontSize: "16px",
            cursor: "pointer",
            color: "#666",
            padding: "8px 16px",
            borderRadius: "12px",
            fontWeight: "500",
            whiteSpace: "nowrap",
            minWidth: "80px",
            boxSizing: "border-box",
          }}
          onMouseOver={(e) => {
            e.target.style.background = "#e0e0e0";
            e.target.style.color = "#333";
          }}
          onMouseOut={(e) => {
            e.target.style.background = "#f5f5f5";
            e.target.style.color = "#666";
          }}
        >
          {languageData?.payment_cancel_button?.[lang] || "Cancel"}
        </button>
      </div>

      {/* Payment container - using Geidea's recommended ID format */}
      <div
        ref={checkoutContainerRef}
        id="checkout-tag"
        style={{
          width: "100%",
          minHeight: "400px",
          position: "relative",
          boxSizing: "border-box",
          maxWidth: "100%",
          overflow: "hidden",
        }}
      />

      {/* Loading Spinner - only in payment area */}
      {(isLoading || isProcessing) && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 10,
            background: "rgba(255, 255, 255, 0.9)",
            padding: "20px",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <Spinner />
          <p style={{ textAlign: "center", marginTop: "10px", color: "#666" }}>
            {isLoading
              ? (languageData?.payment_loading_form_message?.[lang] || "Loading payment form...")
              : (languageData?.payment_processing_message?.[lang] || "Processing payment...")}
          </p>
        </div>
      )}
    </div>
  );
};

export default GeideaDropInCheckout;
