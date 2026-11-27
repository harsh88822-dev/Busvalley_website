import styled from "styled-components";

export const Passenger = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  display: grid;
  grid-template-columns: 18% 79%;
  grid-gap: 3%;
  margin-top: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  .input-group-text {
    padding: 0;
    border-left: ${props => props.isRTL ? '1px solid #eee' : 'none'};
    border-right: ${props => props.isRTL ? 'none' : '1px solid #eee'};
  }
  @media (max-width: 576px) {
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 10px;
    margin-bottom: 20px;
  }
  label {
    text-transform: capitalize;
    text-align: ${props => props.isRTL ? 'right' : 'left'};
  }
`;
export const PassengerName = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 768px) {
    text-align: ${props => props.isRTL ? 'right' : 'left'};
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 4%;
  }
`;
export const UserContactWrapper = styled.div`
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 4%;
  }
`;
export const FirstNameAndNid = styled.div`
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 4%;
  }
`;
export const Nid = styled.div`
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 4%;
  }
`;
export const Select = styled.select`
  padding: 0.575rem 0.75rem;
  border: none;
  border-left: ${props => props.isRTL ? '1px solid #eaeaea' : 'none'};
  border-right: ${props => props.isRTL ? 'none' : '1px solid #eaeaea'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  &&:focus-visible {
    box-shadow: 0 0 0 0.25rem rgb(13 110 253 / 25%);
  }
`;
