import styled from "styled-components";

export const DeleteAccountWrapper = styled.div`
  min-height: calc(100vh - 200px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
`;

export const MessageCard = styled.div`
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 60px 40px;
  max-width: 600px;
  width: 100%;
  text-align: center;
  position: relative;
  overflow: hidden;
  margin: 0 auto;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  }
  
  @media (max-width: 768px) {
    padding: 40px 20px;
    margin: 0 auto;
    max-width: calc(100% - 40px);
  }
`;

export const IconWrapper = styled.div`
  margin-bottom: 30px;
  
  svg {
    width: 80px;
    height: 80px;
    color: #e74c3c;
    opacity: 0.8;
  }
`;

export const MessageTitle = styled.h2`
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 20px;
  line-height: 1.3;
  
  @media (max-width: 768px) {
    font-size: 24px;
  }
`;

export const MessageText = styled.p`
  font-size: 18px;
  color: #716c80;
  line-height: 1.6;
  margin-bottom: 30px;
  
  @media (max-width: 768px) {
    font-size: 16px;
  }
`;

export const ContactInfo = styled.div`
  background: #f8f9fa;
  border-radius: 10px;
  padding: 20px;
  margin-top: 20px;
  border-left: 4px solid #667eea;
`;

export const EmailLink = styled.a`
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  font-size: 18px;
  transition: color 0.3s ease;
  
  &:hover {
    color: #764ba2;
    text-decoration: underline;
  }
`;

export const WarningText = styled.p`
  font-size: 14px;
  color: #95a5a6;
  margin-top: 20px;
  font-style: italic;
`;
