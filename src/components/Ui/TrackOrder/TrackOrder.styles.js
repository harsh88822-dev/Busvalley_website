import styled from "styled-components";

export const Wrapper = styled.div`
  padding: 20px;
  width: 280px;
  background: #ffffff;
  border-radius: 12px;
`;

export const Title = styled.h3`
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  text-transform: capitalize;
`;

export const Label = styled.label`
  display: block;
  font-size: 0.8rem;
  font-weight: 500;
  color: #64748b;
  margin-bottom: 8px;
`;

export const Form = styled.form`
  width: 100%;
`;

export const InputInnerWrapper = styled.div`
  display: flex;
  align-items: stretch;
  width: 100%;
  box-sizing: border-box;
`;

export const Input = styled.input`
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-right: none;
  border-radius: 12px 0 0 12px;
  font-size: 0.9rem;
  background: #fff;
  outline: none;
  min-width: 0;
  box-sizing: border-box;
  
  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }
  
  &::placeholder {
    color: #94a3b8;
  }
`;

export const SubmitButton = styled.button`
  ${(props) => `
    padding: 10px 20px;
    background: ${props.btnbgcolor || '#3b82f6'};
    color: ${props.btntextcolor || '#ffffff'};
    border: 1px solid ${props.btnbgcolor || '#3b82f6'};
    border-radius: 0 12px 12px 0;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
    text-transform: capitalize;
    white-space: nowrap;
    
    &:hover {
      background: ${props.btnbghvcolor || '#2563eb'};
      border-color: ${props.btnbghvcolor || '#2563eb'};
    }
  `}
`;
