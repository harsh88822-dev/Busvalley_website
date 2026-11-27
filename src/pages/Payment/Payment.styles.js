import styled from "styled-components";

export const PaymentBody = styled.div`
  min-height: 100vh;
  background: #f8f9fa;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    padding: 10px 0;
    background: #f5f5f5;
  }
`;

export const PaymentWrapper = styled.div`
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    margin: 0 15px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    max-width: calc(100vw - 30px);
    width: calc(100vw - 30px);
  }
  
  @media (max-width: 480px) {
    margin: 0 10px;
    border-radius: 6px;
    max-width: calc(100vw - 20px);
    width: calc(100vw - 20px);
  }
`;

export const PaymentHeader = styled.div`
  padding: 40px;
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};

  h2 {
    margin: 0 0 10px 0;
    font-size: 32px;
    font-weight: 700;
    text-align: center;
    line-height: 1.2;
  }

  p {
    margin: 0;
    font-size: 16px;
    opacity: 0.9;
    text-align: center;
    line-height: 1.4;
  }

  @media (max-width: 768px) {
    padding: 30px 20px;
    
    h2 {
      font-size: 24px;
      margin-bottom: 8px;
    }
    
    p {
      font-size: 14px;
    }
  }
  
  @media (max-width: 480px) {
    padding: 20px 15px;
    
    h2 {
      font-size: 20px;
      margin-bottom: 6px;
    }
    
    p {
      font-size: 13px;
    }
  }
`;

export const SpinnerWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background: white;
  border-radius: 12px;
  margin: 20px auto;
  max-width: 800px;
  width: 100%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    margin: 10px 15px;
    min-height: 300px;
    border-radius: 8px;
    max-width: calc(100vw - 30px);
    width: calc(100vw - 30px);
  }
  
  @media (max-width: 480px) {
    margin: 5px 10px;
    min-height: 250px;
    border-radius: 6px;
    max-width: calc(100vw - 20px);
    width: calc(100vw - 20px);
  }
`;

export const BackButtonContainer = styled.div`
  display: flex;
  justify-content: flex-start;
  margin: 18px 0 8px 0;
  width: 100%;
  max-width: 800px;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    margin: 15px 0 5px 0;
    padding: 0 15px;
    max-width: calc(100vw - 30px);
    width: calc(100vw - 30px);
  }
  
  @media (max-width: 480px) {
    margin: 10px 0 5px 0;
    padding: 0 10px;
    max-width: calc(100vw - 20px);
    width: calc(100vw - 20px);
  }
`;

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  background: ${props => props.buttonColor || "#2563eb"};
  color: ${props => props.buttonTextColor || "#fff"};
  border: none;
  border-radius: 24px;
  padding: 12px 32px 12px 22px;
  font-weight: 600;
  font-size: 18px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.07);
  cursor: pointer;
  transition: all 0.2s ease;
  gap: 12px;
  outline: none;
  
  &:hover {
    background: ${props => props.buttonHoverColor || "#174ea6"};
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  @media (max-width: 768px) {
    padding: 10px 24px 10px 18px;
    font-size: 16px;
    border-radius: 20px;
    gap: 8px;
  }
  
  @media (max-width: 480px) {
    padding: 8px 20px 8px 16px;
    font-size: 14px;
    border-radius: 18px;
    gap: 6px;
  }
`;

export const PaymentFormContainer = styled.div`
  margin-top: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  width: 100%;
  box-sizing: border-box;
  max-width: 100%;
  overflow: hidden;
  
  @media (max-width: 768px) {
    margin-top: 15px;
    padding: 15px;
    border-radius: 6px;
  }
  
  @media (max-width: 480px) {
    margin-top: 10px;
    padding: 12px;
    border-radius: 4px;
  }
`;

