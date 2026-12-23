import styled from "styled-components";
import Button from "../../../../bootstrap/Button";

// Main Wrapper
export const MobileView = styled.div`
  margin-bottom: 16px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;

// Card Container
export const MobileCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  border: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  position: relative;
`;

// Promo/Discount Banner (Top Right Corner or Above Content)
export const PromoBanner = styled.div`
  position: absolute;
  top: 0;
  right: ${(props) => (props.isRTL ? "auto" : "0")};
  left: ${(props) => (props.isRTL ? "0" : "auto")};
  background-color: #fef08a; /* Soft Gold/Yellow */
  color: #854d0e; /* Dark Yellow/Brown text */
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-bottom-left-radius: ${(props) => (props.isRTL ? "0" : "8px")};
  border-bottom-right-radius: ${(props) => (props.isRTL ? "8px" : "0")};
  z-index: 2;
`;

// Card Main Content Area
export const CardMainContent = styled.div`
  padding: 16px 16px 12px 16px;
`;

// Row 1: Time and Price
export const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6px;
  margin-top: 8px; /* Space for banner if needed */
`;

export const TimeContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

export const TimeText = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 8px;

  span.separator {
    color: #9ca3af;
    font-size: 16px;
    font-weight: 500;
  }
`;

export const PriceContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
`;

export const CurrentPrice = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #111827;
`;

export const RoundTripSaving = styled.div`
  margin-top: 4px;
  color: #15803d;
  font-size: 11px;
  font-weight: 600;
  text-align: right;
  line-height: 1.35;
`;

export const OriginalPrice = styled.div`
  font-size: 13px;
  color: #9ca3af;
  text-decoration: line-through;
  margin-right: 4px;
`;

// Row 2: Duration and Seats
export const SubRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

export const DurationText = styled.div`
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
`;

export const SeatsText = styled.div`
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
  text-align: right;
`;

export const TripMeta = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
`;

// Row 3: Operator & Rating
export const MidRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;

export const OperatorContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

export const OperatorName = styled.div`
  font-size: 14px;
  font-weight: 700;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 6px;

  /* Live tracking icon placeholder */
  svg {
    color: #6b7280;
  }
`;

export const BusType = styled.div`
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
`;

export const RatingBoxContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const RatingBadge = styled.div`
  background-color: #16a34a; /* Green */
  color: white;
  font-size: 13px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

export const RatingCount = styled.div`
  font-size: 11px;
  color: #6b7280;
  margin-top: 4px;
`;

// Row 4: Tags/Features
export const TagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
`;

export const FeatureTag = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background-color: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
`;

// Row 5: Action Links (Photos, Policies, etc.)
export const ActionLinksRow = styled.div`
  display: flex;
  justify-content: space-between;
  border-top: 1px dashed #e5e7eb;
  padding-top: 12px;
  padding-bottom: 4px;
`;

export const ActionLink = styled.button`
  background: none;
  border: none;
  font-size: 12px;
  font-weight: 600;
  color: #4b5563;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;

  svg {
    font-size: 14px;
    color: #9ca3af;
  }

  &.active {
    color: #2563eb;
    svg {
      color: #2563eb;
    }
  }
`;

// Row 6: Footer Promo & Book Button
export const FooterRow = styled.div`
  background-color: #fff7ed; /* Light orange/peach */
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #ffedd5;
`;

export const FooterPromoText = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #ea580c;
`;

export const BookNowBtnSmall = styled.button`
  ${(props) => ` 
  background: ${props.btnbgcolor || "#ef4444"};
  color: ${props.btntextcolor || "white"};
  `}
  border: none;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 700;
  border-radius: 12px;
  cursor: pointer;
  text-transform: uppercase;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.9;
  }
`;
