import styled from "styled-components";

export const Wrapper = styled.div`
  --ticket-accent: ${(props) => props.$accent || "#2563eb"};
  --ticket-accent-soft: ${(props) => props.$accentSoft || "#eff6ff"};
  padding: 0 32px 32px;

  @media (max-width: 768px) {
    padding: 0 16px 20px;
  }

  @media (max-width: 480px) {
    padding: 0 12px 16px;
  }
`;

export const SectionTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8f0;

  &::before {
    content: "";
    width: 4px;
    height: 18px;
    border-radius: 4px;
    background: var(--ticket-accent);
    flex-shrink: 0;
  }
`;

export const JourneySection = styled.section`
  margin-bottom: 20px;
`;

export const JourneyGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0;
  direction: ltr;
  background: linear-gradient(135deg, #f8fafc 0%, var(--ticket-accent-soft) 100%);
  border: 1px solid #dbeafe;
  border-radius: 16px;
  overflow: hidden;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    background: #fff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
  }
`;

export const JourneyColumn = styled.div`
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: ${(props) =>
    props.$align === "right" ? "flex-end" : "flex-start"};
  direction: ${(props) => (props.$align === "right" ? "rtl" : "ltr")};
  text-align: ${(props) => (props.$align === "right" ? "right" : "left")};

  @media (max-width: 640px) {
    padding: 16px;
    align-items: flex-start;
    direction: ltr;
    text-align: start;

    &:first-child {
      grid-row: 1;
    }

    &:nth-child(3) {
      grid-row: 3;
      border-top: 1px dashed #bfdbfe;
      padding-top: 18px;
    }
  }
`;

export const ColumnBadge = styled.div`
  display: inline-flex;
  align-self: ${(props) => (props.$align === "right" ? "flex-end" : "flex-start")};
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ticket-accent);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 4px;

  @media (max-width: 640px) {
    align-self: flex-start;
  }
`;

export const JourneyDivider = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  position: relative;
  flex-shrink: 0;

  &::before,
  &::after {
    content: "";
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 1px;
    background: linear-gradient(to bottom, transparent, #cbd5e1, transparent);
  }

  &::before {
    top: 16px;
    bottom: calc(50% + 22px);
  }

  &::after {
    top: calc(50% + 22px);
    bottom: 16px;
  }

  @media (max-width: 640px) {
    grid-row: 2;
    padding: 10px 16px;
    width: 100%;
    min-height: 44px;
    box-sizing: border-box;

    &::before {
      display: block;
      top: 50%;
      left: 16px;
      right: 16px;
      bottom: auto;
      width: auto;
      height: 1px;
      transform: none;
      background: #cbd5e1;
    }

    &::after {
      display: none;
    }
  }
`;

export const DividerIconDesktop = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;

  @media (max-width: 640px) {
    display: none;
  }
`;

export const DividerIconMobile = styled.span`
  display: none;
  align-items: center;
  justify-content: center;
  line-height: 1;

  @media (max-width: 640px) {
    display: flex;
  }
`;

export const DividerIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--ticket-accent);
  color: var(--ticket-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);
  z-index: 1;
  flex-shrink: 0;
  position: relative;
  isolation: isolate;

  svg {
    display: block;
    width: 1em;
    height: 1em;
  }
`;

export const DetailBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: ${(props) => (props.$align === "right" ? "flex-end" : "flex-start")};
  text-align: ${(props) => (props.$align === "right" ? "right" : "left")};
  width: 100%;

  @media (max-width: 640px) {
    align-items: flex-start;
    text-align: start;
  }
`;

export const DetailCard = styled.div`
  width: 100%;
  background: #fff;
  border-radius: 12px;
  padding: 12px 14px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  text-align: ${(props) => (props.$align === "right" ? "right" : "left")};
  box-sizing: border-box;

  @media (max-width: 640px) {
    text-align: start;
    padding: 8px 0;
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    border-bottom: 1px solid #f1f5f9;

    &:last-child {
      border-bottom: none;
    }
  }
`;

export const JourneyValue = styled.div`
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
  word-break: break-word;
  letter-spacing: 0 !important;
  font-feature-settings: "liga" 1, "calt" 1;
  unicode-bidi: plaintext;

  &.ticket-arabic-value {
    font-family: "Noto Naskh Arabic", "Segoe UI", Tahoma, "Arial", sans-serif;
  }
`;

export const TimeValue = styled(JourneyValue)`
  color: #dc2626;
  font-size: 1.05rem;
`;

export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 20px;

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

export const InfoCard = styled.div`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
`;

export const InfoCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ticket-accent);
  font-size: 1.1rem;
`;

export const InfoCardValue = styled.div`
  font-size: 1.45rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: 0.02em;
  word-break: break-word;

  @media (max-width: 640px) {
    font-size: 1.2rem;
  }
`;

export const PaymentSection = styled.section`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 18px;

  @media (max-width: 640px) {
    padding: 14px;
    border-radius: 12px;
  }
`;

export const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px dashed #e2e8f0;

  &:last-of-type {
    border-bottom: none;
    padding-bottom: 0;
  }

  div:last-child {
    font-size: 0.98rem;
    font-weight: 700;
    color: #334155;
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 10px 0;

    div:last-child {
      align-self: flex-end;
      font-size: 1rem;
    }
  }
`;

export const SummaryRowDiscount = styled(SummaryRow)`
  div:last-child {
    color: #b45309;
  }
`;

export const SummaryLabel = styled.div`
  display: flex;
  align-items: center;
`;

export const PaidTotal = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding: 18px 20px;
  border-radius: 14px;
  background: linear-gradient(
    135deg,
    ${(props) => props.$accent || "#1e293b"} 0%,
    ${(props) => props.$accentDark || "#0f172a"} 100%
  );
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);

  div:last-child {
    font-size: clamp(1.25rem, 3vw, 1.6rem);
    font-weight: 800;
    color: #fff;
    letter-spacing: 0.02em;
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 14px 16px;

    div:last-child {
      align-self: stretch;
      text-align: center;
      font-size: 1.35rem;
    }
  }
`;

export const DueTotal = styled(PaidTotal)`
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
  box-shadow: 0 8px 24px rgba(220, 38, 38, 0.25);
`;

export const TaxNote = styled.p`
  margin: 10px 0 0;
  text-align: center;
  font-size: 0.72rem;
  color: #64748b;
  line-height: 1.5;
`;

export const TicketNote = styled.div`
  margin-top: 20px;
  padding: 14px 16px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 12px;
  font-size: 0.78rem;
  color: #78350f;
  line-height: 1.55;
  text-align: center;

  @media (max-width: 640px) {
    margin-top: 14px;
    padding: 12px;
    font-size: 0.72rem;
    text-align: left;
  }
`;

export const TicketNoteEn = styled.div`
  margin-bottom: 6px;
`;

export const TicketNoteAr = styled.div`
  direction: rtl;
  font-weight: 600;
`;

/* Legacy exports kept for compatibility */
export const JourneyDetails = JourneySection;
export const PickLocation = JourneyColumn;
export const DropLocation = JourneyColumn;
export const BookingDateRow = InfoCard;
export const SeatAndAmount = InfoGrid;
export const Seat = InfoCard;
export const AmountWrapper = InfoCard;
export const SeatProperty = InfoCardHeader;
export const AmountProperty = InfoCardHeader;
export const SeatNumber = InfoCardValue;
export const Amount = InfoCardValue;
export const Discount = SummaryRowDiscount;
export const TotalTax = SummaryRow;
export const Total = PaidTotal;
export const Due = DueTotal;
export const JourneyDetailsProperty = SectionTitle;
export const Time = JourneySection;
export const BookingTime = DetailBlock;
export const TimeProperty = SectionTitle;
export const JourneyTime = DetailBlock;
