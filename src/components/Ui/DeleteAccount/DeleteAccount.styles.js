import styled from "styled-components";
import Button from "../../../bootstrap/Button";

export const FormWrapper = styled.form`
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  padding: 30px;
  margin-bottom: 50px;
  background: #ffffff;
  border-radius: 12px;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;

  @media (max-width: 768px) {
    padding: 20px;
    margin: 20px;
  }
`;

export const Title = styled.h2`
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12px;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  
  @media (max-width: 576px) {
    font-size: 24px;
  }
`;

export const Description = styled.p`
  font-size: 16px;
  color: #666666;
  line-height: 1.6;
  margin-bottom: 24px;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  
  @media (max-width: 576px) {
    font-size: 14px;
  }
`;

export const WarningText = styled.div`
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
  color: #856404;
  font-size: 14px;
  line-height: 1.5;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};
  
  @media (max-width: 576px) {
    padding: 12px;
    font-size: 13px;
  }
`;

export const RadioGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
`;

export const RadioOption = styled.div`
  display: flex;
  align-items: flex-start;
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: ${(props) => props.buttonColor || "#2563eb"};
    background: #f8f9ff;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }
  
  @media (max-width: 576px) {
    padding: 12px;
  }
`;

export const RadioInput = styled.input`
  width: 20px;
  height: 20px;
  margin: ${(props) => (props.isRTL ? "0 0 0 12px" : "0 12px 0 0")};
  cursor: pointer;
  accent-color: ${(props) => props.buttonColor || "#2563eb"};
  flex-shrink: 0;
  margin-top: 2px;
  
  &:checked + label {
    color: #1a1a1a;
    font-weight: 500;
  }
`;

export const RadioLabel = styled.label`
  display: flex;
  align-items: center;
  cursor: pointer;
  flex: 1;
  font-size: 16px;
  color: #333333;
  line-height: 1.5;
  user-select: none;
  
  @media (max-width: 576px) {
    font-size: 14px;
  }
`;

export const RadioText = styled.span`
  flex: 1;
  text-align: start;
  unicode-bidi: plaintext;
`;

export const OtherReasonWrapper = styled.div`
  margin-top: 16px;
  margin-bottom: 24px;
  animation: slideDown 0.3s ease;
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

export const SubmitButton = styled(Button)`
  ${(props) => `
    background: ${props.btnbgcolor || "#2563eb"};
    color: ${props.btntextcolor || "#ffffff"};
    transition: all 0.3s ease;
    padding: 14px 32px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 12px;
    width: 100%;
    margin-top: 24px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    
    &:hover:not(:disabled) {
      background: ${props.btnbghvcolor || "#174ea6"};
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    &:disabled {
      background: #cccccc;
      color: #666666;
      cursor: not-allowed;
      opacity: 0.6;
      transform: none;
      box-shadow: none;
    }
    
    @media (max-width: 576px) {
      padding: 12px 24px;
      font-size: 14px;
    }
  `}
`;

