import styled from "styled-components";

export const LuggageChip = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: ${(props) => (props.$size === "sm" ? "24px" : "28px")};
  padding: ${(props) => (props.$showLabel ? "0 10px" : "0 7px")};
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  color: #047857;
  border: 1px solid rgba(16, 185, 129, 0.35);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
  flex-shrink: 0;
  line-height: 1;
  cursor: default;

  svg {
    display: block;
    flex-shrink: 0;
  }

  span {
    font-size: ${(props) => (props.$size === "sm" ? "10px" : "11px")};
    font-weight: 700;
    letter-spacing: 0.01em;
    white-space: nowrap;
  }
`;

export const LuggageChipInline = styled(LuggageChip)`
  background: #ecfdf5;
  box-shadow: none;
  border-color: #a7f3d0;
`;

export const TripAmenitySlot = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 6px;

  [dir="rtl"] & {
    left: auto;
    right: 10px;
  }
`;
