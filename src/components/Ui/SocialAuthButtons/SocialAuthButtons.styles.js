import styled from "styled-components";

export const Wrapper = styled.div`
  width: 100%;
  max-width: 100%;
  margin: 18px 0 0;
  box-sizing: border-box;
`;

export const ReferralField = styled.div`
  width: 100%;
  margin: ${(p) => (p.$labeled ? "4px 0 10px" : "0 0 10px")};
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

export const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  color: #64748b;
  font-size: 0.82rem;
  font-weight: 600;

  &::before,
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: #dbe3ee;
  }
`;

export const ButtonStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

/* Relative box so the real Google button can sit invisibly on top of ours. */
export const ButtonSlot = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
  height: 44px;
`;

export const GoogleOverlay = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  opacity: 0.01;
  z-index: 2;
  display: flex;
  align-items: center;
  /* flex-start follows the page direction: left in LTR, right in RTL. */
  justify-content: flex-start;
  pointer-events: ${(p) => (p.$disabled ? "none" : "auto")};
`;

export const ProviderButton = styled.button`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 12px;
  border: 1px solid #d5dde8;
  border-radius: 12px;
  background: #fff;
  color: #1e293b;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  box-sizing: border-box;
  transition: border-color 0.15s ease, box-shadow 0.15s ease,
    background-color 0.15s ease;

  span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  svg {
    flex-shrink: 0;
    font-size: 1.15rem;
  }

  @media (max-width: 360px) {
    gap: 8px;
    padding: 0 10px;
    font-size: 0.86rem;
  }

  &.facebook svg {
    color: #1877f2;
  }

  &.apple {
    background: #000;
    border-color: #000;
    color: #fff;
  }

  &:hover:not(:disabled) {
    border-color: ${(p) => p.$themeColor || "#2563eb"};
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
  }

  &.apple:hover:not(:disabled) {
    background: #1a1a1a;
    border-color: #1a1a1a;
  }

  /* Google: hover state is driven from the slot (overlay captures the pointer). */
  ${ButtonSlot}:hover & {
    border-color: ${(p) => p.$themeColor || "#2563eb"};
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
  }

  &:focus-visible {
    outline: 2px solid ${(p) => p.$themeColor || "#2563eb"};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const MobileBox = styled.div`
  margin-top: 4px;
  padding: 16px;
  border: 1px solid #dbe3ee;
  border-radius: 12px;
  background: #fff;
`;

export const MobileTitle = styled.h4`
  margin: 0 0 4px;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
`;

export const MobileHint = styled.p`
  margin: 0 0 12px;
  font-size: 0.85rem;
  color: #64748b;
  line-height: 1.4;
`;

export const MobileInput = styled.input`
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 1px solid ${(p) => (p.$invalid ? "#dc3545" : "#d5dde8")};
  border-radius: 10px;
  background: #fff;
  color: #0f172a;
  font-size: 0.95rem;
  box-sizing: border-box;
  direction: ltr;
  text-align: ${(p) => (p.$rtl ? "right" : "left")};

  &:focus {
    outline: none;
    border-color: ${(p) => (p.$invalid ? "#dc3545" : p.$themeColor || "#2563eb")};
    box-shadow: 0 0 0 3px
      ${(p) => (p.$invalid ? "rgba(220,53,69,0.15)" : "rgba(37,99,235,0.12)")};
  }
`;

export const MobileError = styled.div`
  margin-top: 6px;
  font-size: 0.82rem;
  color: #dc3545;
`;

export const MobileSubmit = styled.button`
  width: 100%;
  height: 44px;
  margin-top: 12px;
  border: none;
  border-radius: 12px;
  background: ${(p) => p.$themeColor || "#2563eb"};
  color: ${(p) => p.$textColor || "#fff"};
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;

  &:hover:not(:disabled) {
    filter: brightness(0.95);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
