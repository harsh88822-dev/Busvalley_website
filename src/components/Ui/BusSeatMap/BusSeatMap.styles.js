import styled from "styled-components";
import Ul from "../../../bootstrap/Ul";
import NavItem from "../../../bootstrap/NavItem";

export const BusSeatMapWrapper = styled.div.attrs({
  className: "bus-seat-map-wrapper",
})`
  display: grid;
  grid-template-columns: ${(props) => (props.isRTL ? "45% 50%" : "38% 58%")};
  grid-gap: 2%;
  align-items: flex-start;
  padding-bottom: 20px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};

  /* Ensure consistent spacing in both LTR and RTL */
  html[dir="rtl"] & {
    grid-gap: 2%;
  }

  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 20px;
    align-items: flex-start;
    padding: 0;
  }
`;

export const LeftSideWrapper = styled.div.attrs({
  className: "bus-layout-left-wrapper",
})`
  /* Force LTR for bus layout container */
  direction: ltr !important;

  /* Override any global RTL styles */
  html[dir="rtl"] & {
    direction: ltr !important;
  }
`;

export const LeftSide = styled.div.attrs({
  className: "bus-layout-left",
})`
  border: ${(props) => (props.$coach ? "none" : "1px solid #e5e7eb")};
  border-radius: 12px;
  box-shadow: ${(props) => (props.$coach ? "none" : "0 2px 12px rgba(0, 0, 0, 0.06)")};
  background: ${(props) => (props.$coach ? "transparent" : "#fafafa")};
  max-width: ${(props) => (props.$coach ? "460px" : "340px")};
  width: 100%;
  height: 100%;
  margin: 0 auto;
  padding: 12px;
  direction: ltr !important; /* Force LTR for bus layout */
  text-align: left !important; /* Force left alignment */

  /* Override any global RTL styles */
  html[dir="rtl"] & {
    direction: ltr !important;
    text-align: left !important;
  }

  @media (max-width: 768px) {
    max-width: ${(props) => (props.$coach ? "100%" : "300px")};
    padding: ${(props) => (props.$coach ? "0" : "10px")};
  }
`;

export const Steering = styled.div.attrs({
  className: "bus-steering",
})`
  text-align: left !important; /* Force left alignment */
  padding: 14px 12px;
  border-bottom: 1px solid #e5e7eb;
  direction: ltr !important; /* Force LTR */

  /* Override any global RTL styles */
  html[dir="rtl"] & {
    direction: ltr !important;
    text-align: left !important;
  }

  img {
    max-width: 36px;
    height: 36px;
    width: 100%;
    display: block;
  }
  @media (max-width: 768px) {
    padding: 12px 10px;
    img {
      max-width: 30px;
      height: 30px;
    }
  }
  @media (max-width: 375px) {
    padding: 10px 8px;
    img {
      max-width: 26px;
      height: 26px;
    }
  }
`;

export const SeatWrapper = styled.div.attrs({
  className: "bus-seat-wrapper",
})`
  direction: ltr !important; /* Force LTR */

  /* Override any global RTL styles */
  html[dir="rtl"] & {
    direction: ltr !important;
  }
`;

export const SeatUl = styled(Ul).attrs({
  className: "bus-seat-ul",
})`
  display: grid;
  ${(props) => `
  grid-template-columns: repeat(${props.nmb}, 1fr);
`}
  align-items: center;
  justify-items: center;
  justify-content: center;
  list-style: none;
  margin: 0;
  padding: 10px 4px 12px;
  gap: 6px 8px;
  direction: ltr !important; /* Force LTR */

  /* Override any global RTL styles */
  html[dir="rtl"] & {
    direction: ltr !important;
  }

  @media (max-width: 768px) {
    padding: 8px 2px 10px;
    gap: 5px 6px;
  }
`;

export const SingleSeat = styled(NavItem).attrs({
  className: "bus-single-seat",
})`
  cursor: pointer;
  margin: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  direction: ltr !important; /* Force LTR */

  /* Override any global RTL styles */
  html[dir="rtl"] & {
    direction: ltr !important;
  }

  img {
    width: 48px;
    height: auto;
    max-height: 52px;
    display: block;
    transition: transform 0.2s ease, opacity 0.2s ease;
    object-fit: contain;
  }

  &:hover img {
    transform: scale(1.05);
  }

  @media (max-width: 768px) {
    img {
      width: 42px;
      max-height: 46px;
    }
  }
  @media (max-width: 480px) {
    img {
      width: 38px;
      max-height: 42px;
    }
  }
`;

export const SeatNumberBox = styled.div`
  position: absolute;
  left: 50%;
  bottom: 2px;
  transform: translateX(-50%);
  color: #1f2937;
  font-size: 11px;
  font-weight: 700;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.92);
  pointer-events: none;
  z-index: 2;
  line-height: 1.2;
  text-shadow: 0 0 1px rgba(255, 255, 255, 0.8);

  @media (max-width: 768px) {
    font-size: 10px;
  }
  @media (max-width: 480px) {
    font-size: 9px;
  }
`;

export const RightSide = styled.div`
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
`;

export const SeatType = styled(NavItem)`
  display: flex;
  align-items: center;
  font-size: 14px;
  width: 100%;
  margin: 4px 0;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  @media (max-width: 768px) {
    font-size: 12px;
  }

  img {
    margin-left: ${(props) => (props.isRTL ? "10px" : "0")};
    margin-right: ${(props) => (props.isRTL ? "0" : "10px")};
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    object-fit: contain;
  }

  div {
    white-space: normal;
    overflow: visible;
    text-overflow: unset;
    word-break: break-word;
    text-align: ${(props) => (props.isRTL ? "right" : "left")};
    flex: 1;
    line-height: 1.2;
  }
`;

export const SeatTypeHeader = styled.div`
  text-transform: uppercase;
  font-size: 16px;
  margin: 0;
  padding: 20px 0px 10px;
  font-weight: 500;
  color: #172839;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;

export const SeatCoutWrapper = styled.div`
  margin: 20px 0px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;

export const BusFacilitiesWrapper = styled.div`
  margin: 20px 0px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;

export const SeatLegend = styled.ul.attrs({
  className: "bus-seat-legend",
})`
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* Desktop: 3 columns */
  gap: 12px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  /* Force consistent grid behavior in both LTR and RTL */
  html[dir="rtl"] & {
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 12px 16px !important;
    direction: rtl;
  }

  /* Force consistent spacing and layout */
  & > li {
    width: 100%;
    min-width: 0; /* Allow items to shrink */
  }

  /* Tablet: 2 columns */
  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px 14px;
  }

  /* Mobile: maintain 2 columns */
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px 12px;
  }

  /* Small mobile: maintain 2 columns with reduced gap */
  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 6px 10px;
  }
`;
