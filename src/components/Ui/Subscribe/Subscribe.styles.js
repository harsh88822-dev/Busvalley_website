import styled from "styled-components";
import Button from "../../../bootstrap/Button";
import TextField from "../../../bootstrap/TextField";
import { Color } from "../../../color/index.js";

export const Wrapper = styled.div`
  text-align: center;
  padding: clamp(1.5rem, 3vw, 2.5rem) 0;
  margin: 0;
  background: #ffffff;
  content-visibility: auto;
  contain-intrinsic-size: auto 280px;
`;
export const SubscribeWrapper = styled.div`
  position: relative;
  background: url(${(props) => props.img});
  background-position: center center;
  background-repeat: no-repeat;
  background-size: cover;
  background-color: #f5f5f5;
  padding: clamp(2rem, 4vw, 3.5rem) clamp(1rem, 2vw, 1.25rem);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: inset 0 0 0 1000px rgba(0, 0, 0, 0.4);
  max-width: 1200px;
  margin: 0 auto;
  box-sizing: border-box;

  @media (max-width: 576px) {
    padding: 1.5rem 16px;
    margin-left: 12px;
    margin-right: 12px;
    max-width: calc(100% - 24px);
  }
`;
export const HeaderWrapper = styled.div`
  text-align: center !important;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;
export const Header = styled.h3`
  margin: 0;
  font-size: clamp(1.25rem, 3vw, 2.25rem);
  color: white;
  font-weight: 400;
  text-transform: capitalize;
  text-align: center !important;
  width: 100%;
  display: block;
  line-height: 1.3;
`;
export const SubHeader = styled.p`
  margin: 0;
  font-size: clamp(0.75rem, 1.5vw, 1rem);
  color: white;
  text-align: center !important;
  width: 100%;
  display: block;
  line-height: 1.5;
  margin-top: clamp(0.5rem, 1vw, 0.625rem);
`;
export const Form = styled.form`
  .input-group {
    border: none;
    background: white;
    border-radius: 12px;
    overflow: hidden;
    padding: 2px;
  }
  display: flex;
  flex-wrap: wrap;
  width: min(100%, 600px);
  margin: 40px auto 0;
  gap: 12px;
  background: white;
  padding: 8px;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  max-width: 100%;
  box-sizing: border-box;

  @media (max-width: 768px) {
    width: min(95%, 80%);
  }

  @media (max-width: 500px) {
    width: 100%;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
  }
`;
export const FormArea = styled.div`
  margin-top: clamp(1rem, 2vw, 1.25rem);
`;
export const Input = styled(TextField)`
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: clamp(0.75rem, 1.5vw, 0.9375rem) clamp(0.5rem, 1vw, 0.625rem);
  transition: all 0.3s ease;

  &:focus {
    border-color: ${(props) => props.btnbgcolor || "#1976d2"};
    outline: none;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.1);
  }

  @media (max-width: 500px) {
    padding: clamp(0.625rem, 1.5vw, 0.75rem) clamp(0.5rem, 1vw, 0.625rem);
  }
`;
export const SubmitButton = styled(Button)`
  text-transform: capitalize;
  ${(props) => ` 
  background: ${props.btnbgcolor || "#1976d2"};
  color: ${props.btntextcolor || "#fff"};
  border: none;
  padding: 0 32px;
  height: 56px;
  border-radius: 12px;
  transition: all 0.3s ease;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;

  &&:hover {
    background: ${props.btnbghvcolor || "#1565c0"};
    transform: scale(1.02);
  }
`}
  @media (max-width: 500px) {
    background: ${Color};
    border: none;
    color: white;
    padding: clamp(0.625rem, 1.5vw, 0.75rem) 0;
    width: min(80%, 50%);
    margin: 0 auto;
  }
`;
