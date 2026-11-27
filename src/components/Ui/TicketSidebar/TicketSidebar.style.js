import styled from "styled-components";

export const SideBar = styled.div`
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
  padding: 24px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  position: sticky;
  top: 90px;

  @media (max-width: 992px) {
    position: static;
    padding: 16px;
    margin-bottom: 24px;
  }
`;

export const SideBarNavItemWrapper = styled.div`
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  ul {
    padding: 0;
    margin: 0;
    gap: 8px;
  }
`;

export const SingleNavItem = styled.li`
  text-transform: capitalize;
  font-size: 15px;
  font-weight: 500;
  padding: 12px 16px;
  border-radius: 10px;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  transition: all 0.2s ease;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  background: ${props => props.textcolor ? `${props.textcolor}12` : 'transparent'};
  color: ${props => props.textcolor ? props.textcolor : '#4b5563'};
  position: relative;

  /* Left vertical indicator line for active state */
  &::before {
    content: '';
    position: absolute;
    left: ${props => props.isRTL ? 'auto' : '0'};
    right: ${props => props.isRTL ? '0' : 'auto'};
    top: 50%;
    transform: translateY(-50%);
    height: 60%;
    width: 3px;
    border-radius: 0 4px 4px 0;
    background: ${props => props.textcolor ? props.textcolor : 'transparent'};
    opacity: ${props => props.textcolor ? 1 : 0};
    transition: all 0.2s ease;
  }

  &:hover {
    cursor: pointer;
    background: ${props => props.textcolor ? `${props.textcolor}1A` : '#f3f4f6'};
    color: ${props => props.hvcolor ? props.hvcolor : '#1f2937'};
    transform: translateX(${props => props.isRTL ? '-4px' : '4px'});
  }
`;

export const AdvertismentWrapper = styled.div`
  margin-top: 24px;
  border-top: 1px solid #f0f2f5;
  padding-top: 24px;

  @media (max-width: 992px) {
    display: none;
  }
`;
