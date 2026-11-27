import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const FilterWrapper = styled.div`
  padding: 10px 0;
  margin-top: 10px;
  margin-bottom: 15px;
  z-index: 5;
  position: relative;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  border-bottom: 1px solid #f3f4f6;

  @media (max-width: 768px) {
    margin-bottom: 10px;
  }
`;

export const MainFilterBar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 5px;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
`;

export const FilterCategory = styled.div`
  position: relative;
`;

export const CategoryButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${props => props.active ? '#f0f7ff' : '#f9fafb'};
  border: 1px solid ${props => props.active ? '#4a90e2' : '#e5e7eb'};
  border-radius: 50px;
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.active ? '#4a90e2' : '#374151'};
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  flex-shrink: 0;

  &:hover {
    border-color: #4a90e2;
    background: #f0f7ff;
  }

  svg {
    transition: transform 0.2s ease;
    transform: ${props => props.isOpen ? 'rotate(180deg)' : 'rotate(0)'};
  }

  @media (max-width: 768px) {
    font-size: 12px;
    padding: 6px 12px;
  }
`;

export const OptionsArea = styled.div`
  width: 100%;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #f3f4f6;
  padding: 20px;
  margin-top: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  animation: ${fadeIn} 0.2s ease-out;
  display: block;

  @media (max-width: 768px) {
    padding: 12px;
  }
`;

export const PriceRangeWrapper = styled.div`
  padding: 24px 20px 8px 16px;
  width: 100%;
  box-sizing: border-box;

  .input-range__track--active {
    background: #4a90e2;
  }
  .input-range__slider {
    background: #4a90e2;
    border-color: #4a90e2;
  }
  .input-range__label {
    font-size: 11px;
    font-family: inherit;
    color: #6b7280;
    font-weight: 500;
    margin-top: -4px;
  }
`;

export const CheckboxList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 15px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(4, 1fr);
  }
  @media (max-width: 992px) {
    grid-template-columns: repeat(3, 1fr);
  }
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

export const CheckboxItem = styled.li`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border-radius: 6px;
  transition: background 0.2s;

  &:hover {
    background: #f9fafb;
  }

  input {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: #4a90e2;
  }

  label {
    flex: 1;
    font-size: 14px;
    color: #4b5563;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 10px;

    @media (max-width: 768px) {
      font-size: 12px;
    }
  }
`;

export const CompanyLogo = styled.div`
  width: 24px;
  height: 24px;
  background: #f3f4f6;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

export const ActiveFiltersArea = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f3f4f6;
  flex-wrap: wrap;
`;

export const FilterChip = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: #f3f4f6;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 500;
  color: #4b5563;
  border: 1px solid transparent;

  &:hover {
    border-color: #d1d5db;
  }

  svg {
    cursor: pointer;
    font-size: 14px;
    color: #9ca3af;
    &:hover {
      color: #ef4444;
    }
  }
`;

export const ClearAllButton = styled.button`
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 600;
  color: #ef4444;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 12px;

  &:hover {
    background: #fef2f2;
  }
`;
