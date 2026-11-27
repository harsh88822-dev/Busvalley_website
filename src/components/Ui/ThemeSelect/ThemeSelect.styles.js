import styled from "styled-components";

export const Wrap = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;

export const Trigger = styled.button`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: ${(props) => (props.$plain ? "28px" : props.$compact ? "42px" : "44px")};
  padding: ${(props) => (props.$plain ? "0" : props.$compact ? "8px 10px" : "10px 12px")};
  border: ${(props) =>
    props.$plain
      ? "none"
      : `1px solid ${props.$open || props.$filled ? props.$themeColor : "#e2e8f0"}`};
  border-radius: ${(props) => (props.$plain ? "0" : "12px")};
  background: ${(props) => (props.$plain ? "transparent" : "#fff")};
  color: #0f172a;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  cursor: ${(props) => (props.$disabled ? "not-allowed" : "pointer")};
  opacity: ${(props) => (props.$disabled ? 0.65 : 1)};
  box-shadow: ${(props) =>
    props.$plain
      ? "none"
      : props.$open
        ? `0 0 0 3px ${props.$themeColor}22`
        : "0 1px 2px rgba(15, 23, 42, 0.04)"};
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    border-color: ${(props) => props.$themeColor};
  }
`;

export const SearchField = styled.input`
  flex: 1;
  min-width: 0;
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #111827;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  padding: 0;
  text-overflow: ellipsis;

  &::placeholder {
    color: #9ca3af;
    font-weight: 500;
  }
`;

export const FilterInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 6px;
  min-height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 14px;
  color: #0f172a;
  background: #fff;

  &:focus {
    outline: none;
    border-color: ${(props) => props.$themeColor || "#1e40af"};
  }
`;

export const Placeholder = styled.span`
  color: #94a3b8;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Chevron = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  color: #64748b;
  line-height: 1;

  svg {
    width: 12px;
    height: 12px;
    position: static;
    display: block;
  }

  transform: rotate(${(props) => (props.$open ? "180deg" : "0deg")});
  transition: transform 0.15s ease;
`;

export const Menu = styled.div`
  position: fixed;
  z-index: 4000;
  box-sizing: border-box;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
  padding: 6px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};

  @media (max-width: 640px) {
    border-radius: 14px;
  }
`;

export const OptionButton = styled.button`
  width: 100%;
  display: block;
  border: none;
  border-radius: 12px;
  background: ${(props) => (props.$active ? props.$themeColor : "transparent")};
  color: ${(props) => (props.$active ? "#fff" : props.$muted ? "#64748b" : "#0f172a")};
  font-size: 14px;
  font-weight: ${(props) => (props.$active ? 700 : 500)};
  text-align: inherit;
  padding: 10px 12px;
  min-height: 40px;
  cursor: pointer;
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.35;
  text-align: start;

  &:hover {
    background: ${(props) => (props.$active ? props.$themeColor : `${props.$themeColor}14`)};
    color: ${(props) => (props.$active ? "#fff" : "#0f172a")};
  }
`;
