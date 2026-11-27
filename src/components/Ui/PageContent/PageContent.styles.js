import styled, { keyframes } from "styled-components";
import Hero from "../Hero";

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export const ContentWrapper = styled.div`
  width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
  min-height: calc(100vh - 200px);
  
  /* Modern Accordion Styles */
  .accordion {
    width: 100%;
    max-width: 100%;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
    background: #fff;
  }
  
  .accordion__item {
    border: none;
    border-bottom: 1px solid #f1f5f9;
    width: 100%;
    box-sizing: border-box;
    animation: ${fadeInUp} 0.4s ease-out forwards;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .accordion__heading {
    padding: 0;
    background-color: transparent;
    width: 100%;
    box-sizing: border-box;
  }
  
  .accordion__button {
    padding: 24px 28px;
    font-size: 1.05rem;
    font-weight: 600;
    color: #1e293b;
    width: 100%;
    text-align: left;
    word-wrap: break-word;
    white-space: normal;
    background: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: all 0.3s ease;
    position: relative;
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 4px;
      height: 0;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      border-radius: 0 4px 4px 0;
      transition: height 0.3s ease;
    }
    
    &:hover {
      background: #f8fafc;
      color: #3b82f6;
      
      &::before {
        height: 60%;
      }
    }
    
    &[aria-expanded="true"] {
      background: linear-gradient(135deg, #eff6ff, #f5f3ff);
      color: #3b82f6;
      
      &::before {
        height: 100%;
      }
    }
    
    &::after {
      content: '+';
      font-size: 1.5rem;
      font-weight: 300;
      color: #94a3b8;
      transition: all 0.3s ease;
    }
    
    &[aria-expanded="true"]::after {
      content: '−';
      color: #3b82f6;
    }
    
    @media (max-width: 768px) {
      padding: 20px 22px;
      font-size: 1rem;
    }
    
    @media (max-width: 576px) {
      padding: 18px 16px;
      font-size: 0.95rem;
      line-height: 1.5;
    }
  }
  
  .accordion__panel {
    padding: 0 28px 24px 28px;
    width: 100%;
    box-sizing: border-box;
    background: linear-gradient(135deg, #eff6ff, #f5f3ff);
    animation: ${fadeInUp} 0.3s ease-out;
    
    @media (max-width: 768px) {
      padding: 0 22px 20px 22px;
    }
    
    @media (max-width: 576px) {
      padding: 0 16px 18px 16px;
    }
  }
`;

export const HeroComponent = styled(Hero)`
  margin-bottom: 50px;
  height: 300px;
  width: 100%;
  
  @media (max-width: 1024px) {
    height: 250px;
    margin-bottom: 40px;
  }
  
  @media (max-width: 768px) {
    height: 200px;
    margin-bottom: 30px;
  }
  
  @media (max-width: 576px) {
    height: 180px;
    margin-bottom: 25px;
  }
`;

export const Description = styled.div`
  margin-bottom: 40px;
  color: #475569;
  text-align: left;
  font-size: 1.05rem;
  line-height: 1.9;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  hyphens: auto;
  box-sizing: border-box;
  display: block;
  position: relative;
  animation: ${fadeInUp} 0.5s ease-out;
  
  @media (max-width: 768px) {
    font-size: 1rem;
    line-height: 1.8;
    margin-bottom: 30px;
    padding: 0 10px;
  }
  
  @media (max-width: 576px) {
    font-size: 0.95rem;
    line-height: 1.7;
    margin-bottom: 25px;
    padding: 0 8px;
  }
  
  * {
    max-width: 100% !important;
    box-sizing: border-box !important;
    word-wrap: break-word !important;
    overflow-wrap: break-word !important;
    word-break: break-word !important;
    overflow-x: hidden !important;
    white-space: normal !important;
  }
  
  img {
    max-width: 100% !important;
    height: auto !important;
    display: block;
    margin: 24px auto;
    border-radius: 12px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
    
    @media (max-width: 576px) {
      margin: 16px auto;
      border-radius: 8px;
    }
  }
  
  table {
    width: 100% !important;
    max-width: 100% !important;
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    margin: 20px 0;
    border-radius: 8px;
    
    @media (max-width: 576px) {
      font-size: 0.85rem;
    }
  }
  
  p {
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
    white-space: normal;
    max-width: 100%;
    margin: 0 0 20px 0;
    
    @media (max-width: 576px) {
      margin: 0 0 16px 0;
    }
  }
  
  h1, h2, h3, h4, h5, h6 {
    color: #1e293b;
    font-weight: 700;
    letter-spacing: -0.02em;
    margin: 32px 0 16px 0;
    word-wrap: break-word;
    
    @media (max-width: 576px) {
      margin: 24px 0 12px 0;
    }
  }
  
  h1 { font-size: 2rem; }
  h2 { font-size: 1.75rem; }
  h3 { font-size: 1.5rem; }
  h4 { font-size: 1.25rem; }
  h5 { font-size: 1.1rem; }
  h6 { font-size: 1rem; }
  
  @media (max-width: 768px) {
    h1 { font-size: 1.75rem; }
    h2 { font-size: 1.5rem; }
    h3 { font-size: 1.3rem; }
    h4 { font-size: 1.15rem; }
  }
  
  ul, ol {
    padding-left: 24px;
    margin: 0 0 20px 0;
    
    @media (max-width: 576px) {
      padding-left: 20px;
    }
  }
  
  li {
    margin-bottom: 10px;
    position: relative;
    
    &::marker {
      color: #3b82f6;
    }
  }
  
  pre, code {
    white-space: pre-wrap !important;
    word-wrap: break-word !important;
    max-width: 100%;
    overflow-x: auto;
    background: #f1f5f9;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.9em;
  }
  
  pre {
    padding: 16px;
    border-radius: 8px;
  }
  
  iframe, video, embed, object {
    max-width: 100% !important;
    width: 100% !important;
    height: auto;
    min-height: 200px;
    border-radius: 12px;
    
    @media (max-width: 576px) {
      min-height: 150px;
    }
  }
  
  a {
    color: #3b82f6;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s ease;
    word-break: break-all;
    
    &:hover {
      color: #2563eb;
      text-decoration: underline;
    }
  }
  
  blockquote {
    border-left: 4px solid #3b82f6;
    background: #f8fafc;
    padding: 16px 24px;
    margin: 24px 0;
    border-radius: 0 8px 8px 0;
    font-style: italic;
    color: #64748b;
  }
  
  hr {
    border: none;
    height: 1px;
    background: linear-gradient(90deg, transparent, #e2e8f0, transparent);
    margin: 32px 0;
  }
  
  div {
    max-width: 100% !important;
  }
`;

export const Answer = styled.div`
  margin: 0;
  padding-top: 8px;
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.8;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  overflow-x: hidden;
  white-space: normal;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    font-size: 0.9rem;
    line-height: 1.7;
  }
  
  @media (max-width: 576px) {
    font-size: 0.875rem;
    line-height: 1.6;
  }
  
  * {
    max-width: 100% !important;
    box-sizing: border-box !important;
    word-wrap: break-word !important;
    overflow-wrap: break-word !important;
    word-break: break-word !important;
    overflow-x: hidden !important;
    white-space: normal !important;
  }
  
  p {
    margin-bottom: 12px;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  img {
    max-width: 100% !important;
    height: auto !important;
    border-radius: 8px;
  }
  
  a {
    color: #3b82f6;
    font-weight: 500;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  table {
    width: 100% !important;
    max-width: 100% !important;
    overflow-x: auto;
    display: block;
  }
  
  ul, ol {
    padding-left: 20px;
    margin: 12px 0;
  }
  
  li {
    margin-bottom: 6px;
  }
`;

export const FAQWrapper = styled.div`
  margin-bottom: 40px;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    margin-bottom: 30px;
    padding: 0 10px;
  }
  
  @media (max-width: 576px) {
    margin-bottom: 25px;
    padding: 0;
  }
`;

export const InnerWrapper = styled.div`
  min-height: calc(100vh - 500px);
  padding: 60px 20px;
  width: 100%;
  max-width: 900px;
  box-sizing: border-box;
  overflow-x: hidden;
  margin: 0 auto;
  
  @media (max-width: 1024px) {
    padding: 50px 20px;
  }
  
  @media (max-width: 768px) {
    min-height: calc(100vh - 400px);
    padding: 40px 15px;
  }
  
  @media (max-width: 576px) {
    min-height: calc(100vh - 350px);
    padding: 30px 12px;
  }
`;
