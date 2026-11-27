import styled from "styled-components";

export const Wrapper = styled.section`
  padding: clamp(24px, 4vw, 48px) 0;
  max-width: 480px;
  margin: 0 auto;
`;

export const FormCard = styled.div`
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  padding: clamp(24px, 4vw, 40px);
  border: 1px solid #e2e8f0;
`;

export const Form = styled.form`
  width: 100%;
`;

export const Label = styled.label`
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 10px;
`;

export const InputWrapper = styled.div`
  display: flex;
  align-items: stretch;
  gap: 0;
  width: 100%;
  box-sizing: border-box;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background: #fff;

  &:focus-within {
    border-color: var(--brand-color, #2563eb);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

export const Input = styled.input`
  flex: 1;
  padding: 14px 18px;
  border: none;
  font-size: 1rem;
  background: transparent;
  outline: none;
  min-width: 0;

  &::placeholder {
    color: #94a3b8;
  }
`;

export const SubmitButton = styled.button`
  padding: 14px 28px;
  background: var(--brand-color, #2563eb);
  color: #fff;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  white-space: nowrap;

  &:hover {
    background: var(--brand-color-light, #3b82f6);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;
