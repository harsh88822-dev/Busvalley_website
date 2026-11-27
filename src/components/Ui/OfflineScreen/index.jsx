import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import {
  OfflineWrapper,
  OfflineCard,
  OfflineIcon,
  OfflineTitle,
  OfflineMessage,
  RetryButton,
} from "./OfflineScreen.styles.js";

const OfflineScreen = () => {
  const { webSettingData } = useSelector((state) => state.busLists) || {};
  const lang = webSettingData?.language || localStorage.getItem("lang") || "en";

  const title =
    languageData?.offline_title?.[lang] || "No internet connection";
  const message =
    languageData?.offline_message?.[lang] ||
    "Please check your Wi‑Fi or mobile data and try again.";
  const retryText =
    languageData?.offline_retry_btn?.[lang] || "Try again";

  const handleRetry = () => {
    if (navigator.onLine) {
      window.location.reload();
    }
  };

  return (
    <OfflineWrapper>
      <OfflineCard>
        <OfflineIcon aria-hidden="true">📶</OfflineIcon>
        <OfflineTitle>{title}</OfflineTitle>
        <OfflineMessage>{message}</OfflineMessage>
        <RetryButton
          type="button"
          bgColor={webSettingData?.buttoncolor}
          onClick={handleRetry}
        >
          {retryText}
        </RetryButton>
      </OfflineCard>
    </OfflineWrapper>
  );
};

export default OfflineScreen;
