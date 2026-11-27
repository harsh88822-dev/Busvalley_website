import { Link } from "react-router-dom";
import styled from "styled-components";

export const Wrapper = styled.header`
  background: ${(props) => props.bg || "#1976d2"};
  text-align: center;
  height: auto;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  z-index: 2000;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  max-width: 1400px;
  margin: 0 auto;
  border-radius: 50px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0 20px;
  transition: all 0.3s ease;

  @media (max-width: 1440px) {
    max-width: 95%;
  }

  @media (max-width: 992px) {
    max-width: 100%;
    border-radius: 0;
    padding: 0 16px;
    border: none;
    backdrop-filter: none;
    box-sizing: border-box;
  }
`;

export const HeaderBottomWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  width: 100%;
  flex-direction: ${(props) => (props.isRTL ? "row-reverse" : "row")};

  @media (max-width: 992px) {
    padding: 0 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-direction: ${(props) => (props.isRTL ? "row-reverse" : "row")};
    min-height: 56px;
  }
`;

export const Logo = styled.div`
  display: flex;
  align-items: center;
  min-width: 200px;
  order: ${(props) => (props.isRTL ? "3" : "1")};

  @media (max-width: 992px) {
    min-width: auto;
  }
`;

export const LogoLink = styled(Link)`
  display: flex;
  align-items: center;
  img {
    padding: 5px 0px;
  }
`;

export const NavigationWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;

  @media (max-width: 992px) {
    order: 2;
  }
`;

export const NavigationUl = styled.ul`
  display: flex !important;
  flex-direction: ${(props) =>
    props.isRTL ? "row-reverse !important" : "row !important"};
  padding: 0;
  margin: 0;
  list-style: none;
  display: none;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  ${(props) =>
    props.isRTL
      ? "flex-direction: row-reverse !important;"
      : "flex-direction: row !important;"}

  @media (max-width: 992px) {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    justify-content: flex-start !important;
    padding: 20px 0;
    margin: 0;
    width: 100%;

    /* Force vertical layout */
    & > li {
      display: block !important;
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      float: none !important;
      clear: both !important;
    }

    /* Override any inline styles */
    & > li > a,
    & > li > * {
      display: block !important;
      width: 100% !important;
      float: none !important;
      clear: both !important;
    }
  }
`;

export const NavigationWithOutRes = styled.ul`
  display: flex !important;
  flex-direction: ${(props) =>
    props.isRTL ? "row-reverse !important" : "row !important"};
  padding: 0;
  margin: 0;
  list-style: none;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  ${(props) =>
    props.isRTL
      ? "flex-direction: row-reverse !important;"
      : "flex-direction: row !important;"}

  @media (max-width: 992px) {
    display: none !important;
  }
`;

export const SingleNavItem = styled.li`
  list-style: none;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};

  @media (max-width: 992px) {
    display: block;
    width: 100%;
    margin: 0;
    padding: 0;
  }
`;

export const LoginIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  position: relative;
  width: 100%;
  height: 100%;
`;

export const LoginTooltip = styled.span`
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 14px;
  background: #1f2937;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s ease 0.15s, visibility 0.2s ease 0.15s, transform 0.2s ease 0.15s;
  pointer-events: none;
  z-index: 1001;

  ${LoginIconWrap}:hover & {
    opacity: 1;
    visibility: visible;
  }

  &::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top-color: #1f2937;
  }
`;

export const NavLink = styled(Link)`
  text-transform: capitalize;
  text-decoration: none;
  color: #fff;
  padding: 10px 20px; /* Tighter padding for pill shape */
  margin: 0 4px; /* Gap between links */
  font-weight: 600; /* Bolder, premium typography */
  font-size: 15px;
  border-radius: 50px; /* Pill shape hover */
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: block;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  letter-spacing: 0.5px;
  position: relative;
  overflow: hidden;

  &&:hover {
    background: rgba(255, 255, 255, 0.15); /* Sleek highlight */
    transform: translateY(-2px); /* Slight lift */
  }

  @media (max-width: 992px) {
    padding: 20px 25px;
    font-size: 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);

    &&:hover {
      background: rgba(255, 255, 255, 0.1);
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }
  }
`;

export const LoginNavLink = styled(NavLink)`
  padding: 8px 14px;
  margin: 0 4px;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.25);
  overflow: visible;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.35);
    transform: translateY(-1px);
  }
`;

export const NavLinkId = styled.a`
  text-decoration: none;
  color: #fff;
  padding: 16px 15px;
  font-weight: 300;
  font-size: 16px;
  border-bottom: 3px solid transparent;
  transition: 0.4s;
  display: block;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  &&:hover {
    border-bottom: 3px solid #fff;
    padding: 16px 15px;
  }
`;

/** Used for nav items that open in new tab (e.g. Print Ticket) */
export const NavLinkNewTab = styled.a`
  text-transform: capitalize;
  text-decoration: none;
  color: #fff;
  padding: 10px 20px;
  margin: 0 4px;
  font-weight: 600;
  font-size: 15px;
  border-radius: 50px;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: block;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  letter-spacing: 0.5px;
  position: relative;
  overflow: hidden;

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
  }

  @media (max-width: 992px) {
    padding: 20px 25px;
    font-size: 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

export const MobileNavLinkNewTab = styled.a`
  text-transform: capitalize;
  text-decoration: none;
  color: #fff;
  padding: 20px 25px;
  font-weight: 300;
  font-size: 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  transition: 0.4s;
  display: block;
  width: 100%;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

export const NavigationBar = styled.div`
  display: none;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  @media (max-width: 992px) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 6px;
    box-sizing: border-box;
  }
`;

export const NavigationBarIcon = styled.img`
  width: 35px;
  height: 40px;
  display: block;

  @media (max-width: 992px) {
    max-width: 100%;
    height: auto;
  }
`;

export const NotificationSlot = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  order: ${(props) => (props.isRTL ? "1" : "3")};
`;

export const LangSwitchWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  order: ${(props) => (props.isRTL ? "1" : "3")};

  @media (max-width: 992px) {
    display: none !important;
  }
`;

export const LangSwitchPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 999px;
  padding: 4px 6px 4px 10px;
  min-width: 108px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  transition: box-shadow 0.2s ease;
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

export const LangSwitchGlobe = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 14px;
  margin-right: 4px;
  opacity: 0.9;
`;

export const LangOption = styled.button`
  flex: 1;
  min-width: 38px;
  padding: 6px 12px;
  border: none;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${(props) => (props.$active ? (props.$activeColor || "#1976d2") : "transparent")};
  color: ${(props) => (props.$active ? "#fff" : "#475569")};
  box-shadow: ${(props) => (props.$active ? "0 1px 4px rgba(0, 0, 0, 0.2)" : "none")};

  &:hover {
    background: ${(props) =>
      props.$active ? (props.$activeColor || "#1976d2") : "rgba(0, 0, 0, 0.06)"};
    color: ${(props) => (props.$active ? "#fff" : "#334155")};
  }

  &:focus {
    outline: none;
    box-shadow: ${(props) => (props.$active ? "0 0 0 2px rgba(25, 118, 210, 0.35)" : "0 0 0 2px rgba(0, 0, 0, 0.1)")};
  }
`;

export const MobileLangSwitchPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  padding: 4px;
  min-width: 100px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

export const MobileLangOption = styled.button`
  flex: 1;
  min-width: 36px;
  padding: 6px 14px;
  border: none;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${(props) => (props.$active ? "rgba(255, 255, 255, 0.95)" : "transparent")};
  color: ${(props) => (props.$active ? (props.$activeColor || "#1976d2") : "rgba(255, 255, 255, 0.9)")};
  box-shadow: ${(props) => (props.$active ? "0 2px 6px rgba(0, 0, 0, 0.15)" : "none")};

  &:hover {
    background: ${(props) => (props.$active ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.15)")};
    color: ${(props) => (props.$active ? (props.$activeColor || "#1976d2") : "#fff")};
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.4);
  }
`;

export const MobileMenuWrapper = styled.div`
  display: none;
  order: ${(props) => (props.isRTL ? "1" : "3")};

  @media (max-width: 992px) {
    display: flex;
    align-items: center;
  }
`;

export const MobileNavigationWrapper = styled.div`
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;

  @media (max-width: 992px) {
    display: ${(props) => (props.isOpen ? "block" : "none")};
  }
`;

export const MobileNavigationDrawer = styled.div`
  position: absolute;
  top: 0;
  ${(props) => (props.isRTL ? "left: 0;" : "right: 0;")}
  width: 280px;
  max-width: 85vw;
  height: 100vh;
  height: 100dvh;
  background: linear-gradient(135deg, #1976d2 0%, #64b5f6 100%);
  box-shadow: ${(props) =>
    props.isRTL
      ? "4px 0 6px rgba(0, 0, 0, 0.1)"
      : "-4px 0 6px rgba(0, 0, 0, 0.1)"};
  overflow-y: auto;
  overflow-x: hidden;
  padding-top: env(safe-area-inset-top, 0);
  transform: ${(props) =>
    props.isRTL
      ? props.isOpen
        ? "translateX(0)"
        : "translateX(-100%)"
      : props.isOpen
        ? "translateX(0)"
        : "translateX(100%)"};
  transition: transform 0.3s ease-in-out;

  /* Force vertical layout for all navigation elements */
  ul {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    justify-content: flex-start !important;
  }

  li {
    display: block !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    float: none !important;
    clear: both !important;
  }

  a {
    display: block !important;
    width: 100% !important;
    float: none !important;
    clear: both !important;
  }
`;

export const MobileLangSwitch = styled.div`
  display: none;
  padding: 15px;
  border-top: none; /* Remove the border above language switch */

  @media (max-width: 992px) {
    display: flex;
    justify-content: center;
  }
`;

export const CloseButton = styled.button`
  position: absolute;
  top: max(16px, env(safe-area-inset-top, 0));
  right: ${(props) => (props.isRTL ? "auto" : "max(16px, env(safe-area-inset-right, 0))")};
  left: ${(props) => (props.isRTL ? "max(16px, env(safe-area-inset-left, 0))" : "auto")};
  width: 44px;
  height: 44px;
  padding: 0;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  font-size: 24px;
  line-height: 1;
  font-weight: 300;
  cursor: pointer;
  border-radius: 50%;
  transition: background-color 0.3s ease;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

export const MobileNavigationUl = styled.ul`
  display: flex;
  flex-direction: column;
  padding: 60px 0 20px 0; /* Added top padding to create gap from close icon */
  margin: 0;
  list-style: none;
  width: 100%;
`;

export const MobileNavItem = styled.li`
  list-style: none;
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
`;

export const MobileNavLink = styled(Link)`
  text-transform: capitalize;
  text-decoration: none;
  color: #fff;
  padding: 20px 25px;
  font-weight: 300;
  font-size: 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  transition: 0.4s;
  display: block;
  width: 100%;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

export const MobileLoginNavLink = styled(MobileNavLink)`
  display: flex;
  align-items: center;
  justify-content: ${(props) => (props.isRTL ? "flex-end" : "flex-start")};
  min-height: 52px;
  padding: 14px 25px;
`;
