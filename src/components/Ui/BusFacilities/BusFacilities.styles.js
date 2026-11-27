import styled from "styled-components";
import NavItem from "../../../bootstrap/NavItem";
import Ul from "../../../bootstrap/Ul";

export const Facilities = styled.div`
  padding-bottom: 30px;
  font-size: 14px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  @media (max-width: 768px) {
    padding: 0;
  }
`;
export const FacilitiesHeader = styled.div`
  font-size: 16px;
  margin: 0px;
  padding: 20px 0px 10px;
  font-weight: 500;
  color: #172839;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const FacilitiesUl = styled(Ul)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;
`;
export const SingleFacilities = styled(NavItem)`
  margin-right: ${props => props.isRTL ? '0' : 'auto'};
  margin-left: ${props => props.isRTL ? 'auto' : '0'};
  display: flex;
  align-items: center;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;
export const FacilitiesText = styled.p`
  font-size: 14px;
`;
export const CheckboxIcon = styled.img`
  width: 20px;
  height: 20px;
  display: block;
  margin-right: ${props => props.isRTL ? '0' : '10px'};
  margin-left: ${props => props.isRTL ? '10px' : '0'};
`;
