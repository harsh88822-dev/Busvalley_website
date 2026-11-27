import styled from "styled-components";
import NavItem from "../../../bootstrap/NavItem";
import Ul from "../../../bootstrap/Ul";
import { Color } from "../../../color";

export const Container = styled.div`
  box-sizing: border-box;
  padding-left: ${props => props.isRTL ? '0' : '40px'};
  padding-right: ${props => props.isRTL ? '40px' : '0'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 1024px) {
    padding-left: 0;
    padding-right: 0;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }
`;

export const CheckBoxUl = styled(Ul)`
  flex-direction: column;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  margin: 0;
  padding: 0;
  font-size: 14px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

// start range
export const Range = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  .input-range {
    direction: ltr !important; /* Keep internal direction to maintain value logic */
  }
  
  .input-range__label-container {
    transform: ${props => props.isRTL ? 'translateX(50%)' : 'translateX(-50%)'};
  }

  @media (max-width: 922px) {
    padding-left: 0px;
    padding-right: 0;
  }
`;

export const Form = styled.form`
  border-bottom: 1px solid #c9c9c9;
  padding: 50px 24px 20px 24px;

  @media (max-width: 768px) {
    padding: 30px 15px 15px 15px;
  }

  .input-range__slider {
    background: white;
    border: 2px solid ${Color};
    width: 20px;
    height: 20px;
    margin-top: -10px;
    border-radius: 50%;
    cursor: grab;
    transition: transform 0.2s;
    box-shadow: 0 2px 5px rgba(0,0,0,0.15);
    &:active {
      transform: scale(1.1);
      cursor: grabbing;
    }
  }

  .input-range__track {
    height: 6px;
    border-radius: 3px;
    background: #e5e7eb;
  }

  .input-range__track--active {
    background: linear-gradient(90deg, #4a90e2, #357abd);
  }

  .input-range__label-container {
    background: #4a90e2;
    color: white;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 2px 6px rgba(74, 144, 226, 0.3);
    white-space: nowrap;

    @media (max-width: 768px) {
      padding: 4px 8px;
      font-size: 11px;
    }
  }

  .input-range__label--value {
    top: -45px;
    @media (max-width: 768px) {
      top: -35px;
    }
  }

  .input-range__label--min,
  .input-range__label--max {
    @media (max-width: 768px) {
      display: none;
    }
  }
`;
// end range

export const Text = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  margin-bottom: 8px;

  span:last-child {
    font-size: 13px;
    color: #4a90e2;
    background: #f0f7ff;
    padding: 4px 10px;
    border-radius: 20px;
    transition: all 0.2s;
    cursor: pointer;
    
    &:hover {
      background: #4a90e2;
      color: white;
    }
  }
`;

export const Card = styled.div`
  font-size: 12px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 922px) {
    padding-left: 0px;
    padding-right: 0;
  }
`;

export const InnerCard = styled.div`
  box-sizing: border-box;
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02);
  font-size: 14px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  width: 100%;

  @media (max-width: 768px) {
    padding: 15px;
    margin-bottom: 12px;
  }
`;

export const CommonNavItem = styled(NavItem)`
  display: flex;
  align-items: center;
  padding: 8px 12px;
  margin: 4px 0;
  border-radius: 8px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #f9fafb;
  }

  @media (max-width: 1024px) {
    padding: 12px 10px;
  }
`;

export const CommonLabel = styled.label`
  margin-right: ${props => props.isRTL ? '12px' : '0'};
  margin-left: ${props => props.isRTL ? '0' : '12px'};
  cursor: pointer;
  width: 100%;
  font-weight: 500;
  color: #4b5563;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 1024px) {
    font-size: 15px;
  }
`;

export const Header = styled.h5`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  text-transform: uppercase;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #6b7280;
  margin-bottom: 16px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const Advertisement = styled.div`
  padding: 60px 40px 0px 0px;
  position: relative;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 922px) {
    display: none;
  }
  img {
    width: 100%;
    height: 500px;
    object-fit: cover;
  }
`;

export const AdvertisementText = styled.div`
  color: white;
  width: 70%;
  position: absolute;
  content: "";
  top: 80%;
  left: 44%;
  transform: translate(-50%, -50%);
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const TextNumber = styled.div`
  color: #1fba30;
  padding: 5px;
  font-weight: 800;
  font-size: 26px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const AdvertisementHeader = styled.div`
  font-size: 20px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const AdvertisementSubHeader = styled.div`
  font-size: 12px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const RightWrapper = styled.div`
  margin-right: ${props => props.isRTL ? '15px' : '0'};
  margin-left: ${props => props.isRTL ? '0' : '15px'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  @media (max-width: 768px) {
    margin: 0;
  }
`;

export const Input = styled.input`
  cursor: pointer;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid #d1d5db;
  border-radius: 6px;
  background-color: #fff;
  transition: all 0.2s ease;
  position: relative;
  flex-shrink: 0;

  &:checked {
    background-color: #4a90e2;
    border-color: #4a90e2;
    
    &::after {
      content: '';
      position: absolute;
      left: 6px;
      top: 2px;
      width: 5px;
      height: 10px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
  }

  &:hover {
    border-color: #4a90e2;
  }

  @media (max-width: 1024px) {
    width: 24px;
    height: 24px;
    border-radius: 8px;
  }
`;
