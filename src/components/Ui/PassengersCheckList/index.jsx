import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useRTLContext } from "../../RTLProvider";
import languageData from "../../../lib/lang.config.json";
import {
  CheckListHeader,
  CheckListWrapper,
  PolicyCheckbox,
  PolicyCheckboxLabel,
  PolicyCheckboxWrapper,
} from "./PassengersCheckList.styles";

const PassengersCheckList = ({ 
  shadow, 
  policyAccepted, 
  setPolicyAccepted,
  showCheckbox = true,
  privacyPolicy = null // Accept privacy_policy from API response
}) => {
  const { isRTL } = useRTLContext();
  const { webSettingData } = useSelector(
    (state) => state.busLists
  );
  const [bookingPolicies, setBookingPolicies] = useState(null);
  const [loading, setLoading] = useState(true);

  // Function to decode HTML entities and convert escape sequences
  const decodeHtmlContent = (text) => {
    if (!text) return "";

    // Create a temporary div to decode HTML entities
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = text;

    // Get the decoded text
    let decodedText = tempDiv.textContent || tempDiv.innerText || "";

    // Convert escape sequences to proper line breaks
    decodedText = decodedText
      .replace(/\\r\\n/g, "\n") // Convert \r\n to actual line breaks
      .replace(/\\n/g, "\n") // Convert \n to actual line breaks
      .replace(/\\r/g, "\n"); // Convert \r to line breaks

    return decodedText;
  };

  useEffect(() => {
    console.log("🚀 PassengersCheckList useEffect STARTED");
    try {
      // Priority 1: Use privacy_policy from API response (passed as prop)
      if (privacyPolicy && privacyPolicy !== "null" && privacyPolicy !== "undefined" && privacyPolicy.trim() !== "") {
        console.log("✅ Using privacy_policy from API response:", privacyPolicy);
        setBookingPolicies(privacyPolicy);
        setLoading(false);
        return;
      }
      
      // Priority 2: Fallback to saved privacy policy from localStorage
      const savedPrivacyPolicy = localStorage.getItem("privacyPolicy");
      
      console.log("DEBUG - PassengersCheckList:");
      console.log("- privacyPolicy prop:", privacyPolicy);
      console.log("- savedPrivacyPolicy from localStorage:", savedPrivacyPolicy);
      
      if (savedPrivacyPolicy && savedPrivacyPolicy !== "null" && savedPrivacyPolicy !== "undefined" && savedPrivacyPolicy.trim() !== "") {
        console.log("✅ Using saved privacy policy from localStorage:", savedPrivacyPolicy);
        setBookingPolicies(savedPrivacyPolicy);
      } else {
        console.log("❌ No privacy policy found - showing empty state");
        setBookingPolicies("No booking policies available.");
      }
    } catch (error) {
      console.error("Error loading booking policies:", error);
      setBookingPolicies("No booking policies available.");
    } finally {
      setLoading(false);
    }
  }, [privacyPolicy]); // Re-run when privacyPolicy prop changes


  if (loading) {
    return (
      <CheckListWrapper shadow={shadow} isRTL={isRTL}>
        <CheckListHeader isRTL={isRTL}>
          {languageData?.checkout_page_mandatory_checklist?.[
            webSettingData?.language
          ] || "Mandatory check-list for passengers:"}
        </CheckListHeader>
        <p>
          {languageData?.checkout_page_loading_policies?.[
            webSettingData?.language
          ] || "Loading booking policies..."}
        </p>
      </CheckListWrapper>
    );
  }

  return (
    <CheckListWrapper shadow={shadow} isRTL={isRTL}>
      <CheckListHeader isRTL={isRTL}>
        {languageData?.checkout_page_mandatory_checklist?.[
          webSettingData?.language
        ] || "Mandatory check-list for passengers:"}
      </CheckListHeader>
      <div 
        style={{ 
          marginBottom: "20px",
          lineHeight: "1.6",
          fontSize: "14px"
        }}
        dangerouslySetInnerHTML={{
          __html: bookingPolicies ||
            languageData?.checkout_page_no_policies_available?.[
              webSettingData?.language
            ] ||
            "No booking policies available."
        }}
      />
      
      {/* Mandatory Policy Acceptance Checkbox - Only show if showCheckbox is true */}
      {showCheckbox && (
        <PolicyCheckboxWrapper isRTL={isRTL}>
          <PolicyCheckbox
            type="checkbox"
            id="policyAcceptance"
            checked={policyAccepted}
            onChange={(e) => setPolicyAccepted(e.target.checked)}
            required
          />
          <PolicyCheckboxLabel htmlFor="policyAcceptance" isRTL={isRTL}>
            {languageData?.checkout_page_policy_acceptance?.[
              webSettingData?.language
            ] || "I have read and agree to the booking policy for this specific bus service."}
          </PolicyCheckboxLabel>
        </PolicyCheckboxWrapper>
      )}
    </CheckListWrapper>
  );
};

export default PassengersCheckList;
