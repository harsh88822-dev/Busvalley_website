import styled from "styled-components";

export const WalletPanel = styled.div`
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  padding: 20px;
  margin-bottom: 50px;
  background: #fff;
  border-radius: 8px;
  min-width: 0;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  overflow-x: hidden;
  direction: ${(p) => (p.$rtl ? "rtl" : "ltr")};
  text-align: ${(p) => (p.$rtl ? "right" : "left")};

  @media (max-width: 768px) {
    padding: 16px;
    margin-bottom: 28px;
  }

  @media (max-width: 480px) {
    padding: 12px;
    margin-bottom: 20px;
    border-radius: 10px;
  }
`;

export const WalletHeader = styled.div`
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;

  @media (max-width: 576px) {
    gap: 8px;
    margin-bottom: 14px;

    & > button {
      flex-shrink: 0;
      padding: 8px 12px;
      font-size: 13px;
    }
  }
`;

export const WalletTitle = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  @media (max-width: 576px) {
    font-size: 17px;
  }
`;

export const BalanceCard = styled.div`
  background: ${(p) => p.$bg || "#f0f7ff"};
  border: 1px solid ${(p) => p.$border || "#bfdbfe"};
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 576px) {
    padding: 14px;
    flex-direction: column;
    align-items: stretch;
  }
`;

export const BalanceCopy = styled.div`
  min-width: 0;
`;

export const BalanceLabel = styled.div`
  font-size: 13px;
  color: #64748b;
  margin-bottom: 6px;
`;

export const BalanceAmount = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  unicode-bidi: isolate;
  direction: ltr;
  display: inline-block;

  @media (max-width: 576px) {
    font-size: 24px;
  }
`;

export const StatusBadge = styled.span`
  display: inline-block;
  margin-top: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  text-transform: ${(p) => (p.$rtl ? "none" : "capitalize")};
  background: ${(p) => (p.$frozen ? "#ffedd5" : "#dcfce7")};
  color: ${(p) => (p.$frozen ? "#c2410c" : "#166534")};
`;

export const CustomerName = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 8px;
`;

export const CenterLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  color: #64748b;
  font-size: 14px;
`;

export const RefreshHint = styled.span`
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-inline-start: 8px;
  border: 2px solid ${(p) => p.$color || "#2563eb"};
  border-right-color: transparent;
  border-radius: 50%;
  vertical-align: -2px;
  animation: wallet-spin 0.7s linear infinite;

  @keyframes wallet-spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export const FilterBar = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
  gap: 8px;
  margin: 0 0 14px;
  align-items: end;

  @media (max-width: 900px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr;

    & > button {
      width: 100%;
    }
  }
`;

export const FilterField = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #64748b;
  min-width: 0;
`;

export const FilterSelect = styled.select`
  width: 100%;
  max-width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font: inherit;
  font-size: 14px;
  color: #0f172a;
  background: #fff;
  min-height: 42px;
  text-align: inherit;
`;

export const RowMain = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
`;

export const RowIcon = styled.span`
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.$bg || "#eff6ff"};
  color: ${(p) => p.$color || "#2563eb"};
  font-size: 16px;
  animation: ${(p) => p.$anim || "none"} 0.45s ease-out both;
  animation-delay: ${(p) => p.$delay || "0ms"};

  @media (max-width: 480px) {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  @keyframes wallet-drop-in {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes wallet-slide-in {
    from {
      opacity: 0;
      transform: translateX(-12px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes wallet-slide-in-rtl {
    from {
      opacity: 0;
      transform: translateX(12px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes wallet-spin-in {
    from {
      opacity: 0;
      transform: rotate(-120deg) scale(0.7);
    }
    to {
      opacity: 1;
      transform: rotate(0) scale(1);
    }
  }
`;

export const RowEnter = styled.div`
  animation: wallet-row-in 0.35s ease-out both;
  animation-delay: ${(p) => p.$delay || "0ms"};

  @keyframes wallet-row-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

export const ListFooterSpinner = styled.div`
  display: flex;
  justify-content: center;
  padding: 10px 0 4px;
`;

export const TinySpinner = styled.span`
  width: 18px;
  height: 18px;
  border: 2px solid ${(p) => p.$color || "#2563eb"};
  border-right-color: transparent;
  border-radius: 50%;
  animation: wallet-spin 0.7s linear infinite;
`;

export const ComingSoonBadge = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  white-space: nowrap;
`;

export const StatementSectionTitle = styled.h3`
  margin: 8px 0 12px;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
`;

export const FrozenNotice = styled.div`
  margin-top: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #fff7ed;
  border: 1px solid #fdba74;
  color: #9a3412;
  font-size: 14px;
  line-height: 1.5;
`;

export const ActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;

  @media (max-width: 576px) {
    flex-direction: column;

    & > button {
      width: 100%;
    }
  }
`;

export const TopUpButton = styled.button`
  flex-shrink: 0;
  min-width: 148px;
  min-height: 48px;
  padding: 12px 28px;
  border: none;
  border-radius: 12px;
  background: ${(p) => p.$color || "#2563eb"};
  color: ${(p) => p.$text || "#fff"};
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.18);
  touch-action: manipulation;

  &:hover:not(:disabled) {
    filter: brightness(1.08);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 576px) {
    width: 100%;
  }
`;

export const WalletButton = styled.button`
  padding: 10px 18px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: ${(p) => (p.$outline ? `1px solid ${p.$color || "#2563eb"}` : "none")};
  background: ${(p) => (p.$outline ? "#fff" : p.$color || "#2563eb")};
  color: ${(p) => (p.$outline ? p.$color || "#2563eb" : p.$text || "#fff")};
  touch-action: manipulation;
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 576px) {
    padding: 12px 16px;
  }
`;

export const StatementList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const StatementRow = styled.button`
  width: 100%;
  text-align: inherit;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 14px;
  cursor: pointer;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px 12px;
  align-items: center;
  font: inherit;
  color: inherit;
  box-sizing: border-box;
  &:hover {
    background: #f1f5f9;
  }

  @media (max-width: 480px) {
    padding: 12px;
    gap: 8px 10px;
  }
`;

export const StatementMeta = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
  line-height: 1.45;
  overflow-wrap: anywhere;
`;

export const AmountText = styled.span`
  font-weight: 700;
  color: ${(p) =>
    p.$pending ? "#b45309" : p.$credit ? "#166534" : "#991b1b"};
  white-space: nowrap;
  unicode-bidi: isolate;
  direction: ltr;
  display: inline-block;
  justify-self: end;
`;

export const TxnStatus = styled.span`
  color: ${(p) =>
    p.$pending ? "#b45309" : p.$rejected ? "#991b1b" : "inherit"};
`;

export const EmptyState = styled.div`
  text-align: center;
  padding: 32px 12px;
  color: #6b7280;
  font-size: 14px;
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(110px, 160px) 1fr;
  gap: 10px 12px;
  font-size: 14px;
  margin-bottom: 20px;
  @media (max-width: 576px) {
    grid-template-columns: 1fr;
    gap: 2px 0;

    & > div:nth-child(odd) {
      margin-top: 10px;
    }
    & > div:first-child {
      margin-top: 0;
    }
  }
`;

export const DetailLabel = styled.div`
  color: #64748b;
  font-weight: 500;
  min-width: 0;
`;

export const DetailValue = styled.div`
  color: #0f172a;
  word-break: break-word;
`;

export const StepsList = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const StepItem = styled.li`
  border-left: 3px solid ${(p) => p.$color || "#2563eb"};
  padding: 8px 12px;
  background: #f8fafc;
  border-radius: 0 8px 8px 0;
  html[dir="rtl"] & {
    border-left: none;
    border-right: 3px solid ${(p) => p.$color || "#2563eb"};
    border-radius: 8px 0 0 8px;
  }
`;

export const StepTitle = styled.div`
  font-weight: 600;
  font-size: 13px;
  text-transform: none;
`;

export const StepMeta = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
  line-height: 1.45;
  overflow-wrap: anywhere;
`;

export const TopUpForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 480px;
  width: 100%;

  @media (max-width: 768px) {
    max-width: 100%;
  }
`;

export const TopUpInput = styled.input`
  width: 100%;
  padding: 12px;
  min-height: 44px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;
  box-sizing: border-box;
  direction: ltr;
  unicode-bidi: isolate;
`;

export const PresetRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  direction: ${(p) => (p.$rtl ? "rtl" : "ltr")};

  @media (max-width: 480px) {
    & > button {
      flex: 1 1 calc(50% - 8px);
      min-width: 0;
      text-align: center;
    }
  }
`;

export const PresetChip = styled.button`
  appearance: none;
  border: 1.5px solid
    ${(p) => (p.$active ? p.$color || "#2563eb" : "#d1d5db")};
  background: ${(p) => (p.$active ? `${p.$color || "#2563eb"}14` : "#fff")};
  color: ${(p) => (p.$active ? p.$color || "#2563eb" : "#334155")};
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 10px 14px;
  min-height: 40px;
  border-radius: 999px;
  cursor: pointer;
  unicode-bidi: isolate;
  direction: ltr;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;

  &:hover:not(:disabled) {
    border-color: ${(p) => p.$color || "#2563eb"};
    color: ${(p) => p.$color || "#2563eb"};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const PresetHint = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: -4px;
  text-align: ${(p) => (p.$rtl ? "right" : "left")};
`;

export const PaginationRow = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;

  @media (max-width: 576px) {
    gap: 8px;

    & > button {
      flex: 1 1 110px;
      min-width: 0;
    }
  }
`;

export const PageIndicator = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  white-space: nowrap;
`;

export const MethodOption = styled.button`
  width: 100%;
  text-align: ${(p) => (p.$rtl ? "right" : "left")};
  direction: ${(p) => (p.$rtl ? "rtl" : "ltr")};
  padding: 14px 16px;
  margin-bottom: 10px;
  border-radius: 12px;
  border: 2px solid ${(p) => (p.$active ? p.$color || "#2563eb" : "#e5e7eb")};
  background: ${(p) => (p.$active ? "#eff6ff" : "#fff")};
  cursor: ${(p) => (p.$disabledLook ? "default" : "pointer")};
  opacity: ${(p) => (p.$disabledLook ? 0.92 : 1)};
  font: inherit;
  color: inherit;
  box-sizing: border-box;
  html[dir="rtl"] & {
    text-align: right;
    direction: rtl;
  }
`;

export const MethodOptionInner = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  width: 100%;
`;

export const MethodCopy = styled.div`
  flex: 1 1 180px;
  min-width: 0;
`;

export const MethodRechargeBtn = styled.button`
  appearance: none;
  flex-shrink: 0;
  border: 1px solid ${(p) => p.$color || "#2563eb"};
  background: #fff;
  color: ${(p) => p.$color || "#2563eb"};
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 12px;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: ${(p) => p.$color || "#2563eb"};
    color: #fff;
  }
`;

export const MethodTitle = styled.div`
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 4px;
`;

export const MethodDesc = styled.div`
  font-size: 13px;
  color: #64748b;
  line-height: 1.45;
`;

export const MethodAmount = styled.span`
  unicode-bidi: isolate;
  direction: ltr;
  display: inline-block;
`;
