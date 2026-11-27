import styled from "styled-components";

export const ContactWrapper = styled.div`
  display: grid;
  grid-template-columns: 24% 73%;
  grid-gap: 3%;
  align-items: flex-start;
  border-bottom: 1px solid #eaeaea;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-gap: 8px;
    
    label {
      margin-bottom: 4px;
    }
  }

  label {
    text-transform: capitalize;
    font-weight: 500;
  }
`;
export const ContactInputWrapper = styled.div`
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
  align-items: flex-start;

  .input-group-text {
    padding: 0;
    border-right: 1px solid #eee;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-gap: 16px;
  }
`;
export const Select = styled.select`
  padding: 0.575rem 0.75rem;
  border: none;
  border: 1px solid #eaeaea;
  border-right: 0px solid transparent;
  outline: none;
  &&:focus-visible {
    box-shadow: 0 0 0 0.25rem rgb(13 110 253 / 25%);
  }
`;
export const ContactText = styled.div`
  padding: 20px 0px;
  font-size: 12px;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const UserContactWrapper = styled.div`
  display: flex;
  width: 100%;
  border-radius: 4px;

  Select {
    width: 35%;
    border-right: 0px solid transparent;
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  /* Target the Material TextField wrapper safely */
  & > div:last-child {
    flex-grow: 1;
    width: 65%;
  }

  @media (max-width: 480px) {
    Select {
      width: 40%;
      padding: 0.575rem 0.4rem;
    }
    & > div:last-child {
      width: 60%;
    }
  }
`;
export const LoginWrapper = styled.div`
  text-transform: capitalize;
  display: flex;
  margin-bottom: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  justify-content: ${props => props.isRTL ? 'flex-end' : 'flex-start'};
`;
export const LoginText = styled.div`
  ${(props) => ` 
 color: ${props.textcolor};
  transition: 0.4s;
  &&:hover {
    color: ${props.texthvcolor};
  }
  cursor: pointer;
  margin-left: ${props.isRTL ? '0' : '10px'};
  margin-right: ${props.isRTL ? '10px' : '0'};
`}
`;
