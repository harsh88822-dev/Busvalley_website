import { useState } from "react";
import { useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import Ul from "../../../bootstrap/Ul";
import languageData from "../../../lib/lang.config.json";
import { getLangLabel } from "../../../helpers/langLabel";
import { logoutUser } from "../../../services/pushNotifications";
import Advertisment from "./../Advertisment/index";
import { useRTLContext } from "../../RTLProvider";
import {
  AdvertismentWrapper,
  SideBar,
  SideBarNavItemWrapper,
  SingleNavItem,
} from "./TicketSidebar.style";
import styled from "styled-components";

const LogoutNavButton = styled.button`
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
  padding: 0;
  margin: 0;
  text-transform: capitalize;
  display: flex;
  align-items: center;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
`;

/* ── Simple inline modal styles ───────────────────────────────── */
const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.55);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ModalBox = styled.div`
  background: #ffffff;
  border-radius: 14px;
  padding: 32px 28px 24px;
  width: 90%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  text-align: center;
`;

const ModalTitle = styled.p`
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 24px 0;
  line-height: 1.5;
`;

const ModalBtnRow = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
`;

const BtnBase = styled.button`
  padding: 11px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: opacity 0.15s;
  &:hover { opacity: 0.85; }
`;

const CancelBtn = styled(BtnBase)`
  background: #e5e7eb;
  color: #374151;
`;

const ConfirmBtn = styled(BtnBase)`
  background: ${(p) => p.bg || "#dc2626"};
  color: #fff;
`;

/* ────────────────────────────────────────────────────────────── */

const TicketSidebar = ({
  setTicket,
  setProfile,
  setChangePassword,
  setLaggues,
  setDeleteAccount,
  ticket,
  laggues,
  changePassword,
  profile,
  deleteAccount,
  wallet,
  setWallet,
  notifications,
  setNotifications,
  referral,
  setReferral,
  profileAdvertisement,
  onLogoutConfirm,
  userProfileInfo,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const history = useHistory();
  const [showLogout, setShowLogout] = useState(false);

  const clearPanels = () => {
    setProfile(false);
    setTicket(false);
    setChangePassword(false);
    setLaggues(false);
    setDeleteAccount(false);
    if (typeof setWallet === "function") setWallet(false);
    if (typeof setNotifications === "function") setNotifications(false);
    if (typeof setReferral === "function") setReferral(false);
  };

  const doLogout = () => {
    setShowLogout(false);
    if (typeof onLogoutConfirm === "function") {
      onLogoutConfirm();
    } else {
      logoutUser().finally(() => history.push("/"));
    }
  };

  const handleProfileUpdate = () => {
    clearPanels();
    setProfile(true);
  };

  const handleTicket = () => {
    clearPanels();
    setTicket(true);
  };

  const handleWallet = () => {
    clearPanels();
    if (typeof setWallet === "function") setWallet(true);
  };

  const handleNotifications = () => {
    clearPanels();
    if (typeof setNotifications === "function") setNotifications(true);
  };

  const handleReferral = () => {
    clearPanels();
    if (typeof setReferral === "function") setReferral(true);
  };

  const handleChangePassword = () => {
    clearPanels();
    setChangePassword(true);
  };

  const handleDeleteAccount = () => {
    clearPanels();
    setDeleteAccount(true);
  };

  return (
    <div>
      <SideBar isRTL={isRTL}>
        <SideBarNavItemWrapper isRTL={isRTL}>
          <Ul style={{ flexDirection: "column" }}>
            <SingleNavItem onClick={handleTicket} textcolor={ticket && webSettingData?.buttoncolor} hvcolor={webSettingData?.buttoncolor} isRTL={isRTL}>
              {languageData?.tickets_page_navigation_tickets_btn[webSettingData?.language]}
            </SingleNavItem>

            <SingleNavItem onClick={handleProfileUpdate} textcolor={profile && webSettingData?.buttoncolor} hvcolor={webSettingData?.buttoncolor} isRTL={isRTL}>
              {languageData?.tickets_page_navigation_profile_btn[webSettingData?.language]}
            </SingleNavItem>

            <SingleNavItem
              onClick={handleWallet}
              textcolor={wallet && webSettingData?.buttoncolor}
              hvcolor={webSettingData?.buttoncolor}
              isRTL={isRTL}
            >
              {getLangLabel(
                languageData?.tickets_page_navigation_wallet_btn,
                webSettingData?.language,
                "Wallet"
              )}
            </SingleNavItem>

            <SingleNavItem
              onClick={handleReferral}
              textcolor={referral && webSettingData?.buttoncolor}
              hvcolor={webSettingData?.buttoncolor}
              isRTL={isRTL}
            >
              {getLangLabel(
                languageData?.tickets_page_navigation_referral_btn,
                webSettingData?.language,
                "Refer a friend"
              )}
            </SingleNavItem>

            <SingleNavItem
              onClick={handleNotifications}
              textcolor={notifications && webSettingData?.buttoncolor}
              hvcolor={webSettingData?.buttoncolor}
              isRTL={isRTL}
            >
              {getLangLabel(
                languageData?.tickets_page_navigation_notifications_btn,
                webSettingData?.language,
                "Notifications"
              )}
            </SingleNavItem>

            {/* Social-only accounts have no password; undefined = legacy profile → show. */}
            {userProfileInfo?.has_password !== false && (
              <SingleNavItem onClick={handleChangePassword} textcolor={changePassword && webSettingData?.buttoncolor} hvcolor={webSettingData?.buttoncolor} isRTL={isRTL}>
                {languageData?.tickets_page_navigation_change_password_btn[webSettingData?.language]}
              </SingleNavItem>
            )}

            <SingleNavItem onClick={handleDeleteAccount} textcolor={deleteAccount && webSettingData?.buttoncolor} hvcolor={webSettingData?.buttoncolor} isRTL={isRTL}>
              {languageData?.tickets_page_navigation_delete_account_btn[webSettingData?.language]}
            </SingleNavItem>

            <SingleNavItem as="div" hvcolor={webSettingData?.buttoncolor} isRTL={isRTL} style={{ padding: 0 }}>
              <LogoutNavButton
                type="button"
                onClick={() => setShowLogout(true)}
                style={{ width: "100%", padding: "12px 16px" }}
              >
                {languageData?.tickets_page_navigation_logout_btn[webSettingData?.language]}
              </LogoutNavButton>
            </SingleNavItem>
          </Ul>
        </SideBarNavItemWrapper>

        <AdvertismentWrapper>
          <Advertisment advertisement={profileAdvertisement} />
        </AdvertismentWrapper>
      </SideBar>

      {/* ── Logout confirmation modal ── */}
      {showLogout && (
        <Overlay onClick={() => setShowLogout(false)}>
          <ModalBox onClick={(e) => e.stopPropagation()}>
            <ModalTitle>
              {languageData?.logout_confirmation_message?.[webSettingData?.language] ||
                "Are you sure you want to log out?"}
            </ModalTitle>
            <ModalBtnRow>
              <CancelBtn type="button" onClick={() => setShowLogout(false)}>
                {languageData?.logout_cancel_btn?.[webSettingData?.language] ?? "Cancel"}
              </CancelBtn>
              <ConfirmBtn type="button" bg={webSettingData?.buttoncolor} onClick={doLogout}>
                {languageData?.logout_confirm_btn?.[webSettingData?.language] ?? "Log out"}
              </ConfirmBtn>
            </ModalBtnRow>
          </ModalBox>
        </Overlay>
      )}
    </div>
  );
};

export default TicketSidebar;
