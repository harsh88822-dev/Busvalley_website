import { Link } from "react-router-dom";
import styled from "styled-components";
import Button from "../../bootstrap/Button";

export const Container = styled.div`
  font-size: 14px;
`;

export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 2;
`;

/* Rich split: form left (wider), promo right – match Login */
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
    top: 0; left: 0;
    width: 100%; height: 100%;
    background: radial-gradient(ellipse 80% 50% at 0% 0%, rgba(59, 130, 246, 0.04) 0%, transparent 50%);
    pointer-events: none;
  }
  @media (max-width: 992px) {
    padding: 24px 16px 28px;
    justify-content: center;
    align-items: center;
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
  margin: 0 auto;

  @media (max-width: 992px) {
    max-width: 440px;
  }

  @media (max-width: 576px) {
    max-width: 100%;
    padding: 0 4px;
  }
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

export const FormWrapper = styled.div`
  width: 100%;
`;

export const InnerFormWrapper = styled.div`
  width: 100%;
`;

export const Form = styled.form`
  width: 100%;
`;

export const FormHeader = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 2px;
  letter-spacing: -0.02em;

  @media (max-width: 576px) {
    text-align: center;
  }
`;

export const SubHeader = styled.p`
  font-size: 0.85rem;
  color: #64748b;
  margin: 0 0 10px;
  line-height: 1.4;

  @media (max-width: 576px) {
    text-align: center;
  }
`;

export const LogoArea = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
`;

/* Right: promo panel */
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
    top: 20%; right: 10%;
    width: 120px; height: 120px;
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
    bottom: 25%; left: 15%;
    width: 12px; height: 12px;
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
    width: 44px; height: 44px;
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

  > svg {
    width: 18px;
    height: 18px;
    position: absolute;
    bottom: 10px;
    right: 12px;
    cursor: pointer;
    color: #94a3b8;
    z-index: 1;
    transition: color 0.2s ease;
    &:hover {
      color: #64748b;
    }
  }
  &.rtl > svg {
    right: auto;
    left: 12px;
  }
`;

export const SingupLink = styled(Link)`
  text-decoration: none;
  color: var(--brand-color, #2563eb);
  margin-left: 5px;
  font-weight: 700;

  &:hover {
    text-decoration: underline;
  }
`;

export const Extra = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  padding: 4px 0 10px;

  @media (max-width: 576px) {
    justify-content: center;
  }
`;

export const SignupFooter = styled.div`
  text-align: center;
  margin-top: 10px;
  color: #64748b;
  font-size: 0.9rem;
`;

export const CheckBox = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;

  input[type="checkbox"] {
    width: 16px;
    height: 16px;
    margin-top: 2px;
    cursor: pointer;
    accent-color: var(--brand-color, #e53935);
    flex-shrink: 0;
  }
`;

export const Account = styled.label`
  font-size: 13px;
  color: #4b5563;
  cursor: pointer;
  line-height: 1.5;
`;

export const ConditionLink = styled(Link)`
  margin-left: 4px;
  text-decoration: none;
  font-size: 13px;
  color: var(--brand-color, #2563eb);
  font-weight: 600;

  &:hover {
    text-decoration: underline;
  }
`;

export const SignupButton = styled(Button)`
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

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    background: var(--brand-color-light, #3b82f6);
    color: ${(p) => p.btntextcolor || "white"};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const NameWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

export const FirstNameAndNid = styled.div`
  display: flex;
  margin-bottom: 14px;
  gap: 10px;
`;

export const Select = styled.select`
  padding: 10px 10px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  outline: none;
  background: #ffffff;
  color: #0f172a;
  font-size: 14px;
  transition: all 0.2s ease;
  cursor: pointer;

  &:focus {
    border-color: var(--brand-color, #2563eb);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
  }
`;

export const PasswordWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

export const PhoneWrapper = styled.div`
  display: grid;
  grid-template-columns: 118px minmax(0, 1fr);
  gap: 8px;
  align-items: stretch;

  .input-group {
    margin: 0;
    min-height: 48px;
    box-sizing: border-box;
  }

  .form-control {
    min-height: 48px;
    box-sizing: border-box;
  }

  input[type="number"]::-webkit-outer-spin-button,
  input[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  input[type="number"] {
    -moz-appearance: textfield;
    appearance: textfield;
  }

  & > div,
  & > div button {
    min-height: 48px;
    height: 48px;
    box-sizing: border-box;
  }

  ${Select} {
    padding: 10px 6px;
    font-size: 13px;
    min-height: 48px;
    box-sizing: border-box;
  }
`;

export const ErrrorMsg = styled.div`
  color: #dc2626;
  font-size: 12px;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;

  &::before {
    content: '⚠';
    font-size: 11px;
  }
`;

export const LookupHint = styled.div`
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.4;
  color: ${(p) => {
    if (p.$tone === "success") return "#059669";
    if (p.$tone === "warn") return "#b45309";
    if (p.$tone === "error") return "#dc2626";
    return "#64748b";
  }};
`;

export const ClaimCard = styled.div`
  margin: 8px 0 14px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1.5px solid #bfdbfe;
  background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%);
`;

export const ClaimCardTitle = styled.div`
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e3a8a;
  margin-bottom: 8px;
`;

export const ClaimDetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  padding: 4px 0;
  color: #334155;

  span:first-child {
    color: #64748b;
    flex-shrink: 0;
  }

  span:last-child {
    font-weight: 600;
    text-align: end;
    word-break: break-word;
  }
`;

export const AlreadyRegisteredBox = styled.div`
  margin: 8px 0 14px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1.5px solid #fde68a;
  background: #fffbeb;
  font-size: 14px;
  color: #92400e;
  line-height: 1.5;

  a {
    color: #b45309;
    font-weight: 700;
  }
`;

export const CountrySelect = styled(Select)`
  width: 100%;
`;
