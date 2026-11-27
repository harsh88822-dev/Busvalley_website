import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Wrapper = styled.div`
  min-height: calc(100vh - 200px);
  background: #f8fafc;
  position: relative;
  overflow-x: hidden;
  box-sizing: border-box;

  @media (max-width: 576px) {
    min-height: auto;
  }
`;

export const InnerBody = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: clamp(24px, 4vw, 48px) clamp(16px, 3vw, 24px) clamp(40px, 6vw, 64px);
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(32px, 5vw, 48px);
  align-items: start;
  box-sizing: border-box;

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    padding: clamp(24px, 4vw, 40px) clamp(16px, 3vw, 20px) clamp(40px, 5vw, 56px);
    gap: 40px;
  }

  @media (max-width: 576px) {
    padding: 24px 16px 48px;
    gap: 28px;
  }
`;

export const LeftSide = styled.div`
  background: #fff;
  border-radius: 20px;
  padding: clamp(24px, 3vw, 40px);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  border: 1px solid #e2e8f0;
  animation: ${fadeIn} 0.5s ease-out;
  box-sizing: border-box;
  min-width: 0;

  @media (max-width: 768px) {
    border-radius: 16px;
    padding: 28px 24px;
  }

  @media (max-width: 576px) {
    padding: 24px 20px;
    border-radius: 14px;
  }
`;

export const FormTitle = styled.h2`
  margin: 0 0 8px;
  font-size: clamp(1.15rem, 2.5vw, 1.35rem);
  font-weight: 700;
  color: #1e293b;
  letter-spacing: -0.01em;
`;

export const FormSubtitle = styled.p`
  margin: 0 0 clamp(20px, 3vw, 28px);
  font-size: clamp(0.875rem, 1.5vw, 0.95rem);
  color: #64748b;
  line-height: 1.5;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.5vw, 20px);
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

export const FieldRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(12px, 2vw, 16px);

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }

  @media (max-width: 576px) {
    gap: 16px;
  }
`;

export const Label = styled.label`
  font-size: clamp(0.8125rem, 1.5vw, 0.875rem);
  font-weight: 600;
  color: #334155;
`;

export const SingleInput = styled.input`
  width: 100%;
  padding: clamp(12px, 2vw, 14px) clamp(14px, 2vw, 18px);
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  font-size: 16px;
  color: #1e293b;
  background: #fff;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
  min-height: 48px;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    outline: none;
    border-color: ${(p) => p.$themeColor || "#3b82f6"};
    box-shadow: 0 0 0 3px ${(p) => (p.$themeColor ? `${p.$themeColor}20` : "rgba(59, 130, 246, 0.15)")};
  }

  &:hover:not(:focus) {
    border-color: #cbd5e1;
  }

  @media (max-width: 576px) {
    min-height: 48px;
    font-size: 16px;
    padding: 14px 16px;
  }
`;

export const Message = styled.textarea`
  width: 100%;
  padding: clamp(12px, 2vw, 14px) clamp(14px, 2vw, 18px);
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  font-size: 16px;
  color: #1e293b;
  background: #fff;
  min-height: 140px;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    outline: none;
    border-color: ${(p) => p.$themeColor || "#3b82f6"};
    box-shadow: 0 0 0 3px ${(p) => (p.$themeColor ? `${p.$themeColor}20` : "rgba(59, 130, 246, 0.15)")};
  }

  &:hover:not(:focus) {
    border-color: #cbd5e1;
  }

  @media (max-width: 576px) {
    min-height: 120px;
    font-size: 16px;
    padding: 14px 16px;
  }
`;

export const SubmitBtn = styled.button`
  padding: 14px 28px;
  border: none;
  cursor: pointer;
  background: ${(p) => p.$bgColor || "#3b82f6"};
  color: ${(p) => p.$textColor || "#fff"};
  font-size: 1rem;
  font-weight: 600;
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
  margin-top: 8px;
  min-height: 48px;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  @media (max-width: 576px) {
    width: 100%;
    min-height: 48px;
    padding: 16px;
  }
`;

export const RightSide = styled.aside`
  animation: ${fadeIn} 0.5s ease-out 0.1s backwards;
  padding: 0;
  box-sizing: border-box;
  min-width: 0;

  @media (max-width: 992px) {
    width: 100%;
  }
`;

export const RightSideTitle = styled.h2`
  margin: 0 0 24px;
  font-size: clamp(1.15rem, 2.5vw, 1.35rem);
  font-weight: 700;
  color: #1e293b;
  letter-spacing: -0.01em;

  @media (max-width: 576px) {
    margin-bottom: 20px;
  }
`;

export const ContactCardsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
`;

export const ContactCard = styled.a`
  display: flex;
  align-items: flex-start;
  gap: clamp(12px, 2vw, 16px);
  padding: clamp(16px, 2.5vw, 20px);
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s, box-shadow 0.2s;
  min-width: 0;

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  }

  @media (max-width: 576px) {
    padding: 16px;
    border-radius: 14px;
    gap: 14px;
  }
`;

export const ContactCardDiv = styled.div`
  display: flex;
  align-items: flex-start;
  gap: clamp(12px, 2vw, 16px);
  padding: clamp(16px, 2.5vw, 20px);
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  min-width: 0;

  @media (max-width: 576px) {
    padding: 16px;
    border-radius: 14px;
    gap: 14px;
  }
`;

export const ContactIcon = styled.span`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: ${(p) => (p.$themeColor ? `${p.$themeColor}18` : "rgba(59, 130, 246, 0.12)")};
  color: ${(p) => p.$themeColor || "#3b82f6"};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.1rem;

  @media (max-width: 576px) {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    font-size: 1rem;
  }
`;

export const ContactContent = styled.div`
  flex: 1;
  min-width: 0;
  overflow: hidden;
`;

export const ContactLabel = styled.span`
  display: block;
  font-size: clamp(0.7rem, 1.2vw, 0.75rem);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
  margin-bottom: 4px;
`;

export const ContactValue = styled.span`
  font-size: clamp(0.875rem, 1.5vw, 0.95rem);
  color: #1e293b;
  line-height: 1.5;
  word-break: break-word;
  overflow-wrap: break-word;
`;

export const Email = styled.a`
  color: ${(p) => p.$themeColor || "#3b82f6"};
  font-weight: 500;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

