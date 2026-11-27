import { Link } from "react-router-dom";
import styled from "styled-components";
import Button from "../../bootstrap/Button";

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

export const SubHeader = styled.p`
  font-size: 0.85rem;
  color: #64748b;
  margin: 0 0 24px;
  line-height: 1.4;
`;

export const InputField = styled.div`
  width: 100%;
  margin-bottom: 14px;
  position: relative;

  label {
    display: block;
    font-size: 0.8rem;
    font-weight: 600;
    color: #334155;
    margin-bottom: 4px;
    letter-spacing: -0.01em;
  }
`;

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

export const BackButton = styled.button`
  width: 100%;
  padding: 12px;
  background: transparent;
  color: #6b7280;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 10px;

  &:hover {
    background: #f1f5f9;
    color: #334155;
    border-color: #cbd5e1;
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
