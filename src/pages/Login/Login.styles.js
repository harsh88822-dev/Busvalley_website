import { Link } from "react-router-dom";
import styled from "styled-components";
import Button from "../../bootstrap/Button";

export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 2;
`;

/* Rich split layout: form left (wider), promo right */
export const AuthSplitWrapper = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(min(320px, 100%), 42%);
  min-height: calc(100vh - 80px);
  overflow: hidden;
  width: 100%;
  max-width: 100vw;
  box-sizing: border-box;
  align-items: stretch;

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    min-height: 0;
  }
`;

/* Left: form side – content aligned to top so login/register section stays proper */
export const FormPanel = styled.div`
  background: linear-gradient(148deg, #fafbfd 0%, #f5f8fc 35%, #eef4fb 70%, #f0f7ff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: clamp(16px, 3vw, 32px) clamp(20px, 5vw, 48px) clamp(16px, 3vw, 32px);
  position: relative;
  overflow-y: auto;
  min-height: 100%;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(ellipse 80% 50% at 0% 0%, rgba(59, 130, 246, 0.04) 0%, transparent 50%);
    pointer-events: none;
  }

  @media (max-width: 992px) {
    padding: 20px 20px 24px;
    justify-content: flex-start;
    min-height: auto;
  }
`;

export const FormPanelInner = styled.div`
  width: 100%;
  max-width: 520px;
  min-width: 0;
  position: relative;
  z-index: 1;
  box-sizing: border-box;
`;

export const WelcomeStrip = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 10px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  backdrop-filter: blur(8px);
`;

export const WelcomeStripIcons = styled.span`
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--brand-color, #2563eb);
  font-size: 16px;
  flex-shrink: 0;
`;

export const WelcomeStripText = styled.span`
  font-size: 0.85rem;
  color: #475569;
  font-weight: 500;
  letter-spacing: -0.01em;
`;

export const AccountTitle = styled.h1`
  font-size: clamp(1.35rem, 2vw, 1.6rem);
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
  letter-spacing: -0.03em;
  line-height: 1.2;
`;

export const AccountSubtitle = styled.p`
  font-size: 0.875rem;
  color: #64748b;
  margin: 0 0 12px;
  line-height: 1.4;
  font-weight: 400;
`;

export const AuthTabs = styled.div`
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
  background: #f1f5f9;
  padding: 6px;
  border-radius: 12px;
  width: 100%;
`;

export const AuthTab = styled(Link)`
  flex: 1;
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  color: #64748b;
  transition: all 0.2s ease;
  text-align: center;

  &.active {
    background: white;
    color: #0f172a;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  &:hover:not(.active) {
    color: #334155;
  }
`;

export const Form = styled.form`
  margin-bottom: 8px;
`;

export const FormHeader = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 2px;
  letter-spacing: -0.02em;
`;

export const FormSubHeader = styled.p`
  font-size: 0.85rem;
  color: #64748b;
  margin: 0 0 12px;
  line-height: 1.4;
`;

export const InputField = styled.div`
  width: 100%;
  margin-bottom: 10px;
  position: relative;

  label {
    display: block;
    font-size: 0.8rem;
    font-weight: 600;
    color: #334155;
    margin-bottom: 4px;
    letter-spacing: -0.01em;
  }

  svg[class*="eye"],
  svg[data-eye] {
    width: 18px;
    height: 18px;
    position: absolute;
    top: 44px;
    right: 12px;
    transform: translateY(-50%);
    cursor: pointer;
    color: #94a3b8;
    z-index: 1;
    transition: color 0.2s ease;
  }
  svg[class*="eye"]:hover,
  svg[data-eye]:hover {
    color: #64748b;
  }

  &.rtl svg[class*="eye"],
  &.rtl svg[data-eye] {
    right: auto;
    left: 12px;
  }
`;

export const StyledInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  color: #0f172a;
  background: #ffffff;
  transition: all 0.2s ease;
  outline: none;
  box-sizing: border-box;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    border-color: var(--brand-color, #2563eb);
    background: white;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
  }
`;

export const Extra = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0 10px;
  flex-wrap: wrap;
  gap: 8px;
`;

export const CheckBox = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--brand-color, #2563eb);
    border-radius: 4px;
  }
`;

export const RememberMe = styled.label`
  cursor: pointer;
  color: #475569;
  font-size: 0.9rem;
  font-weight: 500;
`;

export const ForgetPasswordLink = styled(Link)`
  text-decoration: none;
  color: var(--brand-color, #2563eb);
  font-size: 0.9rem;
  font-weight: 600;

  &:hover {
    text-decoration: underline;
  }
`;

/* Primary CTA – solid API brand color */
export const SubmitButton = styled(Button)`
  width: 100%;
  padding: 12px 20px;
  background: var(--brand-color, #2563eb);
  color: ${(p) => p.btntextcolor || "white"};
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  letter-spacing: 0.02em;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    background: var(--brand-color-light, #3b82f6);
    color: ${(p) => p.btntextcolor || "white"};
  }

  &:active {
    transform: translateY(0);
  }
`;

export const SignupPrompt = styled.div`
  text-align: center;
  margin-top: 12px;
  color: #64748b;
  font-size: 0.9rem;
  font-weight: 500;
`;

export const SingupLink = styled(Link)`
  text-decoration: none;
  color: var(--brand-color, #2563eb);
  margin-left: 6px;
  font-weight: 700;

  &:hover {
    text-decoration: underline;
  }
`;

/* Right: promo panel – dark gradient, features, FABs */
export const PromoPanel = styled.div`
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 50%, #020617 100%);
  padding: clamp(32px, 5vw, 56px) clamp(28px, 4vw, 48px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;

  @media (max-width: 992px) {
    padding: 40px 24px 32px;
    min-height: 320px;
  }
`;

export const PromoDecor = styled.div`
  position: absolute;
  pointer-events: none;
  opacity: 0.08;
  &.ring {
    top: 20%;
    right: 10%;
    width: 120px;
    height: 120px;
    border: 2px solid white;
    border-radius: 50%;
  }
  &.ring::after {
    content: "";
    position: absolute;
    inset: 12px;
    border: 2px solid rgba(255,255,255,0.5);
    border-radius: 50%;
  }
  &.dot {
    bottom: 25%;
    left: 15%;
    width: 12px;
    height: 12px;
    background: white;
    border-radius: 50%;
  }
  @media (max-width: 992px) {
    &.ring { width: 80px; height: 80px; top: 10%; }
  }
`;

export const PromoContent = styled.div`
  position: relative;
  z-index: 1;
`;

export const PromoHeadline = styled.h2`
  color: white;
  font-size: clamp(1.5rem, 2.2vw, 2rem);
  font-weight: 700;
  margin: 0 0 12px;
  line-height: 1.25;
  letter-spacing: -0.03em;
`;

export const PromoSubtitle = styled.p`
  color: rgba(255, 255, 255, 0.75);
  font-size: clamp(0.9rem, 1.1vw, 1rem);
  margin: 0 0 36px;
  line-height: 1.5;
  max-width: 280px;
`;

export const PromoFeatureList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const PromoFeatureItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 14px;

  .icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.9);
    font-size: 20px;
    flex-shrink: 0;
  }
  .title {
    font-size: 1rem;
    font-weight: 700;
    color: white;
    margin: 0 0 2px;
    letter-spacing: -0.02em;
  }
  .desc {
    font-size: 0.85rem;
    color: rgba(255, 255, 255, 0.65);
    margin: 0;
    line-height: 1.4;
  }
`;

export const PromoFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 32px;
  position: relative;
  z-index: 1;
`;

export const VisitSiteBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  background: white;
  color: #0f172a;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.95rem;
  text-decoration: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    color: #0f172a;
  }
`;

export const PromoFABs = styled.div`
  display: flex;
  gap: 12px;
`;

export const PromoFAB = styled.a`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);

  &.green {
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  }
  &.orange {
    background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
  }
  &:hover {
    transform: scale(1.08);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  }
`;

export const InfoMessage = styled.div`
  background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%);
  border: 1px solid #7dd3fc;
  border-radius: 14px;
  padding: 16px 18px;
  margin-bottom: 22px;
  color: #0369a1;
  font-size: 0.9rem;
  line-height: 1.6;

  strong {
    display: block;
    margin-bottom: 8px;
    font-size: 0.95rem;
    color: #0c4a6e;
  }
  p {
    margin: 8px 0;
  }
  p:last-child {
    margin-bottom: 0;
  }
  a {
    color: var(--brand-color, #2563eb);
    text-decoration: underline;
    font-weight: 600;
  }
`;

/* Legacy / compat */
export const FormArea = styled.div``;
export const InnerFormArea = styled.div``;
export const LogoArea = styled.div``;
export const LogoRow = styled.div``;
export const FormLogo = styled.img``;
export const LeftPanel = styled.div``;
export const LeftPanelContent = styled.div``;
export const LeftPanelDecor = styled.div``;
export const LeftPanelHeadline = styled.div``;
export const LeftPanelIcon = styled.div``;
export const LeftPanelSubtitle = styled.div``;
export const RightPanel = styled.div``;
export const SocialLink = styled.div``;
export const FacebookButton = styled.button``;
export const GoogleButton = styled.button``;
export const OrDivider = styled.div``;
export const Or = styled.h5``;
export const TempBtn = styled.a``;
