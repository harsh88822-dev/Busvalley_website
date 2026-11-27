import styled from "styled-components";
import NavItem from "../../../bootstrap/NavItem";

export const CheckListWrapper = styled.div`
  padding: 20px;
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  margin-top: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  ${(items) =>
    items.shadow &&
    `
   box-shadow:none;
   padding:0px
   `};
`;
export const CheckListHeader = styled.div`
  font-size: 20px;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  padding: 30px 0px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const SingleNavItem = styled(NavItem)`
  padding-bottom: 10px;
  font-size: 14px;

  &:before {
    content: "- ";
  }
`;

export const PolicyCheckboxWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border: 2px solid ${props => props.isRTL ? '#e9ecef' : '#dee2e6'};
  border-radius: 8px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  &:focus-within {
    border-color: #007bff;
    box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
  }
`;

export const PolicyCheckbox = styled.input`
  margin: 0;
  padding: 0;
  width: 18px;
  height: 18px;
  cursor: pointer;
  flex-shrink: 0;
  margin-top: 2px;
  
  &:checked {
    accent-color: #007bff;
  }
  
  &:focus {
    outline: 2px solid #007bff;
    outline-offset: 2px;
  }
`;

export const PolicyCheckboxLabel = styled.label`
  font-size: 14px;
  line-height: 1.5;
  color: #495057;
  cursor: pointer;
  flex: 1;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  &:hover {
    color: #007bff;
  }
`;
