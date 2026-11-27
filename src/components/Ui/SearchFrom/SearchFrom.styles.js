import DatePicker from "react-date-picker";
import Select from "react-select";
import styled from "styled-components";
import Button from "../../../bootstrap/Button";
import TextField from "../../../bootstrap/TextField";

export const Form = styled.form`
  position: relative;
  z-index: 100;
  margin-top: -40px;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 992px) {
    margin-top: 0;
    padding: 0;
    margin-left: auto;
    margin-right: auto;
  }
`;

export const TripTypeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-width: 1160px;
  margin: 0 auto 12px;
  padding: 0 4px;
  align-items: center;

  @media (max-width: 992px) {
    margin-bottom: 10px;
  }
`;

export const TripTypeLabel = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-inline-end: 6px;
`;

export const TripTypeOption = styled.button`
  border: 1px solid ${(p) => (p.$active ? p.$color || "#1e40af" : "#e5e7eb")};
  background: ${(p) => (p.$active ? (p.$color || "#1e40af") : "#fff")};
  color: ${(p) => (p.$active ? "#fff" : "#374151")};
  border-radius: 999px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;

  &:hover {
    border-color: ${(p) => p.$color || "#1e40af"};
  }
`;

export const InnerForm = styled.div`
  display: flex;
  background: white;
  border-radius: 16px;
  padding: 0;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.12);
  overflow: visible;
  position: relative;
  max-width: 1160px;
  width: 100%;
  margin: 0 auto;
  align-items: stretch;
  box-sizing: border-box;

  @media (max-width: 992px) {
    flex-direction: column;
    border-radius: 12px;
    padding: 12px;
    gap: 0;
    max-width: 100%;
    width: 100%;
    margin: 0 auto;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }
`;

export const Segment = styled.div`
  display: flex;
  flex: ${(props) => (props.$date ? "0 1 168px" : "1.4 1 220px")};
  min-width: ${(props) => (props.$date ? "0" : "180px")};
  padding: ${(props) => (props.$date ? "16px 12px" : "16px 18px")};
  position: relative;
  align-items: center;
  gap: 12px;
  background: white;
  border-right: 1px solid #eee;
  
  &:last-of-type {
    border-right: none;
  }

  &:first-child {
    border-radius: 16px 0 0 16px;
  }

  @media (max-width: 992px) {
    flex: 1 1 auto;
    min-width: 0;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 12px 14px;
    margin-bottom: 0;
    border-right: 1px solid #e5e7eb;
    
    /* From field - top of group */
    &:first-child {
      border-radius: 8px 8px 0 0;
      border-bottom: none;
    }
    
    /* To field - bottom of location group */
    &:nth-child(2) {
      border-radius: 0 0 8px 8px;
      margin-bottom: 8px;
    }
    
    /* Depart date */
    &:nth-child(3) {
      border-radius: 8px 8px 0 0;
      border-bottom: none;
    }
    
    /* Return date */
    &:nth-child(4) {
      border-radius: 0 0 8px 8px;
      margin-bottom: 8px;
    }
  }
`;

export const SegmentContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
`;

export const SegmentLabel = styled.span`
  font-size: 10px;
  color: #9ca3af;
  margin-bottom: 2px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  font-weight: 600;
  
  @media (max-width: 992px) {
    font-size: 9px;
    letter-spacing: 0.6px;
  }
`;

export const SegmentBody = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
`;

export const SegmentIcon = styled.div`
  color: #6b7280;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  @media (max-width: 992px) {
    font-size: 18px;
  }
`;

export const Location = styled.div`
  display: contents;
`;

export const LocationInput = styled(TextField)`
  background: white;
  width: 100%;
  border: 1px solid #d9d9d9;
  padding: 17px 15px;
`;

export const JourneyDate = styled.div`
  display: contents;
`;

export const ReturnDate = styled.div`
  display: contents;
`;

export const DateWrapper = styled.div`
  display: contents;
`;

export const SearchBtnArea = styled.div`
  display: flex;
  align-items: center;
  padding: 12px;
  
  @media (max-width: 992px) {
    padding: 0;
    margin-top: 4px;
  }
`;

export const SearchBtn = styled(Button)`
  background: ${(props) => props.searchbtnbgcolor || "#1e40af"};
  color: white;
  border: none;
  padding: 16px 22px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.2s ease;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &:hover:not(:disabled) {
    background: ${(props) => props.searchbtnbghvcolor || "#1e3a8a"};
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(30, 64, 175, 0.3);
  }

  &:disabled {
    opacity: 0.7;
    cursor: wait;
  }

  @media (max-width: 992px) {
    width: 100%;
    padding: 14px 20px;
    border-radius: 12px;
    font-size: 14px;
  }
`;

export const ExchangePhoto = styled.div`
  position: absolute;
  right: ${(props) => (props.isRTL ? "auto" : "-14px")};
  left: ${(props) => (props.isRTL ? "-14px" : "auto")};
  top: 50%;
  transform: translateY(-50%);
  background: #374151;
  border: 3px solid white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  color: white;
  transition: all 0.2s ease;
  font-size: 12px;

  &:hover {
    background: #1f2937;
    transform: translateY(-50%) rotate(180deg);
  }

  @media (max-width: 992px) {
    right: auto;
    left: 50%;
    top: auto;
    bottom: -14px;
    width: 26px;
    height: 26px;
    font-size: 11px;
    border-width: 2px;
    transform: translateX(-50%) rotate(90deg);

    &:hover {
      transform: translateX(-50%) rotate(270deg);
    }
  }
`;

/**
 * Wraps react-date-picker. For Arabic, digits in number inputs stay Western in browsers,
 * so we overlay formatDisplayDate (Eastern Arabic numerals) and hide glyphs until :focus-within.
 */
export const SearchFormDatePickerShell = styled.div`
  display: grid;
  width: 100%;

  & > .react-date-picker {
    grid-area: 1 / 1;
    min-width: 0;
  }

  & > .search-form-arabic-date-face {
    grid-area: 1 / 1;
    align-self: center;
    pointer-events: none;
    z-index: 1;
    padding-left: 2px;
    margin-right: auto;
    font-size: 15px;
    font-weight: 600;
    color: #111827;
    white-space: nowrap;
    direction: ltr;
    unicode-bidi: isolate;
    text-align: left;
  }

  &[data-arabic-face="true"] .react-date-picker__inputGroup__input {
    color: transparent !important;
    caret-color: #111827;
  }

  &[data-arabic-face="true"]:focus-within .react-date-picker__inputGroup__input {
    color: #111827 !important;
  }

  &[data-arabic-face="true"]:focus-within > .search-form-arabic-date-face {
    opacity: 0;
  }

  @media (max-width: 992px) {
    & > .search-form-arabic-date-face {
      font-size: 14px;
    }
  }
`;

export const SearchFormArabicDateFace = styled.span.attrs({
  className: "search-form-arabic-date-face",
})``;

export const Calendar = styled(DatePicker)`
  display: block;
  width: 100%;
  
  .react-date-picker__wrapper {
    border: none !important;
    font-size: 15px;
    font-weight: 600;
    color: #111827;
    box-shadow: none !important;
    min-width: 0;
    /* Keep segment order (dd / MM / yyyy) correct when the page is RTL */
    direction: ltr;
    unicode-bidi: isolate;
  }
  
  .react-date-picker__inputGroup {
    flex-grow: 1;
    display: flex;
    justify-content: flex-start;
    border: none !important;
    min-width: 0;
    direction: ltr;
    unicode-bidi: isolate;
  }

  .react-date-picker__inputGroup__input {
    outline: none !important;
    background: transparent !important;
    color: #111827;
    font-weight: 600;
    flex-shrink: 0;
  }

  /* The picker draws a "0" beside single-digit days and slides the digit over it
     so 7 reads as 07. Keep that shift; a reset padding clips the day. */
  .react-date-picker__inputGroup__leadingZero {
    font-weight: 600;
  }

  .react-date-picker__inputGroup__input--hasLeadingZero {
    margin-left: -0.54em !important;
    padding-left: calc(1px + 0.54em) !important;
  }

  .react-date-picker__calendar {
    z-index: 1050 !important;
  }
  
  .react-date-picker__button {
    padding: 0 4px;
  }
  
  .react-date-picker__button svg {
    stroke: #6b7280;
  }
  
  @media (max-width: 992px) {
    .react-date-picker__wrapper {
      font-size: 14px;
    }
    
    .react-date-picker__inputGroup__input {
      font-size: 14px;
    }
  }
`;

export const BookingPageExchangePhoto = styled.img`
  border: 1px solid #d9d9d9;
  padding: 5px;
  border-radius: 50%;
  position: absolute;
  left: ${(props) => (props.isRTL ? "79%" : "unset")};
  right: ${(props) => (props.isRTL ? "unset" : "79%")};
  top: 35%;
  background: white;
  z-index: 2;
  @media (max-width: 1024px) {
    display: none;
  }
`;

export const BookingPageInnerForm = styled.div`
  .input-group {
    border: none;
  }
  display: grid;
  grid-template-columns: 38% 38% auto;
  grid-gap: 10px;
  @media (max-width: 1024px) {
    grid-template-columns: 100%;
  }
`;

export const BookingPageLocation = styled.div`
  display: grid;
  grid-template-columns: 50% 50%;
  @media (max-width: 768px) {
    grid-template-columns: 100%;
    grid-gap: 10px;
  }
`;

export const BookingLocationInput = styled(TextField)`
  width: 100%;
  border: 1px solid #d9d9d9;
  padding: 15px;
`;

export const BookingPageDate = styled.div`
  display: grid;
  grid-template-columns: 50% 50%;
  @media (max-width: 768px) {
    grid-template-columns: 100%;
    grid-gap: 10px;
  }
`;

export const BookingPageJourneyDate = styled.div`
  background: white;
  border: 1px solid #d9d9d9;
  padding: 2px 2px 2px 15px;
  .react-date-picker__wrapper {
    border: none;
    direction: ltr;
    unicode-bidi: isolate;
  }
  .react-date-picker__inputGroup {
    direction: ltr;
    unicode-bidi: isolate;
  }
`;

export const BookingPageReturnDate = styled.div`
  background: white;
  border: 1px solid #d9d9d9;
  padding: 2px 2px 2px 15px;
  .react-date-picker__wrapper {
    border: none;
    direction: ltr;
    unicode-bidi: isolate;
  }
  .react-date-picker__inputGroup {
    direction: ltr;
    unicode-bidi: isolate;
  }
`;

export const BookingPageSearchBtn = styled(Button)`
  text-transform: capitalize;
  ${(props) => ` 
  border: none;
  background: ${(props) => props.searchbtnbgcolor || "#4a90e2"};
  padding: 14.5px 35px;
  text-align: center;
  color: ${(props) => props.btntextcolor || "#fff"};
  width: 100%;
  font-size: 14px;
  transition: 0.4s;
  &:hover {
    background: ${(props) => props.searchbtnbghvcolor || "#357abd"};
  }
  `}
`;

export const SearchLocation = styled(Select)`
  font-size: 15px;
  font-weight: 600;
  text-transform: capitalize;
  flex: 1;
  width: 100%;
  
  .react-select__control {
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    min-height: unset !important;
    cursor: pointer;
    border-radius: 0 !important;
    outline: none !important;
  }

  .react-select__control:hover {
    border: none !important;
    box-shadow: none !important;
  }

  .react-select__control--is-focused {
    border: none !important;
    box-shadow: none !important;
    outline: none !important;
  }

  .react-select__value-container {
    padding: 0 !important;
    border: none !important;
    overflow: hidden;
    min-width: 0;
  }

  .react-select__placeholder {
    color: #6b7280;
    border: none !important;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .react-select__single-value {
    color: #111827;
    margin: 0;
    border: none !important;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .react-select__indicators {
    display: none;
  }
  
  input {
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    outline: none !important;
  }

  .react-select__menu {
    z-index: 80;
    border-radius: 12px;
    box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
    max-height: min(280px, 50vh);
    overflow: auto;
  }
  
  .react-select__option {
    padding: 10px 16px;
    cursor: pointer;
  }
  
  .react-select__option--is-focused {
    background: #f3f4f6;
  }
  
  .react-select__option--is-selected {
    background: #1e40af;
  }

  @media (max-width: 992px) {
    font-size: 14px;

    .react-select__placeholder {
      font-size: 14px;
    }
  }
`;

export const SearchOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;

  > div {
    width: min(420px, 92vw);
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 14px 50px rgba(15, 23, 42, 0.12);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 12px 24px 28px;
  }

  h4 {
    margin: 0;
    color: #334155;
    font-size: 18px;
    font-weight: 600;
  }
`;
