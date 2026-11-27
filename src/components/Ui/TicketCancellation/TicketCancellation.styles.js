import styled from "styled-components";

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

export const Box = styled.div`
  background: #ffffff;
  border-radius: 14px;
  padding: 24px;
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  text-align: start;
`;

export const Title = styled.h3`
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  text-align: center;
`;

export const Subtitle = styled.p`
  margin: 0 0 16px;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
  text-align: center;
`;

export const Disclaimer = styled.p`
  margin: 16px 0 0;
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.45;
  color: #92400e;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: 8px;
`;

export const SummaryTable = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px 16px;
  font-size: 14px;
`;

export const SummaryLabel = styled.dt`
  margin: 0;
  color: #6b7280;
  font-weight: 500;
`;

export const SummaryValue = styled.dd`
  margin: 0;
  font-weight: 700;
  color: #111827;
  text-align: end;
`;

export const PolicySection = styled.div`
  margin-top: 16px;
`;

export const PolicyTitle = styled.h4`
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.03em;
`;

export const PolicyTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    border: 1px solid #e5e7eb;
    padding: 8px 10px;
    text-align: start;
  }

  th {
    background: #f9fafb;
    font-weight: 600;
    color: #374151;
  }
`;

export const DetailField = styled.textarea`
  width: 100%;
  margin-top: 12px;
  min-height: 72px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  }
`;

export const BtnRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-top: 20px;
`;

export const BtnSecondary = styled.button`
  padding: 10px 22px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: #e5e7eb;
  color: #374151;
  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export const BtnPrimary = styled.button`
  padding: 10px 22px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: ${(p) => p.$bg || "#dc2626"};
  color: #fff;
  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export const LoadingWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px 0;
  color: #6b7280;
  font-size: 14px;
`;

export const SuccessHighlight = styled.p`
  margin: 12px 0 0;
  font-size: 15px;
  font-weight: 600;
  color: #166534;
  text-align: center;
`;

export const RefundStatus = styled.p`
  margin: 8px 0 0;
  font-size: 14px;
  color: #374151;
  text-align: center;
`;

export const CancellableBadge = styled.span`
  display: inline-block;
  margin-left: 8px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #166534;
  background: #dcfce7;
  border-radius: 999px;
  vertical-align: middle;
`;

export const SeatSection = styled.div`
  margin: 0 0 14px;
`;

export const SeatSectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
  flex-wrap: wrap;
`;

export const SeatSectionTitle = styled.h4`
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.03em;
`;

export const SeatActions = styled.div`
  display: flex;
  gap: 8px;
`;

export const SeatActionBtn = styled.button`
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const SeatList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
  gap: 8px;
`;

export const SeatItem = styled.li``;

export const SeatCheckLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1.5px solid ${(p) => (p.$checked ? "#2563eb" : "#e5e7eb")};
  background: ${(p) => (p.$checked ? "#eff6ff" : "#f9fafb")};
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  cursor: pointer;
  user-select: none;

  input {
    accent-color: #2563eb;
    width: 16px;
    height: 16px;
    margin: 0;
    flex-shrink: 0;
  }
`;

export const SeatHint = styled.p`
  margin: 8px 0 0;
  font-size: 12px;
  color: #6b7280;
`;
