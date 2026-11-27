import styled from "styled-components";

export const Container = styled.div``;
export const TravelarInformation = styled.div`
  font-size: 14px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const InformationHeader = styled.h4`
  text-transform: capitalize;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  font-size: 20px;
  font-weight: 700;
  color: #2b2b2b;
  padding-bottom: 15px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const Select = styled.select`
  padding: 0.575rem 0.75rem;
  border: none;
  border-left: ${props => props.isRTL ? 'none' : '1px solid #eaeaea'};
  border-right: ${props => props.isRTL ? '1px solid #eaeaea' : 'none'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  &&:focus-visible {
    box-shadow: 0 0 0 0.25rem rgb(13 110 253 / 25%);
  }
`;

export const Address = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  display: grid;
  grid-template-columns: 24% 73%;
  grid-gap: 3%;
  margin-top: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-gap: 8px;
    margin-bottom: 20px;
  }

  label {
    text-transform: capitalize;
    font-weight: 500;
  }
`;
export const Country = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  display: grid;
  grid-template-columns: 24% 73%;
  grid-gap: 3%;
  margin-top: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-gap: 8px;
    margin-bottom: 20px;
  }

  label {
    text-transform: capitalize;
    font-weight: 500;
  }
`;
export const CheckboxWrapper = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  margin-top: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;
export const Label = styled.label`
  margin-right: ${props => props.isRTL ? '5px' : '0'};
  margin-left: ${props => props.isRTL ? '0' : '5px'};
  cursor: pointer;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const SingleTravellerInformationWrapper = styled.div`
  margin-top: 40px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;
export const Input = styled.input`
  cursor: pointer;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const CityAndZip = styled.div`
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
  -webkit-align-items: center;
  -webkit-box-align: center;
  -ms-flex-align: center;
  -webkit-align-items: center;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 576px) {
    grid-template-columns: 100%;
  }
`;

export const Password = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  display: grid;
  grid-template-columns: 24% 73%;
  grid-gap: 3%;
  margin-top: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-gap: 8px;
    margin-bottom: 20px;
  }
`;
export const PasswordLabel = styled.label`
  cursor: pointer;
  margin-right: ${props => props.isRTL ? '5px' : '0'};
  margin-left: ${props => props.isRTL ? '0' : '5px'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;
export const PayPalWrapper = styled.div`
  z-index: 3;
  margin-top: 30px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;
