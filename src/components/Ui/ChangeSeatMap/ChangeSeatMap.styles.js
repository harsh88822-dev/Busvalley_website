import styled from "styled-components";

export const Bus = styled.div`
  direction: ltr;
  max-width: 340px;
  margin: 12px auto 0;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #f8fafc;
  padding: 8px 8px 12px;
`;

export const Hint = styled.p`
  margin: 0 0 10px;
  color: #475569;
  font-size: 14px;
`;

export const SeatButton = styled.button`
  position: relative;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  min-height: 44px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.85;
  }
`;

export const SeatImg = styled.img`
  width: 36px;
  height: 36px;
  object-fit: contain;
`;

export const SeatNo = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: #0f172a;
  pointer-events: none;
`;
